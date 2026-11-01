# 量子力学 · 氢原子

一个零外部依赖的静态交互讲义，专注氢原子：

- **电子云**：n ≤ 3 的 |ψ|² 等值面 / 点状图，可叠加多条轨道
- **径向波函数**：按 (n,l) 分面画 R_nl(r)，标出径向节点与能级
- **能级与光谱**：E_n = −13.6/n² eV 的能级阶梯、Lyman / Balmer / Paschen 谱线与波长
- **公式与术语**：分离变量、归一化、节点计数、简并

## 页面

| 文件 | 内容 |
|---|---|
| `index.html` | 首页与导航 |
| `orbitals.html` | 3D 电子云 |
| `radial.html` | 径向波函数 + 能级阶梯 + 数值表 |
| `levels.html` | 能级跃迁图 + 可见光谱 + 谱系表 |
| `theory.html` | 公式、量子数规则、术语表 |

共享资源在 `assets/`：`base.css` 与 `quantum.js`（径向/角向函数、配色、节点求解）。

## 本地打开

直接双击 `index.html`，或在目录内起一个静态服务：

```bash
python3 -m http.server 8080
```

## 自检

```bash
bash tools/qa.sh
```

包含：

- `check_html.py`：内联 JS 语法、无外链/无 CDN/无 fetch
- `verify_selftest.py`：`radial.html?selftest=1` 的 14 条数值断言（归一化、节点数）
- `layout_qa.py`：1440×900 与 390×844 的溢出/遮挡/小字号/零尺寸画布检查

## 范围

- 只实现 n ≤ 3 的解析氢原子波函数（1s…3d）。
- 不包含精细结构、自旋、塞曼效应、多电子原子。
- 所有图形在 `file://` 下可用，无网络请求。

## 部署

站点是纯静态文件，可直接发布到 GitHub Pages（根目录），无需构建步骤。
