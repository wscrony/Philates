"""Display the academy website in Streamlit Community Cloud."""

import streamlit as st

st.set_page_config(
    page_title="로즈 필라테스 아카데미 | Rose Pilates Academy",
    page_icon="🌹",
    layout="wide",
)

# Keep the site's sticky navigation and mobile layout relative to the viewport.
st.html("""
    <style>
        [data-testid="stHeader"] { display: none; }
        [data-testid="stMainBlockContainer"] { padding: 0; max-width: none; }
        iframe[title="st.iframe"] {
            display: block;
            width: 100%;
            height: 100dvh;
            border: 0;
        }
    </style>
    """)
# Resolve from the app's base URL, including the prefix added by Community Cloud.
guide = st.query_params.get("guide")
target = "senior.html?v=4" if guide == "senior" else "index.html?v=4"
# Open the selected exercise at the chair setup and safety notes, with playback paused.
if guide in ("heels", "knee", "march"):
    target = f"senior.html?v=4&amp;move={guide}#chair"
st.iframe(
    f'<meta http-equiv="refresh" content="0;url=./app/static/{target}">',
    height="stretch",
)
