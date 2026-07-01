import streamlit as st

st.title("🛰️ MISSÃO CONCLUÍDA")
st.success(
    "Sistema de controle térmico restaurado. Todos os módulos operam dentro dos limites de segurança."
)

st.divider()

st.subheader("Sistemas recuperados")
sistemas = [
    "Blindagem térmica reconstruída",
    "Tanque criogênico estabilizado",
    "Núcleo energético resfriado",
    "Cabo elétrico protegido",
    "Radiadores otimizados",
]
for sistema in sistemas:
    st.markdown(f"✅ {sistema}")

st.divider()

st.subheader("Conceitos aplicados")
conceitos = [
    "Mecanismos de transferência de calor",
    "Lei de Fourier",
    "Resistência térmica",
    "Condução em paredes planas",
    "Sistemas cilíndricos e esféricos",
    "Equação da difusão de calor",
    "Geração interna de calor",
    "Efeito Joule",
    "Superfícies estendidas e aletas",
    "Raio crítico de isolamento",
]
cols = st.columns(2)
for i, conceito in enumerate(conceitos):
    with cols[i % 2]:
        st.markdown(f"• {conceito}")

st.divider()

st.subheader("Conclusão da missão")
st.markdown(
    "A nave EXO-01 permanece operacional. As decisões tomadas demonstraram como os "
    "princípios de transferência de calor são fundamentais para projetar sistemas "
    "seguros e eficientes em ambientes extremos.\n\n"
    "O controle térmico da missão foi concluído com sucesso."
)
