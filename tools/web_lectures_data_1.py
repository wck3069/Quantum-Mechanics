# -*- coding: utf-8 -*-
"""网页版课件原文数据（第 1–12 讲：2026-08-31 至 2026-10-14，覆盖第 1–4 章）。
内容依据王健老师 2026 秋季学期课堂原始课件整理，保留完整物理脉络、公式推导与课堂思考题。
"""

LECTURES_PART_1 = [
    {
        "id": "2026-08-31",
        "date": "2026-08-31",
        "ch": 1,
        "pages": 29,
        "page_range": "P1–P29",
        "title": "第 1 章开篇：量子力学的地位与经典物理的困难",
        "tag": "绪论 · 黑体辐射",
        "lead": "量子力学与相对论构成现代物理学的两大支柱。本讲从十九世纪末经典物理学的总图像与“错觉”出发，梳理迈克耳逊–莫雷实验、三大实验危机，直到普朗克在黑体辐射中引入能量子假设。",
        "labs": [("黑体辐射交互实验", "../../chapters/01-birth/index.html#lab-blackbody")],
        "sections": [
            {
                "id": "s1",
                "page": "P1–P4",
                "title": "量子力学的地位与旧量子论的过渡性质",
                "body": r"""
<p>量子力学是描述微观粒子运动规律的理论，是深入了解物质的结构及其各种特性的基础。<strong>量子力学和相对论</strong>是现代物理学的两大支柱，它们导致了物理学在观念和思想上的彻底变革。</p>
<p>近代物理学的诸多分支——光谱理论、原子分子结构及其化学理论、原子核结构理论、激光原理、凝聚态物理、半导体与材料科学等——其基本理论几乎全部建立在量子力学原理之上。</p>
<p>十九世纪末二十世纪初，物理学探索从宏观深入到微观世界，大量新实验无法用经典理论解释。量子力学正是在这些实验事实与<strong>旧量子论（普朗克、爱因斯坦、玻尔量子论）</strong>的基础上建立起来的。旧量子论在经典框架上附加量子化假设，体系内部带有矛盾与局限，但它的成功指明了方向，它的缺陷揭示了彻底变革的必然性。</p>
"""
            },
            {
                "id": "s2",
                "page": "P5–P12",
                "title": "经典物理学的总图像：微粒说与波动说",
                "body": r"""
<p>十九世纪末，经典物理学把宇宙中的客体清晰地划分为两类：<strong>物质</strong>与<strong>辐射（电磁场）</strong>。</p>
<ul>
  <li><strong>物质的微粒说（P6–P10）：</strong>物质由遵从牛顿力学的完全可定域微粒构成，任一时刻的动力学状态由位置 $\mathbf{r}$ 与动量 $\mathbf{p}$（共 $6$ 个变量）完全确定。针对巨量自由度系统，气体分子运动论与统计力学应运而生，在几率意义下进一步巩固了微粒说。</li>
  <li><strong>辐射的波动说（P11–P12）：</strong>辐射遵从麦克斯韦电磁理论，动力学变量是空间每一点的电场与磁场分量（无穷多自由度），无法分割为定域微粒，在干涉和衍射中展现典型波动性。菲涅耳将杨氏干涉（1801）与惠更斯原理（1678）结合，解释了全部经典光学现象；麦克斯韦方程组则统一了光与电磁波：</li>
</ul>
<div class="doc-eq">$$\nabla\cdot\mathbf{E}=\rho,\qquad \nabla\times\mathbf{E}=-\frac{\partial\mathbf{B}}{\partial t},\qquad \nabla\cdot\mathbf{B}=0,\qquad \nabla\times\mathbf{B}=\frac{\partial\mathbf{E}}{\partial t}+\mathbf{J}$$</div>
<p>麦克斯韦预言电磁波存在，后由赫兹发现无线电波加以证实，光波被确认为电磁波谱中的一段。</p>
"""
            },
            {
                "id": "s3",
                "page": "P13–P22",
                "title": "经典物理学的错觉、以太危机与三大困难",
                "body": r"""
<p><strong>经典物理造成的错觉（P13–P14）：</strong>巨大成功使人们把原本对立的<strong>粒子</strong>与<strong>波</strong>两种描述方法绝对化、非此即彼；同时把<strong>拉普拉斯决定论</strong>奉为因果律的唯一形式——正如爱因斯坦后来所说“上帝是不玩掷骰子的”。遇到解释不了的现象时，人们总以为只是数学求解困难，而不怀疑基本方程。</p>
<p><strong>以太假说与狭义相对论（P15–P20）：</strong>经典物理学家企图类比声波介质，为光波设想无处不在的“以太”。1887 年<strong>迈克耳逊–莫雷实验</strong>测得光速与地球运动方向无关，否定了以太漂移。1905 年爱因斯坦摒弃绝对时间，建立狭义相对论，证明牛顿力学只是 $v\ll c$ 时的近似；但狭义相对论本质上仍延续了经典决定论框架。</p>
<div class="doc-result">
  <span class="lbl">20 世纪初经典物理学的三大困难（P21–P22）</span>
  <strong>a. 黑体辐射谱分布</strong>（紫外灾难）；<strong>b. 光电效应</strong>（红限与瞬时发射）；<strong>c. 原子的线状光谱与稳定性</strong>。这些精确实验规律不仅无法用经典理论说明，甚至与经典物理的根基直接冲突。
</div>
"""
            },
            {
                "id": "s4",
                "page": "P23–P29",
                "title": "黑体辐射：维恩、瑞利–金斯与普朗克能量子假设",
                "body": r"""
<p><strong>黑体辐射实验规律（P23–P24）：</strong>能全部吸收外来辐射而不反射的物体称为绝对黑体（带小孔的恒温空腔是理想近似）。实验表明，热平衡时腔内辐射能量密度按频率（或波长）的分布<strong>只取决于绝对温度 $T$</strong>，与空腔几何形状及壁面材料完全无关。</p>
<ul>
  <li><strong>维恩公式（1896，P25）：</strong>由热力学导出 $\rho_\nu\,\mathrm{d}\nu = \nu^3 f(\nu/T)\,\mathrm{d}\nu$，再作特殊假定得 $\rho_\nu\,\mathrm{d}\nu = c_1\nu^3 e^{-c_2\nu/T}\,\mathrm{d}\nu$。在高频（短波）区与实验吻合，低频区偏离。</li>
  <li><strong>瑞利–金斯公式（1900/1905，P26）：</strong>经典电动力学给出单位体积空腔在 $[\nu,\nu+\mathrm{d}\nu]$ 内的独立驻波模式数为 $\frac{8\pi\nu^2}{c^3}\,\mathrm{d}\nu$；经典能量均分定理赋予每个模式平均能量 $kT$（$k=1.38\times 10^{-23}\,\mathrm{J/K}$），于是得到：</li>
</ul>
<div class="doc-eq">$$\rho_\nu\,\mathrm{d}\nu = \frac{8\pi\nu^2}{c^3}\,kT\,\mathrm{d}\nu \qquad\text{（低频符合，高频 }\nu\to\infty\text{ 发散——“紫外灾难”）}$$</div>
<p><strong>普朗克能量子假设（1900，P27–P29）：</strong>普朗克放弃物质与辐射连续交换能量的经典假设，假定频率为 $\nu$ 的谐振子能量只能以不可再分的分立单元<strong>能量子 $\varepsilon = h\nu$</strong> 整数倍交换（普朗克常数 $h = 6.626\times 10^{-34}\,\mathrm{J\cdot s}$，量纲为作用量“能量×时间”或“动量×长度”）。由此得到全波段与实验精确符合的黑体辐射公式：</p>
<div class="doc-eq">$$\rho_\nu\,\mathrm{d}\nu = \frac{8\pi h\nu^3}{c^3}\cdot\frac{1}{e^{h\nu/kT}-1}\,\mathrm{d}\nu$$</div>
<p>检查两个极限：高频 $h\nu\gg kT$ 时 $e^{h\nu/kT}-1\approx e^{h\nu/kT}$，回到维恩公式；低频 $h\nu\ll kT$ 时 $e^{h\nu/kT}-1\approx h\nu/kT$，回到瑞利–金斯公式。刚提出时学界多将其视作凑巧成功的“数学把戏”，尚未意识到它掀开了量子时代的帷幕。</p>
"""
            },
        ],
    },
    {
        "id": "2026-09-02",
        "date": "2026-09-02",
        "ch": 1,
        "pages": 12,
        "page_range": "P30–P53",
        "title": "普朗克能量子、光电效应与康普顿散射",
        "tag": "能量子 · 光电效应",
        "lead": "爱因斯坦把能量子从“交换过程”推进到“辐射场本身”，提出光量子假说，成功解释光电效应与密立根遏止电势实验；康普顿散射进一步证明光子不仅携带能量，还携带确定动量。",
        "labs": [
            ("光电效应与密立根实验", "../../chapters/01-birth/index.html#lab-photoelectric"),
            ("康普顿散射实验", "../../chapters/01-birth/index.html#lab-compton"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P30–P36",
                "title": "光电效应三大实验特征与经典波动论的失败",
                "body": r"""
<p>光的波动说成功解释了干涉、衍射等传播现象，却在光的发射与吸收上遭遇彻底失败。光电效应实验呈现出三条尖锐特征：</p>
<ol>
  <li><strong>存在截止频率（红限 $\nu_0$）：</strong>只有入射光频率 $\nu>\nu_0$ 时才逸出光电子；若 $\nu<\nu_0$，无论光强多大、照射多久都无光电子产生。</li>
  <li><strong>最大初动能仅取决于频率：</strong>光电子最大动能只随光频线性增大，与光强无关；光强只决定单位时间逸出的光电子数目（饱和光电流）。</li>
  <li><strong>瞬时发射：</strong>只要 $\nu>\nu_0$，即使入射光极其微弱，光电子也在约 $3\times 10^{-9}\,\mathrm{s}$ 内立即射出，无需积累时间。</li>
</ol>
<p><strong>经典估算的致命矛盾（P35–P36）：</strong>按经典电磁波理论，能量在波面上连续均匀分布，金属表面一个原子截面积约 $10^{-19}\,\mathrm{m}^2$。当光强为 $10^{-6}\,\mathrm{W/m}^2$ 的弱光照射钠金属（脱出功约 $2.28\,\mathrm{eV}$）时，单个原子需要积累约 $10^7\,\mathrm{s}$（约 $115$ 天）才能获得足够能量逸出电子，与瞬时发射完全矛盾。</p>
"""
            },
            {
                "id": "s2",
                "page": "P37–P44",
                "title": "爱因斯坦光量子假说、密立根验证与光子气",
                "body": r"""
<p>1905 年爱因斯坦提出：电磁辐射本身由一束以光速 $c$ 运动的局域能量包——<strong>光量子（光子）</strong>组成，其能量与动量由普朗克–爱因斯坦关系给出：</p>
<div class="doc-eq">$$E = h\nu = \hbar\omega,\qquad p = \frac{E}{c} = \frac{h}{\lambda},\qquad \mathbf{p} = \hbar\mathbf{k} \qquad\left(\hbar = \frac{h}{2\pi} = 1.0545\times 10^{-34}\,\mathrm{J\cdot s}\right)$$</div>
<p>一个电子一次性吸收一个光子的全部能量 $h\nu$，克服金属脱出功 $W_0$ 后，剩余能量转化为光电子最大初动能：</p>
<div class="doc-eq">$$E_{\mathrm{kin}} = \frac{1}{2}mv_m^2 = h\nu - W_0$$</div>
<p><strong>密立根实验验证（Phys. Rev. 7, 355, 1916，P41–P43）：</strong>在收集极与阴极间施加反向减速电势差 $-V$，光电流恰好截止时的遏止电压 $V_s$ 满足 $eV_s = h\nu - W_0$。密立根原本意在证伪光量子说，结果却以极高精度测出 $V_s$–$\nu$ 直线的斜率 $h/e$，所得 $h$ 值与黑体辐射完全一致。</p>
<p><strong>光子气导出普朗克公式（P44）：</strong>把空腔辐射场视为零静质量、两偏振自由度（$g=2$）的玻色光子气，由玻色–爱因斯坦分布与相空间态密度直接积分，即可不依赖谐振子假定地导出普朗克黑体辐射公式。</p>
<div class="doc-think">
  <strong>课堂深度思考（P45–P47）：</strong><br>
  1. 经典物理中能否仅用宏观基本常数组合出与材料、光强无关的普适比值 $E/\nu$？<br>
  2. 电子在吸收光子前，如何“判断”入射光子能量是否大于逸出功 $W_0$？这提示不能把相互作用简单看成经典台球式的先测再吃。<br>
  3. 光子是电磁场的粒子化激发，它究竟是怎样的客观实体？
</div>
"""
            },
            {
                "id": "s3",
                "page": "P48–P53",
                "title": "康普顿散射：光量子动量守恒的铁证",
                "body": r"""
<p>高频 X 射线入射到石墨等轻元素靶材上时，外层电子束缚能远小于光子能量，可视为近似静止的自由电子。经典电动力学预言电子在入射波驱动下作同频受迫振荡，散射波波长应保持 $\lambda'=\lambda$ 不变。</p>
<p>实验却在原波长之外观测到一条波长变长（红移）的散射谱线，且波长增量仅依赖于散射角 $\theta$。把散射视作光子与静止自由电子的相对论弹性碰撞，联立能量守恒与动量守恒：</p>
<div class="doc-eq">$$\begin{cases} h\nu + m_e c^2 = h\nu' + \sqrt{p_e^2 c^2 + m_e^2 c^4} \\ \mathbf{p}_\gamma = \mathbf{p}'_\gamma + \mathbf{p}_e \end{cases} \quad\Longrightarrow\quad \lambda' - \lambda = \lambda_C (1 - \cos\theta)$$</div>
<p>其中电子康普顿波长 $\lambda_C = \dfrac{h}{m_e c} \approx 2.426\,\mathrm{pm}$。$\lambda_C$ 正比于 $h$，说明波长偏移是纯量子效应：当 $h\to 0$ 时 $\Delta\lambda\to 0$，退回经典汤姆逊散射。</p>
<div class="doc-result">
  <span class="lbl">小结与实用换算（P52–P53）</span>
  单光子能量 $E_{\text{photon}} = \dfrac{hc}{\lambda} \approx \dfrac{1240}{\lambda\,(\mathrm{nm})}\,\mathrm{eV}$。一盏 $100\,\mathrm{W}$ 灯泡每秒辐射 $100\,\mathrm{J}$ 黄光（$\lambda\approx 600\,\mathrm{nm}$），约包含 $3\times 10^{20}$ 个光子，因此宏观上呈现连续平滑的电磁波。思考：<em>一个光子能否自发分裂成两个？</em>
</div>
"""
            },
        ],
    },
    {
        "id": "2026-09-07",
        "date": "2026-09-07",
        "ch": 1,
        "pages": 5,
        "page_range": "P54–P62",
        "title": "原子结构的玻尔理论",
        "tag": "玻尔模型 · 定态跃迁",
        "lead": "从原子尺度估算与卢瑟福核式模型的辐射坍缩危机出发，结合巴耳末–里德伯氢光谱经验律，推导玻尔原子模型的轨道量子化与分立能级公式。",
        "labs": [
            ("玻尔轨道与德布罗意驻波", "../../chapters/01-birth/index.html#lab-debroglie"),
            ("氢原子能级与光谱", "../../levels.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P54–P59",
                "title": "原子尺度、卢瑟福模型的困难与氢光谱规律",
                "body": r"""
<p><strong>原子尺度估算（P54–P55）：</strong>$1\,\mathrm{cm}^3$ 液体或固体质量约 $1\,\mathrm{g}$，包含约阿伏伽德罗常数 $N_A\sim 6\times 10^{23}$ 个原子，故单个原子线度约为 $(1/N_A)^{1/3}\sim 10^{-8}\,\mathrm{cm} = 1\,\text{\AA}$。</p>
<p>1897 年 J. J. 汤姆逊发现电子，说明原子内部可分且含负电荷；1910 年卢瑟福根据盖革–马尔斯登 $\alpha$ 粒子大角散射实验，确立了带正电微小原子核居中的<strong>有核模型</strong>。然而经典电动力学立即给出致命灾难：绕核加速运动的电子必然持续辐射电磁波，能量在约 $10^{-9}\,\mathrm{s}$ 内耗尽并螺旋坠入原子核，且辐射频率应是连续谱——经典物理无法解释原子的稳定存在与分立线状光谱。</p>
<p><strong>氢原子光谱经验公式（P58–P59）：</strong></p>
<div class="doc-eq">$$\text{Balmer (1885): }\lambda_n = 3646\times\frac{n^2}{n^2-4}\,\text{\AA}\qquad (n=3,4,5,\dots)$$</div>
<div class="doc-eq">$$\text{Rydberg–Ritz (1890/1908): }\frac{1}{\lambda} = R_H\left(\frac{1}{n^2}-\frac{1}{m^2}\right),\qquad R_H = 109677.581\,\mathrm{cm}^{-1}$$</div>
"""
            },
            {
                "id": "s2",
                "page": "P60–P62",
                "title": "玻尔原子模型（1913）：定态、跃迁与角动量量子化",
                "body": r"""
<p>仅靠经典常数 $e, m, c$ 只能组合出经典电子半径 $r_e = e^2/(mc^2) \approx 2.8\times 10^{-13}\,\mathrm{cm}$，比真实原子小五个数量级；必须引入普朗克常数 $\hbar$ 才能得到 $\text{\AA}$ 量级的原子尺度。</p>
<p>1913 年玻尔提出三条基本假设：（1）<strong>定态假设</strong>——原子只能处于一系列分立的能量定态，电子在定态轨道上不辐射电磁波；（2）<strong>频率条件</strong>——原子仅在两定态间跃迁时吸收或发射光子，$h\nu = |E_n - E_m|$；（3）<strong>角动量量子化条件</strong>——轨道角动量取 $\hbar$ 的整数倍。</p>
<div class="doc-eq">$$\frac{mv^2}{r} = \frac{e^2}{r^2},\qquad J = mvr = n\hbar \quad(n=1,2,3,\dots)$$</div>
<p>联立解出氢原子定态轨道半径与能级（高斯制；国际单位制将 $e^2$ 换为 $e^2/(4\pi\varepsilon_0)$）：</p>
<div class="doc-eq">$$r_n = n^2 \frac{\hbar^2}{me^2} = n^2 a_0\;(a_0\approx 0.529\,\text{\AA}),\qquad E_n = -\frac{me^4}{2\hbar^2 n^2} = -\frac{13.6\,\mathrm{eV}}{n^2}$$</div>
<p>由此理论算出的里德伯常数与光谱实验高度吻合，并成功预言了紫外区的赖曼线系（1914 年被实验证实）。</p>
"""
            },
        ],
    },
    {
        "id": "2026-09-09",
        "date": "2026-09-09",
        "ch": 1,
        "pages": 23,
        "page_range": "P63–P105",
        "title": "玻尔–索末菲模型、德布罗意物质波与波函数统计解释",
        "tag": "旧量子论 · 物质波 · 统计解释",
        "lead": "从玻尔–索末菲推广与旧量子论的原理性矛盾切入，引出德布罗意物质波与相/群速度，进而进入第 2 章核心：单电子衍射、双缝干涉、路径探测与玻恩统计解释。",
        "labs": [
            ("德布罗意驻波实验", "../../chapters/01-birth/index.html#lab-debroglie"),
            ("单电子双缝与路径探测", "../../chapters/02-wavefunction/index.html#lab-doubleslit"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P63–P67",
                "title": "索末菲推广、弗兰克–赫兹实验与旧量子论局限",
                "body": r"""
<p>1914 年<strong>弗兰克–赫兹实验</strong>通过低能电子与汞原子非弹性碰撞，直接证实原子内部能量确实分立。1916 年<strong>索末菲</strong>把玻尔圆轨道推广到多自由度周期运动（椭圆轨道）与相对论修正：</p>
<div class="doc-eq">$$\oint p_i\,\mathrm{d}q_i = n_i h$$</div>
<p><strong>玻尔理论的根本局限（P65–P67）：</strong></p>
<ul>
  <li>无法处理氦原子及更复杂的多电子原子光谱，无法解释反常塞曼效应，不能计算光谱线强度，对散射等非束缚态无能为力。</li>
  <li><strong>原理性矛盾：</strong>一面保留经典轨道（位置与动量同时精确确定），一面强加量子化禁戒；且跃迁假设仿佛要求电子具有“先验智慧”，预先知晓目标能级与入射光子频率是否匹配。</li>
</ul>
"""
            },
            {
                "id": "s2",
                "page": "P68–P77",
                "title": "德布罗意物质波、驻波条件与实验验证",
                "body": r"""
<p>1924 年德布罗意由自然界对称性出发，提出一切实物微粒同样具有波粒二象性，其能量 $E$、动量 $\mathbf{p}$ 与物质波频率 $\nu$、波长 $\lambda$ 满足与光子完全相同的关系：</p>
<div class="doc-eq">$$E = h\nu = \hbar\omega,\qquad \mathbf{p} = \hbar\mathbf{k},\qquad \lambda = \frac{h}{p}$$</div>
<p><strong>用物质波重释玻尔量子化（P70）：</strong>电子绕核形成稳定定态的条件，是圆周长恰好容纳整数个德布罗意波长 $2\pi r = n\lambda = n(h/p)$，即 $L = rp = n\hbar$——玻尔角动量量子化自然化为环形驻波闭合条件！</p>
<p><strong>相速度与群速度（P72–P73）：</strong>由相对论关系 $E^2 = p^2 c^2 + m_0^2 c^4$，物质波相速度 $v_p = \omega/k = E/p = c^2/v > c$，但携带能量与粒子定位的是波包的<strong>群速度</strong>：</p>
<div class="doc-eq">$$v_g = \frac{\mathrm{d}\omega}{\mathrm{d}k} = \frac{\mathrm{d}E}{\mathrm{d}p} = \frac{pc^2}{E} = v$$</div>
<p><strong>实验证实与宏观极限（P74–P77）：</strong>经电压 $V$ 加速的电子波长 $\lambda \approx \dfrac{1.225}{\sqrt{V}}\,\mathrm{nm}$（$54\,\mathrm{V}$ 时 $\lambda=0.167\,\mathrm{nm}$，与镍晶体晶格常数同量级），1927 年<strong>戴维孙–革末实验</strong>与 G. P. 汤姆逊实验先后观测到清晰的电子衍射。而质量 $60\,\mathrm{g}$、速度 $1000\,\mathrm{m/s}$ 的子弹波长仅 $1.1\times 10^{-35}\,\mathrm{cm}$，波动性完全无法察觉。</p>
"""
            },
            {
                "id": "s3",
                "page": "P78–P99",
                "title": "单电子衍射、双缝干涉与玻恩统计解释（1926）",
                "body": r"""
<p>经典轨道概念失效后，微观粒子的状态必须用复函数——<strong>波函数 $\Psi(\mathbf{r},t)$</strong> 描述。单电子圆孔衍射与双缝干涉实验把波与粒子的统一展露无遗：</p>
<ul>
  <li><strong>单电子逐个通过：</strong>即使将束流减弱到装置内每次仅有一个电子，每个电子仍在底片上击出一个局域小点（粒子性）；但长时间累积后，落点密度分布精准重现衍射环纹与干涉条纹（波动性）。</li>
  <li><strong>玻恩统计解释（1926）：</strong>$|\Psi(\mathbf{r},t)|^2$ 给出了 $t$ 时刻在 $\mathbf{r}$ 附近单位体积内找到粒子的<strong>几率密度</strong>。$\Psi$ 不是经典媒质振动，而是呈现相干叠加的<strong>几率幅波</strong>。</li>
</ul>
<div class="doc-eq">$$P_1 = |\varphi_1|^2,\qquad P_2 = |\varphi_2|^2,\qquad P_{12} = |\varphi_1 + \varphi_2|^2 = P_1 + P_2 + 2\sqrt{P_1 P_2}\cos\delta$$</div>
<p><strong>路径探测与海森堡测不准原理（P97–P99）：</strong>若在双缝后放光源监测电子经过哪条缝，光子与电子的相互作用带来不可控扰动，破坏两路径间的相位关系，底板分布立刻退化为经典相加 $P = P_1 + P_2$。海森堡指出：<em>一个过程若有两条以上可能路径，一旦观测确定了其中一条，就必然摧毁各路径之间的干涉。</em></p>
"""
            },
            {
                "id": "s4",
                "page": "P100–P105",
                "title": "量子态与力学量的统计描述",
                "body": r"""
<p>处于给定量子态 $\Psi$ 中的微观粒子，其位置、动量、能量、角动量等力学量一般并不具有单一确定值，而是以特定概率分布取一系列可能值，这些概率分布完全由波函数 $\Psi$ 决定。波函数是量子态的数学表示，故又称<strong>态函数</strong>；$\Psi(\mathbf{r},t)$ 随时间的演化即表达了量子系统的运动规律。</p>
"""
            },
        ],
    },
    {
        "id": "2026-09-14",
        "date": "2026-09-14",
        "ch": 2,
        "pages": 12,
        "page_range": "P106–P132",
        "title": "波函数性质、态叠加与薛定谔方程的建立",
        "tag": "波函数 · 归一化 · 薛定谔方程",
        "lead": "建立波函数公设、归一化条件、标准条件与 Hilbert 空间态叠加原理；随后列出量子波动方程的五大先决条件，说明虚数 i 的必然性，并沿哈密顿–雅可比方程类比导出含时薛定谔方程。",
        "labs": [
            ("波函数归一化与态叠加", "../../chapters/02-wavefunction/index.html#lab-superposition"),
            ("虚数 i 与台阶势波动", "../../chapters/02-wavefunction/index.html#lab-schrodinger"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P106–P109",
                "title": "波函数归一化与标准条件",
                "body": r"""
<p>在非相对论情形下没有粒子的产生与湮灭，粒子在全空间出现的总几率必为 $1$：</p>
<div class="doc-eq">$$\int |\Psi(\mathbf{r},t)|^2\,\mathrm{d}\tau = 1$$</div>
<p>由此可知：（1）$\Psi$ 与 $C\Psi$（$C\neq 0$）描述完全相同的物理状态；（2）归一化因子不唯一，可相差一个任意常数相因子 $e^{i\alpha}$（总体相位不改变 $|\Psi|^2$，但叠加态中各项的<strong>相对相位</strong>直接影响干涉）；（3）自由粒子平面波等非束缚态无法按上式归一，需改用 $\delta$ 函数归一或箱归一。</p>
<p><strong>波函数标准条件（P109）：</strong>在定义域内除可数个奇点外，波函数处处<strong>单值、连续、平方可积</strong>，且在有限势场中一阶导数连续。</p>
"""
            },
            {
                "id": "s2",
                "page": "P110–P115",
                "title": "态叠加原理、Hilbert 空间与量子因果性",
                "body": r"""
<p>若 $\Psi_1,\Psi_2$ 是同一系统的可能量子态，则任意线性组合 $\Psi = c_1\Psi_1 + c_2\Psi_2$ 也是该系统的可能状态。注意：<strong>量子叠加针对同一个物理系统，是在抽象态空间（Hilbert 空间）而非物理空间进行的</strong>。例如自旋向上态 $\Phi_\uparrow$ 与向下态 $\Phi_\downarrow$ 的叠加 $\frac{1}{\sqrt{2}}(\Phi_\uparrow+\Phi_\downarrow)$ 并不代表自旋为零，而是测量时各以 $1/2$ 概率测得向上或向下。</p>
<div class="doc-eq">$$(\psi,\Phi) = \int \psi^*(\mathbf{r},t)\Phi(\mathbf{r},t)\,\mathrm{d}\tau,\qquad (\psi,\Phi)=(\Phi,\psi)^*,\qquad (\Phi,\Phi)\ge 0$$</div>
<p><strong>对波动方程的限制与量子因果性（P114–P115）：</strong>态叠加原理直接要求波动方程必为<strong>线性齐次微分方程</strong> $\hat{L}_t\Psi=0$。给定初态 $\Psi(\mathbf{r},t_0)$ 后，未来任意时刻的<strong>波函数（量子态）</strong>由方程完全决定；但单次测量得到的物理量取值遵循统计概率规律。</p>
"""
            },
            {
                "id": "s3",
                "page": "P116–P124",
                "title": "量子波动方程的五大先决条件与虚数 i 的角色",
                "body": r"""
<ol>
  <li><strong>线性齐次方程：</strong>保证态叠加原理在任意时刻成立。</li>
  <li><strong>系数不含状态参量（如 $E,p$）且包含 $\hbar$：</strong>否则方程仅对特定能量的态成立，破坏叠加原理。</li>
  <li><strong>对空间坐标不高于二阶：</strong>保证在标准初边值条件下解唯一（斯图姆–刘维尔理论）。</li>
  <li><strong>对时间是一阶导数且必须含虚数 $i$：</strong>仅由初态 $\Psi(t_0)$ 唯一决定演化，要求时间导数为一阶；但实系数一阶时间方程 $\partial_t u = D\partial_x^2 u$ 是不可逆的热扩散方程，波包会耗散消失。只有引入虚数 $i$，才能得到几率守恒的振荡波动解——这正是波函数必须取复数的深刻原因。</li>
  <li><strong>满足对应原理：</strong>在 $\hbar\to 0$ 极限下过渡到经典力学（哈密顿–雅可比方程），正如波动光学在 $\lambda\to 0$ 过渡到几何光学。</li>
</ol>
"""
            },
            {
                "id": "s4",
                "page": "P125–P132",
                "title": "从哈密顿–雅可比方程到含时薛定谔方程",
                "body": r"""
<p>仿照薛定谔 1926 年的启发式类比：一维保守场 $V(x)$ 中的哈密顿–雅可比方程为</p>
<div class="doc-eq">$$\frac{1}{2m}\left(\frac{\partial S}{\partial x}\right)^2 + V(x) + \frac{\partial S}{\partial t} = 0,\qquad S(x,t) = W(x) - Et$$</div>
<p>等相面 $S=\text{const}$ 传播的相速度为 $u = \dfrac{E}{\sqrt{2m(E-V)}}$。设物质波 $\Psi(x,t) = A(x)e^{iS/\hbar} = A(x)e^{i(W-Et)/\hbar}$，代入波动方程 $\partial_x^2\Psi - \frac{1}{u^2}\partial_t^2\Psi = 0$ 得定态方程 $\partial_x^2\Psi + \frac{2m}{\hbar^2}(E-V)\Psi = 0$。再利用 $i\hbar\frac{\partial\Psi}{\partial t} = E\Psi$ 消去状态参量 $E$，即得<strong>含时薛定谔方程</strong>：</p>
<div class="doc-eq">$$i\hbar\frac{\partial\Psi(\mathbf{r},t)}{\partial t} = \left[-\frac{\hbar^2}{2m}\nabla^2 + V(\mathbf{r},t)\right]\Psi(\mathbf{r},t)$$</div>
<p>需要强调：薛定谔方程作为量子力学的基本公设，不能从经典力学严格“证明”，上述类比只是揭示其结构必然性的物理洞察。</p>
"""
            },
        ],
    },
    {
        "id": "2026-09-16",
        "date": "2026-09-16",
        "ch": 2,
        "pages": 16,
        "page_range": "P133–P148",
        "title": "波动方程的意义、几率流守恒与定态薛定谔方程",
        "tag": "几率流 · 连续性方程 · 定态",
        "lead": "辨析薛定谔方程的物理意义，由方程直接导出几率守恒与几率流密度表达式；随后对不显含时势场分离变量，建立定态、能级简并、本征态正交性与初值演化问题。",
        "labs": [
            ("高斯波包扩散实验", "../../modules/wavepacket/index.html"),
            ("薛定谔方程专题习题", "exercises-schrodinger.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P133–P136",
                "title": "波动方程的意义与算符关系的辨析",
                "body": r"""
<p>对势场中确定能量 $E$ 的定态，$p(x)=\sqrt{2m[E-V(x)]}$ 随坐标变化，不再是常数，因此粒子一般并不处于动量确定态；写 $\Psi=A(x)e^{i(\int p\,\mathrm{d}x-Et)/\hbar}$ 时，由于振幅 $A(x)$ 也依赖 $x$，一般并不成立经典乘积意义下的 $p\Psi = -i\hbar\partial_x\Psi$。</p>
<p>同时，薛定谔方程把普朗克、爱因斯坦、玻尔与德布罗意的孤立假设纳入统一微分方程框架，只要给定势能 $V(\mathbf{r},t)$ 即可求解演化；它同时也保证了归一化条件随时间保持不变。</p>
"""
            },
            {
                "id": "s2",
                "page": "P137–P141",
                "title": "几率守恒定律与几率流密度",
                "body": r"""
<p>将含时薛定谔方程左乘 $\Psi^*$，再减去其复共轭方程左乘 $\Psi$（假设实势场 $V^*=V$），整理即得<strong>几率连续性方程</strong>：</p>
<div class="doc-eq">$$\frac{\partial \rho}{\partial t} + \nabla\cdot\mathbf{J} = 0,\qquad \rho = |\Psi|^2,\qquad \mathbf{J} = \frac{\hbar}{2mi}\left(\Psi^*\nabla\Psi - \Psi\nabla\Psi^*\right) = \frac{\hbar}{m}\operatorname{Im}(\Psi^*\nabla\Psi)$$</div>
<p>在全空间对连续性方程积分并应用高斯散度定理：对束缚态，无穷远处 $\Psi\to 0$ 故边界通量 $\oint\mathbf{J}\cdot\mathrm{d}\mathbf{S}=0$，从而</p>
<div class="doc-eq">$$\frac{\mathrm{d}}{\mathrm{d}t}\int |\Psi(\mathbf{r},t)|^2\,\mathrm{d}\tau = 0$$</div>
<p>这正面回答了上讲遗留的关键问题：只要初始时刻波函数归一化，薛定谔方程自动保证它在以后任意时刻都保持归一化，且粒子不会在某处凭空消失、在远处凭空出现（定域几率守恒）。</p>
<p>对自由粒子平面波 $\Psi = Ae^{i(\mathbf{k}\cdot\mathbf{r}-\omega t)}$，算得 $\mathbf{J} = |A|^2 \frac{\hbar\mathbf{k}}{m} = \rho\mathbf{v}$，与经典粒子流“密度×速度”完全一致。</p>
"""
            },
            {
                "id": "s3",
                "page": "P142–P148",
                "title": "定态分离变量、简并、正交性与初值演化",
                "body": r"""
<p>当势能 $V(\mathbf{r})$ 不显含时间时，作分离变量 $\Psi(\mathbf{r},t) = \psi(\mathbf{r})f(t)$，代入含时方程得时间因子 $f(t)=e^{-iEt/\hbar}$ 以及<strong>定态薛定谔方程</strong>：</p>
<div class="doc-eq">$$\left[-\frac{\hbar^2}{2m}\nabla^2 + V(\mathbf{r})\right]\psi(\mathbf{r}) = E\psi(\mathbf{r})$$</div>
<ul>
  <li><strong>定态特征：</strong>在定态 $\Psi(\mathbf{r},t)=\psi(\mathbf{r})e^{-iEt/\hbar}$ 中，几率密度 $|\Psi|^2=|\psi(\mathbf{r})|^2$ 与几率流 $\mathbf{J}$ 均不随时间变化，能量取确定值 $E$。</li>
  <li><strong>本征值与简并：</strong>结合边界条件与平方可积要求，束缚态只允许分立的本征能量 $E_n$。若同一能级 $E_n$ 对应 $f$ 个线性无关的本征函数，则称该能级是 $f$ 重简并的。</li>
  <li><strong>正交性：</strong>对应不同本征值 $E_m\neq E_n$ 的定态波函数彼此正交：$\int \psi_m^*\psi_n\,\mathrm{d}\tau = 0$。</li>
  <li><strong>初值问题的通解：</strong>任意初态按定态完备系展开为 $\Psi(\mathbf{r},0)=\sum_n c_n\psi_n(\mathbf{r})$，其中 $c_n=\int\psi_n^*(\mathbf{r})\Psi(\mathbf{r},0)\,\mathrm{d}\tau$，则任意时刻 $t$ 的波函数为</li>
</ul>
<div class="doc-eq">$$\Psi(\mathbf{r},t) = \sum_n c_n \psi_n(\mathbf{r}) e^{-iE_n t/\hbar}$$</div>
<p><strong>注意：</strong>不同能级定态的线性叠加一般<strong>不再是定态</strong>，交叉项会产生以频率 $(E_m-E_n)/\hbar$ 振荡的几率密度拍频。</p>
"""
            },
        ],
    },
    {
        "id": "2026-09-21",
        "date": "2026-09-21",
        "ch": 2,
        "pages": 16,
        "page_range": "P149–P164",
        "title": "多粒子体系的薛定谔方程与一维方势阱",
        "tag": "多粒子 · 一维束缚态 · 方势阱",
        "lead": "推广薛定谔方程至 $N$ 粒子体系；随后系统研究一维定态一般性质——证明一维束缚定态恒不简并，并完整求解一维无限深与有限深对称方势阱。",
        "labs": [("无限深方势阱交互实验", "../../modules/well/index.html")],
        "sections": [
            {
                "id": "s1",
                "page": "P149–P152",
                "title": "多粒子体系的薛定谔方程",
                "body": r"""
<p>设体系包含 $N$ 个粒子，质量分别为 $m_1,m_2,\dots,m_N$，波函数是 $3N$ 维位形空间与时间的复函数 $\Psi(\mathbf{r}_1,\mathbf{r}_2,\dots,\mathbf{r}_N,t)$，满足多粒子含时薛定谔方程：</p>
<div class="doc-eq">$$i\hbar\frac{\partial \Psi}{\partial t} = \left[-\sum_{i=1}^N \frac{\hbar^2}{2m_i}\nabla_i^2 + V(\mathbf{r}_1,\dots,\mathbf{r}_N,t)\right]\Psi$$</div>
<p>其中 $|\Psi(\mathbf{r}_1,\dots,\mathbf{r}_N,t)|^2\,\mathrm{d}\tau_1\cdots\mathrm{d}\tau_N$ 表示 $t$ 时刻粒子 $1$ 在 $\mathbf{r}_1$ 附近、…、粒子 $N$ 在 $\mathbf{r}_N$ 附近的联合几率。例如氧原子含 $8$ 个电子，其波函数依赖于 $8$ 个电子的 $24$ 个空间坐标，粒子间库仑排斥项 $\sum_{i < j}\frac{e^2}{|\mathbf{r}_i-\mathbf{r}_j|}$ 使得多体方程一般无法直接分离变量。</p>
"""
            },
            {
                "id": "s2",
                "page": "P153–P156",
                "title": "一维束缚定态不简并定理",
                "body": r"""
<p>一维定态薛定谔方程 $\psi'' + \frac{2m}{\hbar^2}[E-V(x)]\psi = 0$ 属于斯图姆–刘维尔型二阶线性常微分方程，有两个线性无关解。但对于一维<strong>束缚态</strong>（$x\to\pm\infty$ 时 $\psi\to 0$），能级必定<strong>不简并</strong>。</p>
<p><strong>证明：</strong>设 $\psi_1,\psi_2$ 属于同一能级 $E$，则 $\psi_1''/\psi_1 = \psi_2''/\psi_2$，于是朗斯基行列式满足</p>
<div class="doc-eq">$$\frac{\mathrm{d}}{\mathrm{d}x}\left(\psi_1\psi_2' - \psi_2\psi_1'\right) = \psi_1\psi_2'' - \psi_2\psi_1'' = 0 \implies \psi_1\psi_2' - \psi_2\psi_1' = C$$</div>
<p>因束缚态在 $x\to\infty$ 处 $\psi_1,\psi_2\to 0$，故常数 $C=0$，即 $\psi_1'/\psi_1 = \psi_2'/\psi_2$，积分得 $\psi_2 = \text{const}\cdot\psi_1$，二者线性相关，故一维束缚态绝无简并。由此推论：若势能偶对称 $V(-x)=V(x)$，则一维束缚态必具有确定的<strong>宇称</strong>（偶函数或奇函数）。</p>
"""
            },
            {
                "id": "s3",
                "page": "P157–P164",
                "title": "一维方势阱：无限深与有限深对称势阱",
                "body": r"""
<p><strong>1. 无限深方势阱（$0 < x < a$ 内 $V=0$，阱外 $V=\infty$）：</strong>边界条件 $\psi(0)=\psi(a)=0$ 直接导致能级量子化：</p>
<div class="doc-eq">$$\psi_n(x) = \sqrt{\frac{2}{a}}\sin\frac{n\pi x}{a},\qquad E_n = \frac{n^2\pi^2\hbar^2}{2ma^2}\qquad (n=1,2,3,\dots)$$</div>
<p>基态能量 $E_1 = \frac{\pi^2\hbar^2}{2ma^2} \neq 0$（<strong>零点能</strong>），这反映了微观粒子的波动性与不确定度关系——粒子被禁闭在宽度 $a$ 内时，动量涨落 $\Delta p \gtrsim \hbar/a$，动能不可能为零。</p>
<p><strong>2. 有限深对称方势阱（$|x| < a$ 内 $V=-V_0$，$|x| > a$ 内 $V=0$，$-V_0 < E < 0$）：</strong>令 $k=\sqrt{2m(E+V_0)}/\hbar$，$\kappa=\sqrt{-2mE}/\hbar$。阱内为振荡解 $\cos(kx)$（偶宇称）或 $\sin(kx)$（奇宇称），阱外为指数衰减解 $e^{-\kappa|x|}$（量子渗透进入经典禁区！）。在 $x=\pm a$ 处匹配 $\psi$ 与 $\psi'$ 连续，得到超越方程：</p>
<div class="doc-eq">$$\text{偶宇称：}k\tan(ka) = \kappa;\qquad \text{奇宇称：}-k\cot(ka) = \kappa,\qquad (ka)^2+(\kappa a)^2 = \frac{2mV_0 a^2}{\hbar^2}$$</div>
<p>图解法表明：一维有限深对称方势阱<strong>至少存在一个偶宇称束缚态</strong>（无论势阱多浅）；当 $V_0 a^2 < \dfrac{\pi^2\hbar^2}{8m}$ 时有且仅有一个束缚态。</p>
"""
            },
        ],
    },
    {
        "id": "2026-09-23",
        "date": "2026-09-23",
        "ch": 3,
        "pages": 10,
        "page_range": "P165–P174",
        "title": "一维散射问题：方势垒贯穿与隧道效应",
        "tag": "散射态 · 透射系数 · 隧道效应",
        "lead": "从束缚态转向散射态，完整推导粒子入射方势垒的三段平面波匹配、透射与反射系数公式、$E > U_0$ 的共振透射以及 $E < U_0$ 的量子隧道效应。",
        "labs": [("方势垒贯穿与隧穿实验", "../../modules/tunneling/index.html")],
        "sections": [
            {
                "id": "s1",
                "page": "P165–P169",
                "title": "方势垒三段通解与边界连续条件",
                "body": r"""
<p>考虑宽度为 $a$、高度为 $U_0$ 的一维方势垒（$0 < x < a$ 时 $V=U_0$，其余区域 $V=0$）。与束缚态不同，散射态粒子可以从无穷远入射、经势垒散射后回到无穷远，能量 $E > 0$ 取连续谱。</p>
<p>先考虑 $E > U_0$，令 $k_1=\sqrt{2mE}/\hbar$，$k_2=\sqrt{2m(E-U_0)}/\hbar$。粒子自左侧入射，$x > a$ 区无左行波（$C'=0$），三段通解为：</p>
<div class="doc-eq">$$\psi(x)=\begin{cases} A e^{ik_1 x} + A' e^{-ik_1 x}, & x < 0 \\ B e^{ik_2 x} + B' e^{-ik_2 x}, & 0 < x < a \\ C e^{ik_1 x}, & x > a \end{cases}$$</div>
<p>势垒高度有限，无奇点，故在 $x=0$ 与 $x=a$ 两处 $\psi$ 与 $\psi'$ 均连续，列出四个代数方程：</p>
<div class="doc-eq">$$\begin{cases} A+A' = B+B', & k_1(A-A') = k_2(B-B') \\ B e^{ik_2 a} + B' e^{-ik_2 a} = C e^{ik_1 a}, & k_2(B e^{ik_2 a} - B' e^{-ik_2 a}) = k_1 C e^{ik_1 a} \end{cases}$$</div>
<p>先分别用 $(A,A')$ 和 $C$ 解出 $(B,B')$，令二者相等即可消去垒内振幅，解得透射振幅比 $C/A$ 与反射振幅比 $A'/A$。</p>
"""
            },
            {
                "id": "s2",
                "page": "P170–P171",
                "title": "几率流密度、透射系数 D 与共振透射",
                "body": r"""
<p>由一维几率流公式 $J=\frac{\hbar}{m}\operatorname{Im}(\psi^*\psi')$，入射流 $J_i = \frac{\hbar k_1}{m}|A|^2$，反射流 $J_r = -\frac{\hbar k_1}{m}|A'|^2$，透射流 $J_t = \frac{\hbar k_1}{m}|C|^2$。定义透射系数 $D = J_t/J_i = |C/A|^2$、反射系数 $R = |J_r|/J_i = |A'/A|^2$，算得：</p>
<div class="doc-eq">$$D = \frac{4k_1^2 k_2^2}{4k_1^2 k_2^2 + (k_1^2 - k_2^2)^2 \sin^2(k_2 a)},\qquad R = \frac{(k_1^2 - k_2^2)^2 \sin^2(k_2 a)}{4k_1^2 k_2^2 + (k_1^2 - k_2^2)^2 \sin^2(k_2 a)}$$</div>
<p>显然 $D+R=1$，体现概率守恒。注意两个纯量子现象：（1）即使 $E>U_0$（经典粒子必 $100\%$ 越过），只要势垒有限，量子波仍发生反射；（2）当 $k_2 a = n\pi$（势垒宽度恰好容纳整数个半波长）时，$\sin(k_2 a)=0 \Rightarrow D=1, R=0$，出现<strong>共振透射</strong>（Ramsauer–Townsend 效应的本质）。</p>
"""
            },
            {
                "id": "s3",
                "page": "P172–P174",
                "title": "隧道效应（E < U₀）与物理辨析",
                "body": r"""
<p>当 $0 < E < U_0$ 时，只需将上式中的 $k_2$ 解析延拓为 $i\kappa$（$\kappa=\sqrt{2m(U_0-E)}/\hbar$），利用 $\sin(i\kappa a)=i\sinh(\kappa a)$，立即得到量子隧穿的精确透射系数：</p>
<div class="doc-eq">$$D = \frac{4k_1^2\kappa^2}{4k_1^2\kappa^2 + (k_1^2+\kappa^2)^2\sinh^2(\kappa a)} = \left[1 + \frac{U_0^2\sinh^2(\kappa a)}{4E(U_0-E)}\right]^{-1}$$</div>
<p>在宽垒或高垒极限 $\kappa a\gg 1$ 下，$\sinh(\kappa a)\approx \frac{1}{2}e^{\kappa a}$，透射系数按指数规律急剧衰减：</p>
<div class="doc-eq">$$D \simeq \frac{16E(U_0-E)}{U_0^2}\,e^{-2\kappa a}$$</div>
<div class="doc-think">
  <strong>关键辨析（P174）：隧道效应是否违背能量守恒？</strong><br>
  并不违背！透射到右侧的粒子能量仍为 $E$。若试图在垒内（$0 < x < a$）测量粒子位置以“抓住”负动能粒子，定位精度需满足 $\Delta x < a$，由不确定度关系引入的动量与动能扰动 $\Delta E \sim \frac{\hbar^2}{2m a^2}$ 恰好补足 $U_0-E$。典型应用包括原子核 $\alpha$ 衰变、金属场致冷发射、扫描隧道显微镜（STM）与半导体隧道二极管。
</div>
"""
            },
        ],
    },
    {
        "id": "2026-09-28",
        "date": "2026-09-28",
        "ch": 3,
        "pages": 14,
        "page_range": "P175–P188",
        "title": "δ 势与一维线性谐振子的引出",
        "tag": "δ 势 · 导数跃变 · 谐振子",
        "lead": "将方势垒取窄高极限得到一维 $\delta$ 势，导出波函数连续而一阶导数跃变的匹配条件，求解散射态与束缚态；随后由稳定平衡点小振动近似引出一维线性谐振子及其无量纲定态方程。",
        "labs": [("线性谐振子与相干态实验", "../../modules/harmonic/index.html")],
        "sections": [
            {
                "id": "s1",
                "page": "P175–P180",
                "title": "一维 δ 势：导数跃变条件、散射态与束缚态",
                "body": r"""
<p>将方势垒取极限 $U_0\to\infty$、$a\to 0$ 并保持势垒面积 $\gamma = U_0 a$ 有限，得到奇异点势 $V(x)=\gamma\delta(x)$。将定态薛定谔方程在原点邻域 $[-\varepsilon,+\varepsilon]$ 内积分并令 $\varepsilon\to 0^+$：</p>
<div class="doc-eq">$$-\frac{\hbar^2}{2m}\left[\psi'(0^+)-\psi'(0^-)\right] + \gamma\psi(0) = 0 \implies \psi'(0^+)-\psi'(0^-) = \frac{2m\gamma}{\hbar^2}\psi(0)$$</div>
<p>可见 $\delta$ 势处<strong>波函数 $\psi(x)$ 仍然连续</strong>，但其<strong>一阶导数发生有限跃变</strong>。</p>
<ul>
  <li><strong>散射态（$E>0$，无论 $\gamma>0$ 或 $\gamma<0$）：</strong>匹配 $x=0$ 处连续与跃变条件，求得透射系数随入射能量单调上升：
    <div class="doc-eq">$$D = \frac{1}{1 + \dfrac{m\gamma^2}{2\hbar^2 E}},\qquad R = 1 - D$$</div>
  </li>
  <li><strong>吸引 $\delta$ 势阱（$\gamma = -|\gamma| < 0$）的束缚态（$E<0$）：</strong>设 $\psi(x) = A e^{-\kappa|x|}$（$\kappa=\sqrt{-2mE}/\hbar$），由跃变条件 $-\kappa A - \kappa A = -\frac{2m|\gamma|}{\hbar^2}A$ 直接定出<strong>唯一的束缚态</strong>：
    <div class="doc-eq">$$\kappa = \frac{m|\gamma|}{\hbar^2},\qquad E_0 = -\frac{m\gamma^2}{2\hbar^2},\qquad \psi_0(x) = \sqrt{\kappa}\,e^{-\kappa|x|}$$</div>
  </li>
</ul>
"""
            },
            {
                "id": "s2",
                "page": "P181–P188",
                "title": "一维线性谐振子的引出与无量纲化",
                "body": r"""
<p>任何一维势能 $V(x)$ 在稳定平衡点 $x_0$（满足 $V'(x_0)=0, V''(x_0)>0$）附近作泰勒展开，保留至最低非平庸阶即为<strong>谐振子势</strong>：</p>
<div class="doc-eq">$$V(x) \approx V(x_0) + \frac{1}{2}V''(x_0)(x-x_0)^2 = \frac{1}{2}m\omega^2 x^2 \qquad\left(\omega = \sqrt{\frac{k}{m}}\right)$$</div>
<p>因此线性谐振子是分子振动、晶格声子与量子场论模分解的基石模型。其定态薛定谔方程为</p>
<div class="doc-eq">$$-\frac{\hbar^2}{2m}\frac{\mathrm{d}^2\psi}{\mathrm{d}x^2} + \frac{1}{2}m\omega^2 x^2\psi = E\psi$$</div>
<p>引入特征长度倒数 $\alpha = \sqrt{\dfrac{m\omega}{\hbar}}$，无量纲坐标 $\xi = \alpha x$ 与无量纲能量 $\lambda = \dfrac{2E}{\hbar\omega}$，方程化为简洁形式：</p>
<div class="doc-eq">$$\frac{\mathrm{d}^2\psi}{\mathrm{d}\xi^2} + (\lambda - \xi^2)\psi = 0$$</div>
<p>分析 $|\xi|\to\infty$ 的渐近行为：$\psi''\approx \xi^2\psi$，物理上允许的衰减因子为 $e^{-\xi^2/2}$。令 $\psi(\xi) = e^{-\xi^2/2}H(\xi)$，代入即得 <strong>Hermite 微分方程</strong>：</p>
<div class="doc-eq">$$H''(\xi) - 2\xi H'(\xi) + (\lambda - 1)H(\xi) = 0$$</div>
"""
            },
        ],
    },
    {
        "id": "2026-09-30",
        "date": "2026-09-30",
        "ch": 3,
        "pages": 16,
        "page_range": "P189–P204",
        "title": "Hermite 函数求解谐振子；第 4 章算符表示开篇",
        "tag": "谐振子 · Hermite · 算符开篇",
        "lead": "用幂级数法求解 Hermite 方程，由截断条件得到等间距谐振子能级与零点能；随后开启第 4 章，从坐标与动量平均值出发读出动量算符，建立算符的基本运算。",
        "labs": [
            ("谐振子与相干态实验", "../../modules/harmonic/index.html"),
            ("进入第 4 章 · 力学量", "../../chapters/04-operators/index.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P189–P193",
                "title": "级数截断条件、谐振子能级与 Hermite 本征函数",
                "body": r"""
<p>将 $H(\xi)=\sum_{\nu=0}^\infty a_\nu \xi^\nu$ 代入 Hermite 方程，得到系数的两项递推关系：</p>
<div class="doc-eq">$$a_{\nu+2} = \frac{2\nu + 1 - \lambda}{(\nu+1)(\nu+2)}a_\nu$$</div>
<p>若级数不截断，当 $\nu\to\infty$ 时 $a_{\nu+2}/a_\nu \sim 2/\nu$，与 $e^{\xi^2}$ 的展开同阶，致使 $\psi(\xi)=e^{-\xi^2/2}H(\xi)\sim e^{+\xi^2/2}$ 在无穷远处发散，无法归一化。为获得物理可接受的束缚态，级数必须在某非负整数 $\nu=n$ 处截断，即 $2n+1-\lambda=0$：</p>
<div class="doc-eq">$$E_n = \left(n + \frac{1}{2}\right)\hbar\omega \qquad (n=0,1,2,\dots)$$</div>
<p>能级等间距 $\Delta E=\hbar\omega$，基态存在<strong>零点能 $E_0=\frac{1}{2}\hbar\omega$</strong>。归一化本征波函数为：</p>
<div class="doc-eq">$$\psi_n(x) = \left(\frac{\alpha}{\sqrt{\pi}\,2^n n!}\right)^{1/2} e^{-\alpha^2 x^2/2} H_n(\alpha x),\qquad H_n(\xi) = (-1)^n e^{\xi^2}\frac{\mathrm{d}^n}{\mathrm{d}\xi^n}e^{-\xi^2}$$</div>
<p>前几个 Hermite 多项式为 $H_0=1$，$H_1=2\xi$，$H_2=4\xi^2-2$，$H_3=8\xi^3-12\xi$。第 $n$ 态有 $n$ 个节点，宇称为 $(-1)^n$，且在经典转折点 $|x|>\sqrt{(2n+1)\hbar/(m\omega)}$ 之外仍有指数衰减的渗透概率。</p>
"""
            },
            {
                "id": "s2",
                "page": "P194–P199",
                "title": "第 4 章开篇：从平均值读出动量算符",
                "body": r"""
<p>在量子力学中，单次测量结果是随机的，但力学量的<strong>统计平均值（期望值）</strong>由波函数唯一确定。对任意坐标函数 $f(x)$，其平均值为</p>
<div class="doc-eq">$$\langle f(x)\rangle = \int_{-\infty}^\infty \psi^*(x) f(x) \psi(x)\,\mathrm{d}x$$</div>
<p>如何计算动量平均值 $\langle p_x\rangle$？将波函数作傅里叶展开 $\psi(x)=\frac{1}{\sqrt{2\pi\hbar}}\int C(p)e^{ipx/\hbar}\,\mathrm{d}p$，其中 $|C(p)|^2$ 为动量概率密度，于是</p>
<div class="doc-eq">$$\langle p_x\rangle = \int_{-\infty}^\infty p |C(p)|^2\,\mathrm{d}p = \int_{-\infty}^\infty \psi^*(x)\left(-i\hbar\frac{\partial}{\partial x}\right)\psi(x)\,\mathrm{d}x$$</div>
<p>推广至三维，便自然“读出”坐标表象中的<strong>动量算符</strong>与<strong>动能算符</strong>、<strong>角动量算符</strong>：</p>
<div class="doc-eq">$$\hat{\mathbf{p}} = -i\hbar\nabla,\qquad \hat{T} = \frac{\hat{\mathbf{p}}^2}{2m} = -\frac{\hbar^2}{2m}\nabla^2,\qquad \hat{\mathbf{L}} = \mathbf{r}\times\hat{\mathbf{p}} = -i\hbar\,\mathbf{r}\times\nabla$$</div>
"""
            },
            {
                "id": "s3",
                "page": "P200–P204",
                "title": "线性算符及其基本运算规则",
                "body": r"""
<p>算符是对波函数进行某种数学变换的规则，将其映射为另一个波函数。量子力学中表示可观测量的算符必须是<strong>线性算符</strong>（与态叠加原理一致）：</p>
<div class="doc-eq">$$\hat{A}(c_1\psi_1 + c_2\psi_2) = c_1\hat{A}\psi_1 + c_2\hat{A}\psi_2$$</div>
<p>（注：开方、取复共轭等不是线性算符；位置、动量、动能、角动量、宇称、空间平移均是线性算符。）</p>
<ul>
  <li><strong>加减法：</strong>$(\hat{A}\pm\hat{B})\psi = \hat{A}\psi \pm \hat{B}\psi$，满足交换律与结合律。</li>
  <li><strong>乘法（相继作用）：</strong>$(\hat{A}\hat{B})\psi = \hat{A}(\hat{B}\psi)$，满足结合律与分配律，但<strong>一般不满足交换律</strong>，即 $\hat{A}\hat{B}\neq\hat{B}\hat{A}$——这正是量子力学区别于经典力学的代数分水岭。</li>
  <li><strong>单位算符与逆算符：</strong>$\hat{I}\psi=\psi$；若 $\hat{A}^{-1}\hat{A}=\hat{A}\hat{A}^{-1}=\hat{I}$，称 $\hat{A}^{-1}$ 为逆算符，且 $(\hat{A}\hat{B})^{-1}=\hat{B}^{-1}\hat{A}^{-1}$。</li>
</ul>
"""
            },
        ],
    },
    {
        "id": "2026-10-12",
        "date": "2026-10-12",
        "ch": 4,
        "pages": 16,
        "page_range": "P194–P209",
        "title": "算符函数、对易关系、厄米算符与不确定度",
        "tag": "对易子 · 厄米性 · 不确定度",
        "lead": "系统建立算符函数、对易子代数、正则与角动量对易关系，证明厄米算符本征值必实、本征函数正交完备，并严格推导一般力学量的不确定度关系。",
        "labs": [
            ("高斯波包与不确定度验证", "../../modules/wavepacket/index.html"),
            ("公式与术语速查", "../../theory.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P194–P198",
                "title": "算符函数、对易子与角动量代数",
                "body": r"""
<p>算符的函数 $f(\hat{A})$ 通过其幂级数定义，例如指数算符 $e^{\hat{A}} = \sum_{n=0}^\infty \frac{1}{n!}\hat{A}^n$。为刻画两算符乘法次序的差异，定义<strong>对易子（对易式）</strong>：</p>
<div class="doc-eq">$$[\hat{A},\hat{B}] = \hat{A}\hat{B} - \hat{B}\hat{A}$$</div>
<p>常用代数恒等式：$[\hat{A},\hat{B}]=-[\hat{B},\hat{A}]$；$[\hat{A},\hat{B}\hat{C}]=[\hat{A},\hat{B}]\hat{C}+\hat{B}[\hat{A},\hat{C}]$（Leibniz 律）；以及雅可比恒等式 $[\hat{A},[\hat{B},\hat{C}]]+[\hat{B},[\hat{C},\hat{A}]]+[\hat{C},[\hat{A},\hat{B}]]=0$。</p>
<p><strong>基本正则对易关系与角动量对易代数：</strong></p>
<div class="doc-eq">$$[\hat{x}_i, \hat{p}_j] = i\hbar\delta_{ij},\qquad [\hat{x}_i,\hat{x}_j]=0,\qquad [\hat{p}_i,\hat{p}_j]=0$$</div>
<div class="doc-eq">$$[\hat{L}_i, \hat{L}_j] = i\hbar\varepsilon_{ijk}\hat{L}_k,\qquad [\hat{L}^2, \hat{L}_i] = 0$$</div>
<p>注意上述对易关系不依赖于具体表象；$\hbar\to 0$ 时一切算符退回可交换的经典数。角动量三分量互不对易，但每个分量都与总角动量平方 $\hat{L}^2$ 对易，这一代数结构在后面的电子自旋中将再次出现。</p>
"""
            },
            {
                "id": "s2",
                "page": "P199–P206",
                "title": "厄米算符的定义与三大核心性质",
                "body": r"""
<p>算符 $\hat{A}$ 的<strong>厄米共轭（伴随）算符 $\hat{A}^\dagger$</strong> 定义为对任意平方可积波函数 $\psi,\phi$ 满足 $\int \psi^*(\hat{A}\phi)\,\mathrm{d}\tau = \int (\hat{A}^\dagger\psi)^*\phi\,\mathrm{d}\tau$。若 $\hat{A}^\dagger = \hat{A}$，称 $\hat{A}$ 为<strong>厄米算符</strong>。可观测量在单次测量及平均意义下均须得实数，故量子力学公设：<strong>一切力学量均由线性厄米算符表示</strong>。</p>
<div class="doc-result">
  <span class="lbl">厄米算符三大基本定理（P202–P206）</span>
  <strong>性质 1（本征值必实）：</strong>若 $\hat{A}\psi_n = a_n\psi_n$，则 $a_n = a_n^*\in\mathbb{R}$，且任意态下平均值 $\langle\hat{A}\rangle$ 必为实数。<br>
  <strong>性质 2（本征函数正交）：</strong>属于不同本征值 $a_m\neq a_n$ 的本征函数正交：$\langle\psi_m|\psi_n\rangle = 0$；简并子空间内可通过施密特正交化选出正交基。<br>
  <strong>性质 3（完备性展开）：</strong>厄米算符的全体本征函数构成 Hilbert 空间完备系，任意态可展开为 $\Psi = \sum_n c_n\psi_n$（$c_n = \langle\psi_n|\Psi\rangle$），测量 $\hat{A}$ 得到本征值 $a_n$ 的几率为 $|c_n|^2$，且 $\sum_n |c_n|^2=1$。
</div>
"""
            },
            {
                "id": "s3",
                "page": "P207–P209",
                "title": "一般力学量的不确定度关系",
                "body": r"""
<p>设 $\hat{A},\hat{B}$ 为两个厄米算符，定义涨落算符 $\Delta\hat{A}=\hat{A}-\langle\hat{A}\rangle$，$\Delta\hat{B}=\hat{B}-\langle\hat{B}\rangle$，方均根涨落 $(\Delta A)^2 = \langle(\Delta\hat{A})^2\rangle$。对任意实数 $\lambda$，构造非负积分：</p>
<div class="doc-eq">$$I(\lambda) = \int \left|(\lambda\,\Delta\hat{A} + i\,\Delta\hat{B})\psi\right|^2\,\mathrm{d}\tau = \lambda^2(\Delta A)^2 + \lambda\langle i[\hat{A},\hat{B}]\rangle + (\Delta B)^2 \ge 0$$</div>
<p>二次函数恒非负要求判别式 $\le 0$，即得普适的 <strong>Robertson–Schrödinger 不确定度关系</strong>：</p>
<div class="doc-eq">$$\Delta A\,\Delta B \ge \frac{1}{2}\left|\langle[\hat{A},\hat{B}]\rangle\right|$$</div>
<p>代入 $[\hat{x},\hat{p}_x]=i\hbar$，立即给出海森堡位置–动量不确定度关系 $\Delta x\,\Delta p_x \ge \dfrac{\hbar}{2}$（高斯波包严格取等号）。</p>
"""
            },
        ],
    },
    {
        "id": "2026-10-14",
        "date": "2026-10-14",
        "ch": 4,
        "pages": 13,
        "page_range": "P210–P219",
        "title": "共同本征函数、守恒量、位力与 F–H 定理、狄拉克符号",
        "tag": "守恒量 · 位力定理 · Dirac 符号",
        "lead": "证明对易算符具有完备共同本征函数系，建立力学量平均值随时间的演化方程、守恒量判据与能级简并的关系，推导位力定理与海尔曼–费曼定理，并引入狄拉克符号。",
        "labs": [
            ("进入第 6 章 · 表象与 Dirac 符号", "../../chapters/06-representation/index.html"),
            ("公式速查表", "../../theory.html#dirac"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P210–P212",
                "title": "共同本征函数定理与不确定性原理辨析",
                "body": r"""
<p><strong>共同本征函数定理：</strong>两个厄米算符 $\hat{A},\hat{B}$ 具有完备共同本征函数系的充要条件是它们对易 $[\hat{A},\hat{B}]=0$。</p>
<p>简证思路（非简并情形）：若 $\hat{A}\psi_n=a_n\psi_n$ 且 $[\hat{A},\hat{B}]=0$，则 $\hat{A}(\hat{B}\psi_n)=\hat{B}\hat{A}\psi_n=a_n(\hat{B}\psi_n)$，说明 $\hat{B}\psi_n$ 仍是 $\hat{A}$ 对应本征值 $a_n$ 的本征函数；因 $a_n$ 非简并，必有 $\hat{B}\psi_n = b_n\psi_n$。若 $a_n$ 简并，则可在该简并子空间内对角化 $\hat{B}$ 以选出共同本征态。</p>
<p><strong>物理辨析：</strong>不确定度关系并非“仪器不够精密”所致，而是波粒二象性与量子态内禀属性的直接结果——微观粒子在测量前并不具备同时确定的经典位置与动量。</p>
"""
            },
            {
                "id": "s2",
                "page": "P213–P215",
                "title": "力学量平均值的时间演化、守恒量与能级简并",
                "body": r"""
<p>利用含时薛定谔方程 $i\hbar\partial_t\psi=\hat{H}\psi$ 及 $\hat{H}$ 的厄米性，对 $\langle\hat{F}\rangle=\int\psi^*\hat{F}\psi\,\mathrm{d}\tau$ 求时间全导数，得到 <strong>Ehrenfest / 平均值演化方程</strong>：</p>
<div class="doc-eq">$$\frac{\mathrm{d}}{\mathrm{d}t}\langle\hat{F}\rangle = \left\langle\frac{\partial\hat{F}}{\partial t}\right\rangle + \frac{1}{i\hbar}\langle[\hat{F},\hat{H}]\rangle$$</div>
<p><strong>守恒量判据：</strong>若算符 $\hat{F}$ 不显含时间（$\partial\hat{F}/\partial t=0$）且与哈密顿量对易（$[\hat{F},\hat{H}]=0$），则 $\langle\hat{F}\rangle$ 以及 $\hat{F}$ 取各本征值的概率分布均不随时间改变，称 $\hat{F}$ 为<strong>守恒量</strong>。</p>
<p><strong>守恒量与能级简并的深层联系：</strong></p>
<ul>
  <li>若体系存在两个<strong>互不对易</strong>的守恒量 $\hat{F},\hat{G}$（$[\hat{F},\hat{H}]=[\hat{G},\hat{H}]=0$ 但 $[\hat{F},\hat{G}]\neq 0$），则体系的能级<strong>一般必然简并</strong>（因为共同本征态 $\psi$ 经 $\hat{G}$ 作用后仍是同能级本征态，但不再是原态的倍数）。</li>
  <li>反之，若某能级 $E_n$ 非简并，则其定态波函数必同时是所有守恒量的本征态。</li>
</ul>
"""
            },
            {
                "id": "s3",
                "page": "P216–P217",
                "title": "位力定理与海尔曼–费曼定理",
                "body": r"""
<p><strong>1. 位力定理（Virial Theorem）：</strong>在定态下，任意不含时算符的平均值时间导数为零。取 $\hat{F}=\mathbf{r}\cdot\hat{\mathbf{p}}$，计算 $[\mathbf{r}\cdot\hat{\mathbf{p}}, \hat{H}] = i\hbar(2\hat{T} - \mathbf{r}\cdot\nabla V)$，立得</p>
<div class="doc-eq">$$2\langle\hat{T}\rangle = \langle\mathbf{r}\cdot\nabla V\rangle$$</div>
<p>当势能为 $n$ 次齐次函数 $V(\mathbf{r})\propto r^n$ 时，$2\langle T\rangle = n\langle V\rangle$：对谐振子（$n=2$）有 $\langle T\rangle=\langle V\rangle=\frac{1}{2}E$；对库仑势氢原子（$n=-1$）有 $\langle T\rangle = -\frac{1}{2}\langle V\rangle = -E$。</p>
<p><strong>2. 海尔曼–费曼（Hellmann–Feynman）定理：</strong>若哈密顿量 $\hat{H}(\lambda)$ 依赖于某实参数 $\lambda$，归一化本征态满足 $\hat{H}(\lambda)|\psi_n(\lambda)\rangle = E_n(\lambda)|\psi_n(\lambda)\rangle$，则对 $\lambda$ 求导并利用 $\partial_\lambda\langle\psi_n|\psi_n\rangle=0$，得</p>
<div class="doc-eq">$$\frac{\partial E_n}{\partial \lambda} = \left\langle\psi_n\left|\frac{\partial \hat{H}}{\partial \lambda}\right|\psi_n\right\rangle$$</div>
<p>该定理无需显式积分波函数，只需对能级公式求偏导即可快捷算出 $\langle T\rangle,\langle V\rangle,\langle r^{-1}\rangle,\langle r^{-2}\rangle$ 等期望值。</p>
"""
            },
            {
                "id": "s4",
                "page": "P218–P219",
                "title": "狄拉克（Dirac）符号初步",
                "body": r"""
<p>类比三维几何矢量的“抽象矢量 $\mathbf{v}$”与其在某坐标系下的“分量 $(v_x,v_y,v_z)$”，狄拉克把量子态记作不依赖具体表象的抽象<strong>右矢（ket）</strong> $|\psi\rangle$，其对偶空间矢量记作<strong>左矢（bra）</strong> $\langle\phi|$，二者组成内积（bracket）：</p>
<div class="doc-eq">$$\langle\phi|\psi\rangle = \int \phi^*(\mathbf{r})\psi(\mathbf{r})\,\mathrm{d}\tau = \sum_i \phi_i^*\psi_i,\qquad \langle\phi|\psi\rangle = \langle\psi|\phi\rangle^*$$</div>
<p>正交条件写为 $\langle\phi|\psi\rangle=0$，归一化条件写为 $\langle\psi|\psi\rangle=1$。这一抽象记法将在下一讲“表象理论”中大显身手。</p>
"""
            },
        ],
    },
]
