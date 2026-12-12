---
name: gemini-pet
description: Control the standalone Antigravity Gemini catgirl desktop pet (小猫娘): start/stop/status, check live Antigravity remaining quota with 6-tier star-jar animations, play any catgirl animation, show custom speech bubbles, or open the unified pet settings center.
---

# 小猫娘 (gemini-pet) Plugin Control

Run `node "C:\Users\DARLINGYI\.gemini\config\plugins\gemini-pet\scripts\hook.mjs"` (or `node ./scripts/hook.mjs` from the plugin directory) with one of these subcommands:

- `start` — Start the `小猫娘` host daemon (auto-starts on Antigravity `SessionStart`).
- `stop` — Gracefully shut down the `小猫娘` host and close the desktop window.
- `status` — Print JSON with `{ running, name, pid, port, settingsUrl }`.
- `settings` — Print the authenticated local settings center URL.
- `balance` (or `quota`) — Trigger live Antigravity remaining quota refresh (Gemini + Claude % & reset countdown + 6-tier star-jar animation `余额-星罐满溢`..`余额-星罐空空`).
- `anim <动画名>` — Play any Gemini catgirl animation (e.g. `点击-比双耶Wink`, `玩耍-轻快摇摆宅舞`, `吃什么-抱杯嗦珍珠奶茶`, `彩蛋-投喂小鱼干`, `工作-雀跃双耶庆祝`).
- `say <气泡文案>` — Display a speech bubble above the pet.
