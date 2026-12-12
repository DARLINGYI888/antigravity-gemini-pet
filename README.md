# antigravity-gemini-pet 🐱✨

Google Antigravity 专属 **小猫娘（Gemini 紫粉渐变异色瞳猫娘）** 独立桌面宠物插件，完全剥离 DeepSeek 形象，仅保留 Gemini 小猫娘全套透明动画与专属星罐额度动画，并原生接入 Antigravity 剩余额度监控、`WorkStatusStore` 工作状态联动与一体化「桌宠设置」控制中心。

## ✨ 核心特性

- **100% 独立 Gemini 小猫娘形象**：
  - 独立数据目录 `~/.agy-gemini-pet`、独立端口段（默认 `3090`）、独立系统托盘小猫娘图标与插件图标，与 DeepSeek 蓝毛小女仆版（`antigravity-dsh-pet`）彻底分离、互不干扰。
  - 完整小猫娘动画库：待机猫耳微颤、6 档星罐额度动画（`余额-星罐满溢` → `余额-星罐空空`）、6 档工作状态动画、3 阶段睡觉动画、吃零食、玩耍、四季动作、撞墙冒星、后颈被拎炸毛等。
- **Antigravity 实时剩余额度**：右键「查看余额」或定时刷新，实时展示 Gemini / Claude 剩余百分比与重置倒计时，并按最低剩余组播放对应星罐动画。
- **原生 `WorkStatusStore` 联动**：只读 Hooks（`SessionStart` / `PreInvocation` / `PostToolUse` / `Stop`），不拦截工具调用。
- **右键「桌宠设置」一体化中心**：集中管理多开实例、物理拖拽手感、气泡字体、表情包开关与本机 AI 闲聊设置，保存自动重载。

## 🛠️ 常用命令

```bash
node scripts/hook.mjs start
node scripts/hook.mjs status
node scripts/hook.mjs balance
node scripts/hook.mjs anim "点击-比双耶Wink"
node scripts/hook.mjs say "喵~ 小猫娘已独立上线！"
node scripts/hook.mjs stop
```
