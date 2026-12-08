"""Código comum dos scripts de validação do desafio <<NOME DO DESAFIO>>.

Só biblioteca padrão (Python 3.10+): rode com `python3`, da raiz do clone.

BASE GENÉRICA: copie para scripts/comum.py e adapte o que está marcado com
"ADAPTAR". O que não tem marca serve a qualquer desafio.
"""

from __future__ import annotations

import codecs
import http.client
import json
import os
import re
import signal
import subprocess
import sys
import time
import unicodedata
import urllib.parse
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any, Callable

for _fluxo in (sys.stdout, sys.stderr):
    try:
        _fluxo.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

# --------------------------------------------------------------------------- #
# Configuração                                                                 #
# --------------------------------------------------------------------------- #

PASTA_SCRIPTS = Path(__file__).resolve().parent

# ADAPTAR: o que identifica a raiz do clone. Com starter, um arquivo que só existe nele;
# sem starter (repositório que nasce vazio), os arquivos pessoais bastam.
MARCADORES_DA_RAIZ = [".git", "EXERCICIO.md", "PLANO.md"]

CONFIG: dict[str, Any] = {
    # ADAPTAR: hash do primeiro commit do starter e o que o enunciado proíbe alterar.
    # Sem starter: None e [] (a checagem de pastas protegidas vira um aviso informativo).
    "commit_starter": None,
    "pastas_intocaveis": [],
    # Material pessoal, fora do Git (no .git/info/exclude, ancorado na raiz: /scripts/).
    # Se o enunciado exigir versionar um desses nomes (ex.: um CLAUDE.md que aponta para o
    # AGENTS.md), tire-o daqui e ponha em versionados_obrigatorios.
    "material_pessoal": ["CLAUDE.md", "EXERCICIO.md", "PLANO.md", "NOTAS.md", "scripts/"],
    "versionados_obrigatorios": [],
    # Pastas versionadas isentas da checagem de vocabulário (ex.: testes que leem o enunciado).
    "isentos_vocabulario": [],
    "timeout_subida": 300,
    # ADAPTAR: URLs, comandos de subida, comando dos testes, comando do validador
    # oficial. Valores que só o aluno conhece (nomes que ele escolheu, números que
    # ele declarou no README) entram aqui como None, com um comentário dizendo em
    # qual etapa preencher.
}


def _achar_raiz() -> Path | None:
    if os.environ.get("PROJETO_RAIZ"):
        return Path(os.environ["PROJETO_RAIZ"]).resolve()
    for candidata in (Path.cwd(), PASTA_SCRIPTS.parent):
        if all((candidata / m).exists() for m in MARCADORES_DA_RAIZ):
            return candidata.resolve()
    return None


_RAIZ = _achar_raiz()


def raiz() -> Path:
    """Raiz do clone. Resolvida sob demanda para `--help` funcionar em qualquer pasta."""
    if _RAIZ is None:
        sys.exit("Não encontrei a raiz do repositório (pasta com "
                 f"{', '.join(MARCADORES_DA_RAIZ)}). Rode da raiz do clone ou defina PROJETO_RAIZ.")
    return _RAIZ


def pasta_saida() -> Path:
    pasta = raiz() / ".testes"
    pasta.mkdir(exist_ok=True)
    return pasta


VERDE, VERMELHO, AMARELO, AZUL, CINZA, NEGRITO, RESET = (
    "\033[32m", "\033[31m", "\033[33m", "\033[36m", "\033[90m", "\033[1m", "\033[0m")

# --------------------------------------------------------------------------- #
# Interação e resultado                                                        #
# --------------------------------------------------------------------------- #


class Sair(Exception):
    """O usuário pediu para encerrar."""


