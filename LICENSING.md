# Dual-Track Licensing & Attributions / 双轨开源许可与署名声明

This repository (`antigravity-gemini-pet`) uses a **dual-track licensing model** separating the Antigravity adapter code from third-party visual and character assets.

本仓库（`antigravity-gemini-pet`）采用**代码与素材分离的双轨许可机制**：

---

## 1. Adapter Code — MIT License (`LICENSE`)

The root [`LICENSE`](LICENSE) (MIT License) applies **ONLY** to the Antigravity integration code, plugin manifests, and documentation:

根目录 [`LICENSE`](LICENSE)（MIT 协议）**仅适用于**以下适配层代码、插件清单与文档：

- `scripts/`
- `skills/`
- `plugin.json`, `hooks.json`, `package.json`, `.gitignore`
- `README.md`, `LICENSING.md`

---

## 2. Explicit Exclusion for Visual & Character Assets — CC BY-NC-SA 4.0 (Non-Commercial ONLY)

The MIT License in [`LICENSE`](LICENSE) **DOES NOT APPLY** to any character artwork, icon, preview banner, animation frame showcase, or character persona/dialogue assets derived from **`thiuain/dsh-pet-gemini-v3`**, including:

根目录 [`LICENSE`](LICENSE) 中的 **MIT 协议绝对不适用于**源自 **`thiuain/dsh-pet-gemini-v3`** 的任何角色立绘、图标、宣传图、动画截图拼图及角色人设/台词文案，包括：

- `assets/logo.png`
- `docs/images/character.png`
- `docs/images/hero-banner.png`
- `docs/images/showcase-animations.png`
- Character persona prompts and dialogue strings inside `assets/default-config.jsonc`

All such excluded assets remain credited to **`thiuain`** ([`thiuain/dsh-pet-gemini-v3`](https://github.com/thiuain/dsh-pet-gemini-v3)) and are governed strictly by **CC BY-NC-SA 4.0** (https://creativecommons.org/licenses/by-nc-sa/4.0/) — **Attribution Required · Strictly Non-Commercial (严禁商用) · ShareAlike (相同方式共享)**.

The 69 `.webm` animation files are **not bundled** in this repository; users obtain them directly from [`thiuain/dsh-pet-gemini-v3`](https://github.com/thiuain/dsh-pet-gemini-v3) under its upstream terms.

---

## 3. Upstream Attributions / 上游致谢

1. **`PC2005-cloud/dsh-pet`** (https://github.com/PC2005-cloud/dsh-pet) — `Copyright (c) 2026 PC2005-cloud`. Desktop pet runtime engine, physics, state machine, and Electron helper (code: MIT License). No DeepSeek blue-maid visual assets are included in this repository.
2. **`thiuain/dsh-pet-gemini-v3`** (https://github.com/thiuain/dsh-pet-gemini-v3) — `Copyright (c) 2026 thiuain`. Gemini catgirl 1.8-head Q-style character art, 69 VP9-Alpha `.webm` animations, and sandbox persona/dialogue config (assets: CC BY-NC-SA 4.0, non-commercial only).
3. **`deepseek-ai/DeepSeek-Harness`** (https://github.com/deepseek-ai/deepseek-harness) — original plugin ecosystem that inspired the `dsh-pet` plugin architecture.

---

## 4. Trademark Disclaimer / 商标与免责声明

`Gemini` and `Google Antigravity` are trademarks of Google LLC. This project is an unofficial, non-commercial community fan adaptation with no affiliation with or endorsement by Google LLC. If any rights holder believes any content is inappropriate, please open a GitHub Issue and we will address or remove it promptly.
