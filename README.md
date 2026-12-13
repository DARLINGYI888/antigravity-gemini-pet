<div align="center">

<img src="docs/images/hero-banner.png" alt="antigravity-gemini-pet Banner" width="100%" />

<br />

# 🐱 antigravity-gemini-pet · 小猫娘

**Google Antigravity 专属紫粉渐变异色瞳小猫娘桌面宠物插件**

*A standalone Google Antigravity desktop pet plugin featuring a Gemini catgirl with 69 transparent animations, live Antigravity remaining quota (6-tier star-jar), native `WorkStatusStore` hooks, and an all-in-one Settings Center.*

<p>
  <a href="https://github.com/DARLINGYI888/antigravity-gemini-pet/blob/main/LICENSE"><img src="https://img.shields.io/badge/Code-MIT-a855f7?style=flat-square" alt="Code License: MIT" /></a>
  <a href="https://github.com/DARLINGYI888/antigravity-gemini-pet/blob/main/LICENSING.md"><img src="https://img.shields.io/badge/Assets-CC%20BY--NC--SA%204.0-f97316?style=flat-square" alt="Assets License: CC BY-NC-SA 4.0" /></a>
  <img src="https://img.shields.io/badge/Node.js-%3E%3D22.12.0-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js >= 22.12.0" />
  <img src="https://img.shields.io/badge/Antigravity-Native%20Plugin-ec4899?style=flat-square" alt="Antigravity Native Plugin" />
  <img src="https://img.shields.io/badge/Animations-69%20WebM%20Alpha-6366f1?style=flat-square" alt="69 Animations" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-0ea5e9?style=flat-square" alt="Platform" />
</p>

<p>
  <a href="#-视觉与界面预览">界面预览</a> ·
  <a href="#-核心特性">核心特性</a> ·
  <a href="#-架构原理">架构原理</a> ·
  <a href="#-安装与上手">安装指南</a> ·
  <a href="#-命令行与-agent-skill">命令与 Skill</a> ·
  <a href="#-姐妹项目对比">姐妹项目</a> ·
  <a href="#-常见问题">常见问题</a>
</p>

</div>

---

## 🖼️ 视觉与界面预览

### 1. 小猫娘角色与 69 套透明通道动画精选

<p align="center">
  <img src="docs/images/showcase-animations.png" alt="小猫娘 69 套透明通道动画精选" width="100%" />
</p>

<details>
<summary>🎨 查看小猫娘完整立绘与内置动画分类清单</summary>

<br />

<p align="center">
  <img src="docs/images/character.png" alt="小猫娘角色立绘" width="280" />
</p>

| 分类 | 代表动画 | 说明 |
| --- | --- | --- |
| **待机 / 移动** | `待机-猫耳雷达微颤`、`移动-猫步灵巧转身`、`移动-斜向元气猫步`、`移动-斜向优雅踱步` | 日常自动巡逻与自然呼吸待机 |
| **物理 / 互动** | `物理-后颈被拎炸毛`、`物理-撞墙头晕冒星`、`点击-比双耶Wink`、`点击-踩奶蹭蹭`、`互动-哈气炸毛扑` | 弹簧跟手拖拽、甩抛反弹、点击彩蛋 |
| **6 档星罐额度** | `余额-星罐满溢` → `星罐丰盈` → `星罐半满` → `星罐见底` → `星罐告急` → `星罐空空` | 原生联动 Antigravity 实时剩余额度 |
| **6 档工作状态** | `工作-猫耳竖直思考`、`工作-极简平板点按`、`工作-整理笔记归档`、`工作-抱毛线球等待`、`工作-雀跃双耶庆祝`、`工作-弓背哈气报错` | 实时响应 Antigravity 对话与工具执行 |
| **休闲小动作** | `小动作-追抓自己尾巴`、`小动作-照小圆镜整理发卡`、`小动作-打瞌睡惊醒`、`小动作-原地敲屏幕` | 10 组随机萌态小动作 |
| **玩耍与零食** | `玩耍-轻快摇摆宅舞`、`玩耍-专心玩魔方`、`吃什么-抱杯嗦珍珠奶茶`、`彩蛋-投喂小鱼干` | 19 组娱乐与吃零食彩蛋 |
| **四季与睡觉** | `时节-春节捧红包拜年`、`时节-圣诞戴小红帽摇铃`、`睡觉-开始 / 循环 / 起来` | 8 组节日主题 + 3 阶段睡眠系统 |