class Execucao:
    def __init__(self, pausar: bool = True, parar_na_falha: bool = False):
        self.pausar = pausar
        self.parar_na_falha = parar_na_falha
        self.resultados: list[tuple[str, str, str, str]] = []
        self.grupo = ""

    def titulo(self, texto: str) -> None:
        linha = "=" * 78
        print(f"\n{NEGRITO}{AZUL}{linha}\n{texto}\n{linha}{RESET}")

    def secao(self, rotulo: str, titulo: str, descricao: str = "") -> bool:
        self.grupo = rotulo
        print(f"\n{NEGRITO}{AZUL}▶ {rotulo}: {titulo}{RESET}")
        if descricao:
            print(f"  {CINZA}{descricao}{RESET}")
        resposta = self.perguntar("[Enter] executar · [p] pular · [s] sair", "")
        if resposta.lower().startswith("s"):
            raise Sair()
        if resposta.lower().startswith("p"):
            self.resultados.append((rotulo, "pulado", titulo, ""))
            print(f"  {AMARELO}↷ pulado{RESET}")
            return False
        return True

    def info(self, texto: str) -> None:
        print(f"  {CINZA}· {texto}{RESET}")

    def perguntar(self, mensagem: str, padrao: str) -> str:
        if not self.pausar:
            return padrao
        try:
            return input(f"  {AMARELO}? {mensagem}: {RESET}").strip()
        except EOFError:
            return padrao

    def aguardar(self, mensagem: str) -> None:
        """Pausa obrigatória (ex.: o usuário precisa reiniciar algo), mesmo com --sem-pausa."""
        try:
            resposta = input(f"\n  {AMARELO}{NEGRITO}⏸ {mensagem}\n  [Enter] continuar · [s] sair: {RESET}")
        except EOFError:
            resposta = ""
        if resposta.strip().lower().startswith("s"):
            raise Sair()

    def checar(self, condicao: Any, descricao: str, detalhe: Any = "", corrigir: str = "") -> bool:
        """Registra uma verificação. `detalhe` mostra o que foi observado; `corrigir`, o que fazer."""
        ok = bool(condicao)
        if ok:
            print(f"  {VERDE}✔ {descricao}{RESET}")
            self.resultados.append((self.grupo, "ok", descricao, ""))
            return True
        print(f"  {VERMELHO}✘ {descricao}{RESET}")
        for linha in str(detalhe).splitlines()[:12]:
            print(f"    {VERMELHO}{linha[:300]}{RESET}")
        if corrigir:
            print(f"    {AMARELO}→ como corrigir: {corrigir}{RESET}")
        self.resultados.append((self.grupo, "falha", descricao, str(detalhe)))
        if self.parar_na_falha:
            raise Sair()
        return False

    def aviso(self, descricao: str, detalhe: str = "") -> None:
        print(f"  {AMARELO}⚠ {descricao}{RESET}")
        if detalhe:
            print(f"    {AMARELO}{detalhe}{RESET}")
        self.resultados.append((self.grupo, "aviso", descricao, detalhe))

    def erro(self, descricao: str, exc: BaseException) -> None:
        self.checar(False, descricao, f"{type(exc).__name__}: {exc}")

    def falhas_do_grupo(self, grupo: str) -> int:
        return sum(1 for r in self.resultados if r[0] == grupo and r[1] == "falha")

    def apos_secao(self) -> None:
        falhas = self.falhas_do_grupo(self.grupo)
        if falhas and self.pausar:
            if self.perguntar(f"{falhas} falha(s). [Enter] continuar · [s] sair", "").lower().startswith("s"):
                raise Sair()

    def resumo(self) -> int:
        self.titulo("Resumo")
        grupos: dict[str, list] = {}
        for grupo, status, descricao, _ in self.resultados:
            grupos.setdefault(grupo, []).append((status, descricao))
        total = 0
        for grupo, itens in grupos.items():
            falhas = [d for s, d in itens if s == "falha"]
            avisos = sum(1 for s, _ in itens if s == "aviso")
            total += len(falhas)
            if any(s == "pulado" for s, _ in itens):
                marca = f"{AMARELO}↷ pulado{RESET}"
            elif falhas:
                marca = f"{VERMELHO}✘ {len(falhas)} falha(s){RESET}"
            else:
                marca = f"{VERDE}✔ {sum(1 for s, _ in itens if s == 'ok')} ok{RESET}"
            extra = f" {AMARELO}({avisos} aviso(s)){RESET}" if avisos else ""
            print(f"  {grupo:<12} {marca}{extra}")
            for d in falhas:
                print(f"      {VERMELHO}- {d}{RESET}")
        print(f"\n  {VERDE}{NEGRITO}Tudo certo.{RESET}" if total == 0
              else f"\n  {VERMELHO}{NEGRITO}{total} verificação(ões) falharam.{RESET}")
        return 0 if total == 0 else 1


_LIMPEZAS: list[Callable[[], None]] = []


def ao_sair(funcao: Callable[[], None]) -> None:
    """Registra algo a desfazer no fim (derrubar processo, restaurar arquivo, voltar modo de falha)."""
    _LIMPEZAS.append(funcao)


