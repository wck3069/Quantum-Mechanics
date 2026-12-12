#!/usr/bin/env python3
"""生成第 3–8 章页面。内容源：2026 秋季量子力学课件精读报告。"""
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

CHAPTERS = [
    dict(
        slug="03-1d", num="03", title="一维定态问题", short="一维定态", color="#b79bff", pages="P133–P190",
        kicker="CHAPTER 03 · ONE-DIMENSIONAL STATIONARY STATES",
        lead="束缚态能级为什么分立？粒子为什么能穿过比自己能量更高的势垒？本章用方势阱、δ 势与谐振子四个可解模型，把边界条件、几率流与能级量子化一次讲透。",
        intro="从分立能级的束缚态出发，本章转向散射态：粒子束打到方势垒上，分段写薛定谔方程，用波函数及其导数的连续条件匹配三段解，再由几率流密度定义透射与反射系数。最惊人的结果是 E < U₀ 时透射系数仍不为零——隧道效应，它解释了 α 衰变、冷发射与 p-n 结。方势垒取极限得到 δ 势，波函数连续而导数跃变。最后处理线性谐振子：稳定平衡点附近的小振动近似为二次势，级数截断要求给出 Eₙ=(n+½)ℏω 与零点能。",
        stats=[("3", "讲课堂讲义"), ("58", "页课件"), ("3", "个交互实验")],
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
        modules=[
            ("无限深方势阱", "调能级 n 与叠加系数，观察 |ψ|² 的节点数如何随 n 增加，以及两个本征态叠加后的拍频。", "modules/well/index.html", "#b79bff", "势阱 · 叠加"),
            ("方势垒贯穿", "扫过 E/V₀、垒宽与垒高，读取透射系数；在 E < U₀ 区用对数纵轴看指数抑制与共振透射。", "modules/tunneling/index.html", "#7fe0ff", "隧穿 · 透射"),
            ("谐振子与相干态", "并排查看 ψₙ 与 |ψₙ|²，再让最小不确定度波包在抛物势中来回振荡。", "modules/harmonic/index.html", "#ffd27a", "Hermite · 相干态"),
        ],
        decks=[
            ("2026-09-23", "一维散射问题：方势垒贯穿", 10, "P165–P174"),
            ("2026-09-28", "δ 势与一维谐振子的引出", 14, "P175–P188"),
            ("2026-09-30", "Hermite 函数；第 4 章算符表示开篇", 16, "P189–P204"),
        ],
        questions=[
            "隧道效应中粒子“穿过”比自身能量高的势垒，是否违反能量守恒？用波函数与几率流解释。",
            "为什么 E>U₀ 时仍有反射？在什么条件下 D=1？",
            "谐振子的零点能能否通过“让粒子静止在势阱底”消除？不确定性关系在其中扮演什么角色？",
            "δ 势的导数跃变条件如何由薛定谔方程积分得到？若 γ<0，会出现什么新现象？",
        ],
    ),
    dict(
        slug="04-operators", num="04", title="力学量与算符", short="力学量", color="#ff9fc4", pages="P194–P219",
        kicker="CHAPTER 04 · OBSERVABLES AND OPERATORS",
        lead="量子世界里，单次测量是随机的；唯一能确定计算的是平均值。把平均值写成 ψ 的双线性形式，就“读出”了动量、动能与角动量算符，也读出了量子力学与经典力学的分界线：不对易。",
        intro="经典物理直接为力学量写运动方程；量子力学则必须先把力学量换成线性厄米算符。本章从坐标表象的平均值出发，用傅里叶变换把动量平均值写成 ψ* (-iℏ∂ₓ) ψ 的积分，读出动量算符，再建立算符的加法、乘法、逆与厄米共轭。核心是对易关系 [x̂,p̂ₓ]=iℏ 与角动量代数；对易与否决定两个力学量能否同时确定、能否拥有共同本征态。由 [F̂,Ĥ]=0 定义守恒量并解释能级简并，位力定理与海尔曼–费曼定理展示算符代数处理平均值的威力。",
        stats=[("2", "讲课堂讲义"), ("29", "页课件"), ("2", "个专题入口")],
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
        modules=[
            ("高斯波包与不确定度", "调初始宽度与平均动量，观察 Δx 与 Δp 的反比关系，验证 ΔxΔp≥ℏ/2。", "modules/wavepacket/index.html", "#ff9fc4", "傅里叶 · 涨落"),
            ("公式与术语速查", "对易关系、厄米算符性质、守恒量判据与狄拉克符号集中在一页。", "theory.html", "#7fe0ff", "速查 · 复习"),
            ("第 6 章 · 表象理论", "把算符写成矩阵，看同一组对易关系在不同表象中的等价形式。", "chapters/06-representation/index.html", "#9fd8ff", "矩阵 · 表象"),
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
    dict(
        slug="05-central", num="05", title="三维定态与中心力场", short="中心力场", color="#7ff0cf", pages="P220–P303",
        kicker="CHAPTER 05 · CENTRAL FORCES AND THE HYDROGEN ATOM",
        lead="中心力场把三维问题拆成“角向”与“径向”两半：角向由球谐函数负责，径向由一维方程给出能级。氢原子的 1s…3d 波函数、径向节点与光谱，都从这一步分离变量里长出来。",
        intro="真实世界的电磁力与万有引力都是中心力场。本章先构造角动量算符 L̂=r×p̂，证明 [L̂²,L̂z]=0、[L̂i,L̂j]=iℏεijkL̂k，得到球谐函数 Ylm 作为角向本征函数；再把拉普拉斯算符分离，得到只含 l 的离心项与径向方程。氢原子在库仑势中给出 Eₙ=-13.6 eV/n²、径向函数 Rnl 与节点结构。随后讨论径向位置概率、电流密度与轨道磁矩，最后把带电粒子放入电磁场，得到最小耦合与抗磁项。",
        stats=[("5", "讲课堂讲义"), ("84", "页课件"), ("3", "个氢原子实验")],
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
             "由概率流密度 j=(iℏ/2m)(ψ∇ψ*-ψ*∇ψ) 可读出轨道电流与磁矩 μ_L=-(e/2mc)L。把 p̂ 换成 p̂-(q/c)A 得到最小耦合，展开后出现抗磁项与自旋磁矩的伏笔。",
             r"$$\mathbf j=\frac{i\hbar}{2m}(\psi\nabla\psi^*-\psi^*\nabla\psi),\qquad \hat H=\frac{1}{2m}\left(\hat{\mathbf p}-\frac{q}{c}\mathbf A\right)^2+q\varphi$$"),
        ],
        modules=[
            ("3D 电子云", "切换 n、l、m，查看 |ψ|² 的等值面、节面与瓣数；叠加多条轨道比较形状。", "orbitals.html", "#7ff0cf", "等值面 · 节面"),
            ("径向波函数", "按 (n,l) 分面画 Rnl(r)，标出径向节点与能级；一键运行 14 条数值断言。", "radial.html", "#ffd27a", "Rnl · 节点"),
            ("能级与光谱", "Eₙ=-13.6/n² eV 的能级阶梯与 Lyman/Balmer/Paschen 谱线，读出跃迁波长。", "levels.html", "#ff9fc4", "跃迁 · 光谱"),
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
    dict(
        slug="06-representation", num="06", title="表象理论", short="表象", color="#9fd8ff", pages="P191–P202",
        kicker="CHAPTER 06 · REPRESENTATIONS AND DIRAC NOTATION",
        lead="同一个量子态，可以写成波函数 ψ(x)，也可以写成列向量、矩阵或一组展开系数。表象理论告诉我们：换一套基，就像换一个坐标系，物理不变，算式变简单。",
        intro="量子力学的计算高度依赖表象选择。本章引入力学量完全集 F，把它的本征态 |k⟩ 作为基矢，任意态展开为 |ψ⟩=∑aₖ|k⟩，系数 aₖ=⟨k|ψ⟩ 就是该表象下的“坐标”。算符在基矢间写成矩阵 F̂kj=⟨k|F̂|j⟩，本征方程变成矩阵本征值问题。坐标表象、动量表象与能量表象之间由酉变换连接；狄拉克符号让内积、投影与完备性关系与具体表象无关，也为后续矩阵力学与自旋计算提供统一语言。",
        stats=[("1", "讲课堂讲义"), ("12", "页课件"), ("1", "页符号速查")],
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
        modules=[
            ("公式与术语速查", "狄拉克符号、完备性关系、表象变换与常用对易关系集中在一页。", "theory.html#dirac", "#9fd8ff", "符号 · 速查"),
            ("第 4 章 · 算符", "先看算符、对易关系与厄米性，再回到表象理论会顺很多。", "chapters/04-operators/index.html", "#ff9fc4", "算符 · 对易"),
            ("本章统一书稿（第 6 章）", "2026-10-19 课堂课件重构为规范教材：导读、定义定理框、物理图像与完整推导。", "chapters/06-representation/manuscripts/book.html", "#7fe0ff", "精装书稿 · 4 节"),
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
    dict(
        slug="07-perturbation", num="07", title="定态问题的常用近似方法", short="近似", color="#ffb56b", pages="P364–P435",
        kicker="CHAPTER 07 · STATIONARY PERTURBATION THEORY",
        lead="绝大多数体系无法严格求解。微扰论把哈密顿量拆成“可解的大头”与“很小的一撮”，逐级修正能量与波函数；当能级简并时，分母发散，必须先在简并子空间里解久期方程。",
        intro="把 H=Ĥ₀+λW 拆开后按 λ 幂级数展开，逐阶比较系数：一级能量修正就是微扰在零级态上的平均值，二级修正对所有其他态求和，分母是能级差。判据 |Wmk|≪|Eₘ-Eₖ| 一旦被近简并破坏，公式就失效。简并情形必须改用简并微扰：在简并子空间内解 det|W-E⁽¹⁾δ|=0，得到新的零级波函数与分裂能级。氢原子 n=2 的 Stark 效应完整示范了选择定则、4×4 行列式与谱线三分裂。",
        stats=[("2", "讲课堂讲义"), ("71", "页课件"), ("1", "个两能级实验")],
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
        modules=[
            ("两能级能级排斥", "调节失谐 Δ 与耦合 V，观察本征值如何避开交叉、本征态如何从纯态变成 50/50 混合。", "modules/perturbation/index.html", "#ffb56b", "久期方程 · 避免交叉"),
            ("第 8 章 · 自旋", "自旋–轨道耦合与 Zeeman 效应是微扰论在原子光谱中的直接应用。", "chapters/08-spin/index.html", "#e6c98c", "应用 · 光谱"),
            ("本章统一书稿（第 7 章）", "非简并微扰、简并微扰与氢原子 Stark 效应，重构为含导读与例题的精装书稿。", "chapters/07-perturbation/manuscripts/book.html", "#7fe0ff", "精装书稿 · 5 节"),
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
    dict(
        slug="08-spin", num="08", title="电子自旋与角动量耦合", short="自旋", color="#e6c98c", pages="P304–P363",
        kicker="CHAPTER 08 · SPIN AND ANGULAR MOMENTUM COUPLING",
        lead="基态氢原子没有轨道角动量，却在斯特恩–盖拉赫实验里分裂成两束。电子必须带一个没有经典对应的内禀角动量——自旋。它用二分量旋量描述，用泡利矩阵运算，并给出 g=2 的磁矩。",
        intro="斯特恩–盖拉赫实验与碱金属光谱精细结构迫使人们引入自旋：S_z 只取 ±ℏ/2，自旋磁矩与角动量之比是轨道值的两倍。二分量旋量 ψ=(ψ↑,ψ↓) 与泡利矩阵 σ 构成自旋的完整语言。把 L 与 S 相加得到总角动量 J，非耦合基与耦合基由 Clebsch–Gordan 系数连接，三角形规则决定允许的 J。把 J=L+S 用于中心力场，得到 j=l±½ 的旋–轨耦合态，解释钠黄双线与反常 Zeeman 效应。",
        stats=[("4", "讲课堂讲义"), ("86", "页课件"), ("1", "个自旋实验")],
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
        modules=[
            ("自旋测量与 Bloch 球", "制备 |+z⟩，沿任意方向测量，观察概率随角度变化与再次测量后的坍缩。", "modules/spin/index.html", "#e6c98c", "Stern–Gerlach · 概率"),
            ("能级与光谱", "用能级阶梯与谱线读出氢原子跃迁；配合第 5 章看 1s…3d 的轨道形状。", "levels.html", "#ffd27a", "跃迁 · 谱线"),
            ("本章统一书稿（第 8 章）", "电子自旋、泡利矩阵、g=2 磁矩、CG 系数与反常塞曼效应完整教材书稿。", "chapters/08-spin/manuscripts/book.html", "#7fe0ff", "精装书稿 · 10 节"),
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
]

HEAD = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} · 量子力学交互讲义</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title} · 量子力学交互讲义">
<meta property="og:description" content="{desc}">
<link rel="stylesheet" href="../../assets/qm.css?v=20261212">
</head>
<body>
<canvas id="qmBg" aria-hidden="true"></canvas>
<header class="topbar">
  <a class="monogram" href="../../index.html" aria-label="返回粒子图">
    <svg viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="15.2" fill="none" stroke="rgba(122,228,255,0.22)" stroke-width="0.8" stroke-dasharray="2 3"/>
      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(122,228,255,0.62)" stroke-width="1"/>
      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(185,158,255,0.52)" stroke-width="1" transform="rotate(60 17 17)"/>
      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(255,212,126,0.46)" stroke-width="1" transform="rotate(120 17 17)"/>
      <circle cx="17" cy="13.4" r="2.0" fill="#ff7585"/>
      <circle cx="20.1" cy="18.8" r="2.0" fill="#68eb9c"/>
      <circle cx="13.9" cy="18.8" r="2.0" fill="#6eb5ff"/>
    </svg>
    <span><span class="brand-title">量子力学 · 交互讲义</span></span>
  </a>
  <div class="top-actions">
    <a class="hot" href="manuscripts/book.html">本章书稿</a>
    <a href="../../manuscript/index.html">书稿门户</a>
    <a href="../../lectures/book.html">全书连读</a>
    <a href="../../orbitals.html">电子云</a>
    <a href="../../theory.html">公式表</a>
  </div>
</header>

<section class="chapter-hero" style="--cacc:{color}">
  <div>
    <div class="kicker">{kicker}</div>
    <div class="gnum">{num}</div>
    <h1>{title}</h1>
    <p class="lead">{lead}</p>
    <div class="meta-line"><b>2026 秋季 · 授课 王健</b><span class="meta-sep">·</span><span>课件 {pages}</span></div>
  </div>
  <aside class="chapter-side">
    {stats}
  </aside>
</section>
"""

NAV = """<nav class="chapter-nav" aria-label="章节切换" style="--cacc:{color}">
  <a href="../../index.html">✦ 粒子图</a>
  <a href="../01-birth/index.html" {a1}>01 诞生</a>
  <a href="../02-wavefunction/index.html" {a2}>02 波函数</a>
  <a href="../03-1d/index.html" {a3}>03 一维定态</a>
  <a href="../04-operators/index.html" {a4}>04 力学量</a>
  <a href="../05-central/index.html" {a5}>05 中心力场</a>
  <a href="../06-representation/index.html" {a6}>06 表象</a>
  <a href="../07-perturbation/index.html" {a7}>07 近似</a>
  <a href="../08-spin/index.html" {a8}>08 自旋</a>
</nav>
<main class="chapter-body">
"""

FOOT = """  <div class="chapter-foot">
    <a href="{prev_href}">← {prev_label}</a>
    <a href="../../index.html">✦ 返回粒子图</a>
    <a href="{next_href}">{next_label} →</a>
  </div>
</main>
<footer class="site-footer"><div class="inner"><span>量子力学 · 交互讲义 · 2026 秋季 · 授课 王健</span><span><a href="../../lectures/index.html">讲义库</a> · <a href="../../index.html">粒子图</a></span></div></footer>
<script>window.MathJax={tex:{inlineMath:[['$','$'],['\\\\(','\\\\)']],displayMath:[['$$','$$'],['\\\\[','\\\\]']],tags:'none'},svg:{fontCache:'local'}};</script>
<script defer src="../../assets/mathjax/tex-svg.js"></script>
<script src="../../assets/qm-bg.js?v=20261212" defer></script>
<script defer src="../../assets/pdf-viewer.js"></script>
<script src="../../assets/qm.js?v=20261212" defer></script>
</body>
</html>
"""

for i, ch in enumerate(CHAPTERS):
    stats = "".join(f'<div class="row"><b>{v}</b>{k}</div>' for v, k in ch["stats"])
    acts = {f"a{j+1}": "" for j in range(8)}
    acts[f"a{i+3}"] = 'class="active"'
    parts = [HEAD.format(title=ch["title"], desc=ch["lead"][:80], color=ch["color"], kicker=ch["kicker"],
                         num=ch["num"], lead=ch["lead"], pages=ch["pages"], stats=stats),
             NAV.format(color=ch["color"], **acts)]
    parts.append('<section class="section" id="concepts" style="margin-top:0">')
    parts.append('<h2><span class="num">CORE IDEAS · 本章主线</span>把这一章拆成几张图</h2>')
    parts.append('<p>' + ch["intro"] + '</p><div class="concept-grid">')
    for kick, title, text, eq in ch["concepts"]:
        parts.append(f'<article class="concept"><div class="k2">{kick}</div><h3>{title}</h3><p>{text}</p><div class="eq">{eq}</div></article>')
    parts.append('</div></section>')

    parts.append('<section class="section"><h2><span class="num">INTERACTIVE LABS</span>上手实验</h2><div class="grid">')
    for title, desc, href, color, tag in ch["modules"]:
        parts.append(f'<article class="card" style="--accent:{color}"><div class="k">{tag}</div><h3>{title}</h3><p>{desc}</p><div class="actions"><a class="btn" href="../../{href}">打开</a></div></article>')
    parts.append('</div></section>')

    ch_int = int(ch["num"])
    parts.append(f'<section class="section" id="decks"><h2><span class="num">UNIFIED MANUSCRIPT</span>本章精装书稿与课件原文</h2><p>推荐直接阅读按教材体例重构的<a href="manuscripts/book.html">《第 {ch_int} 章统一书稿》</a>（含本章导读、定义定理框、物理图像与例题推导），或按授课日期定位至<a href="../../lectures/book.html#ch-{ch_int}">单页全书连读版</a>。</p><div style="display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 18px"><a class="btn" href="manuscripts/book.html">阅读第 {ch_int} 章精装书稿 →</a><a class="btn ghost" href="../../manuscript/index.html">返回书稿门户</a><a class="btn ghost" href="../../lectures/book.html#ch-{ch_int}">单页全书定位</a></div><div class="deck-list">')
    for date, title, pages, rng in ch["decks"]:
        parts.append(f'<a class="deck-row" href="../../lectures/book.html#lec-{date}"><span class="deck-date">{date}</span><span class="deck-title">{title}</span><span class="deck-pages">{pages} 页 · {rng} · 连读全书</span></a>')
    parts.append('</div></section>')

    parts.append('<section class="section"><h2><span class="num">CHECK YOURSELF</span>思考题</h2><ol class="q-list">')
    for q in ch["questions"]:
        parts.append(f'<li>{q}</li>')
    parts.append('</ol></section>')

    prev_ch = CHAPTERS[i-1] if i > 0 else None
    next_ch = CHAPTERS[i+1] if i < len(CHAPTERS)-1 else None
    prev_href = f"../{prev_ch['slug']}/index.html" if prev_ch else "../../index.html"
    prev_label = f"{prev_ch['num']} {prev_ch['short']}" if prev_ch else "粒子图"
    next_href = f"../{next_ch['slug']}/index.html" if next_ch else "../../index.html"
    next_label = f"{next_ch['num']} {next_ch['short']}" if next_ch else "粒子图"
    foot = (FOOT.replace("{prev_href}", prev_href).replace("{prev_label}", prev_label)
                .replace("{next_href}", next_href).replace("{next_label}", next_label))
    parts.append(foot)

    outdir = os.path.join(BASE, "chapters", ch["slug"])
    os.makedirs(outdir, exist_ok=True)
    with open(os.path.join(outdir, "index.html"), "w", encoding="utf-8") as f:
        f.write("".join(parts))
    print("wrote", ch["slug"], len("".join(parts)))
