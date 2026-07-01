from pathlib import Path

import streamlit as st
from jinja2 import Environment, FileSystemLoader

BASE_DIR = Path(__file__).parent.parent
TEMPLATES_DIR = BASE_DIR / "templates" / "fase1"
STATIC_DIR = BASE_DIR / "static" / "fase1"
env = Environment(loader=FileSystemLoader(TEMPLATES_DIR), autoescape=False)


def _read(*relative_path: str) -> str:
    return STATIC_DIR.joinpath(*relative_path).read_text(encoding="utf-8")


HTML = env.get_template("page.html").render(
    styles_css=_read("css", "styles.css"),
    nextphase_js=_read("js", "nextphase.js"),
    wall_js=_read("js", "wall.js"),
    app_js=_read("js", "app.js"),
)

st.iframe(HTML, height=900)
