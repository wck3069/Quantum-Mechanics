# 量子力学 · 从粒子到原子核

山东大学 2026 秋季学期《量子力学》交互讲义。站点以粒子、原子与夸克为视觉线索：首页是原子核与电子轨道上的量子态，八章内容从光子、电子一路走到自旋与角动量耦合。

- **8 章 · 24 讲 · 435 页课堂课件**
- **16 个可操作实验**：黑体辐射、光电效应、康普顿散射、物质波、双缝、态叠加、薛定谔方程、无限深势阱、势垒隧穿、谐振子、波包扩散、自旋测量、能级排斥、3D 电子云、径向波函数、能级光谱
- **零外部依赖**：字体、MathJax、粒子背景全部本地自托管，可直接双击打开或部署到 GitHub Pages

## 页面

| 路径 | 内容 |
|---|---|
| `index.html` | 粒子图首页：原子核 / 电子云 / 夸克示意图，8 章索引与检索 |
| `chapters/01-birth/` | 第 1 章 量子力学的诞生（P1–P77，4 讲，4 个实验） |
| `chapters/02-wavefunction/` | 第 2 章 波函数与薛定谔方程（P78–P132，3 讲，3 个实验） |
| `chapters/03-1d/` | 第 3 章 一维定态问题（势垒、δ 势、谐振子） |
| `chapters/04-operators/` | 第 4 章 力学量与算符（对易、厄米、不确定度、守恒量） |
| `chapters/05-central/` | 第 5 章 三维定态与中心力场（角动量、氢原子、磁矩、Zeeman） |
| `chapters/06-representation/` | 第 6 章 表象理论（Dirac 符号、矩阵表示、两种绘景） |
| `chapters/07-perturbation/` | 第 7 章 定态微扰（非简并、简并、Stark 效应） |
| `chapters/08-spin/` | 第 8 章 自旋与角动量耦合（Pauli 矩阵、旋–轨、CG 系数） |
| `lectures/` | 24 讲课件库：按章筛选、关键词搜索、站内 PDF 阅读器 |
| `modules/*/` | 独立交互实验（势阱、隧穿、谐振子、波包、自旋、能级排斥） |
| `orbitals.html` | 3D 电子云：n ≤ 3 的 |ψ|² 等值面 / 点状图 |
| `radial.html` | 径向波函数 R<sub>nl</sub>(r)、节点与能级，附 14 条数值自检 |
| `levels.html` | 能级阶梯、Lyman / Balmer / Paschen 谱线与波长 |
| `theory.html` | 算符、对易关系、Dirac 符号、氢原子公式与术语表 |

## 本地运行

纯静态站点，推荐任选一种：

```bash
python3 -m http.server 3100
# 打开 http://127.0.0.1:3100/
```

或使用仓库自带的 Express 服务器：

```bash
npm install
npm start
# 打开 http://127.0.0.1:3000/
```

## 构建与自检

章节页与讲义库由脚本生成，内容数据与模板都在脚本里；改完脚本后重新生成：

```bash
python3 tools/build_chapters.py
python3 tools/build_lectures.py
```

基础检查：

```bash
npm run lint          # node --check：server.js / qm.js / qm-bg.js / quantum.js
python3 tools/check_links.py   # 全站本地链接与资源断链检查
python3 tools/verify_selftest.py   # 径向波函数 14 条数值断言（需 Chrome）
```

## 设计说明

- 视觉沿用理论力学站的深空玻璃质感，但把星图换成了**原子核 + 电子云 + 夸克**：中心核子团、三层轨道与八个量子态节点，点击节点进入章节。
- MathJax `tex-svg` 本地加载，章节里的公式直接用 LaTeX 书写，不依赖 CDN。
- 讲义 PDF 按日期重命名归档到 `lectures/pdfs/`，站内阅读器拦截同源 PDF 链接，在弹层中直接翻阅。
- 所有交互实验都是单文件 canvas，参数与读数一一对应，支持 `prefers-reduced-motion`。

## 内容范围

覆盖 2026-08-31 至 11-30 的全部 24 讲课件，以及 3 份阶段测试答案和薛定谔方程习题讲义。网页章节负责主线、关键公式与实验；课件 PDF 保留老师原版推导与排版。

氢原子专题只实现 n ≤ 3 的解析波函数（1s…3d），不包含精细结构、多电子原子与量子场论内容。

## 部署

站点是纯静态文件，GitHub Pages 直接从仓库根目录发布即可，无需构建步骤。
