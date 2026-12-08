"""Reproduz, passo a passo, o fluxo do avaliador descrito no enunciado do desafio <<NOME DO DESAFIO>>.

Use antes de entregar. Só biblioteca padrão.

BASE GENÉRICA: copie para scripts/avaliador.py e escreva um passo para cada item
do "Fluxo do avaliador" do PLANO.md, na ordem em que o corretor agiria.

Rode-o como o corretor rodaria: num clone novo do repositório entregue (do remoto,
numa pasta vazia, fora do clone de trabalho), lendo endereços, credenciais e
comandos do README do clone, e não do CONFIG. É o que pega o que só existe na
máquina de trabalho (arquivo fora do commit, volume antigo, variável de ambiente).
"""

from __future__ import annotations

import argparse
from typing import Callable

import comum
from comum import Execucao


def passos(ex: Execucao, gerenciar: bool) -> list[tuple[str, str, Callable[[], None]]]:
    """ADAPTAR: [(título, o que o avaliador espera, função que verifica)]."""

    def arquivos_protegidos() -> None:
        comum.checar_starter_intacto(ex)

    return [
        ("Arquivos protegidos", "as pastas proibidas são as do starter", arquivos_protegidos),
    ]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--gerenciar", action="store_true",
                    help="o script sobe, reinicia e derruba o que o fluxo precisar")
    ap.add_argument("--sem-pausa", action="store_true", help="não pergunta antes de cada passo")
    ap.add_argument("--parar-na-falha", action="store_true", help="encerra na primeira verificação que falhar")
    args = ap.parse_args()

    ex = Execucao(pausar=not args.sem_pausa, parar_na_falha=args.parar_na_falha)

    def fluxo() -> None:
        ex.titulo("Fluxo do avaliador")
        for i, (titulo, esperado, verificar) in enumerate(passos(ex, args.gerenciar), 1):
            if not ex.secao(f"Passo {i}", titulo, esperado):
                continue
            try:
                verificar()
            except comum.Sair:
                raise
            except Exception as e:
                ex.erro(f"o passo {i} quebrou", e)
            ex.apos_secao()

    comum.executar_principal(fluxo, ex)


if __name__ == "__main__":
    main()
