#!/usr/bin/env python3
"""生成全部 8 章统一风格门户页面（chapters/01-birth .. chapters/08-spin）。
数据源：data/chapters.json、data/modules.json 与 2026 秋季量子力学课件精读资料。
"""
import html
import json
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE, "data")
ASSET_VER = "20261215"


def esc(text: str) -> str:
    """HTML-escape prose text while preserving LaTeX commands & backslashes for MathJax."""
    return html.escape(str(text), quote=False)


def esc_attr(text: str) -> str:
    return html.escape(str(text), quote=True)


def sanitize_tex_block(eq: str) -> str:
    """Ensure display TeX blocks never contain unescaped <[A-Za-z] HTML-like tokens."""
    return re.sub(r"<([A-Za-z])", r"\\lt \1", eq)


LEGACY_HASH_REDIRECTS = {
    "01-birth": {
        "#lab-blackbody": "../../modules/01-blackbody-radiation/index.html",
        "#lab-photoelectric": "../../modules/02-photoelectric-effect/index.html",
        "#lab-compton": "../../modules/03-compton-scattering/index.html",
        "#lab-debroglie": "../../modules/04-bohr-debroglie/index.html",
    },
    "02-wavefunction": {
        "#lab-doubleslit": "../../modules/05-double-slit-whichway/index.html",
        "#lab-superposition": "../../modules/06-hilbert-superposition/index.html",
        "#lab-wavepacket": "../../modules/07-wavepacket-spreading/index.html",
        "#lab-schrodinger": "../../modules/07-wavepacket-spreading/index.html",
    },
}