def executar_principal(fluxo: Callable[[], None], ex: Execucao) -> None:
    raiz()
    try:
        fluxo()
    except Sair:
        print(f"\n{AMARELO}Encerrado a pedido.{RESET}")
    except KeyboardInterrupt:
        print(f"\n{AMARELO}Interrompido.{RESET}")
    finally:
        for limpeza in reversed(_LIMPEZAS):
            try:
                limpeza()
            except Exception as e:  # a limpeza não pode esconder o resultado
                print(f"{AMARELO}limpeza falhou: {e}{RESET}")
        Processo.derrubar_todos()
    sys.exit(ex.resumo())


# --------------------------------------------------------------------------- #
# Progresso                                                                    #
# --------------------------------------------------------------------------- #


def carregar_progresso() -> dict:
    arquivo = pasta_saida() / "progresso.json"
    if arquivo.exists():
        try:
            return json.loads(arquivo.read_text(encoding="utf-8"))
        except ValueError:
            pass
    return {"concluidas": []}


def salvar_progresso(progresso: dict) -> None:
    progresso["atualizado_em"] = datetime.now().isoformat(timespec="seconds")
    (pasta_saida() / "progresso.json").write_text(
        json.dumps(progresso, ensure_ascii=False, indent=2), encoding="utf-8")


# --------------------------------------------------------------------------- #
# HTTP (http.client: sem seguir redirect, com tempo de chegada de cada trecho) #
# --------------------------------------------------------------------------- #


@dataclass
class Resposta:
    status: int = 0                      # 0 = não houve resposta HTTP (veja `erro`)
    headers: dict = field(default_factory=dict)   # nomes em minúsculas
    corpo: bytes = b""
    t_cabecalho: float = 0.0             # segundos até o status chegar
    t_primeiro: float | None = None      # segundos até o primeiro byte do corpo
    t_total: float = 0.0
    partes: list = field(default_factory=list)    # [(segundos, bytes)]
    erro: str = ""

    @property
    def texto(self) -> str:
        return self.corpo.decode("utf-8", errors="replace")

    def json(self) -> Any:
        try:
            return json.loads(self.texto)
        except ValueError:
            return None


def requisitar(metodo: str, url: str, corpo: Any = None, cabecalhos: dict | None = None,
               timeout: float = 60.0) -> Resposta:
    """Uma requisição HTTP. Não segue redirect (para enxergar 303/Location) e mede os tempos."""
    u = urllib.parse.urlsplit(url)
    classe = http.client.HTTPSConnection if u.scheme == "https" else http.client.HTTPConnection
    conn = classe(u.hostname, u.port, timeout=timeout)
    dados = None
    cab = {"Accept": "*/*"}
    if corpo is not None:
        dados = corpo if isinstance(corpo, bytes) else json.dumps(corpo).encode()
        cab["Content-Type"] = "application/json"
    cab.update(cabecalhos or {})
    caminho = (u.path or "/") + (f"?{u.query}" if u.query else "")
    r = Resposta()
    t0 = time.monotonic()
    try:
        conn.request(metodo, caminho, body=dados, headers=cab)
        resp = conn.getresponse()
        r.status = resp.status
        r.headers = {k.lower(): v for k, v in resp.getheaders()}
        r.t_cabecalho = time.monotonic() - t0
        while True:
            bloco = resp.read1(65536)
            if not bloco:
                break
            agora = time.monotonic() - t0
            if r.t_primeiro is None:
                r.t_primeiro = agora
            r.partes.append((agora, bloco))
            if agora > timeout:
                r.erro = f"corpo não terminou em {timeout:.0f}s"
                break
    except http.client.IncompleteRead as e:
        if e.partial:
            r.partes.append((time.monotonic() - t0, e.partial))
        r.erro = f"resposta interrompida ou mal enquadrada (IncompleteRead, {len(e.partial)} bytes lidos)"
    except Exception as e:
        r.erro = f"{type(e).__name__}: {e}"
    finally:
        conn.close()
    r.corpo = b"".join(b for _, b in r.partes)
    r.t_total = time.monotonic() - t0
    return r


