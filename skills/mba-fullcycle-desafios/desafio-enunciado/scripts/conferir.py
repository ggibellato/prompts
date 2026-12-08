"""Confere o EXERCICIO.md contra o HTML original e, se houver, contra o PDF.

Uso:
    python conferir.py <pagina.html> <EXERCICIO.md> [--pdf enunciado.pdf] [--inicio TEXTO] [--fim TEXTO]

Saída: 0 quando o texto e a estrutura do Markdown batem com o HTML; 1 quando há
divergência HTML × MD. Diferenças HTML × PDF não mudam o código de saída: são
listadas para julgamento (podem ser artefato da extração do PDF).
"""

from __future__ import annotations

import argparse
import difflib
import html as htmlmod
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from html2md import FIM_PADRAO, INICIO_PADRAO, recortar  # noqa: E402

SECAO_NOTAS = "\n## Notas de conferência"


def texto_html(trecho: str) -> str:
    return htmlmod.unescape(re.sub(r"<[^>]+>", " ", trecho))


def texto_md(md: str) -> str:
    linhas, cerca = [], None
    for linha in md.splitlines():
        m = re.match(r"^(`{3,})", linha)
        if m and (cerca is None or m.group(1) == cerca):
            cerca = None if cerca else m.group(1)
            continue
        if cerca:
            linhas.append(linha)
            continue
        if linha.strip() == "---" or re.fullmatch(r"\|(-+\|)+", linha.strip()):
            continue
        if re.match(r"^#{1,6} ", linha):
            linha = re.sub(r"^#{1,6} ", "", linha)
        else:
            linha = re.sub(r"^\s*(-|\d+\.) ", "", linha)
        if linha.startswith("| "):
            linha = linha.replace("\\|", "\x01").replace("|", " ").replace("\x01", "|")
        # marcadores de ênfase só valem fora de `código`
        pedacos = linha.split("`")
        for i in range(0, len(pedacos), 2):
            pedacos[i] = re.sub(r"\\([*_])", "\x02\\1", pedacos[i])
            pedacos[i] = re.sub(r"(?<!\x02)\*", "", pedacos[i]).replace("\x02", "")
        linha = "".join(pedacos)
        linha = re.sub(r"<(https?://[^>]+)>", r"\1", linha)
        linha = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", linha)
        linhas.append(linha)
    return "\n".join(linhas)


def sem_espacos(texto: str) -> str:
    return re.sub(r"\s+", "", texto)


def so_letras(texto: str) -> str:
    return re.sub(r"[\W_]+", "", texto).lower()


def contar(padrao: str, texto: str) -> int:
    return len(re.findall(padrao, texto))


