# -*- coding: utf-8 -*-
"""量子力学统一书稿 · 教材体例模块库（第 1–8 章）
包含：
  - 每章「本章导读」（知识主线演化式 + 核心物理追问）
  - 精准嵌入各节的「定义 / 定理框（.definition）」、「物理图像与理解框（.physicsbox）」
    与「例题与推导框（.example）」
  - 每章精选「本章思考题」
"""

# 跨讲次逻辑归属修正：把课堂结尾提前开启下一章的 6 个小节归入其所属的教科书章节，
# 使全书 8 章结构严丝合缝、无任何跨章断裂。
SECTION_CHAPTER_REASSIGN = {
    ("2026-09-09", "s3"): (2, -2),  # 单电子双缝与玻恩统计解释 → 第 2 章开篇
    ("2026-09-09", "s4"): (2, -1),  # 量子态与力学量的统计描述 → 第 2 章第 2 节
    ("2026-09-21", "s2"): (3, -2),  # 一维束缚定态不简并定理 → 第 3 章开篇
    ("2026-09-21", "s3"): (3, -1),  # 一维方势阱 → 第 3 章第 2 节
    ("2026-09-30", "s2"): (4, -2),  # 从平均值读出动量算符 → 第 4 章开篇
    ("2026-09-30", "s3"): (4, -1),  # 线性算符及其基本运算规则 → 第 4 章第 2 节
}

