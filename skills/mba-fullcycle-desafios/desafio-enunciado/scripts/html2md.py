"""Converte o enunciado de um desafio (página HTML salva da plataforma) em Markdown fiel.

Uso:
    python html2md.py <pagina.html> <EXERCICIO.md> [--modulo NOME] [--inicio TEXTO] [--fim TEXTO]

Só biblioteca padrão. Recorta do parágrafo que começa com --inicio até antes do
título que contém --fim, e converte h1-h6, p, ul/ol (aninhadas), pre, code,
strong/em, hr, a, table, br e checkboxes (☐/☑).
"""

from __future__ import annotations

import argparse
import re
import sys
from html.parser import HTMLParser

INICIO_PADRAO = "Desafio referente ao módulo"
FIM_PADRAO = "Área de entrega"


def recortar(html: str, inicio: str = INICIO_PADRAO, fim: str = FIM_PADRAO) -> str:
    """Devolve só o HTML do enunciado: do parágrafo de abertura até antes da área de entrega."""
    m = re.search(r"<p[^>]*>\s*" + re.escape(inicio), html)
    if not m:
        raise SystemExit(f"Não achei o início do enunciado (um <p> começando com {inicio!r}). "
                         "Abra o HTML, veja como o enunciado começa e passe --inicio.")
    pos_fim = html.find(fim, m.start())
    if pos_fim < 0:
        raise SystemExit(f"Não achei o fim do enunciado (texto {fim!r} depois do início). "
                         "Veja como a página separa a área de submissão e passe --fim.")
    titulo = max(html.rfind(f"<h{n}", m.start(), pos_fim) for n in range(1, 7))
    corte = titulo if titulo > 0 else pos_fim
    hr = html.rfind("<hr", m.start(), corte)
    if hr > 0 and not re.sub(r"<[^>]+>|\s+", "", html[hr:corte]):
        corte = hr  # o <hr> logo antes pertence à área de entrega
    return html[m.start():corte]