CHAPTER_CONTENT = {
    "01-birth": dict(
        page_count="77",
        lead="从十九世纪末经典物理学的三大危机出发，沿着普朗克能量子、爱因斯坦光量子、康普顿散射、玻尔定态跃迁与德布罗意物质波的历史脉络，在 3D 实验室中亲手复现旧量子论的四大关键实验。",
        intro="十九世纪末，经典力学与麦克斯韦电动力学似乎已经完备，却在热辐射、光电发射、X 射线散射与原子稳定性问题上接连失效。本章追溯量子概念的诞生：普朗克引入分立能量子 $\\varepsilon=h\\nu$ 消除黑体辐射紫外灾难；爱因斯坦提出光量子假说解释光电效应红限与密立根遏止电势；康普顿散射以相对论动量守恒证实光子动量 $p=h/\\lambda$；玻尔定态跃迁与德布罗意圆周驻波条件 $2\\pi r=n\\lambda$ 揭示微观客体的波粒二象性，叩开波动力学的大门。",
        concepts=[
            ("1.1 · BLACKBODY", "黑体辐射与普朗克能量子",
             "经典能量均分定理给出的瑞利–金斯公式在短波区发散（紫外灾难）。普朗克假定空腔振子只能以分立能量子 $\\varepsilon=h\\nu$ 交换能量，在高频区指数抑制高能模式，与全波段实验谱严丝合缝，并导出维恩位移与斯特藩–玻尔兹曼 $T^4$ 定律。",
             r"$$M_\lambda(\lambda,T)=\frac{2\pi hc^2}{\lambda^5}\frac{1}{e^{hc/(\lambda k_BT)}-1},\qquad \lambda_{\max}T=b\approx 2.898\times10^{-3}\,\mathrm{m\cdot K}$$"),
            ("1.2 · PHOTOELECTRIC", "光电效应与密立根遏止电势",
             "入射光强只改变光电流大小，能否逸出电子取决于频率是否超过金属红限 $\\nu_0=W_0/h$，且发射几乎瞬时发生。爱因斯坦光量子方程与密立根遏止电势实验从直线斜率精密测定了普朗克常数 $h$。",
             r"$$E_{k,\max}=\frac12 mv_m^2=eV_s=h\nu-W_0,\qquad \nu_0=\frac{W_0}{h}$$"),
            ("1.3 · COMPTON", "康普顿散射与光子动量",
             "X 射线经轻元素自由电子散射后出现波长变长的新谱峰，波长增量只依赖散射角而与靶材无关。将光子视为具有能量 $h\\nu$ 与动量 $p=h/\\lambda$ 的相对论粒子，由能量和动量守恒精确导出康普顿红移公式。",
             r"$$\Delta\lambda=\lambda'-\lambda=\lambda_C(1-\cos\theta),\qquad \lambda_C=\frac{h}{m_ec}\approx 2.426\,\mathrm{pm}$$"),
            ("1.4 · BOHR & DE BROGLIE", "玻尔定态与德布罗意物质波",
             "玻尔以定态假设、角动量量子化 $L=n\\hbar$ 与频率条件 $\\hbar\\omega=E_m-E_n$ 解释了氢原子分立光谱。德布罗意进一步提出实物粒子满足 $\\lambda=h/p$：只有当轨道周长容纳整数个波长 $2\\pi r=n\\lambda$ 时才形成首尾同相的稳定驻波，且物质波群速度严格等于粒子速度。",
             r"$$p=\frac{h}{\lambda}=\hbar k,\qquad 2\pi r=n\lambda\iff L=n\hbar,\qquad v_g=\frac{dE}{dp}=v$$"),
        ],
        decks=[
            ("2026-08-31", "第 1 章开篇：量子力学的地位与经典物理的困难", 29, "P1–P29"),
            ("2026-09-02", "普朗克能量子、光电效应与康普顿散射", 12, "P30–P53"),
            ("2026-09-07", "原子结构的玻尔理论", 5, "P54–P62"),
            ("2026-09-09", "玻尔–索末菲模型、德布罗意物质波与波函数统计解释", 23, "P63–P105"),
        ],
        questions=[
            "瑞利–金斯公式在哪个波段发散？普朗克能量子假设是如何通过单模平均能量 $\\bar{\\varepsilon}=h\\nu/(e^{h\\nu/k_BT}-1)$ 消除紫外灾难的？",
            "光电效应的哪三条实验事实无法用经典电磁波解释？密立根如何由 $V_s$–$\\nu$ 直线同时测得普朗克常数 $h$ 与阴极逸出功 $W_0$？",
            "为什么康普顿散射在可见光区几乎观测不到，而在 X 射线波段显著？散射谱中为何同时存在未变波长的原峰与红移峰？",
            "德布罗意物质波的相速度 $v_p=E/p$ 可大于光速 $c$，这是否违背狭义相对论？说明群速度 $v_g=dE/dp$ 与粒子经典速度的关系。",
        ],
    ),
    "02-wavefunction": dict(
        page_count="55",
        lead="从单电子双缝干涉与玻恩统计解释出发，理解路径探测如何以 $V^2+D^2=1$ 摧毁相干条纹；在希尔伯特空间中建立归一化与态叠加公设，并沿哈密顿–雅可比对应推导出含时与定态薛定谔方程。",
        intro="物质波究竟是什么波？弱流单电子双缝实验表明，每个电子在屏上只留下局域亮点，但大量累积后涌现与经典概率和 $P_1+P_2$ 截然不同的干涉条纹。玻恩指出 $|\\psi(\\mathbf r,t)|^2$ 是空间概率密度，物理波函数须满足单值、有限、连续与平方可积归一化条件。量子态在希尔伯特空间中服从线性态叠加原理，相对相位决定干涉项；最后由时间一阶演化、线性性与概率守恒导出含时薛定谔方程，揭示虚数单位 $i$ 保障幺正演化及自由高斯波包色散展宽的机制。",
        concepts=[
            ("2.1 · BORN RULE", "单电子双缝与玻恩统计解释",
             "电子逐颗穿过双缝，单次落点随机且局域，但系综统计严格遵循概率幅叠加 $|\\psi_1+\\psi_2|^2$。若在狭缝处引入光源测量路径，路径可区分度 $D$ 提升必将同步压低干涉可见度 $V$，满足互补不等式 $V^2+D^2\\le 1$。",
             r"$$P_{12}=|\psi_1+\psi_2|^2=|\psi_1|^2+|\psi_2|^2+2\operatorname{Re}(\psi_1^*\psi_2),\qquad V^2+D^2\le 1$$"),
            ("2.2 · NORMALIZATION", "波函数标准条件与归一化",
             "为赋予 $|\\psi|^2d^3r$ 明确的概率含义，波函数须满足单值、有限、连续与平方可积条件。归一化常数在相差一个全局常相位因子 $e^{i\\alpha}$ 的意义下唯一，全局相位不改变任何力学量测量概率。",
             r"$$\int_{\mathbb R^3}|\psi(\mathbf r,t)|^2\,d^3r=1,\qquad \psi\sim e^{i\alpha}\psi\quad(\alpha\in\mathbb R)$$"),
            ("2.3 · SUPERPOSITION", "希尔伯特空间与态叠加原理",
             "若 $\\psi_1$、$\\psi_2$ 是体系可能所处的量子态，其任意复线性组合 $c_1\\psi_1+c_2\\psi_2$ 仍是体系可能状态。与全局相位不同，分量之间的相对相位 $\\phi$ 通过交叉项直接调制空间概率密度分布。",
             r"$$|\Psi\rangle=c_1|\psi_1\rangle+c_2e^{i\phi}|\psi_2\rangle,\qquad \langle\varphi|\psi\rangle=\int\varphi^*(\mathbf r)\psi(\mathbf r)\,d^3r$$"),
            ("2.4 · SCHRÖDINGER EQ", "含时薛定谔方程与波包扩散",
             "由初态唯一决定演化的要求使波动方程对时间必为一阶导数，而显含虚数单位 $i$ 保证演化幺正守恒而非耗散扩散。由此导出局域几率流连续性方程，以及自由高斯波包的色散展宽律。",
             r"$$i\hbar\frac{\partial\psi}{\partial t}=\left(-\frac{\hbar^2}{2m}\nabla^2+V(\mathbf r,t)\right)\psi,\qquad \sigma(t)=\sigma_0\sqrt{1+\left(\frac{\hbar t}{2m\sigma_0^2}\right)^2}$$"),
        ],
        decks=[
            ("2026-09-14", "波函数性质、态叠加与薛定谔方程的建立", 12, "P106–P132"),
            ("2026-09-16", "波动方程的意义、几率流守恒与定态薛定谔方程", 16, "P133–P148"),
            ("2026-09-21", "多粒子体系的薛定谔方程与一维方势阱", 16, "P149–P164"),
        ],
        questions=[
            "单电子双缝实验中，在狭缝后加装高灵敏度探测光源以判定电子经过哪条缝，干涉条纹为何立即消失？用海森堡不确定度估算动量扰动。",
            "为什么波函数整体乘以常数相因子 $e^{i\\alpha}$ 不改变任何物理可观测量，而叠加态两分量的相对相位 $e^{i\\phi}$ 却能改变概率分布？",
            "从初态决定性与概率守恒说明：为什么薛定谔方程对时间只能是一阶导数，且必须显含虚数单位 $i$？若去掉 $i$ 会退化成什么方程？",
            "自由高斯波包在空间演化中宽度 $\\sigma(t)$ 随时间不断展宽，它的动量概率分布 $|\\phi(p,t)|^2$ 是否同步展宽？请说明原因。",
        ],
    ),
    "03-1d": dict(
        page_count="58",
        lead="束缚态能级为什么分立？粒子为什么能穿过比自己能量更高的势垒？本章用方势阱、方势垒、δ 势与谐振子四个可解模型，把边界条件、几率流与能级量子化一次讲透。",
        intro="从分立能级的束缚态出发，本章转向散射态：粒子束打到方势垒上，分段写薛定谔方程，用波函数及其导数的连续条件匹配三段解，再由几率流密度定义透射与反射系数。最惊人的结果是 $E &lt; U_0$ 时透射系数仍不为零——隧道效应，它解释了 $\\alpha$ 衰变、冷发射与扫描隧道显微镜。方势垒取极限得到 $\\delta$ 势，波函数连续而导数跃变。最后处理线性谐振子：稳定平衡点附近的小振动近似为二次势，级数截断要求给出 $E_n=(n+\\frac12)\\hbar\\omega$ 与零点能。",
        concepts=[
            ("3.1 · SCATTERING", "方势垒：E > U₀ 也会反射",
             "分三段写出平面波解，用 x=0、x=a 处 ψ 与 ψ′ 连续定出振幅，再用几率流密度定义 D、R。即使 E>U₀，只要垒高有限，反射仍存在；D 随垒宽振荡，在 k₂a=nπ 处出现共振透射。",
             r"$$D=\frac{4k_1^2k_2^2}{4k_1^2k_2^2+(k_1^2-k_2^2)^2\sin^2 k_2a},\qquad D+R=1$$"),
            ("3.2 · TUNNELING", "隧道效应：E < U₀ 仍能穿过",
             "把 k₂ 解析延拓为 iκ，垒内解从振荡变成指数衰减。宽垒极限下 D 随垒宽指数压低；α 衰变、场致冷发射、扫描隧道显微镜与 p-n 结都靠它工作。",
             r"$$D\simeq\frac{16k_1^2\kappa^2}{(k_1^2+\kappa^2)^2}\,e^{-2\kappa a},\qquad \kappa=\frac{\sqrt{2m(U_0-E)}}{\hbar}$$"),
            ("3.3 · DELTA POTENTIAL", "δ 势：波函数连续，导数跃变",
             "把方势垒取 U₀→∞、a→0 且 γ=U₀a 有限，得到 V(x)=γδ(x)。对方程在原点邻域积分得到导数跃变条件，散射态透射系数随能量单调上升。",
             r"$$\psi'(0^+)-\psi'(0^-)=\frac{2m\gamma}{\hbar^2}\psi(0),\qquad D=\frac{1}{1+\dfrac{m\gamma^2}{2\hbar^2E}}$$"),
            ("3.4 · HARMONIC OSCILLATOR", "线性谐振子：零点能与 Hermite 函数",
             "任何稳定平衡点附近都可展开为 ½mω²x²。无量纲化后得到 Hermite 方程，级数必须截断才可归一，这直接给出等间距能级与零点能；本征函数是 e^{-ξ²/2}Hₙ(ξ)。",
             r"$$E_n=\left(n+\frac12\right)\hbar\omega,\qquad \psi_n(x)=N_n e^{-\frac{\alpha^2x^2}{2}}H_n(\alpha x)$$"),
        ],
        decks=[
            ("2026-09-23", "一维散射问题：方势垒贯穿", 10, "P165–P174"),
            ("2026-09-28", "δ 势与一维谐振子的引出", 14, "P175–P188"),
            ("2026-09-30", "Hermite 函数；第 4 章算符表示开篇", 16, "P189–P204"),
        ],
        questions=[
            "隧道效应中粒子“穿过”比自身能量高的势垒，是否违反能量守恒？用波函数与几率流解释。",
            "为什么 E > U₀ 时仍有反射？在什么条件下 D = 1？",
            "谐振子的零点能能否通过“让粒子静止在势阱底”消除？不确定性关系在其中扮演什么角色？",
            "δ 势的导数跃变条件如何由薛定谔方程积分得到？若 γ < 0，会出现什么新现象？",
        ],
    ),
    "04-operators": dict(
        page_count="29",
        lead="量子世界里，单次测量是随机的；唯一能确定计算的是平均值。把平均值写成 ψ 的双线性形式，就“读出”了动量、动能与角动量算符，也读出了量子力学与经典力学的分界线：不对易。",
        intro="经典物理直接为力学量写运动方程；量子力学则必须先把力学量换成线性厄米算符。本章从坐标表象的平均值出发，用傅里叶变换把动量平均值写成 ψ* (-iℏ∂ₓ) ψ 的积分，读出动量算符，再建立算符的加法、乘法、逆与厄米共轭。核心是对易关系 [x̂,p̂ₓ]=iℏ 与角动量代数；对易与否决定两个力学量能否同时确定、能否拥有共同本征态。由 [F̂,Ĥ]=0 定义守恒量并解释能级简并，位力定理与海尔曼–费曼定理展示算符代数处理平均值的威力。",
        concepts=[
            ("4.1 · MOMENTUM", "动量算符从平均值里读出来",
             "把 p̄ 先用动量概率幅 C(p) 表示，再做分部积分与 δ 函数运算，可化成 ψ* 与 -iℏ∂ₓψ 的积分。于是坐标表象中 p̂ₓ=-iℏ∂ₓ，三维为 p̂=-iℏ∇。",
             r"$$\bar p=\int \psi^*(-i\hbar\partial_x)\psi\,dx,\qquad \hat{\mathbf p}=-i\hbar\nabla$$"),
            ("4.2 · COMMUTATOR", "基本对易子：量子力学的分界线",
             "算符乘法一般不可交换。对易子 [Â,B̂]=ÂB̂-B̂Â 满足双线性与 Leibniz 恒等式；[x̂,p̂ₓ]=iℏ 与表象无关，ℏ→0 时回到经典。角动量三分量满足 SO(3)/SU(2) 代数。",
             r"$$[\hat x,\hat p_x]=i\hbar,\qquad [\hat L_i,\hat L_j]=i\hbar\varepsilon_{ijk}\hat L_k,\qquad [\hat L^2,\hat L_i]=0$$"),
            ("4.3 · HERMITIAN", "厄米算符：本征值必实，本征态正交",
             "可观测量对应线性厄米算符 Â†=Â。厄米算符的平均值必为实数，本征值必为实数；不同本征值的本征函数彼此正交，全体本征函数构成完备系，可按 |Cₙ|² 给出测量概率。",
             r"$$\hat A^\dagger=\hat A,\qquad \hat A\psi_n=A_n\psi_n,\quad A_n\in\mathbb R,\qquad \langle\psi_m|\psi_n\rangle=\delta_{mn}$$"),
            ("4.4 · UNCERTAINTY", "不确定度关系：不是测量精度问题",
             "由 ∫|cÂψ+iB̂ψ|²dτ≥0 对任意实 c 成立，得到涨落乘积的下界。它来自波粒二象性与概率解释，不能靠提高仪器精度消除；高斯波包取等号。",
             r"$$\Delta A\,\Delta B\ge\frac12\left|\langle[\hat A,\hat B]\rangle\right|\qquad\Rightarrow\qquad \Delta x\,\Delta p_x\ge\frac{\hbar}{2}$$"),
            ("4.5 · CONSERVATION", "守恒量、简并与两个平均值定理",
             "若 F̂ 不含时且 [F̂,Ĥ]=0，则 F̄ 不随时间改变。两个互不对易的守恒量会导致能级简并；反之，非简并能级必是守恒量的本征态。位力定理与海尔曼–费曼定理把这一代数结构变成可算的等式。",
             r"$$i\hbar\frac{d}{dt}\langle \hat F\rangle=\langle[\hat F,\hat H]\rangle,\qquad 2\langle T\rangle=\langle \mathbf r\cdot\nabla V\rangle,\qquad \frac{dE_n}{d\lambda}=\left\langle\frac{\partial \hat H}{\partial\lambda}\right\rangle$$"),
        ],
        decks=[
            ("2026-10-12", "算符的函数、对易关系、厄米算符与不确定度", 16, "P194–P209"),
            ("2026-10-14", "共同本征函数、守恒量、位力与 F-H 定理、狄拉克符号", 13, "P210–P219"),
        ],
        questions=[
            "为什么可观测量必须用线性厄米算符表示？如果只用“线性”而不要求厄米，会出什么问题？",
            "两个力学量对易，是否意味着它们一定可以同时有确定值？请给出构造共同本征态的论证。",
            "利用 [F̂,Ĥ]=0 证明：若某能级非简并，则该能级本征态必是守恒量 F̂ 的本征态。",
            "用海尔曼–费曼定理求一维谐振子的 ⟨T⟩ 与 ⟨V⟩，并与位力定理对照。",
        ],
    ),
    "05-central": dict(
        page_count="84",
        lead="中心力场把三维问题拆成“角向”与“径向”两半：角向由球谐函数负责，径向由一维方程给出能级。氢原子的 1s…4f 三维电子云、径向节点与塞曼光谱，都从这一步分离变量里长出来。",
        intro="真实世界的电磁力与万有引力都是中心力场。本章先构造角动量算符 L̂=r×p̂，证明 [L̂²,L̂z]=0、[L̂i,L̂j]=iℏεijkL̂k，得到球谐函数 Ylm 作为角向本征函数；再把拉普拉斯算符分离，得到只含 l 的离心项与径向方程。氢原子在库仑势中给出 Eₙ=-13.6 eV/n²、径向函数 Rnl 与节点结构。随后讨论径向位置概率、三维球方势阱、电流密度与轨道磁矩，最后把带电粒子放入电磁场，得到最小耦合与正常塞曼分裂。",
        concepts=[
            ("5.1 · ANGULAR", "角动量与球谐函数",
             "中心力场中 L̂² 与 L̂z 对易，可选 (H,L²,Lz) 为守恒量完全集。角向本征函数是球谐函数 Ylm，本征值 l(l+1)ℏ² 与 mℏ，l=0,1,2…，m=-l…l。",
             r"$$\hat L^2Y_l^m=l(l+1)\hbar^2Y_l^m,\qquad \hat L_zY_l^m=m\hbar Y_l^m$$"),
            ("5.2 · RADIAL", "径向方程与离心势垒",
             "令 ψ=R(r)Ylm，分离变量后径向函数满足一维方程；u=rR 把方程化为标准形式。离心项 l(l+1)ℏ²/2mr² 把带角动量的粒子推离中心，形成有效势。",
             r"$$-\frac{\hbar^2}{2m}\frac{1}{r^2}\frac{d}{dr}\left(r^2\frac{dR}{dr}\right)+\left[V(r)+\frac{l(l+1)\hbar^2}{2mr^2}\right]R=ER$$"),
            ("5.3 · HYDROGEN", "氢原子：能级只依赖 n",
             "库仑势 V=-e²/r 下，径向方程的解要求 n≥l+1，能量 Eₙ=-me⁴/2ℏ²n²=-13.6 eV/n²。能级对 l 简并，简并度 n²（计入自旋后 2n²）。",
             r"$$E_n=-\frac{me^4}{2\hbar^2n^2}=-13.6\,\text{eV}\cdot\frac{1}{n^2},\qquad n=1,2,\dots$$"),
            ("5.4 · PROBABILITY", "径向概率与节点",
             "电子出现在 r→r+dr 球壳内的概率是 |Rnl|²r²dr。径向节点数为 n-l-1；l=0 的 s 态在原点概率密度最大，l>0 的态在原点为零。",
             r"$$P_{nl}(r)\,dr=|R_{nl}(r)|^2r^2\,dr,\qquad N_{\text{radial}}=n-l-1$$"),
            ("5.5 · CURRENT", "电流、磁矩与电磁场中的粒子",
             "由概率流密度 j=(iℏ/2m)(ψ∇ψ*-ψ*∇ψ) 可读出轨道电流与磁矩 μ_L=-(e/2mc)L。把 p̂ 换成 p̂-(q/c)A 得到最小耦合，展开后出现抗磁项与塞曼分裂。",
             r"$$\mathbf j=\frac{i\hbar}{2m}(\psi\nabla\psi^*-\psi^*\nabla\psi),\qquad \hat H=\frac{1}{2m}\left(\hat{\mathbf p}-\frac{q}{c}\mathbf A\right)^2+q\varphi$$"),
        ],
        decks=[
            ("2026-10-21", "第 5 章：三维定态问题与角动量算符", 15, "P220–P234"),
            ("2026-10-26", "径向波函数方程与氢原子解", 33, "P235–P267"),
            ("2026-10-28", "径向位置概率与氢原子波函数", 14, "P268–P281"),
            ("2026-11-02", "电流分布、轨道磁矩", 11, "P282–P292"),
            ("2026-11-04", "电磁场中粒子的薛定谔方程", 11, "P293–P303"),
        ],
        questions=[
            "为什么中心力场中 L² 与 Lz 可以同时确定，而 Lx 与 Ly 不能？",
            "氢原子能级为什么对 l 简并？什么相互作用会解除这一简并？",
            "径向概率密度为什么要乘 r²？1s 态最可能出现在 r=0 还是 r=a₀？",
            "从概率流密度出发，说明轨道磁矩为什么正比于角动量，并写出回旋磁比。",
        ],
    ),
    "06-representation": dict(
        page_count="12",
        lead="同一个量子态，可以写成波函数 ψ(x)，也可以写成列向量、矩阵或一组展开系数。表象理论告诉我们：换一套基，就像换一个坐标系，物理不变，算式变简单。",
        intro="量子力学的计算高度依赖表象选择。本章引入力学量完全集 F，把它的本征态 |k⟩ 作为基矢，任意态展开为 |ψ⟩=∑aₖ|k⟩，系数 aₖ=⟨k|ψ⟩ 就是该表象下的“坐标”。算符在基矢间写成矩阵 F̂kj=⟨k|F̂|j⟩，本征方程变成矩阵本征值问题。坐标表象、动量表象与能量表象之间由酉变换连接；狄拉克符号让内积、投影与完备性关系与具体表象无关，也为后续矩阵力学与自旋计算提供统一语言。",
        concepts=[
            ("6.1 · COMPLETE SET", "力学量完全集与基矢",
             "一组彼此对易的厄米算符，若它们的共同本征态唯一地标记 Hilbert 空间中的每个态，就构成力学量完全集。以这些本征态为基矢，任何态都可唯一展开。",
             r"$$|k\rangle,\quad \langle k|j\rangle=\delta_{kj},\qquad |\psi\rangle=\sum_k a_k|k\rangle,\quad a_k=\langle k|\psi\rangle$$"),
            ("6.2 · MATRIX", "算符的矩阵表示",
             "在 F 表象中，算符写成矩阵元 F̂kj=⟨k|F̂|j⟩；作用在态上就是矩阵乘向量。厄米算符对应厄米矩阵，本征值问题化为 det|F-EI|=0。",
             r"$$\hat F|j\rangle=\sum_k |k\rangle\langle k|\hat F|j\rangle=\sum_k F_{kj}|k\rangle,\qquad F_{kj}=\langle k|\hat F|j\rangle$$"),
            ("6.3 · TRANSFORM", "表象变换是酉变换",
             "从 F 表象换到 G 表象，由变换矩阵 Uₖα=⟨k|α⟩ 连接；U 是酉矩阵，保持内积与概率不变。波函数与算符分别按 U†ψ、U†FU 变换。",
             r"$$|\psi^{(G)}\rangle=U^\dagger|\psi^{(F)}\rangle,\qquad F^{(G)}=U^\dagger F^{(F)}U,\qquad U^\dagger U=I$$"),
            ("6.4 · DIRAC", "狄拉克符号：与表象无关的写法",
             "右矢 |ψ⟩ 是态矢量，左矢 ⟨φ| 是其对偶；内积 ⟨φ|ψ⟩ 与表象无关。插入完备性关系 ∑|k⟩⟨k|=I，可在任意表象间切换而不改变物理。",
             r"$$\langle\phi|\psi\rangle=\langle\psi|\phi\rangle^*,\qquad \sum_k|k\rangle\langle k|=I,\qquad \langle\phi|\hat F|\psi\rangle=\sum_{k,j}\phi_k^*F_{kj}\psi_j$$"),
            ("6.5 · PICTURES", "薛定谔绘景与海森堡绘景",
             "同一物理，可以把时间演化放在态矢上（薛定谔绘景），也可以放在算符上（海森堡绘景）。两种写法给出相同的平均值；海森堡算符的运动方程由对易子驱动。",
             r"$$|\psi_S(t)\rangle=e^{-i\hat Ht/\hbar}|\psi_S(0)\rangle,\qquad \hat O_H(t)=e^{i\hat Ht/\hbar}\hat O_S e^{-i\hat Ht/\hbar},\qquad \frac{d\hat O_H}{dt}=\frac{i}{\hbar}[\hat H,\hat O_H]$$"),
        ],
        decks=[
            ("2026-10-19", "力学量完全集、狄拉克符号与表象变换", 12, "P191–P202"),
        ],
        questions=[
            "为什么坐标表象中 x̂ 是乘法算符，而 p̂ 是微分算符？换到动量表象后两者如何互换？",
            "证明完备性关系 ∑ₖ|k⟩⟨k|=I 在任意表象下都成立。",
            "表象变换为什么必须是酉变换？它保持哪些物理量不变？",
            "把一维谐振子的 Ĥ 写成能量表象中的矩阵，会得到什么结构？",
        ],
    ),
    "07-perturbation": dict(
        page_count="71",
        lead="绝大多数体系无法严格求解。微扰论把哈密顿量拆成“可解的大头”与“很小的一撮”，逐级修正能量与波函数；当能级简并时，分母发散，必须先在简并子空间里解久期方程。",
        intro="把 H=Ĥ₀+λW 拆开后按 λ 幂级数展开，逐阶比较系数：一级能量修正就是微扰在零级态上的平均值，二级修正对所有其他态求和，分母是能级差。判据 |Wmk|≪|Eₘ-Eₖ| 一旦被近简并破坏，公式就失效。简并情形必须改用简并微扰：在简并子空间内解 det|W-E⁽¹⁾δ|=0，得到新的零级波函数与分裂能级。氢原子 n=2 的 Stark 效应完整示范了选择定则、4×4 行列式与谱线三分裂。",
        concepts=[
            ("7.1 · NON-DEGENERATE", "非简并微扰：一级与二级修正",
             "一级能量修正是微扰的平均值；一级波函数把其他态按矩阵元/能级差混进来；二级能量修正来自所有中间态。能级越近、耦合越强，修正越大，也正是微扰论失效的地方。",
             r"$$E_k^{(1)}=W_{kk},\qquad E_k^{(2)}=\sum_{m\neq k}\frac{|W_{mk}|^2}{E_k^{(0)}-E_m^{(0)}},\qquad \psi_k^{(1)}=\sum_{m\neq k}\frac{W_{mk}}{E_k^{(0)}-E_m^{(0)}}\psi_m^{(0)}$$"),
            ("7.2 · CRITERION", "适用条件与近简并失效",
             "微扰展开收敛要求矩阵元远小于能级差。若两个能级接近，分母趋零，即使 W 很小也会让高阶项爆炸；此时应把近简并的子空间整体对角化，而不是继续用非简并公式。",
             r"$$\frac{|W_{mk}|}{|E_m^{(0)}-E_k^{(0)}|}\ll1\qquad\text{（非简并微扰适用）}$$"),
            ("7.3 · DEGENERATE", "简并微扰：久期方程与好零级基",
             "在 f 重简并子空间内，微扰矩阵 W 一般不对角。解 det|W-E⁽¹⁾δ|=0 得到 f 个一级修正；对应的本征矢给出新的零级波函数。若初选基已使 W 对角，就直接读出修正。",
             r"$$\det\left|W_{\mu\nu}-E^{(1)}\delta_{\mu\nu}\right|=0,\qquad \phi_{k\alpha}^{(0)}=\sum_\nu a_{\alpha\nu}|k\nu\rangle$$"),
            ("7.4 · STARK", "氢原子 n=2 的 Stark 效应",
             "沿 z 加电场，微扰 W=eEz。选择定则要求 Δm=0、Δl=±1，4×4 矩阵只有两个非零耦合，给出 +3eEa₀、-3eEa₀、0、0 四条能级；原来一根谱线分裂成三根。",
             r"$$E^{(1)}=+3e\mathcal E a_0,\ -3e\mathcal E a_0,\ 0,\ 0;\qquad \phi_{1,2}^{(0)}=\frac{1}{\sqrt2}\left(\psi_{200}\mp\psi_{210}\right)$$"),
        ],
        decks=[
            ("2026-11-25", "非简并微扰论：一般公式、极化率与平面转子", 37, "P364–P400"),
            ("2026-11-30", "简并微扰论与氢原子 Stark 效应", 34, "P401–P435"),
        ],
        questions=[
            "为什么一级能量修正等于微扰在零级态上的平均值？用一阶方程与正交性证明。",
            "近简并时非简并微扰公式为什么会发散？应该如何改造计算？",
            "Stark 效应中为什么 m=±1 的态一阶不分裂？这与选择定则有什么关系？",
            "两能级模型中，耦合 V 增大时本征态如何变化？在严格共振时各占多少比例？",
        ],
    ),
    "08-spin": dict(
        page_count="86",
        lead="基态氢原子没有轨道角动量，却在斯特恩–盖拉赫实验里分裂成两束。电子必须带一个没有经典对应的内禀角动量——自旋。它用二分量旋量描述，用泡利矩阵运算，并给出 g=2 的磁矩。",
        intro="斯特恩–盖拉赫实验与碱金属光谱精细结构迫使人们引入自旋：S_z 只取 ±ℏ/2，自旋磁矩与角动量之比是轨道值的两倍。二分量旋量 ψ=(ψ↑,ψ↓) 与泡利矩阵 σ 构成自旋的完整语言。把 L 与 S 相加得到总角动量 J，非耦合基与耦合基由 Clebsch–Gordan 系数连接，三角形规则决定允许的 J。把 J=L+S 用于中心力场，得到 j=l±½ 的旋–轨耦合态，解释钠黄双线与反常 Zeeman 效应。",
        concepts=[
            ("8.1 · STERN–GERLACH", "自旋的实验依据",
             "基态氢原子 l=0，轨道磁矩为零，但非均匀磁场仍把束流分成两束。这说明存在一种只取两个投影值的新磁矩；碱金属双线进一步给出能级分裂的证据。",
             r"$$S_z=\pm\frac{\hbar}{2},\qquad \mu_{sz}=g_sS_z=\pm\mu_B,\qquad g_s=2g_L$$"),
            ("8.2 · SPINOR", "二分量旋量与泡利矩阵",
             "自旋态写成二分量旋量，α、β 是 S_z 的两个本征态。自旋算符 Ŝ=(ℏ/2)σ，泡利矩阵满足对易与反对易关系；任意方向的自旋投影本征态都可由 α、β 叠加得到。",
             r"$$\chi=a\alpha+b\beta=\begin{pmatrix}a\\b\end{pmatrix},\qquad \sigma_x=\begin{pmatrix}0&1\\1&0\end{pmatrix},\ \sigma_y=\begin{pmatrix}0&-i\\i&0\end{pmatrix},\ \sigma_z=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$$"),
            ("8.3 · MAGNETIC MOMENT", "内禀磁矩与 g=2",
             "把自由电子的哈密顿量写成 Pauli 形式 ½m(σ·p)²，放入磁场后自动出现 -(eℏ/2mc)σ·B 项，对应 μ_s=-(e/mc)S。自旋的 g 因子是轨道值的两倍，这是相对论性 Dirac 方程的非相对论印记。",
             r"$$\vec\mu_s=-\frac{e}{mc}\vec S,\qquad g_l=-1,\quad g_s=-2$$"),
            ("8.4 · COUPLING", "总角动量与旋–轨耦合",
             "J=L+S 仍满足角动量代数，J² 与 Jz 守恒，而 L、S 各自不再守恒。中心力场中的耦合态是二分量球旋量，总角动量只能取 j=l±½，能量分裂正是钠黄双线的来源。",
             r"$$\vec J=\vec L+\vec S,\qquad j=l\pm\frac12,\qquad \vec S\cdot\vec L=\frac{\hbar^2}{2}\left[j(j+1)-l(l+1)-\frac34\right]$$"),
            ("8.5 · CG", "两个角动量的耦合与 CG 系数",
             "非耦合基 |j₁m₁j₂m₂⟩ 与耦合基 |JM⟩ 由 Clebsch–Gordan 系数连接。总角动量满足三角形规则 J=|j₁-j₂|…j₁+j₂，维数守恒；两个自旋 ½ 耦合成三重态与单重态。",
             r"$$|JM\rangle=\sum_{m_1+m_2=M}C^{j_1m_1,j_2m_2}_{JM}|j_1m_1j_2m_2\rangle,\qquad J=|j_1-j_2|,\dots,j_1+j_2$$"),
        ],
        decks=[
            ("2026-11-11", "电子自旋、旋量波函数与泡利矩阵", 25, "P304–P328"),
            ("2026-11-16", "两个角动量的耦合与 Clebsch–Gordan 系数", 16, "P329–P344"),
            ("2026-11-18", "Pauli 矩阵、内禀磁矩与总角动量", 20, "P345–P364"),
            ("2026-11-23", "旋–轨耦合态、钠黄双线与反常 Zeeman 效应", 25, "P365–P389"),
        ],
        questions=[
            "斯特恩–盖拉赫实验中，为什么基态氢原子（l=0）仍分裂成两束？",
            "证明泡利矩阵满足 σᵢσⱼ=δᵢⱼI+iεijkσₖ，并由此写出 [σᵢ,σⱼ]。",
            "为什么自旋的 g 因子是 2 而不是 1？这一差别在什么实验里能直接看到？",
            "两个自旋 ½ 耦合时，三重态与单重态分别对应什么 J、M？它们的对称性有何不同？",
        ],
    ),
}


