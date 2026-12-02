"""Funções auxiliares de verificação para os cadernos Jupyter de pandas.

Usado a partir dos cadernos em cadernos/ para corrigir respostas por nível
(Aquecimento, Treino, Desafio, Chefe final) ou o caderno completo sem
revelar as soluções.
"""

import hashlib
from collections.abc import Mapping

CADERNOS: dict[str, dict[str, tuple[str, dict[str, str]]]] = {
    "pandas01": {
        "aquecimento": (
            "Aquecimento",
            {
                "linhas": "34524e89",
                "colunas": "e218e173",
                "primeiro_produto": "bbc88b31",
                "num_produtos": "4c7a18c8",
            },
        ),
        "treino": (
            "Treino",
            {
                "total_quantidade": "4144d1da",
                "preco_medio": "31f56625",
                "faturacao": "40aee1ec",
                "maior_total": "57eb3a49",
            },
        ),
        "desafio": (
            "Desafio",
            {
                "mais_vendido": "4a71b8ca",
                "n_pao": "b40b02b4",
                "primeiros": "cc33a160",
                "iva_total": "acd319a0",
            },
        ),
        "chefe": (
            "Chefe final",
            {
                "produto_mais_caro": "61cf8a25",
                "linha_qtd_max": "70142f66",
                "n_dias": "990e476d",
                "resumo": "7a19649f",
            },
        ),
    },
    "pandas02": {
        "aquecimento": (
            "Aquecimento",
            {
                "n_pao": "b40b02b4",
                "n_caros": "5d8c0366",
                "soma_leite": "3f03a4ab",
                "n_qtd4": "892f272e",
            },
        ),
        "treino": (
            "Treino",
            {
                "n_grandes": "5d991bbe",
                "precos_topo": "aa2c5b4d",
                "n_bebidas": "b11879a8",
                "n_nao_pao": "22b2f176",
            },
        ),
        "desafio": (
            "Desafio",
            {
                "n_total_10": "6e299a45",
                "produto_maiusculas": "c0cf58bd",
                "primeira_data": "342b4788",
                "n_fev": "175e9e2d",
            },
        ),
        "chefe": (
            "Chefe final",
            {
                "fat_pao": "a73a4744",
                "produto_maior_linha": "61cf8a25",
                "n_ou": "1287f4da",
                "resumo": "4412bf68",
            },
        ),
    },
    "pandas05": {
        "aquecimento": (
            "Aquecimento",
            {
                "n_clientes": "5656e9ef",
                "n_cidades": "2ce6ddc8",
                "n_categorias": "2ce6ddc8",
                "n_produtos_vendidos": "4c7a18c8",
            },
        ),
        "treino": (
            "Treino",
            {
                "qtd_leite": "3f03a4ab",
                "linhas_por_dia_max": "8ce5af29",
                "faturacao_total": "40aee1ec",
                "cliente_top": "211fab22",
            },
        ),
        "desafio": (
            "Desafio",
            {
                "linhas_com_cidade": "34524e89",
                "cidade_top": "0e1049d4",
                "qtd_padaria": "e232b03a",
                "clientes_sem_fevereiro": "8ce5af29",
            },
        ),
        "chefe": (
            "Chefe final",
            {
                "cidades_acima_3000": "743da23f",
                "ticket_medio": "e710dd44",
                "categoria_top": "4e88d25e",
                "resumo": "96a9451f",
            },
        ),
    },
    "pandas06": {
        "aquecimento": (
            "Aquecimento",
            {
                "n_linhas": "4fde6b87",
                "n_em_falta": "70142f66",
                "n_duplicados": "70142f66",
                "precos_sao_numeros": "97cdbdc7",
            },
        ),
        "treino": (
            "Treino",
            {
                "linhas_com_produto": "9444a850",
                "n_produtos_limpos": "2ce6ddc8",
                "sem_duplicados": "c23f7da7",
                "soma_precos": "be71ec10",
            },
        ),
        "desafio": (
            "Desafio",
            {
                "datas_diferentes": "5e56ceb6",
                "quantidade_total": "60fa983c",
                "precos_negativos": "e8dc057d",
                "linhas_validas": "b85ab32e",
            },
        ),
        "chefe": (
            "Chefe final",
            {
                "duplicados_vendas": "9099f292",
                "vendas_sem_duplicados": "dbb6fdc4",
                "faturacao_limpa": "828ea6f8",
                "resumo": "17b9b7f0",
            },
        ),
    },
}


def _norm(v: object) -> object:
    """Normaliza valores Python, NumPy ou pandas antes do cálculo do código."""
    try:
        import numpy as np

        if isinstance(v, np.generic):
            v = v.item()
    except ImportError:
        pass
    if isinstance(v, bool):
        return v
    if isinstance(v, int | float):
        return round(float(v), 2)
    if isinstance(v, list | tuple):
        return [_norm(x) for x in v]
    if isinstance(v, dict):
        return {str(k): _norm(x) for k, x in sorted(v.items(), key=lambda kv: str(kv[0]))}
    tolist = getattr(v, "tolist", None)
    if callable(tolist):
        return _norm(tolist())
    return v


def _codigo(v: object) -> str:
    """Devolve o código curto SHA-1 (8 hex) do valor normalizado."""
    return hashlib.sha1(repr(_norm(v)).encode("utf-8")).hexdigest()[:8]


def check(
    esperado: Mapping[str, str],
    variaveis: Mapping[str, object],
    titulo: str | None = None,
    final: bool = False,
) -> tuple[int, int]:
    """Verifica um conjunto de variáveis contra os códigos esperados e imprime o feedback."""
    if titulo:
        print(f"=== {titulo} ===")
    certas = 0
    for nome, codigo in esperado.items():
        valor = variaveis.get(nome)
        if valor is None:
            print(f"  ○ por fazer: {nome}")
        elif _codigo(valor) == codigo:
            print(f"  ✓ certo:     {nome}")
            certas += 1
        else:
            atual = repr(_norm(valor))[:60]
            print(f"  ✕ errado:    {nome}  (valor atual: {atual})")
    total = len(esperado)
    print()
    if final:
        print(f"Total: {certas} de {total} certas.")
        if certas == total:
            print("Caderno completo! Faz um commit com o teu trabalho e segue para a etapa seguinte na app.")
    else:
        etiqueta = f"{titulo}: " if titulo else ""
        if certas == total:
            print(f"{etiqueta}{certas}/{total} certas ✓ — nível concluído! Avança para o próximo.")
        elif certas > 0:
            print(f"{etiqueta}{certas}/{total} certas — quase lá! Revê os itens por fazer ou errados.")
        else:
            print(f"{etiqueta}0/{total} certas — substitui cada None acima e volta a executar.")
    return certas, total


def check_nivel(caderno: str, nivel: str, variaveis: Mapping[str, object]) -> tuple[int, int]:
    """Verifica apenas as 4 tarefas de um nível específico de um caderno."""
    if caderno not in CADERNOS or nivel not in CADERNOS[caderno]:
        raise KeyError(f"Nível desconhecido: {caderno}/{nivel}")
    titulo, esperado = CADERNOS[caderno][nivel]
    return check(esperado, variaveis, titulo=titulo)
