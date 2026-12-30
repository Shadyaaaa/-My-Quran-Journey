#!/bin/sh
# Installs Open Higgsfield v0.1.2 outside the project (first run only) and starts it on this machine.
set -eu
DIR="${OH_DIR:-$HOME/Open-Higgsfield}"
COMMIT=6f5c753d4f740fb81f98de7092d2922c468866bf
URL=http://127.0.0.1:8787
up() { curl -fsSL --noproxy '*' -m 3 -o /dev/null "$URL" 2>/dev/null; }
up && { echo "Already running at $URL"; exit 0; }
[ -d "$DIR/.git" ] || git clone -q --depth 1 --branch v0.1.2 https://github.com/synvia-corp/Open-Higgsfield "$DIR"
cd "$DIR"
[ "$(git rev-parse HEAD)" = "$COMMIT" ] || { echo "Unexpected version in $DIR; expected $COMMIT" >&2; exit 1; }
[ -d .venv ] || python3 -m venv .venv
.venv/bin/python -m pip install -q --disable-pip-version-check -r requirements.txt
# The placeholder is not a key: in a cloud session the network proxy puts the saved one in its place.
HOST=127.0.0.1 PORT=8787 VIDEOROUTER_API_KEY="${VIDEOROUTER_API_KEY:-placeholder}" \
  nohup .venv/bin/python app.py >"$DIR/app.log" 2>&1 &
for _ in 1 2 3 4 5 6 7 8 9 10; do sleep 1; up && { echo "Running at $URL"; exit 0; }; done
echo "Did not start:" >&2; tail -5 "$DIR/app.log" >&2; exit 1