</details>

### 2. 一体化「桌宠设置」控制中心

右键桌宠点击首项 **「桌宠设置」**（或 `Ctrl + 左键`），即可在本地浏览器打开完整控制中心，顶部实时展示 **Antigravity 剩余额度**，支持一键刷新与播报到桌宠：

<table>
  <tr>
    <td width="50%">
      <strong>🐾 桌宠实例管理（支持多开）</strong><br />
      <sub>独立管理每只桌宠的名称、尺寸、显示模式、初始角落、功能开关与专属人设</sub>
      <br /><br />
      <img src="docs/images/settings-pets.png" alt="桌宠实例设置页" width="100%" />
    </td>
    <td width="50%">
      <strong>🎾 物理手感、字体与表情包</strong><br />
      <sub>实时调节重力、反弹、地面摩擦、甩抛力度、气泡字体与屏幕边界锁定</sub>
      <br /><br />
      <img src="docs/images/settings-physics.png" alt="物理与外观设置页" width="100%" />
    </td>
  </tr>
</table>

<details>
<summary>🤖 展开查看「AI 对话与碎碎念」设置界面截图</summary>
<br />
<img src="docs/images/settings-ai.png" alt="AI 对话与碎碎念设置页" width="760" />
</details>

---

## ✨ 核心特性

