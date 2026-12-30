---
name: open-higgsfield
description: Make AI pictures, videos, speech and music with the free Open Higgsfield app and the user's own VideoRouter key. Use when the user asks for an AI video or picture, to animate a photo, or names Open Higgsfield. Not the official Higgsfield service.
---

# Open Higgsfield

The app (https://github.com/synvia-corp/Open-Higgsfield, MIT) is free. Each generation is billed to the user's VideoRouter key.

1. Run `start.sh` in this folder. The first run installs the app in `~/Open-Higgsfield`, outside the project.
2. Prefix every command so it reaches the app and keeps the spending limit:
   `NO_PROXY=127.0.0.1 no_proxy=127.0.0.1 OH_MAX_COST_USD=1 python3 ~/Open-Higgsfield/oh.py ...`
3. Compare models and prices with `models --kind video` or `models --kind image` (free, no key needed).
4. Tell the user the model, the length and the cost, and wait for a yes before each paid generation. Raise the $1 limit only if they ask.
5. Generate, then send the user the file:
   - `video "WORDS" --model ID --duration 5 --out DIR -y`
   - `image "WORDS" --model ID --out DIR`
   - Animate a photo: add `--image photo.png` to `video`. Other commands: `--help`.
   - Exit code 3 means still running: check it with `status ID`. Do not start it again, or it is billed twice.

## Key

If it asks for a key, answers 401 or 403, or says "Could not reach VideoRouter", the key for `videorouter.sh` is missing. In a cloud session, use the `request_credential` tool (host `videorouter.sh`, bearer). On the user's own computer, they paste it into the app's Settings at http://127.0.0.1:8787. Never ask for a key in chat, and never write one to a file in this repo, which is public.

## Limits

- The app has no login: keep it on 127.0.0.1.
- Do not upload photos or voices of children, or of anyone who has not agreed.
