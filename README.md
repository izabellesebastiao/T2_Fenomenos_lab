# T2 Fenômenos — Raio Crítico de Isolamento

Protótipo Streamlit de laboratório ativo de transferência de calor: explora o paradoxo do raio crítico de isolamento em geometria cilíndrica.

## Requisitos

- Python 3.14+ ([python.org](https://www.python.org))
- [uv](https://docs.astral.sh/uv/)

## Como rodar

```bash
make init   # instala dependências (uv sync)
make dev    # streamlit run main.py
```

Ou diretamente:

```bash
uv sync
streamlit run main.py
```

Abra o navegador no endereço informado pelo Streamlit (geralmente **http://localhost:8501**).

## Conteúdos abordados

- Resistência térmica em geometria cilíndrica (condução + convecção)
- Raio crítico de isolamento (r_crit = k/h)
- Efeito da espessura do isolante no fluxo de calor dissipado
