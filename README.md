# 量子力学 · 从粒子到原子核（v2.0 3D 实验室重构版）

山东大学 2026 秋季学期《量子力学》交互课程站（王健主讲）。v2.0 参照《理论力学》站重构体系全面升级为统一 Three.js 3D 物理实验室架构，涵盖全部 8 章、27 个独立 3D 实验室（`M1–M27`）、跨章知识星云、统一精装书稿与离线量子 AI 助教。

- **8 章 · 24 讲 · 435 页课堂课件**（原版 PDF 与网页全书 100% 完整保留）
- **27 个独立 Three.js 3D 量子实验室（`M1–M27`）**：统一基于 `assets/qm-lab3d.js` 六大主题舞台（`optics` / `well` / `hilbert` / `atomic` / `magnetic` / `spectrum`），配备 3D 复波函数螺旋、氢原子 3D 体积电子云（实轨道/复态切换与剖切）、实时 2D 示波器、直接拖拽交互与 `?selftest=1` 解析自检面板
- **8 个纯 JS 分章物理内核与自动化单元测试**：`assets/ch1-birth-physics.js` … `assets/ch8-spin-physics.js` 与 `tests/*.test.mjs`（108 条 Node 测试 + 全部 27 模块浏览器实时物理断言）
- **跨章知识星云与离线问量子助教**：`neural/` 交互力导向知识图谱（8 章 · 27 实验 · 28 核心概念 · 102 条因果边）+ `assets/qm-ai-panel.js` 上下文感知离线多因子检索
- **零外部 CDN 依赖**：Three.js (`vendor/three`)、MathJax (`assets/mathjax`)、离线知识库全本地自托管，支持 `tools/export_static.sh dist` 一键导出零泄漏纯静态包

## 核心页面结构

| 路径 | 内容 |
|---|---|
| `index.html` | 原子核与电子云交互星图首页：8 章航点、27 实验检索抽屉与 `home-perf` 自动画质档位切换 |
| `chapters/01-birth/` … `08-spin/` | 8 个统一章节门户（由 `data/*.json` 自动生成，支持 `?ret=M*` 返回高亮与旧 `#lab-*` 锚点平滑跳转） |
| `modules/01-*/` … `modules/27-*/` | 27 个独立 Three.js 3D 实验室（`M1` 黑体辐射至 `M27` 反常塞曼效应） |
| `chapters/*/manuscripts/book.html` | 8 章精装统一书稿，内置 30 张双向跳转 `.ms-demo` 3D 实验联动卡 |
| `manuscript/index.html` | 统一书稿总门户 |
| `lectures/` | 24 讲课堂课件库、单页全书连读版、3 份阶段测试解答与薛定谔方程习题讲义 |
| `neural/index.html` | 跨章量子力学知识星云与学习路径推荐 |
| `theory.html` | 算符、狄拉克符号、氢原子波函数与术语速查表 |

> **向后兼容**：全部 10 条旧路径（`catalog.html`、`orbitals.html`、`radial.html`、`levels.html` 与 `modules/{well,tunneling,harmonic,wavepacket,perturbation,spin}/index.html`）均保留 `meta refresh` + `location.replace` 平滑重定向。

## 本地运行

```bash
# 方式 1：Python 静态服务
python3 -m http.server 8010

# 方式 2：Express / Bun 服务（支持 /vendor/three 自动回退）
npm install
npm start
```

## 构建、自检与静态导出

```bash
# 重新生成章节门户、书稿、知识星云与离线知识库
python3 tools/build_chapters.py
python3 tools/build_manuscripts.py
python3 tools/build_kb_and_neural.py

# 全套工程与物理质量验证
npm run lint                                    # 全站 JS 语法检查
node --test tests/*.test.mjs tests/*.test.js    # 108 条物理内核与目录完整性单测
python3 tools/check_links.py                    # 全站本地链接断链检查
python3 tools/verify_selftest.py                # 全部 27 个 3D 实验室无头 Chrome ?selftest=1 实时验证
python3 tools/layout_qa.py                      # 桌面 1440×900 & 移动 390×844 布局无遮挡验证
bash tools/export_static.sh dist                # 导出零 localhost 泄漏纯静态发布包
```