def conferir_html(trecho: str, md: str) -> bool:
    a, b = sem_espacos(texto_html(trecho)), sem_espacos(texto_md(md))
    # a primeira linha do MD ganha negrito no nome do módulo; o texto é o mesmo
    print(f"HTML: {len(a)} caracteres (sem espaços) · MD: {len(b)}")
    difs = [op for op in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes()
            if op[0] != "equal"]
    for tag, i1, i2, j1, j2 in difs[:40]:
        print(f"  {tag}: HTML …{a[max(0, i1 - 30):i1]}[{a[i1:i2][:200]}]{a[i2:i2 + 30]}… × MD [{b[j1:j2][:200]}]")
    print("texto HTML × MD:", "IDÊNTICO" if not difs else f"{len(difs)} diferença(s)")

    fora = re.sub(r"(`{3,}).*?\1", "", md, flags=re.S)
    # a linha de abertura é reescrita (nome do módulo em negrito): fica fora da contagem
    corpo_html = re.sub(r"^<p[^>]*>.*?</p>", "", trecho, count=1, flags=re.S)
    corpo_md = fora.split("\n", 1)[1] if "\n" in fora else fora
    pares = {
        "títulos": (contar(r"<h[1-6][ >]", trecho), contar(r"(?m)^#{1,6} ", fora)),
        "itens de lista": (contar(r"<li[ >]", trecho), contar(r"(?m)^\s*(-|\d+\.) ", fora)),
        "blocos de código": (contar(r"<pre[ >]", trecho), contar(r"(?m)^`{3,}$", md) // 2),
        "code inline": (contar(r"<code[ >]", trecho) - contar(r"<pre[^>]*>\s*<code", trecho),
                        fora.count("`") // 2),
        # `**` dentro de código inline (ex.: glob `src/**/*.ts`) não é negrito
        "negritos": (contar(r"<(strong|b)[ >]", corpo_html),
                     re.sub(r"`[^`\n]*`", "", corpo_md).count("**") // 2),
        "linhas (hr)": (contar(r"<hr[ >/]", trecho), contar(r"(?m)^---$", fora) - 1),
        "tabelas": (contar(r"<table[ >]", trecho), contar(r"(?m)^\|(-+\|)+$", fora)),
        "checkboxes": (contar(r'type="checkbox"|[☐☑]', trecho), contar(r"[☐☑]", md)),
        "links": (contar(r"<a[ >]", trecho), contar(r"<https?://", fora) + contar(r"\]\(", fora)),
    }
    ok = not difs
    for nome, (h, m) in pares.items():
        igual = h == m
        ok = ok and igual
        print(f"  {nome:<18} HTML {h:>4} · MD {m:>4}  {'ok' if igual else 'DIVERGE'}")
    return ok


def extrair_pdf(caminho: str) -> str | None:
    if shutil.which("pdftotext"):
        r = subprocess.run(["pdftotext", "-layout", "-enc", "UTF-8", caminho, "-"],
                           capture_output=True)
        if r.returncode == 0:
            return r.stdout.decode("utf-8", errors="replace")
    try:
        from pdfminer.high_level import extract_text  # type: ignore
        return extract_text(caminho)
    except Exception:
        pass
    try:
        from pypdf import PdfReader  # type: ignore
        return "\n".join(p.extract_text() or "" for p in PdfReader(caminho).pages)
    except Exception:
        return None


def conferir_pdf(trecho: str, caminho: str, fim: str) -> None:
    pdf = extrair_pdf(caminho)
    if pdf is None:
        print("PDF NÃO CONFERIDO: não há pdftotext, pdfminer nem pypdf neste ambiente. "
              "Não instale nada sem perguntar; avise o usuário.")
        return
    # máscara: quais letras do HTML vêm de <pre> (onde a extração do PDF embaralha colunas)
    letras, em_pre = [], []
    pos = 0
    for m in re.finditer(r"<pre[^>]*>.*?</pre>", trecho, re.S):
        for pedaco, marca in ((trecho[pos:m.start()], False), (m.group(0), True)):
            l = so_letras(texto_html(pedaco))
            letras.append(l)
            em_pre.extend([marca] * len(l))
        pos = m.end()
    resto = so_letras(texto_html(trecho[pos:]))
    letras.append(resto)
    em_pre.extend([False] * len(resto))
    a = "".join(letras)

    p = so_letras(pdf.replace("\x0c", "\n"))
    ini = p.find(a[:50])
    if ini < 0:
        print("PDF: não achei o começo do enunciado no texto extraído; confira o PDF à mão.")
        return
    alvo = so_letras(fim)
    fim_pdf = p.find(alvo, ini + len(a) - 2000 if len(a) > 2000 else ini)
    p = p[ini:fim_pdf if fim_pdf > 0 else len(p)]
    prosa = codigo = 0
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, p, autojunk=False).get_opcodes():
        if tag == "equal":
            continue
        faixa = em_pre[i1:i2] if i2 > i1 else em_pre[max(0, i1 - 1):i1 + 1]
        if faixa and any(faixa):
            codigo += 1
            continue
        prosa += 1
        if prosa <= 40:
            print(f"  {tag}: HTML …{a[max(0, i1 - 30):i1]}[{a[i1:i2][:160]}]{a[i2:i2 + 30]}… × PDF [{p[j1:j2][:160]}]")
    print(f"texto HTML × PDF: {prosa} diferença(s) em prosa, {codigo} dentro de blocos de código "
          "(estas costumam ser só a ordem das colunas na extração)")
    if prosa:
        print("  → julgue cada diferença em prosa: cabeçalho/rodapé de página e hifenização são "
              "artefatos; texto que muda o sentido é divergência real e vai para "
              "'Notas de conferência'.")


def main() -> None:
    for fluxo in (sys.stdout, sys.stderr):
        fluxo.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description="Confere EXERCICIO.md contra o HTML e o PDF.")
    ap.add_argument("html")
    ap.add_argument("md")
    ap.add_argument("--pdf")
    ap.add_argument("--inicio", default=INICIO_PADRAO)
    ap.add_argument("--fim", default=FIM_PADRAO)
    args = ap.parse_args()
    trecho = recortar(Path(args.html).read_text(encoding="utf-8"), args.inicio, args.fim)
    md = Path(args.md).read_text(encoding="utf-8").split(SECAO_NOTAS)[0]
    if args.fim in md:
        print(f"ATENÇÃO: o Markdown contém {args.fim!r}; a área de submissão não deve entrar.")
    ok = conferir_html(trecho, md)
    if args.pdf:
        conferir_pdf(trecho, args.pdf, args.fim)
    else:
        print("PDF: nenhum informado; conferência só contra o HTML.")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