def eventos_sse(partes: list) -> list[dict]:
    """Eventos de um corpo text/event-stream, cada um com o instante em que ficou completo."""
    eventos, buf = [], ""
    decodificador = codecs.getincrementaldecoder("utf-8")("replace")
    for t, bloco in partes:
        buf += decodificador.decode(bloco).replace("\r\n", "\n")
        while "\n\n" in buf:
            bruto, buf = buf.split("\n\n", 1)
            nome, dados = "message", []
            for linha in bruto.split("\n"):
                if not linha or linha.startswith(":"):
                    continue
                campo, _, valor = linha.partition(":")
                valor = valor[1:] if valor.startswith(" ") else valor
                if campo == "event":
                    nome = valor
                elif campo == "data":
                    dados.append(valor)
            if not dados and nome == "message":
                continue
            texto = "\n".join(dados)
            try:
                conteudo = json.loads(texto)
            except ValueError:
                conteudo = None
            eventos.append({"t": t, "event": nome, "data": texto, "json": conteudo})
    return eventos


def respondendo(url: str) -> bool:
    return requisitar("GET", url, timeout=3).status != 0


# --------------------------------------------------------------------------- #
# Processos e Docker Compose                                                   #
# --------------------------------------------------------------------------- #


def rodar(comando: list[str], timeout: float = 600, cwd: Path | None = None,
          env: dict | None = None) -> subprocess.CompletedProcess:
    """Roda um comando e captura a saída. Nunca levanta por código de saída."""
    try:
        return subprocess.run(comando, cwd=cwd or raiz(), capture_output=True, text=True,
                              encoding="utf-8", errors="replace", timeout=timeout,
                              env={**os.environ, **(env or {})})
    except FileNotFoundError:
        return subprocess.CompletedProcess(comando, 127, "", f"comando não encontrado: {comando[0]}")
    except subprocess.TimeoutExpired as e:
        return subprocess.CompletedProcess(comando, 124, str(e.stdout or ""), f"tempo esgotado ({timeout}s)")


def compose(*args: str, timeout: float = 600, cwd: Path | None = None) -> subprocess.CompletedProcess:
    return rodar(["docker", "compose", *args], timeout=timeout, cwd=cwd)


def compose_config(cwd: Path | None = None) -> dict:
    """A configuração efetiva do compose (com env_file e variáveis já resolvidos)."""
    r = compose("config", "--format", "json", timeout=60, cwd=cwd)
    try:
        return json.loads(r.stdout)
    except ValueError:
        return {}


class Processo:
    """Um processo local gerenciado pelo script, com a saída gravada em .testes/."""

    _vivos: list["Processo"] = []

    def __init__(self, nome: str, comando: list[str], url_pronto: str, env: dict | None = None):
        self.nome, self.comando, self.url_pronto, self.env = nome, comando, url_pronto, env or {}
        self.popen: subprocess.Popen | None = None
        self.log = pasta_saida() / f"{nome}.log"

    def subir(self, ex: Execucao) -> bool:
        if respondendo(self.url_pronto):
            ex.aviso(f"{self.nome}: já existe algo respondendo em {self.url_pronto}",
                     "pare esse processo para o script gerenciar um recém-iniciado")
            return False
        arquivo = open(self.log, "a", encoding="utf-8")
        arquivo.write(f"\n===== subida {datetime.now().isoformat(timespec='seconds')} =====\n")
        arquivo.flush()
        ex.info(f"subindo {self.nome}: {' '.join(self.comando)}")
        self.popen = subprocess.Popen(self.comando, cwd=raiz(), stdout=arquivo, stderr=subprocess.STDOUT,
                                      env={**os.environ, **self.env})
        Processo._vivos.append(self)
        limite = time.time() + CONFIG["timeout_subida"]
        while time.time() < limite:
            if self.popen.poll() is not None:
                ex.checar(False, f"{self.nome} subiu", f"o processo terminou (código {self.popen.returncode}):\n"
                          + self.cauda(8), f"veja {self.log}")
                return False
            if respondendo(self.url_pronto):
                return True
            time.sleep(0.5)
        ex.checar(False, f"{self.nome} subiu", f"não respondeu em {CONFIG['timeout_subida']}s")
        return False

    def derrubar(self) -> None:
        if self.popen and self.popen.poll() is None:
            self.popen.send_signal(signal.SIGINT if os.name != "nt" else signal.SIGTERM)
            try:
                self.popen.wait(10)
            except subprocess.TimeoutExpired:
                self.popen.kill()
        if self in Processo._vivos:
            Processo._vivos.remove(self)

    def cauda(self, n: int = 20) -> str:
        if not self.log.exists():
            return ""
        return "\n".join(self.log.read_text(encoding="utf-8", errors="replace").splitlines()[-n:])

    @classmethod
    def derrubar_todos(cls) -> None:
        for p in list(cls._vivos):
            p.derrubar()


