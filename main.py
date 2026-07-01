import streamlit as st

st.set_page_config(
    page_title="ThermoFluid Lab",
    page_icon="🛰️",
    layout="wide",
    initial_sidebar_state="expanded",
)

PHASES = [
    {
        "page": "app/fase1.py",
        "title": "Fase 1 — Blindagem Térmica",
        "icon": "🛡️",
    },
    {
        "page": "app/fase2.py",
        "title": "Fase 2 — Tanque Criogênico",
        "icon": "🧊",
    },
    {
        "page": "app/fase3.py",
        "title": "Fase 3 — Núcleo Energético",
        "icon": "🔥",
    },
    {
        "page": "app/fase4.py",
        "title": "Fase 4 — Raio Crítico",
        "icon": "🛰️",
    },
    {
        "page": "app/fase5.py",
        "title": "Fase 5 — Radiadores",
        "icon": "📡",
    },
    {
        "page": "app/fase_end.py",
        "title": "Relatório Final",
        "icon": "📋",
    },
]


# Bridge: phase widgets run inside sandboxed components.html iframes and can't
# call st.switch_page directly. When a phase's "avançar" button is enabled and
# clicked, its JS posts a message to the top window; this script (which runs
# in the main Streamlit DOM, not an iframe) catches it and reflects the target
# page into a query param, which we read below on the resulting rerun.
st.html(
    """
    <script>
    window.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'thermo-advance' && event.data.page) {
            const url = new URL(window.parent.location.href);
            url.searchParams.set('advance', event.data.page);
            window.parent.location.href = url.toString();
        }
    });
    </script>
    """,
    unsafe_allow_javascript=True,
)

home_page = st.Page("app/intro.py", title="Início", icon="🏠", default=True)
phase_pages = [
    st.Page(phase["page"], title=phase["title"], icon=phase["icon"]) for phase in PHASES
]

pg = st.navigation([home_page, *phase_pages])

advance_to = st.query_params.get("advance")
if advance_to:
    st.query_params.clear()
    matching = [phase for phase in PHASES if phase["page"] == advance_to]
    if matching:
        st.switch_page(matching[0]["page"])

pg.run()