class Conversor(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.blocos: list[str] = []
        self.buf: list[str] = []
        self.listas: list[dict] = []
        self.tabela: list[list[str]] | None = None
        self.linha: list[str] = []
        self.em_pre = False
        self.em_code = False
        self.link: str | None = None
        self.contagem = {k: 0 for k in
                         ("h", "p", "li", "pre", "code", "strong", "em", "hr", "a", "table", "checkbox")}

    def texto(self) -> str:
        t = re.sub(r"[ \t\r\f\v]*\n[ \t\r\f\v]*", "\n", "".join(self.buf))
        t = re.sub(r"(?<!  )\n", " ", t)          # quebra comum vira espaço; "  \n" (br) fica
        t = re.sub(r"[ \t]{2,}(?!\n)", " ", t).strip()
        self.buf = []
        return t

    def fechar_bloco(self, prefixo: str = "") -> None:
        t = self.texto()
        if t:
            self.blocos.append(prefixo + t)

    def _fechar_item(self) -> None:
        t = self.texto()
        if not t:
            return
        lista = self.listas[-1]
        recuo = "    " * (len(self.listas) - 1)
        marcador = f"{lista['n']}." if lista["tipo"] == "ol" else "-"
        self.listas[0]["linhas"].append(f"{recuo}{marcador} {t}")

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if self.em_pre:
            return
        if re.fullmatch(r"h[1-6]", tag):
            self.fechar_bloco()
            self.contagem["h"] += 1
        elif tag == "p":
            if not self.listas and self.tabela is None:
                self.fechar_bloco()
            self.contagem["p"] += 1
        elif tag in ("ul", "ol"):
            if self.listas:
                self._fechar_item()
            else:
                self.fechar_bloco()
            self.listas.append({"tipo": tag, "n": 0, "linhas": []})
        elif tag == "li" and self.listas:
            self.listas[-1]["n"] += 1
            self.contagem["li"] += 1
            self.buf = []
        elif tag == "pre":
            self.fechar_bloco()
            self.em_pre = True
            self.contagem["pre"] += 1
            self.buf = []
        elif tag == "code":
            self.em_code = True
            self.contagem["code"] += 1
            self.buf.append("`")
        elif tag in ("strong", "b"):
            self.contagem["strong"] += 1
            self.buf.append("**")
        elif tag in ("em", "i"):
            self.contagem["em"] += 1
            self.buf.append("*")
        elif tag == "hr":
            self.fechar_bloco()
            self.contagem["hr"] += 1
            self.blocos.append("---")
        elif tag == "br":
            self.buf.append("  \n")
        elif tag == "a":
            self.link = a.get("href")
            self.contagem["a"] += 1
            self.buf.append("\x00")
        elif tag == "table":
            self.fechar_bloco()
            self.contagem["table"] += 1
            self.tabela = []
        elif tag == "tr":
            self.linha = []
        elif tag in ("td", "th"):
            self.buf = []
        elif tag == "img" and a.get("alt"):
            self.buf.append(f"![{a['alt']}]({a.get('src', '')})")
        elif tag == "input" and a.get("type") == "checkbox":
            self.contagem["checkbox"] += 1
            self.buf.append("☑ " if "checked" in a else "☐ ")

    def handle_endtag(self, tag):
        if tag == "pre":
            codigo = "".join(self.buf).strip("\n")
            self.buf = []
            self.em_pre = False
            cerca = "````" if "```" in codigo else "```"
            self.blocos.append(f"{cerca}\n{codigo}\n{cerca}")
            return
        if self.em_pre:
            return
        if re.fullmatch(r"h[1-6]", tag):
            self.fechar_bloco("#" * int(tag[1]) + " ")
        elif tag == "p":
            if not self.listas and self.tabela is None:
                self.fechar_bloco()
        elif tag == "li" and self.listas:
            self._fechar_item()
        elif tag in ("ul", "ol") and self.listas:
            lista = self.listas.pop()
            if not self.listas:
                self.blocos.append("\n".join(lista["linhas"]))
        elif tag == "code":
            self.em_code = False
            self.buf.append("`")
        elif tag in ("strong", "b"):
            self.buf.append("**")
        elif tag in ("em", "i"):
            self.buf.append("*")
        elif tag == "a":
            antes, _, rotulo = "".join(self.buf).rpartition("\x00")
            rotulo = rotulo.strip()
            if not self.link or self.link == rotulo:
                novo = f"<{rotulo}>" if rotulo.startswith("http") else rotulo
            else:
                novo = f"[{rotulo}]({self.link})"
            self.buf = [antes + novo]
            self.link = None
        elif tag in ("td", "th") and self.tabela is not None:
            self.linha.append(self.texto().replace("|", "\\|").replace("\n", " "))
        elif tag == "tr" and self.tabela is not None:
            if self.linha:
                self.tabela.append(self.linha)
        elif tag == "table" and self.tabela is not None:
            linhas, self.tabela = self.tabela, None
            if linhas:
                largura = max(len(l) for l in linhas)
                linhas = [l + [""] * (largura - len(l)) for l in linhas]
                md = ["| " + " | ".join(linhas[0]) + " |", "|" + "---|" * largura]
                md += ["| " + " | ".join(l) + " |" for l in linhas[1:]]
                self.blocos.append("\n".join(md))

    def handle_data(self, data):
        if self.em_pre or self.em_code:
            self.buf.append(data)
        else:
            self.buf.append(re.sub(r"([*_])", r"\\\1", data))


def converter(html: str, modulo: str | None = None, inicio: str = INICIO_PADRAO,
              fim: str = FIM_PADRAO) -> tuple[str, dict, str]:
    trecho = recortar(html, inicio, fim)
    primeira = re.match(r"<p[^>]*>(.*?)</p>", trecho, re.S)
    abertura = re.sub(r"<[^>]+>", "", primeira.group(1)).strip()
    achado = re.match(re.escape(INICIO_PADRAO) + r"\s+(.+?)\.?$", abertura)
    modulo = modulo or (achado.group(1) if achado else None)
    if not modulo:
        raise SystemExit(f"Não consegui ler o nome do módulo em {abertura!r}; passe --modulo.")
    c = Conversor()
    c.feed(trecho[primeira.end():] if achado else trecho)
    c.close()
    c.fechar_bloco()
    cabecalho = [f"Desafio referente ao módulo **{modulo}**.", "---"]
    return "\n\n".join(cabecalho + c.blocos) + "\n", c.contagem, modulo


def main() -> None:
    for fluxo in (sys.stdout, sys.stderr):
        fluxo.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description="Converte o HTML do enunciado em EXERCICIO.md fiel.")
    ap.add_argument("html")
    ap.add_argument("saida")
    ap.add_argument("--modulo", help="nome do módulo (padrão: lido da primeira linha do enunciado)")
    ap.add_argument("--inicio", default=INICIO_PADRAO, help="texto que abre o enunciado")
    ap.add_argument("--fim", default=FIM_PADRAO, help="texto do título onde o enunciado termina")
    args = ap.parse_args()
    with open(args.html, encoding="utf-8") as f:
        md, contagem, modulo = converter(f.read(), args.modulo, args.inicio, args.fim)
    with open(args.saida, "w", encoding="utf-8", newline="\n") as f:
        f.write(md)
    print(f"módulo: {modulo}")
    print(f"{args.saida}: {len(md)} caracteres, {md.count(chr(10))} linhas")
    print("elementos convertidos:", contagem)


if __name__ == "__main__":
    main()
