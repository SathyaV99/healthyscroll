#!/bin/sh
# Render static-site build step: writes the Explore/Fact check backend URL into config.js.
printf '%s\n' '// Generated at build time from HS_API_URL.' "window.HS_API_URL = \"${HS_API_URL:-}\";" > config.js
echo "config.js -> ${HS_API_URL:-<empty: Explore and Fact check disabled>}"
