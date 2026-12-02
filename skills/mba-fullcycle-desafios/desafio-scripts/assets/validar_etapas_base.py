"""Validação por etapa do PLANO.md do desafio <<NOME DO DESAFIO>>.

Sem argumentos: roda de novo as etapas já concluídas (regressão) e a próxima.
Progresso em .testes/progresso.json. Só biblioteca padrão.

BASE GENÉRICA: copie para scripts/validar_etapas.py e preencha ETAPAS com todas as
etapas do PLANO.md. Os métodos etapa_N são escritos um de cada vez, ao começar
cada etapa; uma etapa sem método reprova com um aviso claro.
"""

from __future__ import annotations

import argparse

import comum
from comum import Execucao

# ADAPTAR: {número: (título, o que a etapa prova)} — uma entrada por etapa do PLANO.md.
ETAPAS: dict[int, tuple[str, str]] = {
    0: ("Entender o contrato", "fatos do starter que o plano manda conhecer"),
    1: ("Setup", "clone pronto, material pessoal fora do Git, starter intacto"),
}

# ADAPTAR: etapas cuja verificação só vale num estado passageiro do projeto (ex.:
# diagnóstico da versão original). Não entram na regressão automática; rodam só
# com --etapa N.
SEM_REGRESSAO: set[int] = {0}


class Validador:
    def __init__(self, ex: Execucao, gerenciar: bool):
        self.ex = ex
        self.gerenciar = gerenciar

    def etapa_0(self) -> None:
        # ADAPTAR: fatos do starter que a Etapa 0 manda conhecer, lidos dos arquivos locais.
        comum.checar_starter_intacto(self.ex)

    def etapa_1(self) -> None:
        comum.checar_material_pessoal(self.ex)
        comum.checar_starter_intacto(self.ex)
        # Roda em toda regressão: entregáveis não citam etapas do plano nem "o usuário".
        comum.checar_entregaveis_sem_vocabulario_pessoal(self.ex)
        # ADAPTAR: ferramentas instaladas, dependências travadas, ambiente no ar.


def escolher(args: argparse.Namespace, concluidas: list[int]) -> list[int]:
    todas = sorted(ETAPAS)
    if args.etapa is not None:
        return [args.etapa]
    if args.de is not None or args.ate is not None:
        return [n for n in todas if (args.de or 0) <= n <= (args.ate if args.ate is not None else todas[-1])]
    proxima = next((n for n in todas if n not in concluidas), None)
    regressao = [n for n in todas if n in concluidas and n not in SEM_REGRESSAO]
    return regressao + ([proxima] if proxima is not None else [])


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--etapa", type=int, help="roda só esta etapa")
    ap.add_argument("--de", type=int, help="primeira etapa do intervalo")
    ap.add_argument("--ate", type=int, help="última etapa do intervalo")
    ap.add_argument("--gerenciar", action="store_true",
                    help="o script sobe, reinicia e derruba o que a etapa precisar")
    ap.add_argument("--sem-pausa", action="store_true", help="não pergunta antes de cada etapa")
    ap.add_argument("--parar-na-falha", action="store_true", help="encerra na primeira verificação que falhar")
    ap.add_argument("--zerar-progresso", action="store_true", help="apaga o progresso gravado e sai")
    args = ap.parse_args()

    if args.etapa is not None and args.etapa not in ETAPAS:
        ap.error(f"etapa {args.etapa} não existe (válidas: {min(ETAPAS)} a {max(ETAPAS)})")

    progresso = comum.carregar_progresso()
    if args.zerar_progresso:
        comum.salvar_progresso({"concluidas": []})
        print("Progresso zerado.")
        return

    ex = Execucao(pausar=not args.sem_pausa, parar_na_falha=args.parar_na_falha)
    validador = Validador(ex, args.gerenciar)

    def fluxo() -> None:
        ex.titulo("Validação por etapa")
        for n in escolher(args, progresso["concluidas"]):
            titulo, descricao = ETAPAS[n]
            rotulo = f"Etapa {n}"
            if not ex.secao(rotulo, titulo, descricao):
                continue
            metodo = getattr(validador, f"etapa_{n}", None)
            if metodo is None:
                ex.checar(False, f"a etapa {n} tem validação", "o método etapa_%d ainda não foi escrito" % n,
                          f"peça a validação da etapa {n} (skill desafio-scripts) antes de implementá-la")
                continue
            try:
                metodo()
            except comum.Sair:
                raise
            except Exception as e:  # um defeito do script não pode parecer sucesso
                ex.erro(f"a validação da etapa {n} quebrou", e)
            if ex.falhas_do_grupo(rotulo) == 0 and n not in progresso["concluidas"]:
                if ex.perguntar(f"Etapa {n} passou. Marcar como concluída? [S/n]", "s").lower() != "n":
                    progresso["concluidas"] = sorted(set(progresso["concluidas"]) | {n})
                    comum.salvar_progresso(progresso)
            ex.apos_secao()

    comum.executar_principal(fluxo, ex)


if __name__ == "__main__":
    main()