def build_legacy_redirect_script(slug: str) -> str:
    mapping = LEGACY_HASH_REDIRECTS.get(slug)
    if not mapping:
        return ""
    js_map = json.dumps(mapping, ensure_ascii=False)
    return (
        "<script>\n"
        "(function () {\n"
        f"  var legacyMap = {js_map};\n"
        "  function redirectLegacyHash() {\n"
        "    var h = (window.location.hash || '').toLowerCase();\n"
        "    if (h && legacyMap[h]) {\n"
        "      window.location.replace(legacyMap[h]);\n"
        "    }\n"
        "  }\n"
        "  redirectLegacyHash();\n"
        "  window.addEventListener('hashchange', redirectLegacyHash);\n"
        "})();\n"
        "</script>\n"
    )


def build_chapter_html(ch: dict, all_chapters: list, ch_modules: list, idx: int) -> str:
    slug = ch["slug"]
    extra = CHAPTER_CONTENT[slug]
    num = ch["num"]
    ch_int = int(ch["n"])
    title = ch["title"]
    color = ch["color"]
    kicker = ch["kicker"]
    pages = ch["pages"]
    lead = extra["lead"]
    intro = extra["intro"]
    desc = f"第{ch_int}章 {title}（{pages}）：{ch['summary']}"
    stats = [
        (str(ch["lectures"]), "讲课堂讲义"),
        (extra["page_count"], "页课件"),
        (str(len(ch_modules)), "个 3D 实验室"),
    ]
    stats_html = "".join(f'<div class="row"><b>{esc(v)}</b>{esc(k)}</div>' for v, k in stats)

    # Top chapter navigation strip
    nav_links = ['  <a href="../../index.html">✦ 星图</a>']
    for item in all_chapters:
        act = ' class="active"' if item["slug"] == slug else ""
        href = "index.html" if item["slug"] == slug else f'../{item["slug"]}/index.html'
        nav_links.append(f'  <a href="{href}"{act}>{esc(item["num"])} {esc(item["short"])}</a>')
    nav_html = (
        f'<nav class="chapter-nav" aria-label="章节切换" style="--cacc:{esc_attr(color)}">\n'
        + "\n".join(nav_links)
        + "\n</nav>\n"
    )

    # 3D Labs Gallery (#labs)
    grid_cls = "lab-grid-3d cols-4" if len(ch_modules) >= 4 else "lab-grid-3d cols-3"
    lab_cards = []
    for mod in ch_modules:
        mx = mod["milestone"]
        theme = mod["theme"]
        m_color = mod.get("color", color)
        tags_html = "".join(f'<span class="lab-tag-pill">{esc(t)}</span>' for t in mod.get("tags", []))
        lab_cards.append(
            f'      <article class="card lab-card-3d" id="mod-{esc_attr(mx)}" data-mx="{esc_attr(mx)}" data-theme="{esc_attr(theme)}" style="--accent:{esc_attr(m_color)}">\n'
            f'        <div class="lab-card-top">\n'
            f'          <span class="lab-mx-badge">{esc(mx)}</span>\n'
            f'          <span class="lab-theme-tag">3D LAB · {esc(theme)}</span>\n'
            f'          <span class="lab-ret-badge" aria-hidden="true">刚刚实验</span>\n'
            f'        </div>\n'
            f'        <div class="lab-card-src">{esc(mod["src"])}</div>\n'
            f'        <h3>{esc(mod["title"])}</h3>\n'
            f'        <p>{esc(mod["summary"])}</p>\n'
            f'        <div class="lab-tag-pills">{tags_html}</div>\n'
            f'        <div class="actions">\n'
            f'          <a class="btn" href="../../{esc_attr(mod["sim"])}">进入 3D 实验室 →</a>\n'
            f'          <a class="btn ghost" href="../../{esc_attr(mod["book"])}">对应书稿</a>\n'
            f'        </div>\n'
            f'      </article>'
        )

    labs_section = (
        f'  <section class="section" id="labs" style="margin-top:0">\n'
        f'    <h2><span class="num">3D INTERACTIVE LABS · {esc(ch_modules[0]["milestone"])}–{esc(ch_modules[-1]["milestone"])}</span>本章 {len(ch_modules)} 个 3D 物理实验室</h2>\n'
        f'    <p>每个实验均在独立的三维物理舞台中运行，配备实时参数控制、示波器读数、解析自检与书稿直达；返回本章时会自动高亮定位刚浏览的实验室。</p>\n'
        f'    <div class="{grid_cls}">\n'
        + "\n".join(lab_cards)
        + "\n    </div>\n  </section>\n"
    )

    # Core Concepts (#concepts)
    concept_cards = []
    for kick, ctitle, ctext, eq in extra["concepts"]:
        concept_cards.append(
            f'      <article class="concept">\n'
            f'        <div class="k2">{esc(kick)}</div>\n'
            f'        <h3>{esc(ctitle)}</h3>\n'
            f'        <p>{esc(ctext)}</p>\n'
            f'        <div class="eq">{sanitize_tex_block(eq)}</div>\n'
            f'      </article>'
        )
    concepts_section = (
        '  <section class="section" id="concepts">\n'
        '    <h2><span class="num">CORE IDEAS · 本章主线</span>核心概念与公式脉络</h2>\n'
        f'    <p>{intro}</p>\n'
        '    <div class="concept-grid">\n'
        + "\n".join(concept_cards)
        + "\n    </div>\n  </section>\n"
    )

    # Unified Manuscript & Decks (#decks)
    deck_rows = []
    for date, dtitle, dpages, rng in extra["decks"]:
        deck_rows.append(
            f'      <a class="deck-row" href="../../lectures/book.html#lec-{esc_attr(date)}">'
            f'<span class="deck-date">{esc(date)}</span>'
            f'<span class="deck-title">{esc(dtitle)}</span>'
            f'<span class="deck-pages">{esc(str(dpages))} 页 · {esc(rng)} · 连读全书</span></a>'
        )
    decks_section = (
        f'  <section class="section" id="decks">\n'
        f'    <h2><span class="num">UNIFIED MANUSCRIPT &amp; 24 LECTURES</span>本章统一书稿与课件原文</h2>\n'
        f'    <p>推荐直接阅读按教材体例重构的<a href="manuscripts/book.html">《第 {ch_int} 章统一书稿》</a>（含本章导读、定义定理框、物理图像与例题推导），或按授课日期定位至<a href="../../lectures/book.html#ch-{ch_int}">全书连读版</a>与<a href="../../neural/index.html">知识星云</a>。</p>\n'
        f'    <div style="display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 18px">'
        f'<a class="btn" href="manuscripts/book.html">阅读第 {ch_int} 章精装书稿 →</a>'
        f'<a class="btn ghost" href="../../manuscript/index.html">书稿门户</a>'
        f'<a class="btn ghost" href="../../lectures/book.html#ch-{ch_int}">单页全书定位</a>'
        f'<a class="btn ghost" href="../../neural/index.html">在知识星云查看</a>'
        f'</div>\n'
        f'    <div class="deck-list">\n'
        + "\n".join(deck_rows)
        + "\n    </div>\n  </section>\n"
    )

    # Check Yourself Questions (#questions)
    q_items = "\n".join(f'      <li>{esc(q)}</li>' for q in extra["questions"])
    questions_section = (
        '  <section class="section" id="questions">\n'
        '    <h2><span class="num">CHECK YOURSELF</span>思考题</h2>\n'
        '    <ol class="q-list">\n'
        + q_items
        + "\n    </ol>\n  </section>\n"
    )

    # Prev / Next footer nav
    prev_ch = all_chapters[idx - 1] if idx > 0 else None
    next_ch = all_chapters[idx + 1] if idx < len(all_chapters) - 1 else None
    prev_href = f'../{prev_ch["slug"]}/index.html' if prev_ch else "../../index.html"
    prev_label = f'{prev_ch["num"]} {prev_ch["short"]}' if prev_ch else "星图首页"
    next_href = f'../{next_ch["slug"]}/index.html' if next_ch else "../../neural/index.html"
    next_label = f'{next_ch["num"]} {next_ch["short"]}' if next_ch else "知识星云"

    legacy_script = build_legacy_redirect_script(slug)

    return (
        f'<!DOCTYPE html>\n'
        f'<html lang="zh-CN">\n'
        f'<head>\n'
        f'<meta charset="UTF-8">\n'
        f'<meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
        f'<title>第{ch_int}章 {esc(title)} · 量子力学交互讲义</title>\n'
        f'<meta name="description" content="{esc_attr(desc)}">\n'
        f'<meta property="og:title" content="第{ch_int}章 {esc_attr(title)} · 量子力学交互讲义">\n'
        f'<meta property="og:description" content="{esc_attr(desc)}">\n'
        f'<link rel="icon" type="image/svg+xml" href="../../assets/favicon.svg">\n'
        f'<link rel="alternate icon" href="../../favicon.ico">\n'
        f'<link rel="stylesheet" href="../../assets/qm.css?v={ASSET_VER}">\n'
        f'{legacy_script}'
        f'</head>\n'
        f'<body data-qm-chap="{esc_attr(slug)}">\n'
        f'<canvas id="qmBg" aria-hidden="true"></canvas>\n'
        f'<header class="topbar">\n'
        f'  <a class="monogram" href="../../index.html" aria-label="返回星图首页">\n'
        f'    <svg viewBox="0 0 34 34" aria-hidden="true">\n'
        f'      <circle cx="17" cy="17" r="15.2" fill="none" stroke="rgba(122,228,255,0.22)" stroke-width="0.8" stroke-dasharray="2 3"/>\n'
        f'      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(122,228,255,0.62)" stroke-width="1"/>\n'
        f'      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(185,158,255,0.52)" stroke-width="1" transform="rotate(60 17 17)"/>\n'
        f'      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(255,212,126,0.46)" stroke-width="1" transform="rotate(120 17 17)"/>\n'
        f'      <circle cx="17" cy="13.4" r="2.0" fill="#ff7585"/>\n'
        f'      <circle cx="20.1" cy="18.8" r="2.0" fill="#68eb9c"/>\n'
        f'      <circle cx="13.9" cy="18.8" r="2.0" fill="#6eb5ff"/>\n'
        f'    </svg>\n'
        f'    <span><span class="brand-title">量子力学 · 交互讲义</span></span>\n'
        f'  </a>\n'
        f'  <div class="top-actions">\n'
        f'    <a href="../../index.html">✦ 星图</a>\n'
        f'    <a class="hot" href="manuscripts/book.html">本章书稿</a>\n'
        f'    <a href="../../manuscript/index.html">书稿门户</a>\n'
        f'    <a href="../../neural/index.html">知识星云</a>\n'
        f'    <a href="../../lectures/book.html">全书连读</a>\n'
        f'    <a href="../../modules/16-hydrogen-orbitals-3d/index.html">3D 电子云</a>\n'
        f'    <a href="../../theory.html">公式表</a>\n'
        f'  </div>\n'
        f'</header>\n'
        f'\n'
        f'<section class="chapter-hero" style="--cacc:{esc_attr(color)}">\n'
        f'  <div>\n'
        f'    <div class="kicker">{esc(kicker)}</div>\n'
        f'    <div class="gnum">{esc(num)} <span class="gtotal">/ 08</span></div>\n'
        f'    <h1>{esc(title)}</h1>\n'
        f'    <p class="lead">{esc(lead)}</p>\n'
        f'    <div class="meta-line"><b>2026 秋季 · 授课 王健</b><span class="meta-sep">·</span><span>课件 {esc(pages)}</span><span class="meta-sep">·</span><span>{len(ch_modules)} 个 Three.js 3D 实验室</span></div>\n'
        f'    <div class="chapter-hero-actions" style="--accent:{esc_attr(color)}">\n'
        f'      <a class="btn" href="manuscripts/book.html">阅读本章书稿 →</a>\n'
        f'      <a class="btn ghost" href="#labs">进入 3D 实验画廊 ↓</a>\n'
        f'    </div>\n'
        f'  </div>\n'
        f'  <aside class="chapter-side">\n'
        f'    {stats_html}\n'
        f'  </aside>\n'
        f'</section>\n'
        f'\n'
        f'{nav_html}'
        f'<main class="chapter-body" style="--cacc:{esc_attr(color)}">\n'
        f'{labs_section}'
        f'{concepts_section}'
        f'{decks_section}'
        f'{questions_section}'
        f'  <div class="chapter-foot">\n'
        f'    <a href="{esc_attr(prev_href)}">← {esc(prev_label)}</a>\n'
        f'    <a href="../../index.html">✦ 返回星图</a>\n'
        f'    <a href="{esc_attr(next_href)}">{esc(next_label)} →</a>\n'
        f'  </div>\n'
        f'</main>\n'
        f'<footer class="site-footer"><div class="inner"><span>量子力学 · 交互讲义 · 2026 秋季 · 授课 王健</span><span><a href="../../neural/index.html">知识星云</a> · <a href="../../manuscript/index.html">书稿门户</a> · <a href="../../lectures/index.html">讲义库</a> · <a href="../../index.html">星图</a></span></div></footer>\n'
        f'<script>window.MathJax={{tex:{{inlineMath:[[\'$\',\'$\'],[\'\\\\(\',\'\\\\)\']],displayMath:[[\'$$\',\'$$\'],[\'\\\\[\',\'\\\\]\']],processEscapes:true,tags:\'none\'}},svg:{{fontCache:\'local\'}}}};</script>\n'
        f'<script defer src="../../assets/mathjax/tex-svg.js"></script>\n'
        f'<script src="../../assets/home-perf.js?v={ASSET_VER}"></script>\n'
        f'<script defer src="../../assets/qm-bg.js?v={ASSET_VER}"></script>\n'
        f'<script defer src="../../assets/qm.js?v={ASSET_VER}"></script>\n'
        f'<script defer src="../../assets/qm-ai-panel.js?v={ASSET_VER}"></script>\n'
        f'</body>\n'
        f'</html>\n'
    )


def main() -> None:
    with open(os.path.join(DATA_DIR, "chapters.json"), encoding="utf-8") as f:
        chapters_data = json.load(f)["chapters"]
    with open(os.path.join(DATA_DIR, "modules.json"), encoding="utf-8") as f:
        modules_data = json.load(f)["modules"]

    by_mx = {m["milestone"]: m for m in modules_data}

    for idx, ch in enumerate(chapters_data):
        ch_modules = [by_mx[mx] for mx in ch["modules"]]
        out_html = build_chapter_html(ch, chapters_data, ch_modules, idx)
        outdir = os.path.join(BASE, "chapters", ch["slug"])
        os.makedirs(outdir, exist_ok=True)
        out_path = os.path.join(outdir, "index.html")
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(out_html)
        print(f"wrote chapters/{ch['slug']}/index.html ({len(out_html)} bytes, {len(ch_modules)} labs)")


if __name__ == "__main__":
    main()