# --------------------------------------------------------------------------- #
# Repositório                                                                  #
# --------------------------------------------------------------------------- #


def git(*args: str, cwd: Path | None = None) -> subprocess.CompletedProcess:
    return rodar(["git", *args], timeout=120, cwd=cwd)


def tag_existe(tag: str) -> bool:
    return git("rev-parse", "-q", "--verify", f"refs/tags/{tag}").returncode == 0


def checar_starter_intacto(ex: Execucao, ref: str = "HEAD") -> None:
    """As pastas proibidas continuam idênticas ao commit original do starter."""
    base, pastas = CONFIG["commit_starter"], CONFIG["pastas_intocaveis"]
    if not base or not pastas:
        ex.info("sem starter ou sem pastas protegidas: nada a conferir")
        return
    if git("cat-file", "-e", f"{base}^{{commit}}").returncode != 0:
        ex.aviso(f"commit do starter {base} não encontrado neste clone",
                 "ajuste CONFIG['commit_starter'] em scripts/comum.py")
        return
    diff = git("diff", "--stat", base, ref, "--", *pastas).stdout.strip()
    ex.checar(not diff, f"{', '.join(pastas)} idênticos ao starter ({base}) em {ref}", diff,
              f"desfaça com: git checkout {base} -- {' '.join(pastas)}")
    sujos = git("status", "--porcelain", "--", *pastas).stdout.strip()
    ex.checar(not sujos, f"nenhuma alteração local em {', '.join(pastas)}", sujos)


def checar_material_pessoal(ex: Execucao, com_gitignore: bool = True) -> None:
    """O material pessoal fica fora do Git (exclude ancorado na raiz); os versionados obrigatórios não."""
    exclude = raiz() / ".git" / "info" / "exclude"
    brutas = [l.strip() for l in (exclude.read_text(encoding="utf-8").splitlines() if exclude.exists() else [])
              if l.strip() and not l.startswith("#")]
    # Sem a barra inicial, "scripts/" também esconderia uma pasta scripts/ do produto em qualquer nível.
    desancoradas = [l for l in brutas if any(l.rstrip("/") == m.rstrip("/") for m in CONFIG["material_pessoal"])]
    ex.checar(not desancoradas, "linhas do material pessoal ancoradas na raiz no exclude (/scripts/, não scripts/)",
              f"sem âncora: {desancoradas}", "prefixe essas linhas com / em .git/info/exclude")
    linhas = [l.lstrip("/") for l in brutas]
    faltam = [m for m in CONFIG["material_pessoal"] if m not in linhas and m.rstrip("/") not in linhas]
    ex.checar(not faltam, "material pessoal listado em .git/info/exclude", f"faltam: {faltam}",
              "acrescente essas linhas a .git/info/exclude (com / no começo)")
    rastreados = git("ls-files", "--", *CONFIG["material_pessoal"]).stdout.strip()
    ex.checar(not rastreados, "nenhum arquivo pessoal rastreado pelo Git", rastreados,
              "git rm --cached <arquivo> e confira o exclude")
    excluidos = [m for m in CONFIG["versionados_obrigatorios"] if m in linhas or m.rstrip("/") in linhas]
    ex.checar(not excluidos, "os arquivos que o enunciado manda versionar não estão no exclude",
              f"no exclude: {excluidos}", "tire essas linhas de .git/info/exclude")
    if not com_gitignore:
        return
    gitignore = raiz() / ".gitignore"
    texto = gitignore.read_text(encoding="utf-8") if gitignore.exists() else ""
    ex.checar(re.search(r"(?m)^\.testes/?\s*$", texto), ".testes/ está no .gitignore", "",
              "acrescente a linha .testes/ ao .gitignore")


def arquivos_em(pasta: str, ref: str | None = None) -> list[str]:
    """Arquivos de uma pasta: do diretório de trabalho ou de uma tag/commit."""
    if ref:
        return git("ls-tree", "-r", "--name-only", ref, "--", pasta).stdout.split()
    base = raiz() / pasta
    return sorted(p.relative_to(raiz()).as_posix() for p in base.rglob("*")
                  if p.is_file() and "__pycache__" not in p.parts) if base.exists() else []