CHAPTER_META = {
    1: {
        "slug": "01-birth",
        "cn": "第一章",
        "title": "量子力学的诞生",
        "short": "诞生",
        "glyph": "γ",
        "glyph_sub": "PHOTON",
        "color": "#ffd27a",
        "pages": "P1–P77",
        "summary": "从经典物理学的三大实验危机出发，沿普朗克能量子、爱因斯坦光量子、康普顿散射、玻尔原子模型到德布罗意物质波，还原旧量子论如何一步步逼出全新的微观力学。",
        "guide_intro": "本章梳理二十世纪初物理学范式革命的历史与物理逻辑。旧量子论虽仍依附于经典轨道概念，但它在黑体辐射、光电效应与原子光谱中确立了作用量量子 ℏ 的普适地位。",
        "guide_flow": r"$$\begin{aligned}&\text{经典物理三大危机}\ \longrightarrow\ \text{普朗克能量子}\ \longrightarrow\ \text{光量子与康普顿散射}\\&\quad\longrightarrow\ \text{玻尔定态跃迁模型}\ \longrightarrow\ \text{德布罗意物质波}\end{aligned}$$",
        "guide_qs": [
            "经典能量均分定理为什么必然在高频区导致黑体辐射的“紫外灾难”？",
            "光电效应与康普顿散射各自证明了光子的哪一项粒子属性（能量 vs 动量）？",
            "德布罗意物质波如何用“圆周驻波”自然解释玻尔角动量量子化条件？",
        ],
        "labs": [
            ("第 1 章交互门户", "../index.html"),
            ("M1 黑体辐射与紫外灾难", "../../../modules/01-blackbody-radiation/index.html"),
            ("M2 光电效应与遏止电势", "../../../modules/02-photoelectric-effect/index.html"),
            ("M3 康普顿散射与光子动量", "../../../modules/03-compton-scattering/index.html"),
            ("M4 玻尔定态与德布罗意驻波", "../../../modules/04-bohr-debroglie/index.html"),
        ],
        "questions": [
            "为什么黑体辐射的实验谱分布只取决于空腔绝对温度 T，而与空腔材料和几何形状无关？",
            "在光电效应中，若入射光频率低于截止频率，无论光强增大多少倍都无法打出光电子，经典电磁波理论为何无法解释？",
            "利用能量–动量守恒证明：自由电子不能完全吸收一个光子而不发射其他粒子。",
            "估算室温下热中子与 100 eV 电子的德布罗意波长，并比较它们与典型晶体晶格常数的量级。",
        ],
    },
    2: {
        "slug": "02-wavefunction",
        "cn": "第二章",
        "title": "波函数与波动方程",
        "short": "波函数",
        "glyph": "ψ",
        "glyph_sub": "WAVEFUNCTION",
        "color": "#7fe0ff",
        "pages": "P78–P152",
        "summary": "从单电子双缝衍射确立波函数的玻恩统计诠释与态叠加原理，经由五大物理先决条件与哈密顿–雅可比类比建立含时与定态薛定谔方程，并导出几率流守恒与多粒子推广。",
        "guide_intro": "如果说第一章发现了微观粒子的波动性，本章则回答“是什么在波动”以及“它遵循什么方程”。掌握复波函数的统计意义、态叠加的线性结构与几率流定域守恒，是进入全部量子力学计算的钥匙。",
        "guide_flow": r"$$\begin{aligned}&\text{单电子双缝与玻恩诠释}\ \longrightarrow\ \text{标准条件与态叠加原理}\\&\quad\longrightarrow\ \text{含时薛定谔方程}\ \longrightarrow\ \text{几率流守恒与定态分离变量}\end{aligned}$$",
        "guide_qs": [
            "为什么量子波函数本质上是复函数，且方程中必须显含虚数单位 i？",
            "在双缝实验中，探测电子通过哪一条缝为何会立即抹去屏幕上的干涉条纹？",
            "定态波函数与一般含时叠加态在几率密度随时间演化上有何根本区别？",
        ],
        "labs": [
            ("第 2 章交互门户", "../index.html"),
            ("M5 单电子双缝与路径探测", "../../../modules/05-double-slit-whichway/index.html"),
            ("M6 希尔伯特空间与态叠加", "../../../modules/06-hilbert-superposition/index.html"),
            ("M7 自由高斯波包与色散扩散", "../../../modules/07-wavepacket-spreading/index.html"),
        ],
        "questions": [
            "说明波函数三大标准条件（单值、有限、连续）各自的物理依据，以及在什么理想势场中一阶导数允许跃变。",
            "证明若两个定态波函数属于不同能量本征值，它们的线性叠加一般不再是定态，但总几率仍对时间守恒。",
            "写出三维几率流密度表达式，并说明为何纯实波函数对应的几率流恒为零。",
            "对于 N 粒子体系，波函数定义在多少维的位形空间中？为什么不能把它简单理解成三维空间中的 N 团实体波？",
        ],
    },
    3: {
        "slug": "03-1d",
        "cn": "第三章",
        "title": "一维定态问题",
        "short": "一维定态",
        "glyph": "E₁",
        "glyph_sub": "BOUND STATE",
        "color": "#b79bff",
        "pages": "P153–P193",
        "summary": "通过无限深与有限深方势阱、方势垒散射与隧道贯穿、δ 势与线性谐振子四个严格可解模型，将束缚态能级量子化、宇称、共振透射、量子隧穿与零点能一次讲透。",
        "guide_intro": "本章把定态薛定谔方程投入四个典型一维势场。请始终把注意力放在“边界匹配如何强迫能级分立（束缚态）”与“几率流如何给出反射/透射系数（散射态）”这两条统一主线上。",
        "guide_flow": r"$$\begin{aligned}&\text{一维束缚态不简并}\ \longrightarrow\ \text{无限深 / 有限深方势阱}\\&\quad\longrightarrow\ \text{方势垒贯穿与隧道效应}\ \longrightarrow\ \delta\text{ 势}\ \longrightarrow\ \text{线性谐振子与零点能}\end{aligned}$$",
        "guide_qs": [
            "为什么一维束缚态能级必然分立且不简并，而连续谱散射态可以二重简并？",
            "粒子能量 E 低于势垒高度 U₀ 时仍能隧穿到另一侧，这是否违反能量守恒？",
            "线性谐振子基态为何具有不可消除的零点能 ½ℏω？",
        ],
        "labs": [
            ("第 3 章交互门户", "../index.html"),
            ("M8 无限深与有限深方势阱", "../../../modules/08-infinite-finite-well/index.html"),
            ("M9 方势垒贯穿与共振透射", "../../../modules/09-barrier-tunneling/index.html"),
            ("M10 一维 δ 势与导数跃变", "../../../modules/10-delta-potential/index.html"),
            ("M11 线性谐振子与相干态", "../../../modules/11-harmonic-oscillator/index.html"),
        ],
        "questions": [
            "为什么即使粒子能量 E > U₀，遇到有限高方势垒时依然存在反射？在什么条件下出现透射系数 D = 1 的共振透射？",
            "从薛定谔方程在原点邻域积分出发，导出 δ 势的波函数导数跃变条件；若势阱吸引（γ < 0），存在几个束缚态？",
            "一维对称有限深方势阱无论多浅至少存在一个偶宇称束缚态，试用图解法说明其原因。",
            "证明一维线性谐振子第 n 激发态具有确定的宇称 (-1)ⁿ，并据此直接判断 ⟨x⟩ 与 ⟨p⟩ 的值。",
        ],
    },
    4: {
        "slug": "04-operators",
        "cn": "第四章",
        "title": "力学量与算符",
        "short": "力学量",
        "glyph": "[Â,B̂]",
        "glyph_sub": "COMMUTATOR",
        "color": "#ff9fc4",
        "pages": "P194–P219",
        "summary": "把物理可观测量抽象为 Hilbert 空间中的线性厄米算符，建立正则对易关系与角动量代数，严格证明厄米算符性质、不确定度关系、共同本征态定理、守恒量与位力/海尔曼–费曼定理。",
        "guide_intro": "本章实现量子力学从“波动力学”到“算符代数”的跃升。力学量不再是普通数值，而是作用在态矢量上的线性厄米算符；算符之间的不对易性，划定了量子世界与经典世界的根本分界线。",
        "guide_flow": r"$$\begin{aligned}&\text{平均值读出算符}\ \longrightarrow\ \text{对易子与角动量代数}\ \longrightarrow\ \text{厄米算符三大性质}\\&\quad\longrightarrow\ \text{不确定度与共同本征态}\ \longrightarrow\ \text{守恒量、位力与 F–H 定理}\end{aligned}$$",
        "guide_qs": [
            "为什么物理可观测量必须对应“线性”且“厄米”的算符？",
            "两个算符对易 [Â, B̂] = 0 在测量意义上究竟保证什么？",
            "两个互不对易的守恒量为何必然导致哈密顿量能级简并？",
        ],
        "labs": [
            ("第 4 章交互门户", "../index.html"),
            ("M12 厄米算符与对易关系", "../../../modules/12-hermitian-commutator/index.html"),
            ("M13 一般不确定度与压缩态", "../../../modules/13-uncertainty-relation/index.html"),
            ("M14 埃伦费斯特定理与守恒量", "../../../modules/14-ehrenfest-conservation/index.html"),
        ],
        "questions": [
            "证明两个厄米算符之积 ÂB̂ 为厄米算符的充要条件是它们彼此对易 [Â, B̂] = 0。",
            "利用 [x̂, p̂ₓ] = iℏ 证明对任意可微函数 f(x) 有 [f(x̂), p̂ₓ] = iℏ f'(x̂)。",
            "试用海尔曼–费曼定理直接求出一维谐振子的平均动能 ⟨T⟩ 与平均势能 ⟨V⟩，并与位力定理对照。",
            "若某能量本征值是非简并的，证明该能级本征态必是体系所有守恒量的共同本征态。",
        ],
    },
    5: {
        "slug": "05-central",
        "cn": "第五章",
        "title": "三维定态与中心力场",
        "short": "中心力场",
        "glyph": "Yₗᵐ",
        "glyph_sub": "HARMONICS",
        "color": "#7ff0cf",
        "pages": "P220–P303",
        "summary": "将三维中心力场按球坐标分离为球谐函数角向解与含离心势垒的径向方程，精确求得氢原子能级、波函数、径向概率与轨道电流磁矩，并在电磁场最小耦合下导出正常塞曼效应。",
        "guide_intro": "从一维模型迈向真实三维原子世界。球对称势场使轨道角动量守恒，进而把三维偏微分方程 cleanly 拆分为普适的角向球谐函数与只依赖具体势 V(r) 的一维径向方程，氢原子的全部光谱密码就此揭开。",
        "guide_flow": r"$$\begin{aligned}&\text{球坐标分离变量}\ \longrightarrow\ \text{角动量与球谐函数 }Y_l^m\ \longrightarrow\ \text{径向方程与离心势垒}\\&\quad\longrightarrow\ \text{氢原子精确解与概率分布}\ \longrightarrow\ \text{轨道电流、磁矩与正常塞曼效应}\end{aligned}$$",
        "guide_qs": [
            "为什么三维中心力场中 L² 与 L_z 可以同时具有确定值，而 L_x 与 L_y 不能？",
            "径向概率密度为什么是 r²|R_{nl}(r)|² 而非 |R_{nl}(r)|²？1s 态在原点还是玻尔半径处最容易找到电子？",
            "氢原子能级 E_n = -13.6 eV / n² 为何对角量子数 l 出现“偶然简并”？",
        ],
        "labs": [
            ("第 5 章交互门户", "../index.html"),
            ("M15 角动量量子化与球谐函数", "../../../modules/15-spherical-harmonics/index.html"),
            ("M16 氢原子 3D 电子云与切片", "../../../modules/16-hydrogen-orbitals-3d/index.html"),
            ("M17 离心势、径向概率与球方势阱", "../../../modules/17-hydrogen-radial-well/index.html"),
            ("M18 氢原子光谱与正常塞曼效应", "../../../modules/18-hydrogen-spectrum-zeeman/index.html"),
        ],
        "questions": [
            "为何三维球方势阱不像一维方势阱那样任意浅都有束缚态？导出 s 态存在束缚态的最小深度条件。",
            "分别写出氢原子 1s、2s、2p 态的径向节点数与角向节面数，验证总节面数等于 n - 1。",
            "由概率流密度出发，说明含方位角因子 e^{imφ} 的定态为何能产生绕 z 轴的稳恒环电流与轨道磁矩。",
            "在均匀弱磁场中，正常塞曼效应为何把一条无自旋原子谱线恰好分裂为三条？",
        ],
    },
    6: {
        "slug": "06-representation",
        "cn": "第六章",
        "title": "表象理论",
        "short": "表象",
        "glyph": "|k⟩",
        "glyph_sub": "DIRAC KET",
        "color": "#9fd8ff",
        "pages": "P191–P202",
        "summary": "以力学量完全集的本征态为正交完备基，把抽象态矢与算符具体化为列向量与矩阵；通过幺正变换连接坐标、动量与能量表象，并对比薛定谔绘景与海森堡绘景。",
        "guide_intro": "同一物理状态在不同表象中呈现出截然不同的数学面貌——坐标波函数、动量分布或离散列向量。本章用狄拉克符号建立与表象无关的几何语言，证明切换表象如同旋转坐标系，一切可观测物理量保持严格不变。",
        "guide_flow": r"$$\begin{aligned}&\text{力学量完全集与基矢}\ \longrightarrow\ \text{算符的矩阵表示}\\&\quad\longrightarrow\ \text{幺正表象变换 }U^\dagger U=I\ \longrightarrow\ \text{坐标 / 动量表象与两种绘景}\end{aligned}$$",
        "guide_qs": [
            "为什么表象变换矩阵 U 必须是幺正矩阵？它保证了哪些物理量不变？",
            "同一组正则对易关系 [x̂, p̂] = iℏ 在坐标表象与动量表象中分别是如何实现的？",
            "薛定谔绘景与海森堡绘景对时间演化的分配不同，为何两者预言的一切测量平均值完全相同？",
        ],
        "labs": [
            ("第 6 章交互门户", "../index.html"),
            ("M19 狄拉克符号与幺正变换", "../../../modules/19-dirac-matrix-basis/index.html"),
            ("M20 坐标表象与动量表象对偶", "../../../modules/20-position-momentum-rep/index.html"),
            ("M21 薛定谔绘景与海森堡绘景", "../../../modules/21-schrodinger-heisenberg/index.html"),
        ],
        "questions": [
            "利用完备性关系 ∑_k |k⟩⟨k| = I，证明两算符乘积的矩阵元满足标准矩阵乘法规则。",
            "证明幺正变换下算符的迹（Trace）、行列式与全部本征值均保持不变。",
            "写出坐标表象到动量表象的变换矩阵元 ⟨x|p⟩，并说明为何该变换本质上是傅里叶变换。",
            "在海森堡绘景中，利用运动方程推导自由粒子与一维谐振子的位置算符 x̂_H(t) 随时间的演化。",
        ],
    },
    7: {
        "slug": "07-perturbation",
        "cn": "第七章",
        "title": "定态问题的常用近似方法",
        "short": "近似",
        "glyph": "ΔE",
        "glyph_sub": "PERTURBATION",
        "color": "#ffb56b",
        "pages": "P364–P435",
        "summary": "系统建立非简并定态微扰的一级、二级修正理论，证明基态二级修正恒负性并计算极化率与平面转子；进而发展简并微扰久期方程，完整求解氢原子 n = 2 的线性 Stark 效应。",
        "guide_intro": "现实中绝大多数量子体系无法解析求解。定态微扰论以已知精确解 Ĥ₀ 为起点，把微弱附加相互作用 λW 按幂级数逐阶展开；当能级简并导致分母发散时，必须在简并子空间中对角化微扰矩阵以解除简并。",
        "guide_flow": r"$$\begin{aligned}&\hat H=\hat H_0+\lambda W\ \longrightarrow\ \text{非简并一级 / 二级修正}\ \longrightarrow\ \text{适用判据与极化率}\\&\quad\longrightarrow\ \text{简并子空间久期方程}\ \longrightarrow\ \text{氢原子 }n=2\text{ 线性 Stark 效应}\end{aligned}$$",
        "guide_qs": [
            "为什么一级能量修正恰等于微扰在零级态上的平均值，而二级修正对基态恒为负值？",
            "当两个零级能级非常接近（近简并）时，非简并微扰公式为何失效？应如何处理？",
            "氢原子基态为何没有线性 Stark 效应，而 n = 2 激发态却表现出与电场成正比的线性分裂？",
        ],
        "labs": [
            ("第 7 章交互门户", "../index.html"),
            ("M22 两能级微扰与避免交叉", "../../../modules/22-two-level-avoided/index.html"),
            ("M23 外电场谐振子与二级修正", "../../../modules/23-nondegenerate-stark-osc/index.html"),
            ("M24 简并微扰与氢原子斯塔克效应", "../../../modules/24-hydrogen-stark-degenerate/index.html"),
        ],
        "questions": [
            "利用一级微扰方程与零级本征态的正交性，严格证明非简并一级能量修正 E_k^{(1)} = ⟨k|W|k⟩。",
            "对于处于均匀静电场中的一维带电谐振子，对比微扰展开二级结果与配方法精确解，说明为何三阶以上修正全为零。",
            "在氢原子 n = 2 线性 Stark 效应中，说明选择定则 Δm = 0 与宇称反号如何使 4×4 久期矩阵缩减为 2×2 块。",
            "在两能级耦合模型中，画出本征能量随失谐 Δ 变化的曲线，解释“能级排斥（避免交叉）”现象。",
        ],
    },
    8: {
        "slug": "08-spin",
        "cn": "第八章",
        "title": "电子自旋与角动量耦合",
        "short": "自旋",
        "glyph": "↑↓",
        "glyph_sub": "SPINOR",
        "color": "#e6c98c",
        "pages": "P304–P389",
        "summary": "由斯特恩–盖拉赫实验与碱金属双线引出电子内禀自旋，建立二分量旋量与泡利矩阵代数、g = 2 内禀磁矩、Clebsch–Gordan 角动量耦合、自旋–轨道相互作用与反常塞曼效应。",
        "guide_intro": "全书最后一章引入没有经典对应的纯量子内禀自由度——电子自旋。波函数从标量升级为二分量旋量，角动量加法由 Clebsch–Gordan 系数统领，最终解释钠黄双线与反常塞曼分裂，完成非相对论量子力学的宏伟拼图。",
        "guide_flow": r"$$\begin{aligned}&\text{斯特恩–盖拉赫实验}\ \longrightarrow\ \text{二分量旋量与泡利矩阵}\ \longrightarrow\ \text{角动量耦合与 CG 系数}\\&\quad\longrightarrow\ g=2\text{ 内禀磁矩与旋–轨耦合}\ \longrightarrow\ \text{钠黄双线与反常塞曼效应}\end{aligned}$$",
        "guide_qs": [
            "基态银原子与氢原子的轨道角动量 l = 0，为何在非均匀磁场中仍分裂为两束？",
            "泡利矩阵同时满足对易与反对易关系，这给自旋 1/2 算符的任意函数带来什么化简？",
            "电子自旋朗德因子 g_s = 2 而轨道 g_l = 1，这一差别如何直接催生反常塞曼效应？",
        ],
        "labs": [
            ("第 8 章交互门户", "../index.html"),
            ("M25 斯特恩–盖拉赫与 Bloch 球", "../../../modules/25-stern-gerlach-bloch/index.html"),
            ("M26 角动量耦合与 CG 系数", "../../../modules/26-spin-orbit-cg/index.html"),
            ("M27 自旋磁矩与反常塞曼效应", "../../../modules/27-anomalous-zeeman/index.html"),
        ],
        "questions": [
            "验证泡利矩阵满足 σ_i σ_j = δ_{ij} I + i ε_{ijk} σ_k，并据此证明对任意单位矢量 n 有 (σ·n)² = I。",
            "制备处于 |+z⟩ 态的电子，若沿与 z 轴夹角为 θ 的方向测量自旋，求测得 +ℏ/2 与 -ℏ/2 的概率及平均值。",
            "写出两个自旋 1/2 粒子耦合得到的三重态（S = 1）与单重态（S = 0），并说明交换两个粒子时各自的对称性。",
            "利用总角动量算符 J = L + S 计算 2p 电子在 j = 3/2 与 j = 1/2 态下的朗德因子 g_J。",
        ],
    },
}