- **🐱 100% 独立 Gemini 小猫娘形象**：
  - 独立数据目录（`~/.agy-gemini-pet`）、独立端口段（默认 `3090` 起扫）、独立系统托盘小猫娘图标与 Antigravity 插件图标，与蓝毛小女仆版（[`antigravity-dsh-pet`](https://github.com/DARLINGYI888/antigravity-dsh-pet)）完全隔离，**可同时双开运行、互不干扰**。
  - 内置 `assets/default-config.jsonc` 小猫娘默认配置，首次启动自动初始化，且在设置页点击「恢复默认配置」时安全重置为小猫娘配置。
- **⭐ Antigravity 实时剩余额度（6 档星罐动画）**：
  - 通过 `petApi7340.balance.register` 原生注册 `antigravity` 额度提供方，实时查询本机 Antigravity Language Server 的 `GetUserStatus` 接口。
  - 同时展示 **Gemini** 与 **Claude** 两组剩余百分比与重置倒计时（如 `最低剩余 82%｜Gemini 82%(3.2h) · Claude 100%(4.8h)`），并按**剩余最少的一组**触发对应的 6 档星罐动画（`余额-星罐满溢` → `余额-星罐空空`）。
- **⚡ 原生 `WorkStatusStore` 工作状态联动（只读不拦截）**：
  - 全部采用只读 Hook（`SessionStart` / `PreInvocation` / `PostToolUse` / `Stop`），**绝不拦截任何工具调用**，并享受内置防抖与多会话状态聚合。
- **🪟 Windows 友好生命周期**：
  - 后台宿主自动将工作目录切至 `~/.agy-gemini-pet`（不锁定插件安装目录），在 Antigravity 插件界面直接点卸载不会出现文件占用错误；检测到插件卸载或 Antigravity 关闭后自动优雅退出。
- **🤖 本地 AI 对话与定时碎碎念**：
  - 支持任意 **OpenAI 兼容** 或 **Anthropic** 接口，右键即可和小猫娘文字聊天或触发碎碎念，密钥仅保存在本机。

---

## 📊 实时额度与工作状态联动机制

### 1. Antigravity Hook → 小猫娘状态映射

| Antigravity Hook | 转发事件 | 小猫娘实时表现 | 备注 |
| --- | --- | --- | --- |
| `SessionStart` | 自动拉起宿主 + 缓存 LS 令牌 | 桌宠上线待机并自动初始化额度监控 | 防并发 `.spawn.lock` 锁，杜绝多开重影 |
| `PreInvocation` | `turn/start` | 播放 `工作-猫耳竖直思考` 与思考气泡 | 收到用户指令立即进入工作态 |
| `PostToolUse` | `tool/call` + `todo/write` | 播放 `工作-极简平板点按` / `工作-抱毛线球等待` + 简短提示（如「正在敲代码」「正在查资料」「正在跑命令」） | **只读非阻塞**，不干扰工具执行 |
| `Stop` | `turn/end (completed)` | 播放 `工作-雀跃双耶庆祝` 与收工气泡 | 任务结束自动回归日常待机 |

### 2. 架构原理

```mermaid
flowchart LR
    subgraph AGY["Google Antigravity"]
        H["Hooks\nSessionStart / PreInvocation\nPostToolUse / Stop"]
        LS["Local Language Server\nGetUserStatus RPC"]
        SK["Agent Skill\ngemini-pet"]
    end

    subgraph PLUGIN["antigravity-gemini-pet 插件"]
        HK["scripts/hook.mjs\n只读事件桥接 & CLI"]
        HOST["scripts/agy-host.mjs\n独立宿主 127.0.0.1:3090+"]
        Q["scripts/quota.mjs\nGemini & Claude 额度解析"]
        UI["scripts/settings-page.mjs\n一体化桌宠设置中心"]
        AI["scripts/ai-service.mjs\nOpenAI / Anthropic 本地代理"]
    end

    subgraph ENGINE["桌面渲染引擎"]
        CORE["dsh-pet 核心\nWorkStatusStore / Balance / Physics"]
        EL["Electron 透明小窗\n小猫娘 69 套 WebM + 系统托盘"]
    end

    H --> HK
    SK --> HK
    HK -- "HTTP + 256-bit Token" --> HOST
    LS -- "CSRF Token (本机)" --> Q
    Q --> HOST
    HOST <--> UI
    HOST <--> AI
    HOST -- "ESM Shims + ctx" --> CORE
    CORE <--> EL
```

---

## 🚀 安装与上手

### 前置要求
- **Node.js `>= 22.12.0`**
- **Google Antigravity**

### 1. 克隆插件到 Antigravity 插件目录

**Windows (PowerShell)：**
```powershell
git clone https://github.com/DARLINGYI888/antigravity-gemini-pet.git "$env:USERPROFILE\.gemini\config\plugins\gemini-pet"
cd "$env:USERPROFILE\.gemini\config\plugins\gemini-pet"
npm install
```

**macOS / Linux：**
```bash
git clone https://github.com/DARLINGYI888/antigravity-gemini-pet.git ~/.gemini/config/plugins/gemini-pet
cd ~/.gemini/config/plugins/gemini-pet
npm install
```

> 💡 **与 DSH 完全隔离**：如果本机已安装 DeepSeek Harness（`~/.dsh`），可跳过 `npm install`——首次启动时插件会自动将引擎运行时克隆到隔离目录 `~/.agy-gemini-pet/runtime/dsh-pet` 并使用独立的 `~/.agy-gemini-pet/electron-profile` 与 Windows `AppUserModelID`，绝不修改 `~/.dsh` 内文件，与 DSH 原版桌宠共存零冲突。

### 2. 获取并放置小猫娘 69 组透明动画素材
小猫娘角色形象与 69 组 `640×360` VP9-Alpha `.webm` 透明动画来自社区扩展包 **[`thiuain/dsh-pet-gemini-v3`](https://github.com/thiuain/dsh-pet-gemini-v3)**（由 `thiuain` 制作，素材采用 **CC BY-NC-SA 4.0 · 禁止商用**）。

请从 [`thiuain/dsh-pet-gemini-v3`](https://github.com/thiuain/dsh-pet-gemini-v3) 下载仓库或 Release 包，将其 `pet/gemini-animation/` 下的 69 个 `.webm` 文件**独立复制**到以下目录（请勿与 `~/.dsh/dsh-pet/pet/` 共享或保留 `gemini-config.jsonc` 在 `~/.dsh` 中，以免打开 DSH 时重复出现多只桌宠）：
```text
~/.agy-gemini-pet/dsh-pet/main-animation/webm/
```
首次启动时，插件会自动将内置的 [assets/default-config.jsonc](assets/default-config.jsonc) 复制到 `~/.agy-gemini-pet/dsh-pet/main-config.jsonc`。

### 3. 启动使用
在 Antigravity 中开启 **小猫娘 (`gemini-pet`)** 插件后，打开任意对话即可自动拉起小猫娘；也可以手动执行：
```bash
node scripts/hook.mjs start
```

---

## 🛠️ 命令行与 Agent Skill

### CLI 快捷命令

```bash
node scripts/hook.mjs start                     # 启动小猫娘后台宿主
node scripts/hook.mjs status                    # 查看运行状态、PID、端口与设置页链接
node scripts/hook.mjs settings                  # 输出带一次性鉴权 Token 的桌宠设置 URL
node scripts/hook.mjs balance                   # 立即刷新 Antigravity 剩余额度并播报星罐动画
node scripts/hook.mjs anim "点击-比双耶Wink"     # 点播任意小猫娘动画
node scripts/hook.mjs say "喵~ 今天也要元气满满！" # 在小猫娘头顶弹出自定义气泡
node scripts/hook.mjs stop                      # 优雅关闭小猫娘宿主与桌面小窗
```

### 内置 Antigravity Agent Skill
安装后，直接在 Antigravity 对话中用自然语言即可控制小猫娘：
- 「让小猫娘展示当前 Antigravity 剩余额度」
- 「打开小猫娘桌宠设置页面」
- 「让小猫娘跳一段宅舞并打个招呼」
- 「关闭 / 重启小猫娘桌宠」

---

## ⚙️ 配置、目录与环境变量

| 路径 / 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `DSH_HOME` | 独立配置、运行时、Electron Profile 与本地 AI 目录 | `~/.agy-gemini-pet` |
| `DSH_PET_INDEX` | 手动指定底层 `dsh-pet/lib/index.js` 路径 | 优先 `~/.agy-gemini-pet/runtime/dsh-pet`，缺省自动克隆隔离副本 |
| `DSH_PET_ELECTRON_PATH` | 手动指定 Electron 可执行文件路径 | 优先 `~/.agy-gemini-pet/electron`，缺省回落 `~/.dsh/electron` |
| `DSH_PET_ID` | CLI 点播动画或气泡的目标宠物 ID | `main` |
| 监听端口 | 仅监听 `127.0.0.1` 回环地址，自动顺延避让 | `3090`（最多顺延 25 个端口） |

---

## 👯 姐妹项目对比

本系列将两个角色彻底拆分为两个独立插件，端口、数据目录、系统托盘与配置完全隔离，**既可单选其一，也可同时双开同屏**：

| 对比项 | 🐱 小猫娘版（本仓库） | 🎀 蓝毛小女仆版 |
| --- | --- | --- |
| **GitHub 仓库** | [antigravity-gemini-pet](https://github.com/DARLINGYI888/antigravity-gemini-pet) | [antigravity-dsh-pet](https://github.com/DARLINGYI888/antigravity-dsh-pet) |
| **角色形象** | Gemini 紫粉渐变异色瞳小猫娘 | DeepSeek 蓝毛小女仆（鲸鱼娘） |
| **额度动画** | 6 档 **星罐** 动画（`余额-星罐满溢` → `星罐空空`） | 6 档 **钱袋** 动画（`余额-钱袋满溢` → `分文不剩`） |
| **数据目录** | `~/.agy-gemini-pet` | `~/.agy-dsh-pet` |
| **默认端口段** | `3090+` | `3080+` |
| **Antigravity 插件名** | `小猫娘` (`gemini-pet`) | `DSH Pet · 蓝毛小女仆` (`dsh-pet`) |

---

## 🔐 隐私与安全

- **仅限本机回环**：HTTP 宿主仅绑定 `127.0.0.1`，不向局域网或公网暴露端口。
- **随机高强度 Token**：每次启动生成 256-bit 随机令牌（`x-dsh-pet-token`），校验采用常量时间比较 `timingSafeEqual`，并在前端加载后立即通过 `history.replaceState` 从地址栏清除。
- **密钥纯本地存储**：本地 AI 密钥与 Antigravity 会话令牌文件均设置严格权限（`0600`），绝不上传任何第三方服务器。

---

## ❓ 常见问题

<details>
<summary><strong>Q1：右键菜单没有显示「查看余额」或提示未获取到会话令牌？</strong></summary>

在 Antigravity 中发送任意一条消息触发一次 Hook，插件会自动捕获当前会话的本机 LS 地址与 CSRF 令牌并保存至 `.ls-env.json`，随后右键「查看余额」或运行 `node scripts/hook.mjs balance` 即可生效。
</details>

<details>
<summary><strong>Q2：在 Windows 的 Antigravity 插件管理里直接删除插件会报文件占用吗？</strong></summary>

不会。插件启动后台进程时会将工作目录切换至 `~/.agy-gemini-pet` 而非插件目录，且每 15 秒巡检 `plugin.json` 是否存在；你在 UI 点卸载后，后台进程会自动优雅退出并关闭小窗。
</details>

<details>
<summary><strong>Q3：点击「恢复默认配置」会变回蓝毛小女仆吗？</strong></summary>

不会。宿主已拦截 `POST /dsh-pet-7340/config`，点击恢复默认配置时会从本仓库内置的 `assets/default-config.jsonc` 恢复小猫娘的完整配置并自动重载。
</details>

---

## 🙏 致谢、素材来源与双轨许可

本项目采用 **代码与素材分离的双轨许可机制**（详见 [**`LICENSING.md`**](LICENSING.md)）：

- **适配层代码（MIT License）**：根目录 [`LICENSE`](LICENSE)（MIT）**仅适用于**本仓库的 Antigravity 插件适配脚本、配置清单与文档（`scripts/`、`skills/`、`plugin.json`、`hooks.json`、`package.json`、`README.md` 等），**明确排除**下述所有视觉、动画与角色台词资产。
- **小猫娘角色形象、69 组透明动画与台词配置（CC BY-NC-SA 4.0 · 严禁商用）**：
  - 源自 **[`thiuain/dsh-pet-gemini-v3`](https://github.com/thiuain/dsh-pet-gemini-v3)**（作者：**`thiuain`**，v3.0.1 极简低特效沙盒版）。
  - 本仓库中基于该扩展包制作的预览图/图标（`assets/logo.png`、`docs/images/character.png`、`docs/images/hero-banner.png`、`docs/images/showcase-animations.png`）及 `assets/default-config.jsonc` 中的角色人设与台词文案，均严格遵循上游 [**CC BY-NC-SA 4.0**](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans) 协议（**署名 `thiuain` · 严禁商用 · 相同方式共享**），且本仓库未打包分发 69 个 `.webm` 动画文件，请前往上游仓库按其许可获取。
- **底层桌面宠物引擎致谢（MIT License）**：
  - 桌宠渲染、物理引擎、状态机与 Electron Helper 核心源自 **[`PC2005-cloud/dsh-pet`](https://github.com/PC2005-cloud/dsh-pet)**（`Copyright (c) 2026 PC2005-cloud`，代码 MIT；本仓库未夹带上游蓝毛小女仆/大肥鱼素材），原始宿主生态致谢 **[`deepseek-ai/DeepSeek-Harness`](https://github.com/deepseek-ai/deepseek-harness)**。
- **商标与非官方免责声明**：
  - `Gemini` 及 `Google Antigravity` 商标归 Google LLC 所有；本项目为社区非官方非商业粉丝二创与插件适配，与 Google LLC、DeepSeek 及上游作者无隶属或赞助关系。如任何原作者或权利方认为存在不当之处，请提 Issue，我们将第一时间配合处理或移除。