def procurar(padrao: str, pasta: str, ref: str | None = None) -> list[str]:
    """Equivalente a `grep -rnE padrao pasta/`, no diretório de trabalho ou numa tag."""
    if ref:
        return git("grep", "-nE", padrao, ref, "--", pasta).stdout.strip().splitlines()
    achados, regex = [], re.compile(padrao)
    for nome in arquivos_em(pasta):
        try:
            texto = (raiz() / nome).read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        achados += [f"{nome}:{n}:{l.strip()}" for n, l in enumerate(texto.splitlines(), 1) if regex.search(l)]
    return achados


# --------------------------------------------------------------------------- #
# Markdown (README, ADRs, planos): checar conteúdo, não só existência          #
# --------------------------------------------------------------------------- #


def normalizar(texto: str) -> str:
    sem_acento = "".join(c for c in unicodedata.normalize("NFD", texto) if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", sem_acento).strip().casefold()


def secoes_markdown(texto: str) -> dict[str, str]:
    """{título normalizado: corpo da seção (até o próximo título de nível igual ou menor)}."""
    secoes: dict[str, str] = {}
    # Blocos de código viram espaços do MESMO tamanho: '#' dentro deles não é título e
    # as posições continuam batendo com `texto` (trocar o bloco por linhas vazias
    # encurtava o texto e deslocava todas as seções que vinham depois dele).
    sem_codigo = re.sub(r"(`{3,}).*?\1", lambda m: re.sub(r"[^\n]", " ", m.group(0)), texto, flags=re.S)
    titulos = [(m.start(), len(m.group(1)), m.group(2)) for m in re.finditer(r"(?m)^(#{1,6}) +(.+?)\s*$", sem_codigo)]
    for i, (pos, nivel, titulo) in enumerate(titulos):
        fim = next((p for p, n, _ in titulos[i + 1:] if n <= nivel), len(texto))
        secoes[normalizar(titulo)] = texto[pos:fim]
    return secoes


def secao(texto: str, nome: str) -> str | None:
    """Corpo da primeira seção cujo título contém `nome` (sem diferenciar acento e caixa)."""
    alvo = normalizar(nome)
    return next((corpo for titulo, corpo in secoes_markdown(texto).items() if alvo in titulo), None)


def checar_entregaveis_sem_vocabulario_pessoal(ex: Execucao) -> None:
    """Arquivos da entrega não citam etapas do PLANO.md, o EXERCICIO.md nem 'o usuário' como autor das decisões.

    PLANO.md, NOTAS.md e as sessões de estudo ficam fora do Git: quem lê a entrega
    nunca os viu, e o autor do que é entregue é o aluno. Chamada no etapa_1, roda em
    toda regressão. 'Usuário' no sentido de usuário final continua permitido.
    """
    rastreados = set(git("ls-files").stdout.split())
    novos = set(git("ls-files", "--others", "--exclude-standard").stdout.split())
    protegidas = tuple(f"{p.rstrip('/')}/" for p in CONFIG["pastas_intocaveis"])
    isentos = set(CONFIG["versionados_obrigatorios"])
    pastas_isentas = tuple(CONFIG["isentos_vocabulario"])
    arquivos = [a for a in sorted(rastreados | novos)
                if a not in isentos and not a.startswith(pastas_isentas) and not a.startswith(protegidas) and not a.endswith((".png", ".jpg", ".csv", ".json", ".jsonl", ".lock"))]
    padrao = re.compile(r"\bEtapas?\s+\d|(escolha|decis[aã]o|aceit[oa]|pedido)\s+(do|pelo)\s+usu[aá]rio"
                        r"|PLANO\.md|NOTAS\.md|EXERCICIO\.md", re.I)
    achados = []
    for nome in arquivos:
        arquivo = raiz() / nome
        try:
            linhas = arquivo.read_text(encoding="utf-8").splitlines()
        except (UnicodeDecodeError, OSError):
            continue
        achados += [f"{nome}:{n}: {l.strip()[:100]}" for n, l in enumerate(linhas, 1) if padrao.search(l)]
    ex.checar(not achados, "entregáveis sem referência a etapas do plano pessoal nem a 'o usuário' como autor",
              "\n".join(achados[:10]), "reescreva citando o próprio material entregue (ADR, revisão do plano, tag)")


# --------------------------------------------------------------------------- #
# ADAPTAR: daqui para baixo entram os helpers específicos do desafio           #
# (clientes do contrato, controle dos modos de falha, execução do validador    #
# oficial, verificações reutilizadas por validar_etapas.py e avaliador.py).    #
# --------------------------------------------------------------------------- #