# 精准嵌入各节（按 (lecture_id, section_id) 定位）的规范教材框：
# 每章均覆盖：定义/定理框（.definition）、物理图像与理解框（.physicsbox）、例题与推导框（.example）
SECTION_BLOCKS = {
    # ---------- 第 1 章 ----------
    ("2026-08-31", "s4"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定义 1.1 · 普朗克能量子假设</span><span class="sub">DEFINITION</span></div>
  <p>空腔壁中频率为 $\nu$ 的带电谐振子，与电磁辐射场交换能量时不能连续取值，只能以最小能量份额 <strong>$\varepsilon = h\nu$</strong> 的整数倍进行：$E_n = n h\nu\;(n=0,1,2,\dots)$，其中普朗克常数 $h = 6.626\times 10^{-34}\,\mathrm{J\cdot s}$，约化普朗克常数 $\hbar = h/(2\pi)$。</p>
</div>
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 为什么能量量子化能驯服紫外灾难？</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>经典能量均分定理给每一个频率模式无条件分配 $k_BT$ 的平均能量；高频区单位频率间隔的模式数正比于 $\nu^2$，于是能量密度发散。引入分立能级 $nh\nu$ 后，当高频满足 $h\nu \gg k_BT$ 时，热涨落根本不足以把振子激发到第一激发态，这些高频模式被玻尔兹曼因子 $e^{-h\nu/k_BT}$ 指数“冻结”，总辐射能量立刻收敛为有限值。</p>
</div>
""",
    ("2026-09-02", "s3"): r"""
<div class="example">
  <div class="ms-callout-title"><span>例题 1.1 · 康普顿散射中的最大波长移动</span><span class="sub">WORKED EXAMPLE</span></div>
  <p><strong>题目：</strong>波长为 $\lambda_0 = 0.0708\,\mathrm{nm}$ 的 X 射线（钼 $K_\alpha$ 线）射向石墨靶，求散射角 $\theta = 90^\circ$ 与背散射 $\theta = 180^\circ$ 时的康普顿波长偏移 $\Delta\lambda$ 及反冲电子获得的最大动能。</p>
  <div class="ex-sol">
    <p><strong>解：</strong>电子康普顿波长 $\lambda_C = \dfrac{h}{m_e c} \approx 2.426\times 10^{-3}\,\mathrm{nm}$。代入 $\Delta\lambda = \lambda_C(1-\cos\theta)$：</p>
    <ul>
      <li>$\theta = 90^\circ$ 时，$\Delta\lambda = \lambda_C \approx 0.00243\,\mathrm{nm}$，相对偏移约 $3.4\%$；</li>
      <li>$\theta = 180^\circ$ 时，偏移达到极大值 $\Delta\lambda_{\max} = 2\lambda_C \approx 0.00485\,\mathrm{nm}$。</li>
    </ul>
    <p>此时入射光子能量 $E_0 = hc/\lambda_0 \approx 17.51\,\mathrm{keV}$，散射光子能量 $E' = hc/(\lambda_0+2\lambda_C) \approx 16.39\,\mathrm{keV}$，故反冲电子最大动能 $T_{e,\max} = E_0 - E' \approx 1.12\,\mathrm{keV}$。</p>
  </div>
  <p class="ex-note"><strong>点评：</strong>对可见光（$\lambda_0 \sim 500\,\mathrm{nm}$），$2\lambda_C/\lambda_0 \sim 10^{-5}$ 几乎无法分辨，这就是康普顿效应只能在短波 X 射线或 $\gamma$ 射线波段清晰观测的原因。</p>
</div>
""",
    ("2026-09-07", "s2"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定义 1.2 · 玻尔原子模型三公设</span><span class="sub">POSTULATES</span></div>
  <p>（1）<strong>定态假设：</strong>原子只能处于一系列分立的稳定能量状态 $E_n$，处于定态的电子不辐射电磁波；（2）<strong>频率条件：</strong>原子在两定态间跃迁时发射或吸收单个光子，满足 $h\nu = |E_m - E_n|$；（3）<strong>角动量量子化：</strong>稳定圆轨道的角动量满足 $L = n\hbar\;(n=1,2,3,\dots)$。</p>
</div>
""",
    ("2026-09-09", "s2"): r"""
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 物质波驻波为何让轨道分立？</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>把围绕原子核运动的电子视为相干物质波，若圆周长 $2\pi r$ 不是波长 $\lambda = h/p$ 的整数倍，波绕行一周后会与自身产生相消干涉而迅速湮灭。唯有满足驻波相长条件 $2\pi r = n\lambda$ 时波幅才稳定存在，代换 $\lambda=h/p$ 立即给出 $L=rp=n\hbar$——玻尔的人为角动量量子化假设在德布罗意图像下化为自然的波动边界条件。</p>
</div>
""",

    # ---------- 第 2 章 ----------
    ("2026-09-09", "s3"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定义 2.1 · 玻恩统计诠释（1926）</span><span class="sub">POSTULATE</span></div>
  <p>描述微观粒子状态的复波函数 $\Psi(\mathbf{r},t)$ 本身不是直接可测的实体波，其模平方 $\rho(\mathbf{r},t) = |\Psi(\mathbf{r},t)|^2$ 给出 $t$ 时刻在空间点 $\mathbf{r}$ 附近单位体积内发现该粒子的<strong>几率密度</strong>；在全空间找到粒子的总几率为 $1$，即归一化条件 $\int |\Psi(\mathbf{r},t)|^2\,\mathrm{d}\tau = 1$。</p>
</div>
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 单电子逐个射入为何依然出现干涉条纹？</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>干涉不是“多个电子相互碰撞”的结果，而是<strong>单个电子的几率幅自身与自身相干叠加</strong>（$\Psi = \Psi_1 + \Psi_2$）。屏上每一次闪光都是定域的粒子点（粒子性），但成千上万次独立事件累积出的空间分布服从 $|\Psi_1+\Psi_2|^2$（波动性）。一旦在缝后加装路径探测器，“通过哪条缝”变为可区分事实，交叉干涉项 $2\operatorname{Re}(\Psi_1^*\Psi_2)$ 立即消失。</p>
</div>
""",
    ("2026-09-14", "s1"): r"""
<div class="example">
  <div class="ms-callout-title"><span>例题 2.1 · 一维指数型波函数的归一化与最概然位置</span><span class="sub">WORKED EXAMPLE</span></div>
  <p><strong>题目：</strong>设粒子一维波函数为 $\psi(x) = A x e^{-\lambda x}\;(x\ge 0)$、$\psi(x)=0\;(x<0)$（$\lambda>0$）。求归一化常数 $A$ 及最概然位置 $x_{\mathrm{mp}}$。</p>
  <div class="ex-sol">
    <p><strong>解：</strong>由归一化条件 $1 = |A|^2 \int_0^\infty x^2 e^{-2\lambda x}\,\mathrm{d}x$，利用 $\int_0^\infty x^n e^{-\alpha x}\,\mathrm{d}x = n!/\alpha^{n+1}$ 得积分值为 $2!/(2\lambda)^3 = 1/(4\lambda^3)$，取实正数得 $A = 2\lambda^{3/2}$。</p>
    <p>令几率密度 $\rho(x)=4\lambda^3 x^2 e^{-2\lambda x}$ 的导数为零：$\rho'(x)=8\lambda^3 x(1-\lambda x)e^{-2\lambda x}=0$，结合边界 $\rho(0)=\rho(\infty)=0$，知最概然位置为 $x_{\mathrm{mp}} = 1/\lambda$。</p>
  </div>
</div>
""",
    ("2026-09-16", "s2"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定理 2.1 · 几率定域守恒与连续性方程</span><span class="sub">THEOREM</span></div>
  <p>只要势能 $V(\mathbf{r},t)$ 为实函数，含时薛定谔方程自动蕴含定域几率守恒方程：</p>
  <div class="doc-eq">$$\frac{\partial\rho}{\partial t} + \nabla\cdot\mathbf{J} = 0,\qquad \mathbf{J} = \frac{\hbar}{2mi}\left(\Psi^*\nabla\Psi - \Psi\nabla\Psi^*\right)$$</div>
  <p>由此推知：波函数在任何有限区域内不会凭空产生或湮灭几率，若初态已归一化，则在含时演化全过程中始终保持归一化。</p>
</div>
""",

    # ---------- 第 3 章 ----------
    ("2026-09-21", "s2"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定理 3.1 · 一维束缚定态非简并定理</span><span class="sub">THEOREM</span></div>
  <p>对于任意一维势场 $V(x)$，凡满足无穷远处趋零条件（$\psi(\pm\infty)\to 0$）的束缚定态能级均<strong>不可能简并</strong>；且对实势场，其定态波函数总可在相差一常相位因子的意义下选为实函数。</p>
</div>
""",
    ("2026-09-23", "s3"): r"""
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 隧道效应是否违反能量守恒？</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>不违反。当粒子处于 $E < U_0$ 的垒内区域时，波函数呈指数衰减而非振荡，此时不能同时赋予粒子精确的位置与精确的动能。若试图用探针把粒子“定位”在宽度小于 $1/\kappa$ 的垒内，由不确定度关系 $\Delta p \gtrsim \hbar\kappa = \sqrt{2m(U_0-E)}$，探测过程本身注入的动能涨落 $\Delta p^2/(2m) \gtrsim U_0 - E$ 恰好足以把粒子抬过势垒顶。</p>
</div>
""",
    ("2026-09-28", "s1"): r"""
<div class="example">
  <div class="ms-callout-title"><span>例题 3.1 · 吸引 δ 势阱的唯一束缚态</span><span class="sub">WORKED EXAMPLE</span></div>
  <p><strong>题目：</strong>求一维吸引势 $V(x) = -\alpha\delta(x)\;(\alpha>0)$ 的全部束缚态能级与归一化波函数。</p>
  <div class="ex-sol">
    <p><strong>解：</strong>束缚态能量 $E<0$，令 $\kappa = \sqrt{-2mE}/\hbar > 0$。在 $x\neq 0$ 处 $\psi''=\kappa^2\psi$，结合无穷远衰减与原点连续，得 $\psi(x) = A e^{-\kappa|x|}$。</p>
    <p>代入导数跃变条件 $\psi'(0^+)-\psi'(0^-) = -\dfrac{2m\alpha}{\hbar^2}\psi(0)$，即 $-2\kappa A = -\dfrac{2m\alpha}{\hbar^2}A$，解得唯一的 $\kappa = \dfrac{m\alpha}{\hbar^2}$。故该势阱存在且仅存在一个束缚态：</p>
    <div class="doc-eq">$$E_0 = -\frac{m\alpha^2}{2\hbar^2},\qquad \psi_0(x) = \sqrt{\kappa}\,e^{-\kappa|x|}$$</div>
  </div>
</div>
""",
    ("2026-09-30", "s1"): r"""
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 为什么零点能无法通过降温消除？</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>若强行把谐振子按经典方式“静止”在势阱底部 $x=0$，则位置涨落 $\Delta x \to 0$，根据海森堡不确定度关系，动量涨落 $\Delta p \ge \hbar/(2\Delta x)$ 将趋于无穷，导致平均动能爆炸。基态能级 $E_0 = \frac{1}{2}\hbar\omega$ 正是势能局域化压缩与动能展宽相竞争后达到的最低能量平衡点。</p>
</div>
""",

    # ---------- 第 4 章 ----------
    ("2026-10-12", "s2"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定理 4.1 · 厄米算符的三大基本性质</span><span class="sub">THEOREM</span></div>
  <p>设 $\hat{A}$ 为满足 $\langle\phi|\hat{A}\psi\rangle = \langle\hat{A}\phi|\psi\rangle$ 的线性厄米算符，则：（1）其一切本征值 $A_n$ 必为<strong>实数</strong>；（2）属于不同本征值的本征函数彼此<strong>正交</strong>（$\langle\psi_m|\psi_n\rangle=0, A_m\neq A_n$）；（3）全体本征函数构成 Hilbert 空间中的<strong>完备正交归一系</strong>，任意态均可展开为 $\psi = \sum_n c_n\psi_n$ 且测得 $A_n$ 的几率为 $|c_n|^2$。</p>
</div>
""",
    ("2026-10-12", "s3"): r"""
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 不确定度关系不是仪器精度的限制</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>$\Delta x\,\Delta p_x \ge \hbar/2$ 刻画的是<strong>量子态本身固有的统计涨落</strong>（对大量全同制备的系综分别测量位置与动量所得标准差之积），而非单次测量仪器粗糙带来的误差。即使使用理想无噪声仪器，也不存在一个波函数能同时把位置与动量压缩到下界以下；唯有高斯波包恰好取到等号。</p>
</div>
""",
    ("2026-10-14", "s3"): r"""
<div class="example">
  <div class="ms-callout-title"><span>例题 4.1 · 用海尔曼–费曼定理秒算谐振子的 ⟨T⟩ 与 ⟨V⟩</span><span class="sub">WORKED EXAMPLE</span></div>
  <p><strong>题目：</strong>已知一维谐振子哈密顿量 $\hat{H} = \dfrac{\hat{p}^2}{2m} + \dfrac{1}{2}m\omega^2\hat{x}^2$，本征能级 $E_n = (n+\frac{1}{2})\hbar\omega$，不作波函数积分，直接求定态下平均势能 $\langle V\rangle_n$ 与平均动能 $\langle T\rangle_n$。</p>
  <div class="ex-sol">
    <p><strong>解：</strong>令劲度系数 $k = m\omega^2$ 作为参量，则 $\hat{H} = \dfrac{\hat{p}^2}{2m}+\dfrac{1}{2}k\hat{x}^2$，$E_n = (n+\frac{1}{2})\hbar\sqrt{k/m}$。由海尔曼–费曼定理 $\dfrac{\partial E_n}{\partial k} = \left\langle\dfrac{\partial\hat{H}}{\partial k}\right\rangle_n$：</p>
    <div class="doc-eq">$$\frac{1}{2}\langle x^2\rangle_n = \frac{\partial E_n}{\partial k} = \frac{1}{2k}E_n \implies \langle V\rangle_n = \frac{1}{2}k\langle x^2\rangle_n = \frac{1}{2}E_n$$</div>
    <p>由总能量守恒即得 $\langle T\rangle_n = E_n - \langle V\rangle_n = \dfrac{1}{2}E_n$，与位力定理 $2\langle T\rangle = 2\langle V\rangle$ 完美印证。</p>
  </div>
</div>
""",

    # ---------- 第 5 章 ----------
    ("2026-10-21", "s2"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定义 5.1 · 球谐函数与轨道角动量本征方程</span><span class="sub">DEFINITION</span></div>
  <p>球谐函数 $Y_l^m(\theta,\varphi)$ 是轨道角动量平方 $\hat{L}^2$ 与 $z$ 分量 $\hat{L}_z$ 在单位球面上的共同正交归一解，满足：</p>
  <div class="doc-eq">$$\hat{L}^2 Y_l^m = l(l+1)\hbar^2 Y_l^m,\qquad \hat{L}_z Y_l^m = m\hbar Y_l^m \qquad (l=0,1,2,\dots;\; m=-l,\dots,+l)$$</div>
  <p>在空间反演 $\mathbf{r}\to-\mathbf{r}$ 下具有确定的宇称：$Y_l^m(\pi-\theta,\varphi+\pi) = (-1)^l Y_l^m(\theta,\varphi)$。</p>
</div>
""",
    ("2026-10-28", "s1"): r"""
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 为何 1s 电子在核处几率密度最大，最可几半径却在 a₀？</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>体概率密度 $|\psi_{100}(r)|^2 = \frac{1}{\pi a_0^3}e^{-2r/a_0}$ 确实在原子核 $r=0$ 处达到极大；但半径为 $r$、厚度为 $\mathrm{d}r$ 的薄球壳体积为 $4\pi r^2\mathrm{d}r$，当 $r\to 0$ 时球壳体积趋于零。体密度随 $r$ 指数下降与球壳面积 $4\pi r^2$ 二次上升相乘，使径向几率分布 $P_{10}(r)=4r^2 e^{-2r/a_0}/a_0^3$ 恰好在玻尔半径 $r = a_0$ 处出现峰值。</p>
</div>
<div class="example">
  <div class="ms-callout-title"><span>例题 5.1 · 氢原子基态的平均半径与平均势能</span><span class="sub">WORKED EXAMPLE</span></div>
  <p><strong>题目：</strong>已知氢原子基态波函数 $\psi_{100}(r) = (\pi a_0^3)^{-1/2}e^{-r/a_0}$，求 $\langle r\rangle$、$\langle 1/r\rangle$ 与 $\langle V\rangle$。</p>
  <div class="ex-sol">
    <p><strong>解：</strong>利用球壳径向分布 $P_{10}(r) = \dfrac{4r^2}{a_0^3}e^{-2r/a_0}$ 及 $\Gamma$ 积分公式：</p>
    <div class="doc-eq">$$\langle r\rangle = \frac{4}{a_0^3}\int_0^\infty r^3 e^{-2r/a_0}\,\mathrm{d}r = \frac{4}{a_0^3}\cdot\frac{3!}{(2/a_0)^4} = \frac{3}{2}a_0,\qquad \left\langle\frac{1}{r}\right\rangle = \frac{4}{a_0^3}\int_0^\infty r e^{-2r/a_0}\,\mathrm{d}r = \frac{1}{a_0}$$</div>
    <p>由此立得平均势能 $\langle V\rangle = -e^2\langle 1/r\rangle = -e^2/a_0 = 2E_1 = -27.2\,\mathrm{eV}$，平均动能 $\langle T\rangle = -E_1 = +13.6\,\mathrm{eV}$。</p>
  </div>
</div>
""",

    # ---------- 第 6 章 ----------
    ("2026-10-19", "s1"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定义 6.1 · 力学量完全集（CSCO）与完备性恒等式</span><span class="sub">DEFINITION</span></div>
  <p>一组两两对易的独立厄米算符 $\{\hat{F}_1,\hat{F}_2,\dots\}$，若其共同本征值组合足以唯一标记 Hilbert 空间中的每一个基态（无剩余简并），则称之为一个<strong>力学量完全集</strong>。其归一化共同本征态 $\{|k\rangle\}$ 构成正交完备基，满足封闭性（完备性）关系 $\sum_k |k\rangle\langle k| = \hat{I}$。</p>
</div>
""",
    ("2026-10-19", "s2"): r"""
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 表象变换就是 Hilbert 空间的“旋转坐标系”</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>三维欧氏空间中，同一个矢量 $\mathbf{v}$ 在两套正交直角坐标系下有不同的三分量，但矢量长度与点积在正交旋转下不变。在量子力学中，Hilbert 空间中的抽象态矢 $|\psi\rangle$ 是客观物理状态，选择不同力学量完全集如同选定不同正交基；幺正变换 $U^\dagger U = I$ 保证一切跃迁几率 $|\langle\phi|\psi\rangle|^2$、对易关系和本征谱严格不变。</p>
</div>
""",
    ("2026-10-19", "s4"): r"""
<div class="example">
  <div class="ms-callout-title"><span>例题 6.1 · 海森堡绘景中自由粒子的位置演化</span><span class="sub">WORKED EXAMPLE</span></div>
  <p><strong>题目：</strong>已知一维自由粒子哈密顿量 $\hat{H} = \hat{p}^2/(2m)$，在海森堡绘景中求 $\hat{p}_H(t)$ 与 $\hat{x}_H(t)$。</p>
  <div class="ex-sol">
    <p><strong>解：</strong>由海森堡运动方程 $\dfrac{\mathrm{d}\hat{O}_H}{\mathrm{d}t} = \dfrac{1}{i\hbar}[\hat{O}_H, \hat{H}]$：</p>
    <div class="doc-eq">$$\frac{\mathrm{d}\hat{p}_H}{\mathrm{d}t} = \frac{1}{i\hbar}[\hat{p}_H, \hat{H}] = 0 \implies \hat{p}_H(t) = \hat{p}_H(0)$$</div>
    <div class="doc-eq">$$\frac{\mathrm{d}\hat{x}_H}{\mathrm{d}t} = \frac{1}{i\hbar}\left[\hat{x}_H, \frac{\hat{p}_H^2}{2m}\right] = \frac{\hat{p}_H(0)}{m} \implies \hat{x}_H(t) = \hat{x}_H(0) + \frac{\hat{p}_H(0)}{m}t$$</div>
  </div>
  <p class="ex-note"><strong>点评：</strong>算符演化形式与经典匀速直线运动 $x(t)=x_0+(p_0/m)t$ 惊人一致，却完整保留了 $[\hat{x}_H(t),\hat{p}_H(t)]=i\hbar$ 的量子不对易性。</p>
</div>
""",

    # ---------- 第 7 章 ----------
    ("2026-11-25", "s1"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定理 7.1 · 非简并定态微扰一、二级公式</span><span class="sub">THEOREM</span></div>
  <p>设 $\hat{H} = \hat{H}_0 + W$，且 $\hat{H}_0$ 的第 $k$ 个本征态 $|k^{(0)}\rangle$ 非简并，则能量至二阶、波函数至一阶的微扰修正为：</p>
  <div class="doc-eq">$$E_k^{(1)} = W_{kk},\qquad E_k^{(2)} = \sum_{m\neq k}\frac{|W_{mk}|^2}{E_k^{(0)} - E_m^{(0)}},\qquad |k^{(1)}\rangle = \sum_{m\neq k}\frac{W_{mk}}{E_k^{(0)} - E_m^{(0)}}|m^{(0)}\rangle$$</div>
</div>
""",
    ("2026-11-25", "s2"): r"""
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 能级为什么会“相互排斥”？</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>观察二级能量修正分母 $E_k^{(0)} - E_m^{(0)}$：所有比 $E_k^{(0)}$ 更高的能级都贡献负修正（把 $E_k$ 往下压），所有比 $E_k^{(0)}$ 更低的能级都贡献正修正（把 $E_k$ 往上推）。因此任意非零耦合 $W_{mk}$ 都会使相邻两条能级相互推开——这就是<strong>能级排斥（避免交叉）</strong>。基态下方没有任何能级，故基态二级能量修正必恒小于等于零。</p>
</div>
""",
    ("2026-11-30", "s2"): r"""
<div class="example">
  <div class="ms-callout-title"><span>例题 7.1 · 氢原子 n = 2 线性 Stark 效应的物理图景</span><span class="sub">WORKED EXAMPLE</span></div>
  <p><strong>要点回顾：</strong>在沿 $+z$ 方向的弱静电场 $\mathcal{E}$ 中，微扰 $W = e\mathcal{E}z$ 具有奇宇称且与 $\hat{L}_z$ 对易。在 $n=2$ 的四重简并子空间 $\{\psi_{200}, \psi_{210}, \psi_{211}, \psi_{21,-1}\}$ 中：</p>
  <div class="ex-sol">
    <p>仅 $\psi_{200}$（偶宇称，$m=0$）与 $\psi_{210}$（奇宇称，$m=0$）之间存在非零矩阵元 $W_{12} = -3e\mathcal{E}a_0$；解 $2\times 2$ 久期方程立得裂距 $\Delta E = \pm 3e\mathcal{E}a_0$，对应的好零级态 $\frac{1}{\sqrt{2}}(\psi_{200}\mp\psi_{210})$ 电子云发生极化偏移，形成大小 $3ea_0$ 的永久电偶极矩。</p>
  </div>
</div>
""",

    # ---------- 第 8 章 ----------
    ("2026-11-11", "s2"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定义 8.1 · 泡利（Pauli）矩阵与自旋 1/2 代数</span><span class="sub">DEFINITION</span></div>
  <p>电子自旋算符表示为 $\hat{\mathbf{S}} = \dfrac{\hbar}{2}\boldsymbol{\sigma}$，三个泡利矩阵满足统一乘积恒等式 $\sigma_i\sigma_j = \delta_{ij}I + i\varepsilon_{ijk}\sigma_k$，等价于同时满足对易关系 $[\sigma_i,\sigma_j]=2i\varepsilon_{ijk}\sigma_k$ 与反对易关系 $\{\sigma_i,\sigma_j\}=2\delta_{ij}I$。</p>
</div>
<div class="physicsbox">
  <div class="ms-callout-title"><span>物理图像与理解 · 自旋不是“带电小球的经典自转”</span><span class="sub">PHYSICAL INSIGHT</span></div>
  <p>如果把电子看作半径为经典电子半径的带电小球，要产生 $\hbar/2$ 的自旋角动量，其表面赤道线速度将超过光速百倍，直接违背狭义相对论。电子自旋是与时空洛伦兹对称性（狄拉克方程）紧密相连的<strong>内禀量子自由度</strong>，二分量旋量在空间旋转 $2\pi$ 后反号，需旋转 $4\pi$ 才复原。</p>
</div>
""",
    ("2026-11-16", "s3"): r"""
<div class="example">
  <div class="ms-callout-title"><span>例题 8.1 · 用降算符一步构造两电子自旋单重态</span><span class="sub">WORKED EXAMPLE</span></div>
  <p><strong>题目：</strong>已知两电子自旋最高权态 $|S=1, M=1\rangle = |\uparrow\uparrow\rangle$，求 $|1,0\rangle$ 与正交单重态 $|0,0\rangle$。</p>
  <div class="ex-sol">
    <p><strong>解：</strong>将总降算符 $\hat{S}_- = \hat{S}_{1-} + \hat{S}_{2-}$ 作用在 $|1,1\rangle$ 上：右边得 $\hbar(|\downarrow\uparrow\rangle + |\uparrow\downarrow\rangle)$，左边得 $\sqrt{2}\hbar|1,0\rangle$，故对称三重态为</p>
    <div class="doc-eq">$$|1,0\rangle = \frac{1}{\sqrt{2}}\left(|\uparrow\downarrow\rangle + |\downarrow\uparrow\rangle\right)$$</div>
    <p>在 $M=0$ 二维子空间中取与 $|1,0\rangle$ 正交的归一化态，即得反对称单重态 $|0,0\rangle = \dfrac{1}{\sqrt{2}}(|\uparrow\downarrow\rangle - |\downarrow\uparrow\rangle)$。</p>
  </div>
</div>
""",
    ("2026-11-23", "s3"): r"""
<div class="definition">
  <div class="ms-callout-title"><span>定理 8.1 · 弱磁场反常塞曼劈裂与朗德 g_J 因子</span><span class="sub">THEOREM</span></div>
  <p>当外磁场导致的塞曼劈裂远小于自旋–轨道精细结构间距时，磁矩微扰在耦合基 $|nljm_j\rangle$ 中的一级能量修正为：</p>
  <div class="doc-eq">$$\Delta E_Z = g_J\,\mu_B B\,m_j,\qquad g_J = 1 + \frac{j(j+1) + s(s+1) - l(l+1)}{2j(j+1)}$$</div>
  <p>因电子自旋 $g_s=2\neq g_l=1$，不同 $(l,j)$ 支能级的 $g_J$ 各不相同，跃迁谱线分裂成多于三条的对称线组。</p>
</div>
""",
}

# 节级 3D 交互实验联动映射（按 (ch_num, sec_index) 定位，1-based 节号）：
# 确保全书全部 27 个独立 3D 实验室（M1–M27）都在最贴切的正文推导小节末尾挂载 .ms-demo 跳转卡片。
SECTION_DEMOS = {
    # ---------- 第 1 章：量子力学的诞生（M1–M4） ----------
    (1, 4): [
        {
            "mx": "M1",
            "slug": "01-blackbody-radiation",
            "title": "黑体辐射与紫外灾难",
            "desc": r"拖动 3D 黑体空腔温度与探测波长，同屏对比普朗克能量子截断与瑞利–金斯高频发散，直观检验维恩位移律与 $\sigma T^4$。",
        }
    ],
    (1, 6): [
        {
            "mx": "M2",
            "slug": "02-photoelectric-effect",
            "title": "光电效应与密立根遏止电势",
            "desc": r"在 3D 真空光电管中调节入射光波长、光强、金属逸出功与反向遏止电压，实时观察电子抛物折返与密立根 $V_s$–$\nu$ 线性律。",
        }
    ],
    (1, 7): [
        {
            "mx": "M3",
            "slug": "03-compton-scattering",
            "title": "康普顿散射与光子动量",
            "desc": r"直接拖拽 X 射线散射角 $\theta$，实时观测光子波长红移 $\Delta\lambda=\lambda_C(1-\cos\theta)$、反冲电子 3D 动量闭环与双峰散射谱。",
        }
    ],
    (1, 9): [
        {
            "mx": "M4",
            "slug": "04-bohr-debroglie",
            "title": "玻尔定态跃迁与轨道角动量量子化",
            "desc": r"在 3D 原子定态轨道间切换主量子数 $n$，亲手触发能级跃迁辐射光子，验证轨道角动量 $L=n\hbar$ 量子化条件。",
        }
    ],
    (1, 11): [
        {
            "mx": "M4",
            "slug": "04-bohr-debroglie",
            "title": "玻尔定态与德布罗意驻波",
            "desc": r"连续调节圆周非整数波数直观见证相消干涉与整数 $n$ 驻波闭合，同步演示物质波相速与群速关系。",
        }
    ],

    # ---------- 第 2 章：波函数与波动方程（M5–M7） ----------
    (2, 1): [
        {
            "mx": "M5",
            "slug": "05-double-slit-whichway",
            "title": "单电子双缝与路径探测",
            "desc": r"逐粒子发射单电子在荧光屏上累积统计干涉条纹，调节缝后探测激光强度，量化验证互补关系 $V^2+D^2=1$。",
        }
    ],
    (2, 4): [
        {
            "mx": "M6",
            "slug": "06-hilbert-superposition",
            "title": "希尔伯特空间与态叠加",
            "desc": r"在 3D 复波函数螺旋带中切换态混合比与相对相位 $\phi$，直观拆分经典概率和与量子交叉干涉项 $2\operatorname{Re}(c_1^*c_2\psi_1^*\psi_2)$。",
        }
    ],
    (2, 6): [
        {
            "mx": "M7",
            "slug": "07-wavepacket-spreading",
            "title": "自由高斯波包与色散扩散",
            "desc": r"观察 3D 复螺旋高斯波包按含时薛定谔方程传播与色散展宽，验证宽度演化律 $\sigma(t)=\sigma_0\sqrt{1+(\hbar t/2m\sigma_0^2)^2}$ 与动量谱不变性。",
        }
    ],

    # ---------- 第 3 章：一维定态问题（M8–M11） ----------
    (3, 2): [
        {
            "mx": "M8",
            "slug": "08-infinite-finite-well",
            "title": "无限深与有限深对称方势阱",
            "desc": r"在 3D 透明玻璃方势阱槽自由切换无限深与有限深模型，实时求解奇偶宇称超越方程、禁区指数穿透尾与双态叠加拍频。",
        }
    ],
    (3, 5): [
        {
            "mx": "M9",
            "slug": "09-barrier-tunneling",
            "title": "方势垒贯穿与共振透射",
            "desc": r"动态拼接三段复波函数，在 $E < U_0$ 区定量检验指数隧道贯穿，在 $E > U_0$ 区捕获 $T=1$ 共振透射峰并核验 $R+T=1$。",
        }
    ],
    (3, 6): [
        {
            "mx": "M10",
            "slug": "10-delta-potential",
            "title": "一维 δ 势与导数跃变",
            "desc": r"在 3D 锐利势刃实验台直观观测波函数在 $x=0$ 连续而一阶导数发生尖折跃变，同台对比吸引唯一束缚态与散射透射率。",
        }
    ],
    (3, 8): [
        {
            "mx": "M11",
            "slug": "11-harmonic-oscillator",
            "title": "线性谐振子与相干态",
            "desc": r"漫游 3D 抛物势能谷与 Hermite 本征波面，高亮经典转折点外穿透概率，并驱动最小不确定度相干态做无形变简谐往复振荡。",
        }
    ],

    # ---------- 第 4 章：力学量与算符（M12–M14） ----------
    (4, 4): [
        {
            "mx": "M12",
            "slug": "12-hermitian-commutator",
            "title": "厄米算符与对易关系",
            "desc": r"在 3D 希尔伯特谱几何台验证厄米算符实本征值与正交本征基，交互对比可对易算符 $[\hat A,\hat B]=0$ 与不对易算符作用顺序差异。",
        }
    ],
    (4, 5): [
        {
            "mx": "M13",
            "slug": "13-uncertainty-relation",
            "title": "一般不确定度关系与压缩态",
            "desc": r"拖动相空间 3D Wigner 准概率峰与压缩参数 $r$，观察位置–动量压缩权衡、面积下界 $\Delta x\Delta p=\hbar/2$ 与一般 Robertson 界。",
        }
    ],
    (4, 7): [
        {
            "mx": "M14",
            "slug": "14-ehrenfest-conservation",
            "title": "埃伦费斯特定理与守恒量",
            "desc": r"将波包期望轨迹 $\langle\hat x\rangle(t)$ 与经典质点同台演化：在谐振子中严格重合，在非谐四次势中展示量子展宽偏离与守恒期望校验。",
        }
    ],

    # ---------- 第 5 章：三维定态与中心力场（M15–M18） ----------
    (5, 2): [
        {
            "mx": "M15",
            "slug": "15-spherical-harmonics",
            "title": "角动量量子化与球谐函数",
            "desc": r"实时重构 3D 球谐曲面 $|Y_l^m(\theta,\varphi)|$（支持实球谐双色与复相位旋流），同台绘制角动量空间量子化进动锥 $\sqrt{l(l+1)}\hbar$ 与 $m\hbar$。",
        }
    ],
    (5, 4): [
        {
            "mx": "M17",
            "slug": "17-hydrogen-radial-well",
            "title": "三维球方势阱与 s 态束缚临界",
            "desc": r"切换至三维球方势阱模式，调节势阱深度与半径直观检验 $s$ 态束缚临界条件 $V_0 a^2 > \pi^2\hbar^2/(8m)$ 与径向波函数衰减。",
        }
    ],
    (5, 6): [
        {
            "mx": "M17",
            "slug": "17-hydrogen-radial-well",
            "title": "有效离心势、径向概率与球方势阱",
            "desc": r"探索 3D 有效离心势漏斗 $V_{\mathrm{eff}}(r)$ 与同心径向概率壳层 $P_{nl}(r)=r^2|R_{nl}|^2$，实时核验最可几半径、径向节点与 14 条解析自检。",
        }
    ],
    (5, 7): [
        {
            "mx": "M16",
            "slug": "16-hydrogen-orbitals-3d",
            "title": "氢原子 3D 电子云与轨道切片",
            "desc": r"漫游 $n\le 4$ 全解析 3D 体积电子云（1s–4f），实时开启 $xOz$ 或八分体剖面切割，清晰透视内部径向球节面与角向锥节面。",
        }
    ],
    (5, 11): [
        {
            "mx": "M18",
            "slug": "18-hydrogen-spectrum-zeeman",
            "title": "氢原子光谱与正常塞曼效应",
            "desc": r"在 3D 发光能级阶梯点选跃迁发射真实谱线颜色光子，开启外磁场线圈实时观测 $\Delta E=m_l\mu_B B$ 正常塞曼三线分裂。",
        }
    ],

    # ---------- 第 6 章：表象理论（M19–M21） ----------
    (6, 2): [
        {
            "mx": "M19",
            "slug": "19-dirac-matrix-basis",
            "title": "狄拉克符号与幺正表象变换",
            "desc": r"拖拽 3D 正交基架幺正旋转角，见证态矢 $|\psi\rangle$ 空间不变而展开系数与算符矩阵 $A'=U^\dagger AU$ 协同变换且迹与本征值恒定。",
        }
    ],
    (6, 3): [
        {
            "mx": "M20",
            "slug": "20-position-momentum-rep",
            "title": "坐标表象与动量表象对偶",
            "desc": r"在 3D 双域傅里叶对偶实验台同步调控坐标波函数 $\psi(x)$ 与动量波函数 $\phi(p)$，直观检验宽窄反比展宽与帕塞瓦尔归一化守恒。",
        }
    ],
    (6, 4): [
        {
            "mx": "M21",
            "slug": "21-schrodinger-heisenberg",
            "title": "薛定谔绘景与海森堡绘景",
            "desc": r"3D 双球同步对照：左球态矢随时间进动而基矢静止，右球态矢静止而算符基架反向旋转，实时证实两绘景可观测量期望完全重合。",
        }
    ],

    # ---------- 第 7 章：定态问题的常用近似方法（M22–M24） ----------
    (7, 2): [
        {
            "mx": "M22",
            "slug": "22-two-level-avoided",
            "title": "两能级微扰与避免交叉",
            "desc": r"扫过失谐 $\Delta$ 与耦合强度 $V$ 漫游 3D 绝热能量曲面，对比精确对角化与二级微扰曲线，在共振点直击能级排斥与 $50/50$ 态杂化。",
        }
    ],
    (7, 3): [
        {
            "mx": "M23",
            "slug": "23-nondegenerate-stark-osc",
            "title": "外电场谐振子与基态二级修正",
            "desc": r"在 3D 倾斜抛物势阱中施加外电场 $-q\mathcal{E}x$，直观观察势谷平移、能量严格下沉 $\Delta E^{(2)}=-q^2\mathcal{E}^2/(2m\omega^2) < 0$ 与精确解逐阶对照。",
        }
    ],
    (7, 5): [
        {
            "mx": "M24",
            "slug": "24-hydrogen-stark-degenerate",
            "title": "简并微扰与氢原子斯塔克效应",
            "desc": r"进入氢原子 $n=2$ 四重简并 3D 轨道杂化室，对角化久期矩阵并亲眼见证 $|2s\rangle\pm|2p_0\rangle$ 产生永久电偶极极化与 $\pm 3ea_0\mathcal{E}$ 线性分裂。",
        }
    ],

    # ---------- 第 8 章：电子自旋与角动量耦合（M25–M27） ----------
    (8, 2): [
        {
            "mx": "M25",
            "slug": "25-stern-gerlach-bloch",
            "title": "斯特恩–盖拉赫与 Bloch 球",
            "desc": r"操作 3D 级联斯特恩–盖拉赫分束台（Z / Z→X / Z→X→Z）联动可拖拽 Bloch 球与拉莫尔进动，直观演示投影坍缩概率 $\cos^2(\theta/2)$。",
        }
    ],
    (8, 5): [
        {
            "mx": "M26",
            "slug": "26-spin-orbit-cg",
            "title": "角动量耦合与 Clebsch–Gordan 系数",
            "desc": r"在 3D 角动量矢量耦合锥中观察 $\mathbf{L}$ 与 $\mathbf{S}$ 绕总角动量 $\mathbf{J}$ 同步进动，切换 $\frac12\otimes\frac12$ 与 $1\otimes\frac12$ 读取精确 CG 展开权重。",
        }
    ],
    (8, 9): [
        {
            "mx": "M26",
            "slug": "26-spin-orbit-cg",
            "title": "自旋–轨道耦合与钠黄双线精细结构",
            "desc": r"在 3D 旋–轨耦合实验室中切换精细结构视图，观察 $3p_{3/2}$ 与 $3p_{1/2}$ 劈裂机制及钠原子 $D_1 / D_2$ 黄色双线光谱。",
        }
    ],
    (8, 10): [
        {
            "mx": "M27",
            "slug": "27-anomalous-zeeman",
            "title": "电子自旋磁矩与反常塞曼效应",
            "desc": r"在 3D 磁矩进动与光谱分裂仪中透视 $g_s=2$ 导致总磁矩不共线于 $\mathbf{J}$ 的几何本质，调节磁场连续观察弱场反常塞曼到强场帕邢–巴克过渡。",
        }
    ],
}
