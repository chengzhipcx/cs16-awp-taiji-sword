# CS 1.6 练狙场 · 太极剑法修习场

[![CI](https://github.com/chengzhipcx/cs16-awp-taiji-sword/actions/workflows/ci.yml/badge.svg)](https://github.com/chengzhipcx/cs16-awp-taiji-sword/actions/workflows/ci.yml)
[![在线体验](https://img.shields.io/badge/demo-online-brightgreen)](https://cs16-taiji.ok.kimi.link)

一个把 **CS 1.6 练狙场**与**三十二式太极剑**结合起来的浏览器 3D 小游戏。

![太极剑修习场游戏封面](docs/images/gameplay-cover.png)

你可以在第一人称与第三人称之间切换，练习连招、释放剑气、击倒 CS 风格标靶；也可以开启 AWP 御剑靶场，在狙击弹临近时用「云剑化劲」完成四两拨千斤式的弹反。

**纯前端、单机运行、无需后端。** 场景、角色、武器和纹理由程序生成，音效与环境音乐由 Web Audio API 实时合成。

## 在线体验

👉 **[通过专属域名进入太极剑修习场](https://taiji.codercheng.xyz)**

备用地址：[Kimi 静态托管](https://cs16-taiji.ok.kimi.link)

![第三人称太极套路与 AWP 御剑靶场演示](docs/images/gameplay-demo.gif)

建议使用桌面端 Chrome、Edge 或其他支持 WebGL 的现代浏览器，并佩戴耳机体验。进入页面后点击「进入练狙场修习太极剑」，浏览器会请求锁定鼠标；按 `Esc` 可释放鼠标。

## 玩法特色

- **CS 1.6 风格练狙地图**：砂岩围墙、双侧狙击高台、斜坡、跳箱与中央太极八卦阵。
- **第一 / 第三人称切换**：第一人称持剑练习，或切换到第三人称观看太极宗师的完整身法。
- **四式连剑与五种剑招**：包含近战、远程剑气、环形气劲和自动套路连舞。
- **AWP 弹反玩法**：狙击靶通过红色激光预警并开火，在合适时机化劲可将子弹原路弹回。
- **完整的练习反馈**：气血与内力、动态准星、雷达、破靶与弹反计数、击杀播报、粒子、慢动作和屏幕震动。
- **程序化视听资源**：无需下载外部模型、图片或音频；包含七星太极剑、动态剑穗、道袍人物、CS 风格角色与古琴环境音。

## 操作说明

| 按键 | 功能 |
| --- | --- |
| `W` `A` `S` `D` | 移动 |
| 鼠标移动 | 调整视角 |
| `Space` | 跳跃 |
| `Ctrl` | 蹲伏，可配合跳跃登上箱体 |
| `Shift` | 静步 |
| 鼠标左键 | 四式连剑：并步点剑 → 独立上刺 → 斜飞势 → 青龙出水 |
| 鼠标右键 | 太极云剑 · 化劲，可弹反临近的 AWP 狙击弹 |
| `1` | 仙人指路：向前释放高速剑气 |
| `2` | 大魁星：凌空下劈 |
| `3` | 燕子抄水：贴地横扫 |
| `4` | 左右拦扫：释放双弧气场 |
| `5` | 海底捞月：上挑剑气 |
| `Q` | 开启 / 退出套路自动连舞 |
| `V` | 切换第一人称 / 第三人称 |
| `F` | 挽剑花检视 |
| `T` | 开启 / 关闭 AWP 御剑靶场 |
| `M` | 开启 / 关闭古琴环境音 |
| `R` | 重置所有标靶 |
| `Esc` | 释放鼠标 / 打开菜单 |

### 弹反小技巧

1. 按 `T` 开启 AWP 御剑靶场。
2. 观察狙击手的红色瞄准线，等待子弹临近。
3. 在子弹接近时按鼠标右键施展「云剑化劲」。
4. 成功弹反会恢复内力，并将子弹反射向狙击标靶。

招式会消耗内力，内力不足时稍作调息即可继续练习。

## 本地运行

### 环境要求

- Node.js 18+，推荐 Node.js 20 或更高版本
- npm

### 安装与启动

```bash
git clone https://github.com/chengzhipcx/cs16-awp-taiji-sword.git
cd cs16-awp-taiji-sword
npm install
npm run dev
```

打开终端中显示的本地地址，默认通常为 `http://127.0.0.1:5173`。

### 生产构建

```bash
npm run build
npm run preview
```

构建结果输出到 `dist/`，可部署到任意静态网站托管服务。

## 持续集成

仓库使用 GitHub Actions 自动检查构建：

- 向 `main` 分支推送代码或创建 Pull Request 时触发，也支持手动运行构建检查。
- 使用 Node.js 20 执行 `npm ci` 和 `npm run build`。
- 构建成功后，将 `dist/` 保存为可下载的工作流产物，保留 7 天。
- 推送到 `main` 且构建成功后，同时自动部署到 [taiji.codercheng.xyz](https://taiji.codercheng.xyz)（GitHub Pages）和 [cs16-taiji.ok.kimi.link](https://cs16-taiji.ok.kimi.link)（Kimi 静态托管），并验证公开页面。
- 发布凭据保存在 GitHub Actions 加密 Secrets 中；每次部署都会轮换刷新令牌，PR 不会执行部署或读取发布凭据。

工作流定义位于 [`.github/workflows/ci.yml`](.github/workflows/ci.yml)。

## 技术栈

- **Three.js**：WebGL 场景、角色与武器建模、动画、光照、阴影和特效
- **Vite**：开发服务器与生产构建
- **原生 JavaScript / CSS**：游戏逻辑、交互和 CS 风格 HUD
- **Canvas API**：程序化纹理、角色面部细节与雷达
- **Web Audio API**：脚步声、剑鸣、AWP 枪声、弹反音效与古琴环境音

## 项目结构

```text
.
├── .github/workflows/  # GitHub Actions 自动构建工作流
├── docs/images/        # README 游戏封面与演示 GIF
├── index.html          # 页面结构、启动菜单与 HUD
├── package.json        # 项目依赖和 npm 脚本
├── package-lock.json   # 依赖版本锁定
└── src/
    ├── main.js         # 游戏主循环、玩家物理、输入、战斗与弹反逻辑
    ├── map.js          # 练狙地图、碰撞体、斜坡、标靶与狙击点位
    ├── taiji.js        # 太极招式库、七星剑、剑气、拖尾与化劲护盾
    ├── character.js    # 第一人称手臂、第三人称太极宗师及全身动画
    ├── enemies.js      # CS 风格角色、武器与标靶动画
    ├── textures.js     # 沙地、墙体、箱体、太极阵与天空等程序纹理
    ├── audio.js        # Web Audio 程序化音效与环境音乐
    └── style.css       # CS 1.6 风格界面与响应式布局
```

## 浏览器说明

- 游戏使用 WebGL、Pointer Lock 和 Web Audio API，主要面向桌面端键鼠操作。
- 浏览器通常要求用户先点击页面，之后才能锁定鼠标或播放声音。
- 如果页面打开后没有声音，请先进入游戏，再按 `M` 切换环境音。

## 许可证

当前仓库尚未添加开源许可证。如需复用或二次分发代码，请先联系仓库作者。

---

本项目是非官方的编程与视觉实验作品，与 Valve 或 Counter-Strike 官方无关。
