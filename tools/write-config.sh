#!/bin/sh
# Render static-site build step: writes the Explore/Fact check backend URL into config.js (keeps the committed value if HS_API_URL is unset).
if [ -n "${HS_API_URL:-}" ]; then
  printf '%s\n' '// Generated at build time from HS_API_URL.' "window.HS_API_URL = \"${HS_API_URL}\";" > config.js
fi
cat config.js
