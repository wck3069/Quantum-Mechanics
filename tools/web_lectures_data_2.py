# -*- coding: utf-8 -*-
"""网页版课件原文数据（第 13–24 讲：2026-10-19 至 2026-11-30，覆盖第 5–8 章）
以及《薛定谔方程专题习题讲义》全文与《阶段测试 1–3 答案》扫描图版元数据。
"""

LECTURES_PART_2 = [
    {
        "id": "2026-10-19",
        "date": "2026-10-19",
        "ch": 6,
        "pages": 12,
        "page_range": "P191–P202",
        "title": "表象理论：力学量完全集、矩阵表示与表象变换",
        "tag": "Dirac 符号 · 幺正变换 · 绘景",
        "lead": "以力学量完全集的共同本征态为基矢建立表象，写出态矢展开、投影算符、算符矩阵表示与幺正表象变换，对比坐标表象与动量表象，并完整推导薛定谔绘景与海森堡绘景的等价关系。",
        "labs": [
            ("公式与狄拉克符号速查", "../../theory.html#dirac"),
            ("回到第 6 章 · 表象理论", "../../chapters/06-representation/index.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P191–P194",
                "title": "力学量完全集、基矢展开与完备性关系",
                "body": r"""
<p>设力学量完全集 $\hat{F}$ 的共同本征态记为 $|k\rangle$，以它们为基矢的表象称为 <strong>$F$ 表象</strong>。基矢满足正交归一关系：</p>
<div class="doc-eq">$$\text{分立谱：}\langle k|j\rangle = \delta_{kj};\qquad \text{连续谱：}\langle f'|f''\rangle = \delta(f'-f'')$$</div>
<p>任意态矢 $|\psi\rangle$ 可在该基矢下唯一展开为 $|\psi\rangle = \sum_k a_k |k\rangle$，其中展开系数 $a_k = \langle k|\psi\rangle$。定义投影算符 $\hat{P}_k = |k\rangle\langle k|$，即可写出与表象无关的<strong>完备性关系（单位分解）</strong>：</p>
<div class="doc-eq">$$\sum_k |k\rangle\langle k| = \hat{I},\qquad \text{连续谱：}\int |x\rangle\langle x|\,\mathrm{d}x = \hat{I}$$</div>
<p>坐标波函数正是态矢在坐标本征基 $|x\rangle$ 上的投影：$\psi(x,t) \equiv \langle x|\psi(t)\rangle$，而 $|\psi(t)\rangle = \int \psi(x',t)|x'\rangle\,\mathrm{d}x'$。一般地，$\langle a|\psi\rangle$ 称为 $A$ 空间的波函数。两态内积在任意表象下表示为 $\langle\phi|\psi\rangle = \sum_k \phi_k^*\psi_k$。</p>
"""
            },
            {
                "id": "s2",
                "page": "P195–P197",
                "title": "算符的矩阵表示与幺正表象变换",
                "body": r"""
<p>算符 $\hat{A}$ 把态矢 $|\psi\rangle$ 变为 $|\phi\rangle = \hat{A}|\psi\rangle$。在 $F$ 表象中左乘 $\langle k|$ 并插入单位算符 $\sum_j |j\rangle\langle j| = \hat{I}$：</p>
<div class="doc-eq">$$\phi_k = \langle k|\hat{A}|\psi\rangle = \sum_j \langle k|\hat{A}|j\rangle\langle j|\psi\rangle = \sum_j A_{kj}\psi_j,\qquad A_{kj} \equiv \langle k|\hat{A}|j\rangle$$</div>
<p>于是算符作用化为矩阵乘列向量，厄米算符对应厄米矩阵（$A_{kj}=A_{jk}^*$），本征方程 $\hat{A}|\psi\rangle=\lambda|\psi\rangle$ 化为矩阵本征值问题 $\det|A-\lambda I|=0$。</p>
<p><strong>表象变换（P196–P197）：</strong>从 $F$ 表象 $\{|k\rangle\}$ 变换到 $F'$ 表象 $\{|\alpha\rangle\}$，定义变换矩阵元 $S_{k\alpha} = \langle k|\alpha\rangle$（或反向记为 $U_{\alpha k}=\langle\alpha|k\rangle$），由完备性易证 $S^\dagger S = SS^\dagger = I$，即<strong>表象变换矩阵必为幺正矩阵</strong>。态矢与算符矩阵按如下规律变换：</p>
<div class="doc-eq">$$|\psi'\rangle = S^\dagger|\psi\rangle,\qquad A' = S^\dagger A S$$</div>
<p>幺正变换保持内积、归一化、对易关系、本征值与力学量平均值严格不变——换表象犹如换坐标系，物理不变，计算往往大幅简化。</p>
"""
            },
            {
                "id": "s3",
                "page": "P198–P199",
                "title": "坐标表象与动量表象的互换",
                "body": r"""
<p>坐标与动量的本征值均遍历 $(-\infty,+\infty)$，满足 $\langle x'|x''\rangle=\delta(x'-x'')$ 与 $\langle p'|p''\rangle=\delta(p'-p'')$。动量本征态在坐标表象中为平面波：</p>
<div class="doc-eq">$$\langle x|p\rangle = \frac{1}{\sqrt{2\pi\hbar}}\,e^{ipx/\hbar}$$</div>
<p>由此得出动量波函数与坐标波函数互为<strong>傅里叶变换</strong>：</p>
<div class="doc-eq">$$\varphi(p) = \langle p|\psi\rangle = \frac{1}{\sqrt{2\pi\hbar}}\int_{-\infty}^\infty e^{-ipx/\hbar}\psi(x)\,\mathrm{d}x$$</div>
<p>检查算符矩阵元：在坐标表象中 $\hat{x}$ 是乘法算符、$\hat{p}=-i\hbar\frac{\partial}{\partial x}$ 是微分算符；转换到动量表象后，经分部积分可证 $\langle p'|\hat{x}|p''\rangle = i\hbar\frac{\partial}{\partial p'}\delta(p'-p'')$，即<strong>动量表象中 $\hat{p}$ 为乘法算符，而 $\hat{x}=i\hbar\frac{\partial}{\partial p}$ 为微分算符</strong>。</p>
"""
            },
            {
                "id": "s4",
                "page": "P200–P202",
                "title": "薛定谔绘景与海森堡绘景",
                "body": r"""
<p>量子系统的时间演化可以等价地放在态矢上，也可以放在算符上：</p>
<ul>
  <li><strong>薛定谔绘景（S）：</strong>算符 $\hat{A}_S$ 与基矢不含时，态矢按 $|\psi_S(t)\rangle = e^{-i\hat{H}t/\hbar}|\psi_S(0)\rangle$ 演化。</li>
  <li><strong>海森堡绘景（H）：</strong>态矢冻结在初态 $|\psi_H\rangle = |\psi_S(0)\rangle$，力学量算符按幺正变换随时间演化：</li>
</ul>
<div class="doc-eq">$$\hat{A}_H(t) = e^{i\hat{H}t/\hbar}\,\hat{A}_S\,e^{-i\hat{H}t/\hbar}$$</div>
<p>对时间求导即得<strong>海森堡运动方程</strong>（对于不显含时的 $\hat{A}_S$）：</p>
<div class="doc-eq">$$\frac{\mathrm{d}\hat{A}_H(t)}{\mathrm{d}t} = \frac{i}{\hbar}\left[\hat{H}, \hat{A}_H(t)\right] = \frac{1}{i\hbar}\left[\hat{A}_H(t), \hat{H}\right]$$</div>
<p>若 $[\hat{A}_S,\hat{H}]=0$，则 $\hat{A}_H(t)=\hat{A}_S$ 为守恒量。两种绘景给出的力学量平均值完全相同：$\langle\psi_S(t)|\hat{A}_S|\psi_S(t)\rangle = \langle\psi_H|\hat{A}_H(t)|\psi_H\rangle$。</p>
"""
            },
        ],
    },
    {
        "id": "2026-10-21",
        "date": "2026-10-21",
        "ch": 5,
        "pages": 15,
        "page_range": "P220–P234",
        "title": "第 5 章：三维定态问题、中心力场与角动量算符",
        "tag": "球坐标 · 角动量 · 球谐函数",
        "lead": "开启第 5 章三维定态问题：将动能算符与拉普拉斯算符变换至球坐标，自然分离出轨道角动量算符 $\\hat{L}^2$ 与 $\\hat{L}_z$，求解角向方程导出量子数 $l,m$ 与球谐函数 $Y_l^m(\\theta,\\varphi)$。",
        "labs": [
            ("3D 氢原子电子云", "../../orbitals.html"),
            ("进入第 5 章 · 中心力场", "../../chapters/05-central/index.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P220–P225",
                "title": "中心力场与球坐标系中的拉普拉斯算符",
                "body": r"""
<p>当三维势能仅依赖于粒子到力心的距离 $V(\mathbf{r}) = V(r)$（中心力场，如库仑势、万有引力势）时，直角坐标下无法分离为三个一维方程，而球对称性提示采用球坐标 $(r,\theta,\varphi)$。</p>
<p>在球坐标系中，拉普拉斯算符与轨道角动量平方算符 $\hat{\mathbf{L}}^2$ 之间存在优美的恒等式：</p>
<div class="doc-eq">$$\nabla^2 = \frac{1}{r^2}\frac{\partial}{\partial r}\left(r^2\frac{\partial}{\partial r}\right) - \frac{\hat{\mathbf{L}}^2}{\hbar^2 r^2}$$</div>
<div class="doc-eq">$$\hat{\mathbf{L}}^2 = -\hbar^2\left[\frac{1}{\sin\theta}\frac{\partial}{\partial\theta}\left(\sin\theta\frac{\partial}{\partial\theta}\right) + \frac{1}{\sin^2\theta}\frac{\partial^2}{\partial\varphi^2}\right],\qquad \hat{L}_z = -i\hbar\frac{\partial}{\partial\varphi}$$</div>
<p>因中心力场哈密顿量 $\hat{H} = -\frac{\hbar^2}{2mr^2}\frac{\partial}{\partial r}\left(r^2\frac{\partial}{\partial r}\right) + \frac{\hat{\mathbf{L}}^2}{2mr^2} + V(r)$ 满足 $[\hat{H},\hat{\mathbf{L}}^2]=[\hat{H},\hat{L}_z]=[\hat{\mathbf{L}}^2,\hat{L}_z]=0$，故 $(\hat{H},\hat{\mathbf{L}}^2,\hat{L}_z)$ 构成一组<strong>力学量完全集</strong>，可寻找它们的共同本征函数。</p>
"""
            },
            {
                "id": "s2",
                "page": "P226–P234",
                "title": "角向方程分离与球谐函数 Yₗᵐ(θ,φ)",
                "body": r"""
<p>令共同本征态分离变量为 $\psi(r,\theta,\varphi) = R(r)Y(\theta,\varphi)$，再将角向部分分离为 $Y(\theta,\varphi) = \Theta(\theta)\Phi(\varphi)$。</p>
<ol>
  <li><strong>方位角方程（$\hat{L}_z$ 本征方程）：</strong>$-i\hbar\frac{\mathrm{d}\Phi}{\mathrm{d}\varphi} = m\hbar\Phi \implies \Phi_m(\varphi) = \frac{1}{\sqrt{2\pi}}e^{im\varphi}$。波函数单值性条件 $\Phi(\varphi+2\pi)=\Phi(\varphi)$ 强制要求磁量子数取整数：$m = 0,\pm 1,\pm 2,\dots$。</li>
  <li><strong>极角方程（连带 Legendre 方程）：</strong>令 $x=\cos\theta\in[-1,1]$，$\hat{\mathbf{L}}^2$ 本征值记为 $\lambda\hbar^2$，则 $\Theta$ 满足
    <div class="doc-eq">$$\frac{\mathrm{d}}{\mathrm{d}x}\left[(1-x^2)\frac{\mathrm{d}\Theta}{\mathrm{d}x}\right] + \left(\lambda - \frac{m^2}{1-x^2}\right)\Theta = 0$$</div>
    要求解在极点 $x=\pm 1$（$\theta=0,\pi$）处有限，级数必须截断，从而给出<strong>角动量量子化</strong>：$\lambda = l(l+1)$，其中 $l = 0,1,2,\dots$，且 $|m|\le l$（对给定 $l$，$m$ 共取 $2l+1$ 个值）。
  </li>
</ol>
<div class="doc-result">
  <span class="lbl">球谐函数本征关系与正交归一性（P232–P234）</span>
  $$\hat{\mathbf{L}}^2 Y_l^m(\theta,\varphi) = l(l+1)\hbar^2 Y_l^m(\theta,\varphi),\qquad \hat{L}_z Y_l^m(\theta,\varphi) = m\hbar Y_l^m(\theta,\varphi)$$
  $$Y_l^m(\theta,\varphi) = (-1)^m \sqrt{\frac{2l+1}{4\pi}\frac{(l-m)!}{(l+m)!}}\,P_l^m(\cos\theta)\,e^{im\varphi},\qquad \int_0^\pi\!\!\int_0^{2\pi} Y_{l'}^{m'*} Y_l^m\,\sin\theta\,\mathrm{d}\theta\,\mathrm{d}\varphi = \delta_{ll'}\delta_{mm'}$$
</div>
<p><strong>核心物理结论：</strong>只要势场是球对称中心力场，角向波函数就<strong>普遍是球谐函数 $Y_l^m$</strong>，与具体径向势 $V(r)$ 的形式无关！不同中心力场（球方势阱、三维谐振子、氢原子库仑势）的差别全部落在径向方程中。</p>
"""
            },
        ],
    },
    {
        "id": "2026-10-26",
        "date": "2026-10-26",
        "ch": 5,
        "pages": 33,
        "page_range": "P235–P267",
        "title": "径向波函数方程、三维球方势阱与氢原子精确解",
        "tag": "径向方程 · 氢原子 · 能级与简并",
        "lead": "通过 $u(r)=rR(r)$ 把三维径向方程化为一维有效势问题，分析 $r\\to 0$ 渐近行为与球方势阱，进而完整求解氢原子库仑势径向方程，导出 $E_n=-13.6\\,\\mathrm{eV}/n^2$ 与 $n^2$ 重简并。",
        "labs": [
            ("径向波函数 Rₙₗ(r) 实验", "../../radial.html"),
            ("氢原子能级与光谱", "../../levels.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P235–P241",
                "title": "径向方程、离心势垒与 r→0 渐近行为",
                "body": r"""
<p>将 $\psi=R(r)Y_l^m(\theta,\varphi)$ 代入定态薛定谔方程，得到只含 $r$ 与 $l$（不含磁量子数 $m$！）的径向方程。作代换 $u(r) = rR(r)$，方程立即化为标准的一维定态薛定谔方程形式：</p>
<div class="doc-eq">$$-\frac{\hbar^2}{2m}\frac{\mathrm{d}^2 u}{\mathrm{d}r^2} + \left[V(r) + \frac{l(l+1)\hbar^2}{2mr^2}\right]u(r) = E\,u(r),\qquad u(0)=0$$</div>
<ul>
  <li><strong>离心势垒与 $2l+1$ 重简并：</strong>附加项 $V_{\text{eff}}(r) = V(r) + \frac{l(l+1)\hbar^2}{2mr^2}$ 把带角动量（$l>0$）的粒子推离原点；因方程不含 $m$，一般中心力场能级对 $m=-l,\dots,+l$ 至少具有 $2l+1$ 重简并（源于空间旋转对称性）。光谱学记号把 $l=0,1,2,3,4,\dots$ 依次记作 $s,p,d,f,g,\dots$ 态。</li>
  <li><strong>原点渐近行为（P239–P241）：</strong>若 $\lim_{r\to 0} r^2 V(r)=0$，在正则奇点 $r=0$ 附近试解 $R(r)\propto r^s$，指标方程给出 $s(s+1)=l(l+1) \implies s=l$ 或 $s=-l-1$。后者在原点发散（$l\ge 1$ 不可平方可积，$l=0$ 时产生 $\delta(\mathbf{r})$ 奇异源），故物理允许解满足 $R(r)\propto r^l$（即 $u(r)\propto r^{l+1}$）。因此只有 $s$ 态（$l=0$）在原子核处概率密度不为零。</li>
</ul>
"""
            },
            {
                "id": "s2",
                "page": "P242–P248",
                "title": "三维球方势阱（s 态束缚条件）",
                "body": r"""
<p>考虑球对称方势阱：$r < a$ 时 $V=-V_0$，$r > a$ 时 $V=0$。对 $s$ 态（$l=0$），离心项消失，方程化为与一维有限深势阱<strong>奇宇称态</strong>（因要求 $u(0)=0$）完全相同的定态问题！</p>
<div class="doc-eq">$$u(r) = \begin{cases} A\sin(kr), & r < a \\ B e^{-\kappa r}, & r > a \end{cases} \implies k\cot(ka) = -\kappa$$</div>
<p>与一维势阱的深刻区别在于：一维对称势阱无论多浅总有束缚态，而<strong>三维球方势阱只有当势阱足够深宽 $V_0 a^2 > \dfrac{\pi^2\hbar^2}{8m}$ 时才存在束缚态</strong>（如氘核中质子–中子核力恰刚刚越过该阈值，仅有一个浅束缚基态）。</p>
"""
            },
            {
                "id": "s3",
                "page": "P249–P267",
                "title": "氢原子库仑势径向方程精确求解与能级简并",
                "body": r"""
<p>对氢原子（核电荷 $+Ze$，约化质量 $\mu$），库仑势 $V(r)=-Ze^2/r$（高斯制）。对束缚态 $E<0$，引入无量纲参量 $\alpha=\sqrt{-2\mu E}/\hbar$、$\rho=2\alpha r$ 与 $\lambda = \frac{\mu Ze^2}{\hbar^2\alpha}$，径向方程化为</p>
<div class="doc-eq">$$\frac{\mathrm{d}^2 u}{\mathrm{d}\rho^2} + \left[-\frac{1}{4} + \frac{\lambda}{\rho} - \frac{l(l+1)}{\rho^2}\right]u(\rho) = 0$$</div>
<p>提取 $\rho\to\infty$ 的衰减行为 $e^{-\rho/2}$ 与 $\rho\to 0$ 的渐近行为 $\rho^{l+1}$，设 $u(\rho) = \rho^{l+1} e^{-\rho/2} w(\rho)$，代入后展开为幂级数 $w(\rho)=\sum_{k=0}^\infty c_k\rho^k$，得到两项递推关系：</p>
<div class="doc-eq">$$c_{k+1} = \frac{k + l + 1 - \lambda}{(k+1)(k+2l+2)}c_k$$</div>
<p>若级数不截断，$w(\rho)\sim e^{+\rho}$ 导致 $u(\rho)\sim e^{+\rho/2}$ 发散。因此级数必须在某非负整数 $k=n_r$（<strong>径向量子数</strong>）处截断，从而定义<strong>主量子数 $n = n_r + l + 1$</strong>（$n=1,2,3,\dots$，$l=0,1,\dots,n-1$），即得氢原子精确能级公式：</p>
<div class="doc-eq">$$E_n = -\frac{\mu Z^2 e^4}{2\hbar^2 n^2} = -\frac{13.6\,\mathrm{eV}\cdot Z^2}{n^2},\qquad a_0 = \frac{\hbar^2}{\mu e^2} \approx 0.529\,\text{\AA}$$</div>
<div class="doc-result">
  <span class="lbl">氢原子的偶然简并（P264–P267）</span>
  氢原子能量 $E_n$ 不仅与 $m$ 无关，还与角量子数 $l$ 无关（源于库仑 $1/r$ 势特有的拉普拉斯–龙格–楞次矢量对称性）。对给定主量子数 $n$，简并度为
  $$g_n = \sum_{l=0}^{n-1} (2l+1) = n^2 \qquad\text{（计入电子自旋后为 }2n^2\text{）}$$
</div>
<p>截断后的多项式 $w(\rho)$ 正是连带拉盖尔多项式 $L_{n-l-1}^{2l+1}(\rho)$，完整的归一化径向波函数为 $R_{nl}(r) = N_{nl} e^{-Zr/(na_0)}\left(\frac{2Zr}{na_0}\right)^l L_{n-l-1}^{2l+1}\!\left(\frac{2Zr}{na_0}\right)$。</p>
"""
            },
        ],
    },
    {
        "id": "2026-10-28",
        "date": "2026-10-28",
        "ch": 5,
        "pages": 14,
        "page_range": "P268–P281",
        "title": "径向位置概率分布、角分布与氢原子波函数可视化",
        "tag": "径向概率 · 节点数 · 电子云",
        "lead": "解析氢原子在球壳内的径向概率分布 $P_{nl}(r)=|R_{nl}|^2 r^2$、径向节点计数规则与最可几半径，列出 $n=1,2,3$ 低激发态波函数，并从空间角向分布理解原子轨道（电子云）图像。",
        "labs": [
            ("径向波函数与 14 条自检", "../../radial.html"),
            ("3D 氢原子电子云", "../../orbitals.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P268–P273",
                "title": "径向位置概率分布与最可几半径",
                "body": r"""
<p>在球坐标下，空间体积元为 $\mathrm{d}\tau = r^2\sin\theta\,\mathrm{d}r\,\mathrm{d}\theta\,\mathrm{d}\varphi$。处于 $\psi_{nlm}=R_{nl}(r)Y_l^m(\theta,\varphi)$ 态的电子，出现在半径 $r$ 到 $r+\mathrm{d}r$ 薄球壳内（对所有方向 $\theta,\varphi$ 积分，利用球谐函数归一化）的几率为：</p>
<div class="doc-eq">$$P_{nl}(r)\,\mathrm{d}r = \left|R_{nl}(r)\right|^2 r^2\,\mathrm{d}r,\qquad \int_0^\infty |R_{nl}(r)|^2 r^2\,\mathrm{d}r = 1$$</div>
<p><strong>径向节点数：</strong>不包括 $r=0$ 与 $r\to\infty$，径向波函数 $R_{nl}(r)$ 的零点数恰好等于径向量子数 $n_r = n - l - 1$。例如 $1s,2p,3d$ 均无径向节点（$n_r=0$），$2s,3p$ 有 $1$ 个径向节点，$3s$ 有 $2$ 个径向节点。</p>
<p><strong>基态 $1s$ 的最可几半径 vs 平均半径：</strong>基态波函数 $\psi_{100}(r) = \frac{1}{\sqrt{\pi a_0^3}}e^{-r/a_0}$，虽然空间概率密度 $|\psi_{100}|^2$ 在原点 $r=0$ 处最大，但球壳径向概率密度 $P_{10}(r) = \frac{4}{a_0^3}r^2 e^{-2r/a_0}$ 在 $r=0$ 处为零！令 $\frac{\mathrm{d}P_{10}}{\mathrm{d}r}=0$，得</p>
<div class="doc-eq">$$r_{\mathrm{mp}} = a_0 \quad\text{（恰好等于玻尔第一轨道半径）},\qquad \langle r\rangle_{1s} = \frac{3}{2}a_0$$</div>
<p>一般氢原子态的径向平均值为 $\langle r\rangle_{nl} = \dfrac{a_0}{2}\left[3n^2 - l(l+1)\right]$。</p>
"""
            },
            {
                "id": "s2",
                "page": "P274–P281",
                "title": "低激发态显式波函数与角向电子云图像",
                "body": r"""
<p>常用氢原子低能态径向波函数与球谐函数显式：</p>
<div class="doc-eq">$$R_{10}(r) = \frac{2}{a_0^{3/2}}e^{-r/a_0},\qquad R_{20}(r) = \frac{1}{\sqrt{2}\,a_0^{3/2}}\left(1-\frac{r}{2a_0}\right)e^{-r/2a_0},\qquad R_{21}(r) = \frac{1}{\sqrt{24}\,a_0^{3/2}}\frac{r}{a_0}e^{-r/2a_0}$$</div>
<p>角向概率分布由 $|Y_l^m(\theta,\varphi)|^2$ 决定，与方位角 $\varphi$ 无关（绕 $z$ 轴旋转对称）：</p>
<ul>
  <li><strong>$s$ 态（$l=0,m=0$）：</strong>$|Y_0^0|^2 = \frac{1}{4\pi}$，严格球对称。</li>
  <li><strong>$p$ 态（$l=1$）：</strong>$m=0$（$p_z$ 轨道）正比于 $\cos^2\theta$，沿 $z$ 轴呈哑铃形，赤道面 $\theta=\pi/2$ 为节面；$m=\pm 1$ 正比于 $\sin^2\theta$，在 $xy$ 平面附近呈环状分布（其实线性组合即化学中的 $p_x,p_y$ 轨道）。</li>
  <li><strong>$d$ 态（$l=2$）：</strong>包含沿 $z$ 轴带腰环的 $d_{z^2}$（$m=0$）以及四瓣花瓣状的 $d_{xz},d_{yz},d_{xy},d_{x^2-y^2}$。</li>
</ul>
<p>量子力学彻底取代了玻尔的经典平面轨道，以三维空间连续分布的<strong>电子概率云 $|\psi_{nlm}|^2$</strong> 刻画原子结构。</p>
"""
            },
        ],
    },
    {
        "id": "2026-11-02",
        "date": "2026-11-02",
        "ch": 5,
        "pages": 11,
        "page_range": "P282–P292",
        "title": "氢原子电流分布、轨道磁矩与玻尔磁子",
        "tag": "环电流 · 轨道磁矩 · 玻尔磁子",
        "lead": "由概率流密度计算氢原子 $\\psi_{nlm}$ 态的微观电流分布，发现仅存在绕 $z$ 轴的方位角环电流 $j_\\varphi$，进而积分导出轨道磁矩 $\\mu_z=-m\\mu_B$、玻尔磁子与轨道回旋磁比。",
        "labs": [
            ("3D 电子云观察", "../../orbitals.html"),
            ("自旋与磁矩对比（第 8 章）", "../../chapters/08-spin/index.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P282–P286",
                "title": "球坐标下的电子电流密度分布",
                "body": r"""
<p>电子带电荷 $-e$（$e>0$），在定态 $\psi_{nlm}(r,\theta,\varphi) = R_{nl}(r)\Theta_{lm}(\theta)\frac{1}{\sqrt{2\pi}}e^{im\varphi}$ 下，统计意义上的微观电流密度为电荷乘以概率流密度：</p>
<div class="doc-eq">$$\mathbf{j} = -e\,\mathbf{J} = \frac{ie\hbar}{2m_e}\left(\psi_{nlm}^*\nabla\psi_{nlm} - \psi_{nlm}\nabla\psi_{nlm}^*\right)$$</div>
<p>利用球坐标梯度公式 $\nabla = \mathbf{e}_r\frac{\partial}{\partial r} + \mathbf{e}_\theta\frac{1}{r}\frac{\partial}{\partial\theta} + \mathbf{e}_\varphi\frac{1}{r\sin\theta}\frac{\partial}{\partial\varphi}$。由于径向函数 $R_{nl}(r)$ 与极角函数 $\Theta_{lm}(\theta)$ 均为实函数，径向与极角分量严格为零：</p>
<div class="doc-eq">$$j_r = 0,\qquad j_\theta = 0,\qquad j_\varphi = -\frac{e\hbar m}{m_e r\sin\theta}\left|\psi_{nlm}(r,\theta,\varphi)\right|^2$$</div>
<p>物理图像极为直观：虽然电子没有经典轨道，但当 $m\neq 0$ 时，方位角相位因子 $e^{im\varphi}$ 驱动出绕 $z$ 轴稳定流动的<strong>稳恒环电流</strong>；当 $m=0$（包括所有 $s$ 态）时波函数可取实数，处处无净电流。</p>
"""
            },
            {
                "id": "s2",
                "page": "P287–P292",
                "title": "轨道磁矩、玻尔磁子与磁量子数 m 的由来",
                "body": r"""
<p>在 $(r,\theta)$ 处取截面积 $\mathrm{d}\sigma = r\,\mathrm{d}r\,\mathrm{d}\theta$ 的细圆环，环面积为 $S = \pi(r\sin\theta)^2$，通过截面的电流元 $\mathrm{d}I = j_\varphi\,\mathrm{d}\sigma$ 对 $z$ 向磁矩的贡献为 $\mathrm{d}\mu_z = \frac{1}{c}S\,\mathrm{d}I$（高斯制；国际单位制去掉 $1/c$）。对全空间积分并利用波函数归一化 $\int |\psi_{nlm}|^2\,\mathrm{d}\tau = 1$（其中细环体积元 $\mathrm{d}\tau = 2\pi r\sin\theta\,\mathrm{d}\sigma$）：</p>
<div class="doc-eq">$$\mu_z = \frac{1}{c}\int \pi(r\sin\theta)^2 \left(-\frac{e\hbar m}{m_e r\sin\theta}|\psi_{nlm}|^2\right)\mathrm{d}\sigma = -\frac{e\hbar}{2m_e c}\,m = -m\,\mu_B$$</div>
<div class="doc-result">
  <span class="lbl">轨道磁矩与玻尔磁子（P290–P292）</span>
  $$\boldsymbol{\mu}_L = -\frac{e}{2m_e c}\mathbf{L} = g_L\mathbf{L},\qquad \mu_B = \frac{e\hbar}{2m_e c} \approx 9.274\times 10^{-24}\,\mathrm{J/T}\;\text{（玻尔磁子）}$$
</div>
<p>这就是量子数 $m$ 被称为<strong>磁量子数</strong>的物理由来：它直接决定了原子轨道磁矩沿磁场 $z$ 方向的投影量子化取值。所有 $s$ 态（$l=0,m=0$）轨道磁矩恒为零——这一结论为第 8 章斯特恩–盖拉赫实验发现电子自旋埋下了决定性伏笔。</p>
"""
            },
        ],
    },
    {
        "id": "2026-11-04",
        "date": "2026-11-04",
        "ch": 5,
        "pages": 11,
        "page_range": "P293–P303",
        "title": "电磁场中粒子的薛定谔方程与正常塞曼效应",
        "tag": "最小耦合 · 塞曼效应 · 拉莫尔",
        "lead": "通过最小耦合将电磁矢势 $\\mathbf{A}$ 与标势 $\\varphi$ 引入薛定谔方程，检验规范不变性与概率流守恒，并在均匀弱磁场下展开得到顺磁项、抗磁项与正常塞曼分裂。",
        "labs": [
            ("氢原子能级与光谱", "../../levels.html"),
            ("第 8 章 · 自旋与反常塞曼", "../../chapters/08-spin/index.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P293–P297",
                "title": "最小耦合、库仑规范与力学速度算符",
                "body": r"""
<p>分析力学中，电荷为 $q$ 的粒子在电磁势 $(\mathbf{A},\varphi)$ 下的正则动量与机械动量满足 $\mathbf{p}_{\text{mech}} = \mathbf{p} - \frac{q}{c}\mathbf{A}$。量子化时作<strong>最小耦合替换</strong> $\hat{\mathbf{p}}\to\hat{\mathbf{p}}-\frac{q}{c}\mathbf{A}$，得到电磁场中的含时薛定谔方程（对电子 $q=-e$）：</p>
<div class="doc-eq">$$i\hbar\frac{\partial\psi}{\partial t} = \left[\frac{1}{2m}\left(-i\hbar\nabla - \frac{q}{c}\mathbf{A}\right)^2 + q\varphi\right]\psi$$</div>
<p>一般地，$\hat{\mathbf{p}}$ 与 $\mathbf{A}(\mathbf{r})$ 并不对易；若采用<strong>库仑规范（横波条件）</strong> $\nabla\cdot\mathbf{A}=0$，则 $\hat{\mathbf{p}}\cdot\mathbf{A} = \mathbf{A}\cdot\hat{\mathbf{p}}$，方程展开为</p>
<div class="doc-eq">$$\hat{H} = -\frac{\hbar^2}{2m}\nabla^2 + \frac{iq\hbar}{mc}\mathbf{A}\cdot\nabla + \frac{q^2}{2mc^2}\mathbf{A}^2 + q\varphi$$</div>
<p>此时力学速度算符为 $\hat{\mathbf{v}} = \frac{1}{m}\left(\hat{\mathbf{p}}-\frac{q}{c}\mathbf{A}\right)$，保证定域几率连续性方程 $\partial_t\rho+\nabla\cdot\mathbf{J}=0$ 仍成立，其中规范不变的概率流密度须补上矢势项 $\mathbf{J}=\frac{\hbar}{2mi}(\psi^*\nabla\psi-\psi\nabla\psi^*) - \frac{q}{mc}\mathbf{A}|\psi|^2$。</p>
"""
            },
            {
                "id": "s2",
                "page": "P298–P303",
                "title": "均匀磁场、抗磁项估算与正常塞曼效应",
                "body": r"""
<p>在原子尺度（$\sim 10^{-8}\,\mathrm{cm}$）上，实验室磁场可视为均匀磁场 $\mathbf{B}=B\mathbf{e}_z$，取对称规范矢势 $\mathbf{A}=\frac{1}{2}\mathbf{B}\times\mathbf{r}$，易验证 $\nabla\times\mathbf{A}=\mathbf{B}$ 且 $\nabla\cdot\mathbf{A}=0$。代入价电子（$q=-e$）在屏蔽库仑场 $V(r)$ 中的哈密顿量：</p>
<div class="doc-eq">$$\hat{H} = \hat{H}_0 + \frac{eB}{2mc}\hat{L}_z + \frac{e^2 B^2}{8mc^2}(x^2+y^2)$$</div>
<ul>
  <li><strong>抗磁项与顺磁项量级对比：</strong>在原子尺寸 $x^2+y^2\sim a_0^2$ 与常规实验室磁场 $B<10^5\,\mathrm{Gs}$ 下，$B^2$ 抗磁项远小于 $B$ 线性顺磁项（比值约 $10^{-6}B/\mathrm{T}$），可先略去。</li>
  <li><strong>正常塞曼分裂与拉莫尔频率：</strong>因 $[\hat{H}_0,\hat{L}_z]=0$，原定态 $\psi_{nlm}$ 仍是近似本征态，能量附加分裂为
    <div class="doc-eq">$$\Delta E = \frac{e\hbar B}{2mc}\,m = m\,\mu_B B = m\,\hbar\omega_L,\qquad \omega_L = \frac{eB}{2mc}\;\text{（拉莫尔进动频率）}$$</div>
    结合电偶极跃迁选择定则 $\Delta m = 0,\pm 1$，原来一条光谱线在磁场中分裂为三条等间距谱线（正常塞曼三重线）。然而实验上对大多数原子（如钠黄线）却观测到更复杂的偶数条分裂——这宣告着必须引入<strong>电子自旋</strong>！
  </li>
</ul>
"""
            },
        ],
    },
    {
        "id": "2026-11-11",
        "date": "2026-11-11",
        "ch": 8,
        "pages": 25,
        "page_range": "P304–P328",
        "title": "电子自旋、二分量旋量波函数与泡利矩阵",
        "tag": "自旋 · Stern–Gerlach · Pauli 矩阵",
        "lead": "从斯特恩–盖拉赫实验中基态氢原子分裂成两束出发，引入无经典对应的电子内禀自旋与 $g_s=2$ 磁矩，建立二分量旋量波函数与泡利矩阵表示。",
        "labs": [
            ("自旋测量与 Bloch 球实验", "../../modules/spin/index.html"),
            ("回到第 8 章 · 自旋", "../../chapters/08-spin/index.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P304–P312",
                "title": "电子自旋的实验依据：斯特恩–盖拉赫实验与碱金属双线",
                "body": r"""
<p>轨道角动量空间量子化预言：给定 $l$，磁量子数 $m$ 取 $2l+1$ 个值——<strong>永远是奇数</strong>！特别是基态氢原子（$n=1,l=0,m=0$），轨道角动量与轨道磁矩严格为零。</p>
<p>然而 1922 年<strong>斯特恩–盖拉赫（Stern–Gerlach）实验</strong>将银原子（价电子 $5s$）或基态氢原子束射入沿 $z$ 方向不均匀磁场 $\nabla B_z$（受力 $F_z = \mu_z\frac{\partial B_z}{\partial z}$），底片上竟清晰分裂为<strong>两条分立谱线（偶数！）</strong>，且分裂间距对应 $|\mu_z|=\mu_B$。同时，碱金属原子光谱的精细双线结构（如钠黄双线 $589.0\,\mathrm{nm}$ 与 $589.6\,\mathrm{nm}$）也指向一个只有两种取向的新自由度。</p>
<div class="doc-result">
  <span class="lbl">乌伦贝克–古兹密特（Uhlenbeck–Goudsmit, 1925）电子自旋假设</span>
  电子具有内禀角动量——<strong>自旋 $\hat{\mathbf{S}}$</strong>（量子数 $s=\frac{1}{2}$）以及相应的内禀磁矩 $\boldsymbol{\mu}_s$，其在任意方向投影只能取两个值：
  $$S_z = \pm\frac{\hbar}{2},\qquad S^2 = s(s+1)\hbar^2 = \frac{3}{4}\hbar^2,\qquad \boldsymbol{\mu}_s = -\frac{e}{m_e c}\mathbf{S} \quad (g_s = 2 g_L)$$
</div>
<p>注意：自旋是纯量子相对论效应，绝不能把电子想象成“绕自身轴高速旋转的刚性小球”（若如此估算，电子表面线速度将远超光速 $c$）。</p>
"""
            },
            {
                "id": "s2",
                "page": "P313–P328",
                "title": "二分量旋量波函数与泡利（Pauli）矩阵",
                "body": r"""
<p>因自旋投影变量 $s_z$ 只取离散两值 $\pm\frac{\hbar}{2}$，电子的完整状态需用<strong>二分量旋量波函数</strong>描述：</p>
<div class="doc-eq">$$\Psi(\mathbf{r},s_z,t) = \begin{pmatrix}\psi_1(\mathbf{r},t)\\ \psi_2(\mathbf{r},t)\end{pmatrix} = \psi_1(\mathbf{r},t)\alpha + \psi_2(\mathbf{r},t)\beta,\qquad \alpha=\begin{pmatrix}1\\0\end{pmatrix},\quad \beta=\begin{pmatrix}0\\1\end{pmatrix}$$</div>
<p>其中 $|\psi_1(\mathbf{r},t)|^2$ 与 $|\psi_2(\mathbf{r},t)|^2$ 分别是在 $\mathbf{r}$ 处找到自旋向上、自旋向下电子的几率密度，总归一化为 $\int(|\psi_1|^2+|\psi_2|^2)\,\mathrm{d}\tau=1$。</p>
<p>在 $S_z$ 表象 $\{\alpha,\beta\}$ 中，写自旋算符 $\hat{\mathbf{S}} = \frac{\hbar}{2}\boldsymbol{\sigma}$，由角动量对易关系 $[\hat{S}_i,\hat{S}_j]=i\hbar\varepsilon_{ijk}\hat{S}_k$ 与 $\hat{S}_i^2=\frac{\hbar^2}{4}\hat{I}$，唯一（相差相位约定）定出著名的<strong>泡利矩阵</strong>：</p>
<div class="doc-eq">$$\sigma_x = \begin{pmatrix}0&1\\1&0\end{pmatrix},\qquad \sigma_y = \begin{pmatrix}0&-i\\i&0\end{pmatrix},\qquad \sigma_z = \begin{pmatrix}1&0\\0&-1\end{pmatrix}$$</div>
<p>泡利矩阵满足极其简洁的乘法与对易/反对易代数：</p>
<div class="doc-eq">$$\sigma_i\sigma_j = \delta_{ij}I + i\varepsilon_{ijk}\sigma_k,\qquad [\sigma_i,\sigma_j]=2i\varepsilon_{ijk}\sigma_k,\qquad \{\sigma_i,\sigma_j\}=2\delta_{ij}I,\qquad \operatorname{Tr}\sigma_i=0,\quad \det\sigma_i=-1$$</div>
<p>沿任意单位方向 $\mathbf{n}=(\sin\theta\cos\varphi,\sin\theta\sin\varphi,\cos\theta)$ 测量自旋，本征态为 $|+\mathbf{n}\rangle = \begin{pmatrix}\cos\frac{\theta}{2}\\ e^{i\varphi}\sin\frac{\theta}{2}\end{pmatrix}$，对初态 $|+z\rangle$ 测得 $+$ 的几率为 $\cos^2(\theta/2)$。</p>
"""
            },
        ],
    },
    {
        "id": "2026-11-16",
        "date": "2026-11-16",
        "ch": 8,
        "pages": 16,
        "page_range": "P329–P344",
        "title": "两个角动量的耦合与 Clebsch–Gordan 系数",
        "tag": "角动量耦合 · CG 系数 · 最高权算法",
        "lead": "系统建立两个互相对易角动量 $\\mathbf{J}_1,\\mathbf{J}_2$ 的耦合理论：对比非耦合基与耦合基、证明三角形规则与正交关系、给出最高权升降算法，并完整算出 $\\frac{1}{2}\\otimes\\frac{1}{2}$ 与 $1\\otimes\\frac{1}{2}$ 的全部 CG 系数。",
        "labs": [("自旋与角动量耦合实验", "../../modules/spin/index.html")],
        "sections": [
            {
                "id": "s1",
                "page": "P329–P333",
                "title": "非耦合基、耦合基与 Clebsch–Gordan 展开",
                "body": r"""
<p>给定两个互相对易的角动量 $\mathbf{J}_1,\mathbf{J}_2$（$[\mathbf{J}_1,\mathbf{J}_2]=0$），定义总角动量 $\mathbf{J} = \mathbf{J}_1 + \mathbf{J}_2$。$\mathbf{J}$ 仍满足标准角动量对易代数 $[J_i,J_j]=i\hbar\varepsilon_{ijk}J_k$。在 $(2j_1+1)(2j_2+1)$ 维直积子空间内存在两套力学量完全集与正交归一基：</p>
<ul>
  <li><strong>非耦合表象（基矢 $|j_1 m_1; j_2 m_2\rangle$）：</strong>对应完全集 $(J_1^2, J_2^2, J_{1z}, J_{2z})$。</li>
  <li><strong>耦合表象（基矢 $|(j_1 j_2), J, M\rangle$）：</strong>对应完全集 $(J_1^2, J_2^2, J^2, J_z)$。</li>
</ul>
<p>两套基之间的幺正变换系数即<strong>Clebsch–Gordan（CG）系数</strong> $C^{JM}_{j_1 m_1, j_2 m_2} = \langle j_1 m_1; j_2 m_2 | (j_1 j_2), J, M\rangle$：</p>
<div class="doc-eq">$$|(j_1 j_2), J, M\rangle = \sum_{m_1+m_2=M} C^{JM}_{j_1 m_1, j_2 m_2}\,|j_1 m_1; j_2 m_2\rangle$$</div>
<p><strong>选择定则与三角形规则：</strong>由 $J_z = J_{1z}+J_{2z}$ 立即要求 $M = m_1 + m_2$（否则 CG 系数严格为零）。允许的总角动量量子数满足三角形规则，且总维数严格守恒：</p>
<div class="doc-eq">$$J = |j_1 - j_2|,\; |j_1 - j_2|+1,\; \dots,\; j_1 + j_2,\qquad \sum_{J=|j_1-j_2|}^{j_1+j_2} (2J+1) = (2j_1+1)(2j_2+1)$$</div>
"""
            },
            {
                "id": "s2",
                "page": "P334–P337",
                "title": "最高权算法：升降算符递推与正交化",
                "body": r"""
<p>在 Condon–Shortley 相位约定下，全部 CG 系数可取实数，通过<strong>最高权算法</strong>逐层构造：</p>
<ol>
  <li>最高磁量子数 $M_{\max}=j_1+j_2$ 的子空间仅一维，直接给出最高态 $|J=j_1+j_2, M=j_1+j_2\rangle = |j_1,j_1; j_2,j_2\rangle$。</li>
  <li>反复作用总下降算符 $J_- = J_{1-} + J_{2-}$（利用 $J_-|J,M\rangle = \hbar\sqrt{(J+M)(J-M+1)}|J,M-1\rangle$），生成 $J=j_1+j_2$ 多重态中的全部 $2J+1$ 个态。</li>
  <li>对次高 $M = j_1+j_2-1$，在二维子空间中寻找与已生成态 $|j_1+j_2, j_1+j_2-1\rangle$ 正交的归一化态（按约定取最高 $m_1$ 项系数为正），即得新的最高态 $|J=j_1+j_2-1, M=j_1+j_2-1\rangle$，再重复作用 $J_-$。依次类推直至 $J=|j_1-j_2|$。</li>
</ol>
"""
            },
            {
                "id": "s3",
                "page": "P338–P344",
                "title": "完整算例：1/2 ⊗ 1/2 = 1 ⊕ 0 与 1 ⊗ 1/2 = 3/2 ⊕ 1/2",
                "body": r"""
<p><strong>算例一：两个自旋 $\frac{1}{2}$ 的耦合（$\frac{1}{2}\otimes\frac{1}{2} = 1\oplus 0$，记 $|\uparrow\rangle=|\frac{1}{2},+\frac{1}{2}\rangle$，$|\downarrow\rangle=|\frac{1}{2},-\frac{1}{2}\rangle$）：</strong></p>
<div class="doc-eq">$$\text{三重态 }(J=1,\text{交换对称})：\begin{cases}|1,1\rangle = |\uparrow\uparrow\rangle\\ |1,0\rangle = \dfrac{1}{\sqrt{2}}\left(|\uparrow\downarrow\rangle + |\downarrow\uparrow\rangle\right)\\ |1,-1\rangle = |\downarrow\downarrow\rangle\end{cases} \qquad \text{单重态 }(J=0,\text{交换反对称})：|0,0\rangle = \dfrac{1}{\sqrt{2}}\left(|\uparrow\downarrow\rangle - |\downarrow\uparrow\rangle\right)$$</div>
<p><strong>算例二：轨道 $l=1$ 与自旋 $s=\frac{1}{2}$ 的耦合（$1\otimes\frac{1}{2} = \frac{3}{2}\oplus\frac{1}{2}$，共 $6$ 态）：</strong></p>
<div class="doc-eq">$$\begin{aligned}
\left|\tfrac{3}{2},\tfrac{3}{2}\right\rangle &= |1;\uparrow\rangle, &
\left|\tfrac{3}{2},\tfrac{1}{2}\right\rangle &= \sqrt{\tfrac{2}{3}}|0;\uparrow\rangle + \sqrt{\tfrac{1}{3}}|1;\downarrow\rangle,\\
\left|\tfrac{3}{2},-\tfrac{1}{2}\right\rangle &= \sqrt{\tfrac{2}{3}}|0;\downarrow\rangle + \sqrt{\tfrac{1}{3}}|-1;\uparrow\rangle, &
\left|\tfrac{3}{2},-\tfrac{3}{2}\right\rangle &= |-1;\downarrow\rangle,\\
\left|\tfrac{1}{2},\tfrac{1}{2}\right\rangle &= \sqrt{\tfrac{2}{3}}|1;\downarrow\rangle - \sqrt{\tfrac{1}{3}}|0;\uparrow\rangle, &
\left|\tfrac{1}{2},-\tfrac{1}{2}\right\rangle &= \sqrt{\tfrac{1}{3}}|0;\downarrow\rangle - \sqrt{\tfrac{2}{3}}|-1;\uparrow\rangle.
\end{aligned}$$</div>
"""
            },
        ],
    },
    {
        "id": "2026-11-18",
        "date": "2026-11-18",
        "ch": 8,
        "pages": 20,
        "page_range": "P345–P364",
        "title": "Pauli 矩阵、电子内禀磁矩与总角动量",
        "tag": "g=2 推导 · Pauli 方程 · 总角动量",
        "lead": "用泡利恒等式从非相对论泡利哈密顿量自然导出电子内禀磁矩的 $g_s=2$ 因子，并建立轨道与自旋耦合下的总角动量 $\\mathbf{J}=\\mathbf{L}+\\mathbf{S}$ 代数与本征方程。",
        "labs": [("自旋测量与 Bloch 球", "../../modules/spin/index.html")],
        "sections": [
            {
                "id": "s1",
                "page": "P345–P354",
                "title": "电子内禀磁矩与 g = 2 的泡利方程推导",
                "body": r"""
<p>对任意两个与 $\boldsymbol{\sigma}$ 对易的矢量算符 $\mathbf{a},\mathbf{b}$，利用 $\sigma_i\sigma_j = \delta_{ij}I + i\varepsilon_{ijk}\sigma_k$ 可证<strong>泡利矢量恒等式</strong>：</p>
<div class="doc-eq">$$(\boldsymbol{\sigma}\cdot\mathbf{a})(\boldsymbol{\sigma}\cdot\mathbf{b}) = \mathbf{a}\cdot\mathbf{b} + i\,\boldsymbol{\sigma}\cdot(\mathbf{a}\times\mathbf{b})$$</div>
<p>无磁场时自由电子动能 $\frac{\mathbf{p}^2}{2m}$ 可等价改写为 $\frac{(\boldsymbol{\sigma}\cdot\mathbf{p})^2}{2m}$。当引入外磁场（最小耦合 $\mathbf{p}\to\mathbf{p}+\frac{e}{c}\mathbf{A}$）时，由于 $\mathbf{p}$ 与 $\mathbf{A}$ 不对易，交叉项不再为零：</p>
<div class="doc-eq">$$\left(\mathbf{p}+\frac{e}{c}\mathbf{A}\right)\times\left(\mathbf{p}+\frac{e}{c}\mathbf{A}\right) = \frac{e}{c}\left(\mathbf{p}\times\mathbf{A} + \mathbf{A}\times\mathbf{p}\right) = -\frac{i\hbar e}{c}(\nabla\times\mathbf{A}) = -\frac{i\hbar e}{c}\mathbf{B}$$</div>
<p>代入泡利恒等式，立即得到含自旋磁相互作用的<strong>泡利（Pauli）哈密顿量</strong>：</p>
<div class="doc-eq">$$\hat{H} = \frac{1}{2m}\left[\boldsymbol{\sigma}\cdot\left(\mathbf{p}+\frac{e}{c}\mathbf{A}\right)\right]^2 - e\varphi = \frac{1}{2m}\left(\mathbf{p}+\frac{e}{c}\mathbf{A}\right)^2 - e\varphi + \frac{e\hbar}{2mc}\boldsymbol{\sigma}\cdot\mathbf{B}$$</div>
<div class="doc-result">
  <span class="lbl">gₛ = 2 的自然涌现（P352–P354）</span>
  将最后一项写为 $-\boldsymbol{\mu}_s\cdot\mathbf{B}$，立刻读出 $\boldsymbol{\mu}_s = -\frac{e\hbar}{2mc}\boldsymbol{\sigma} = -\frac{e}{mc}\mathbf{S}$。与轨道磁矩 $\boldsymbol{\mu}_L = -\frac{e}{2mc}\mathbf{L}$ 相比，自旋回旋磁比恰好是轨道的<strong>两倍</strong>（$g_s = 2$），这是相对论狄拉克方程在非相对论极限下的深刻印记。
</div>
"""
            },
            {
                "id": "s2",
                "page": "P355–P364",
                "title": "总角动量 J = L + S 与中心力场耦合本征方程",
                "body": r"""
<p>存在自旋–轨道耦合 $\hat{H}_{SO}=f(r)\mathbf{L}\cdot\mathbf{S}$ 时，单独的 $\mathbf{L}$ 与 $\mathbf{S}$ 不再与 $\hat{H}$ 对易，不再守恒；但体系整体仍具有空间各向同性，因此<strong>总角动量 $\mathbf{J}=\mathbf{L}+\mathbf{S}$</strong> 守恒（$[\hat{H},\mathbf{J}]=0$），且 $(L^2, S^2, J^2, J_z)$ 构成相互对易的完全集。</p>
<p>由 $\mathbf{J}^2 = \mathbf{L}^2 + \mathbf{S}^2 + 2\mathbf{L}\cdot\mathbf{S}$，写出耦合项算符矩阵（在 $S_z$ 表象）：</p>
<div class="doc-eq">$$2\mathbf{L}\cdot\mathbf{S} = \hbar\begin{pmatrix} L_z & L_- \\ L_+ & -L_z \end{pmatrix},\qquad \mathbf{L}\cdot\mathbf{S} = \frac{\hbar^2}{2}\left[j(j+1) - l(l+1) - \frac{3}{4}\right]$$</div>
<p>设二分量共同本征态 $\chi = \begin{pmatrix} a Y_l^{m_1} \\ b Y_l^{m_2} \end{pmatrix}$，由 $J_z = L_z + \frac{\hbar}{2}\sigma_z$ 本征值 $m_j\hbar$ 立即要求 $m_1 = m_j - \frac{1}{2}$，$m_2 = m_j + \frac{1}{2}$。代入 $J^2\chi = j(j+1)\hbar^2\chi$ 得关于系数 $(a,b)$ 的二元齐次线性方程组，由系数行列式为零解出两个本征根：$j = l + \frac{1}{2}$ 与 $j = l - \frac{1}{2}$（$l\ge 1$）。</p>
"""
            },
        ],
    },
    {
        "id": "2026-11-23",
        "date": "2026-11-23",
        "ch": 8,
        "pages": 25,
        "page_range": "P365–P389",
        "title": "旋–轨耦合态、钠黄双线与反常 Zeeman 效应",
        "tag": "球旋量 · 钠黄双线 · 反常塞曼",
        "lead": "显式构造中心力场中 $(L^2,J^2,J_z)$ 的二分量球旋量共同本征态，用自旋–轨道耦合定量解释钠黄双线精细结构，并推导弱磁场下的反常塞曼效应与朗德 $g_J$ 因子。",
        "labs": [
            ("氢原子能级与光谱", "../../levels.html"),
            ("自旋测量实验", "../../modules/spin/index.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P365–P372",
                "title": "(L², J², J_z) 共同本征态：二分量球旋量",
                "body": r"""
<p>将 $j=l\pm\frac{1}{2}$ 分别代回 $(a,b)$ 齐次方程并施加归一化条件 $|a|^2+|b|^2=1$，记 $m = m_j - \frac{1}{2}$（或直接以 $m_j$ 表示），得到两族正交归一的<strong>二分量球旋量</strong>：</p>
<div class="doc-eq">$$\text{(a) }j = l + \frac{1}{2}:\quad \mathcal{Y}_{l,\,j=l+\frac{1}{2}}^{m_j} = \begin{pmatrix} \sqrt{\dfrac{l + m_j + \frac{1}{2}}{2l+1}}\,Y_l^{m_j-\frac{1}{2}} \\[10pt] \sqrt{\dfrac{l - m_j + \frac{1}{2}}{2l+1}}\,Y_l^{m_j+\frac{1}{2}} \end{pmatrix}$$</div>
<div class="doc-eq">$$\text{(b) }j = l - \frac{1}{2}\;(l\ge 1):\quad \mathcal{Y}_{l,\,j=l-\frac{1}{2}}^{m_j} = \begin{pmatrix} -\sqrt{\dfrac{l - m_j + \frac{1}{2}}{2l+1}}\,Y_l^{m_j-\frac{1}{2}} \\[10pt] \sqrt{\dfrac{l + m_j + \frac{1}{2}}{2l+1}}\,Y_l^{m_j+\frac{1}{2}} \end{pmatrix}$$</div>
<p>注意：这些耦合态是 $(L^2, S^2, J^2, J_z)$ 的共同本征态，但<strong>不再是 $L_z$ 与 $S_z$ 的本征态</strong>。检验总态数：$(2(l+\frac{1}{2})+1) + (2(l-\frac{1}{2})+1) = (2l+2)+2l = 2(2l+1)$，与非耦合基完全一致！</p>
"""
            },
            {
                "id": "s2",
                "page": "P373–P380",
                "title": "自旋–轨道耦合与钠原子黄双线（D₁, D₂）",
                "body": r"""
<p>在电子瞬时静止参考系中，带正电原子核绕电子运动产生等效磁场 $\mathbf{B}_{\text{eff}} = -\frac{\mathbf{v}}{c}\times\mathbf{E}$，与电子自旋磁矩相互作用（计入相对论托马斯进动因子 $\frac{1}{2}$）给出<strong>自旋–轨道耦合项</strong>：</p>
<div class="doc-eq">$$\hat{H}_{SO} = \frac{1}{2m_e^2 c^2}\frac{1}{r}\frac{\mathrm{d}V(r)}{\mathrm{d}r}\,\mathbf{L}\cdot\mathbf{S} \equiv \xi(r)\,\mathbf{L}\cdot\mathbf{S}$$</div>
<p>它在上述耦合表象下天然对角！能级一级修正直接由 $\mathbf{L}\cdot\mathbf{S}$ 的本征值给出：</p>
<div class="doc-eq">$$\Delta E_{SO} = \frac{\hbar^2}{2}\langle\xi(r)\rangle_{nl}\times\begin{cases} l, & j = l + \tfrac{1}{2} \\ -(l+1), & j = l - \tfrac{1}{2} \end{cases}$$</div>
<p><strong>钠黄双线的解释：</strong>钠原子 $3s$ 基态（$l=0, j=\frac{1}{2}$，记作 $3^2S_{1/2}$）不分裂；第一激发态 $3p$（$l=1$）因旋–轨耦合分裂为 $3^2P_{3/2}$（能量略高）与 $3^2P_{1/2}$（能量略低）两条精细能级。它们跃迁回 $3^2S_{1/2}$ 即产生著名的钠黄双线 $D_2$（$589.0\,\mathrm{nm}$）与 $D_1$（$589.6\,\mathrm{nm}$），劈裂间距 $\Delta\lambda\approx 0.6\,\mathrm{nm}$。</p>
"""
            },
            {
                "id": "s3",
                "page": "P381–P389",
                "title": "弱磁场下的反常塞曼效应与朗德 g_J 因子",
                "body": r"""
<p>当外磁场较弱（磁场分裂 $\mu_B B \ll \Delta E_{SO}$）时，把磁场相互作用 $\hat{H}_B = -\left(\boldsymbol{\mu}_L + \boldsymbol{\mu}_s\right)\cdot\mathbf{B} = \frac{\mu_B B}{\hbar}(L_z + 2S_z) = \frac{\mu_B B}{\hbar}(J_z + S_z)$ 视作对旋–轨耦合态 $|n,l,j,m_j\rangle$ 的微扰。</p>
<p>在耦合子空间内由投影定理计算期望值 $\langle J_z + S_z\rangle = g_J\, m_j\hbar$，得到<strong>反常塞曼能级分裂</strong>与<strong>朗德（Landé）$g_J$ 因子</strong>：</p>
<div class="doc-eq">$$\Delta E_B = g_J\,m_j\,\mu_B B,\qquad g_J = 1 + \frac{j(j+1) + s(s+1) - l(l+1)}{2j(j+1)}$$</div>
<p>因不同精细能级 $(l,j)$ 对应的 $g_J$ 值各不相同（如 $^2S_{1/2}$ 的 $g_J=2$，$^{2}P_{1/2}$ 的 $g_J=\frac{2}{3}$，$^{2}P_{3/2}$ 的 $g_J=\frac{4}{3}$），跃迁谱线不再是正常塞曼的 $3$ 条，而是分裂为 $4$ 条（$D_1$ 线）与 $6$ 条（$D_2$ 线），与实验观测完全一致！</p>
"""
            },
        ],
    },
    {
        "id": "2026-11-25",
        "date": "2026-11-25",
        "ch": 7,
        "pages": 37,
        "page_range": "P364–P400",
        "title": "第 7 章：非简并定态微扰论、极化率与平面转子",
        "tag": "非简并微扰 · 二级修正 · 极化率",
        "lead": "建立定态非简并微扰论的幂级数展开，推导一级、二级能量修正与一级波函数修正，明确微扰适用判据，并完整演示外电场中谐振子/原子极化率与平面转子两个经典算例。",
        "labs": [
            ("两能级与能级排斥实验", "../../modules/perturbation/index.html"),
            ("回到第 7 章 · 近似方法", "../../chapters/07-perturbation/index.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P364–P375",
                "title": "非简并微扰论的一般展开与各级修正公式",
                "body": r"""
<p>除氢原子、谐振子、方势阱等少数理想模型外，绝大多数真实量子体系的定态方程都无法解析求解。若哈密顿量可拆分为精确可解部分 $\hat{H}_0$ 与小微扰 $\lambda\hat{H}'$（$|\lambda|\ll 1$）：</p>
<div class="doc-eq">$$\hat{H} = \hat{H}_0 + \lambda\hat{H}',\qquad \hat{H}_0|\psi_k^{(0)}\rangle = E_k^{(0)}|\psi_k^{(0)}\rangle$$</div>
<p>假设第 $k$ 能级 $E_k^{(0)}$ 非简并，把精确能级与态矢按 $\lambda$ 展开：$E_k = E_k^{(0)} + \lambda E_k^{(1)} + \lambda^2 E_k^{(2)} + \cdots$，$|\psi_k\rangle = |\psi_k^{(0)}\rangle + \lambda|\psi_k^{(1)}\rangle + \lambda^2|\psi_k^{(2)}\rangle + \cdots$。代入 $\hat{H}|\psi_k\rangle = E_k|\psi_k\rangle$ 并逐阶比较 $\lambda$ 的同次幂系数：</p>
<ul>
  <li><strong>$\lambda^1$ 阶方程：</strong>$(\hat{H}_0 - E_k^{(0)})|\psi_k^{(1)}\rangle = (E_k^{(1)} - \hat{H}')|\psi_k^{(0)}\rangle$。左乘 $\langle\psi_k^{(0)}|$ 立即消去左边，得一级能量修正；左乘 $\langle\psi_m^{(0)}|$（$m\neq k$）得一级波函数展开系数。</li>
  <li><strong>$\lambda^2$ 阶方程：</strong>$(\hat{H}_0 - E_k^{(0)})|\psi_k^{(2)}\rangle = (E_k^{(1)}-\hat{H}')|\psi_k^{(1)}\rangle + E_k^{(2)}|\psi_k^{(0)}\rangle$。左乘 $\langle\psi_k^{(0)}|$ 即得二级能量修正。</li>
</ul>
<div class="doc-result">
  <span class="lbl">非简并微扰论核心公式（令 λ = 1，记 H′ₘₖ = ⟨ψₘ⁽⁰⁾|H′|ψₖ⁽⁰⁾⟩）</span>
  $$E_k^{(1)} = H'_{kk} = \langle\psi_k^{(0)}|\hat{H}'|\psi_k^{(0)}\rangle$$
  $$|\psi_k^{(1)}\rangle = \sum_{m\neq k}\frac{H'_{mk}}{E_k^{(0)} - E_m^{(0)}}|\psi_m^{(0)}\rangle,\qquad E_k^{(2)} = \sum_{m\neq k}\frac{|H'_{mk}|^2}{E_k^{(0)} - E_m^{(0)}}$$
</div>
"""
            },
            {
                "id": "s2",
                "page": "P376–P382",
                "title": "微扰适用条件与基态二级修正恒负性",
                "body": r"""
<p>为保证级数收敛（一级波函数修正远小于零级态），非简并微扰的适用判据是微扰非对角矩阵元远小于相应能级差：</p>
<div class="doc-eq">$$\left|\frac{H'_{mk}}{E_k^{(0)} - E_m^{(0)}}\right| \ll 1 \qquad (m\neq k)$$</div>
<p><strong>两条重要物理推论：</strong></p>
<ol>
  <li><strong>基态二级修正恒为负（$E_0^{(2)} \le 0$）：</strong>对基态 $k=0$，所有激发态满足 $E_0^{(0)} - E_m^{(0)} < 0$，分子 $|H'_{m0}|^2\ge 0$，故二阶微扰总是压低基态能量。</li>
  <li><strong>能级排斥现象：</strong>若两能级靠近，耦合 $H'_{mk}$ 会把较高的能级往上推、把较低的能级往下压；一旦两能级严格简并或近简并，分母趋零导致公式发散，必须改用简并微扰论。</li>
</ol>
"""
            },
            {
                "id": "s3",
                "page": "P383–P400",
                "title": "典型应用：外电场中的带电谐振子、极化率与平面转子",
                "body": r"""
<p><strong>算例 1：均匀弱电场 $\mathcal{E}$ 中的一维带电谐振子（$\hat{H}' = -q\mathcal{E}x$）：</strong></p>
<ul>
  <li>因 $x$ 为奇宇称算符，对角元 $x_{nn}=0 \implies E_n^{(1)}=0$。</li>
  <li>唯一非零矩阵元发生在 $m=n\pm 1$：$\langle n+1|x|n\rangle = \sqrt{\frac{(n+1)\hbar}{2m\omega}}$，$\langle n-1|x|n\rangle = \sqrt{\frac{n\hbar}{2m\omega}}$。代入二级公式正负两项合并：
    <div class="doc-eq">$$E_n^{(2)} = \frac{q^2\mathcal{E}^2}{2m\omega^2}\left[n - (n+1)\right] = -\frac{q^2\mathcal{E}^2}{2m\omega^2}$$</div>
    有趣的是，这与直接配方 $\frac{1}{2}m\omega^2(x - \frac{q\mathcal{E}}{m\omega^2})^2 - \frac{q^2\mathcal{E}^2}{2m\omega^2}$ 得到的<strong>精确解完全一致</strong>（三阶及以上修正全为零），由此读出电极化率 $\alpha = \frac{q^2}{m\omega^2}$。
  </li>
</ul>
<p><strong>算例 2：外电场中的平面转子（$\hat{H}_0 = -\frac{\hbar^2}{2I}\frac{\mathrm{d}^2}{\mathrm{d}\varphi^2}$，$\hat{H}' = -p_0\mathcal{E}\cos\varphi$）：</strong></p>
<p>零级本征态 $\psi_m^{(0)}=\frac{1}{\sqrt{2\pi}}e^{im\varphi}$，$E_m^{(0)}=\frac{m^2\hbar^2}{2I}$。利用 $\cos\varphi=\frac{1}{2}(e^{i\varphi}+e^{-i\varphi})$，仅 $\Delta m = \pm 1$ 有非零矩阵元 $-\frac{1}{2}p_0\mathcal{E}$。对非简并基态 $m=0$，$E_0^{(1)}=0$，二级能量修正为 $E_0^{(2)} = -\frac{I p_0^2\mathcal{E}^2}{\hbar^2}$（极化率 $\alpha = \frac{2I p_0^2}{\hbar^2}$）；而对 $|m|\ge 1$ 的二重简并激发态（$\pm m$），二级微扰在 $m=\pm 1$ 处还会通过中间态 $m=0$ 解除简并。</p>
"""
            },
        ],
    },
    {
        "id": "2026-11-30",
        "date": "2026-11-30",
        "ch": 7,
        "pages": 34,
        "page_range": "P401–P435",
        "title": "简并态微扰论与氢原子 n = 2 的 Stark 效应",
        "tag": "简并微扰 · 久期方程 · Stark 效应",
        "lead": "解决简并子空间内非简并微扰分母发散的难题：建立久期方程与“好零级基”的构造方法，并完整计算氢原子基态与 $n=2$ 四重简并态在外静电场中的线性 Stark 分裂。",
        "labs": [
            ("两能级避免交叉与久期方程", "../../modules/perturbation/index.html"),
            ("氢原子能级与电子云", "../../orbitals.html"),
        ],
        "sections": [
            {
                "id": "s1",
                "page": "P401–P414",
                "title": "简并微扰论：久期方程与零级好波函数",
                "body": r"""
<p>设未微扰能级 $E_k^{(0)}$ 是 $f$ 重简并的，对应一组正交归一零级基 $\{|k\nu\rangle\}_{\nu=1}^f$。施加微扰 $\hat{H}'$ 后，对称性往往被部分或全部破坏，原本简并的能级分裂成若干支，而简并子空间内任意线性组合 $|\phi^{(0)}\rangle = \sum_{\nu=1}^f a_\nu |k\nu\rangle$ 都是 $\hat{H}_0$ 的本征态——微扰一旦开启，体系会从无限多种组合中“锁定”特定的几个好零级态。</p>
<p>在 $\hat{H}_0$ 表象中展开 $(\hat{H}_0 + \hat{H}')|\psi\rangle = E|\psi\rangle$，保留至一阶并在 $f$ 维简并子空间内投影，得到关于系数 $a_\nu$ 的线性齐次方程组：</p>
<div class="doc-eq">$$\sum_{\nu=1}^f \left(H'_{\mu\nu} - E^{(1)}\delta_{\mu\nu}\right) a_\nu = 0 \qquad (\mu = 1,2,\dots,f)$$</div>
<div class="doc-result">
  <span class="lbl">简并微扰核心：久期方程（Secular Equation）</span>
  非零解存在条件给出 $f$ 次代数方程：
  $$\det\left|H'_{\mu\nu} - E^{(1)}\delta_{\mu\nu}\right| = 0$$
  解出的 $f$ 个实根 $E^{(1)}_1,\dots,E^{(1)}_f$ 即为<strong>一级能量修正</strong>；将各根代回方程组解出的本征矢 $(a_1,\dots,a_f)$ 给出对应的<strong>好零级波函数</strong>。若初选基矢已使微扰矩阵 $H'_{\mu\nu}$ 在子空间内对角，则对角元就是一级能量修正！
</div>
"""
            },
            {
                "id": "s2",
                "page": "P415–P435",
                "title": "氢原子 Stark 效应：基态与 n = 2 四重简并态的完整计算",
                "body": r"""
<p>将氢原子置于沿 $z$ 方向的均匀弱静电场 $\mathcal{E}$ 中，微扰哈密顿量为 $\hat{H}' = e\mathcal{E}z = e\mathcal{E}r\cos\theta$。</p>
<p><strong>1. 基态 $n=1$（非简并，无一级 Stark 效应）：</strong>因 $\psi_{100}$ 具有确定偶宇称，而 $z$ 为奇宇称算符，积分奇函数对称区间为零：$E_1^{(1)} = e\mathcal{E}\langle 100|z|100\rangle = 0$。氢原子基态没有固有电偶极矩，只存在正比于 $\mathcal{E}^2$ 的二级 Stark 效应。</p>
<p><strong>2. 第一激发态 $n=2$（四重简并：$\psi_{200}, \psi_{210}, \psi_{211}, \psi_{21,-1}$）：</strong>需在 4 维简并子空间内构造 $4\times 4$ 微扰矩阵 $H'_{\mu\nu} = e\mathcal{E}\langle 2l'm'|z|2lm\rangle$。应用两条<strong>选择定则</strong>大大简化计算：</p>
<ul>
  <li><strong>$m$ 选择定则（$\Delta m = 0$）：</strong>因 $[\hat{L}_z, z]=0$，只有 $m'=m$ 的矩阵元可能非零。</li>
  <li><strong>宇称选择定则（$\Delta l = \pm 1$）：</strong>$z$ 为奇宇称，故同宇称态间矩阵元为零（所有对角元为零，只有 $2s$ 与 $2p_0$ 之间有耦合！）。</li>
</ul>
<p>直接计算唯一独立的非零矩阵元：</p>
<div class="doc-eq">$$\langle 200|e\mathcal{E}z|210\rangle = \langle 210|e\mathcal{E}z|200\rangle = -3e\mathcal{E}a_0$$</div>
<p>于是 $4\times 4$ 久期行列式立刻分块对角化：</p>
<div class="doc-eq">$$\begin{vmatrix} -E^{(1)} & -3e\mathcal{E}a_0 & 0 & 0 \\ -3e\mathcal{E}a_0 & -E^{(1)} & 0 & 0 \\ 0 & 0 & -E^{(1)} & 0 \\ 0 & 0 & 0 & -E^{(1)} \end{vmatrix} = 0$$</div>
<div class="doc-result">
  <span class="lbl">氢原子 n = 2 线性 Stark 效应结果（P430–P435）</span>
  四条一级能量修正与对应好零级波函数为：
  $$E^{(1)} = +3e\mathcal{E}a_0:\;\phi_1^{(0)} = \frac{1}{\sqrt{2}}(\psi_{200} - \psi_{210});\qquad E^{(1)} = -3e\mathcal{E}a_0:\;\phi_2^{(0)} = \frac{1}{\sqrt{2}}(\psi_{200} + \psi_{210});$$
  $$E^{(1)} = 0\;(\text{仍二重简并}):\;\psi_{211},\;\psi_{21,-1}.$$
</div>
<p><strong>物理意义：</strong>$\psi_{200}\pm\psi_{210}$ 混合了偶宇称 $2s$ 与奇宇称 $2p_0$，打破了关于 $xy$ 平面的反射对称性，使电子云重心偏向 $+z$ 或 $-z$ 一侧，从而产生<strong>永久感应电偶极矩 $\mp 3ea_0$</strong>，引起与电场强度 $\mathcal{E}$ 成正比的线性 Stark 分裂；原单一能级裂为 $3$ 条（中间仍二重简并）。</p>
"""
            },
        ],
    },
]

# 习题讲义：依据《习题讲义-薛定谔方程专题.pdf》（共 8 页）完整转录为网页版
EXERCISE_SCHRODINGER = {
    "id": "exercises-schrodinger",
    "date": "习题专题",
    "ch": 3,
    "pages": 8,
    "page_range": "P1–P8",
    "title": "薛定谔方程专题习题讲义：归一化、正交完备性与几率流密度",
    "tag": "习题讲义 · 完整解答与点评",
    "lead": "配合薛定谔方程一章教学进度编写的完整习题讲义：包含波函数归一化、正交性与完备性、一维与球坐标几率流密度四道核心大题，以及有限深方势阱、无限深方势阱叠加演化与氢原子基态期望值补充习题。",
    "pdf_file": "习题讲义-薛定谔方程专题.pdf",
    "labs": [
        ("无限深方势阱实验", "../../modules/well/index.html"),
        ("波函数归一化与叠加", "../../chapters/02-wavefunction/index.html#lab-superposition"),
    ],
    "sections": [
        {
            "id": "ex1",
            "page": "P1–P2",
            "title": "习题一 · 波函数的归一化与最概然位置",
            "body": r"""
<p><strong>题目：</strong>一维运动的粒子处于状态</p>
<div class="doc-eq">$$\psi(x) = A x e^{-\lambda x}\;(x\ge 0),\qquad \psi(x) = 0\;(x<0)$$</div>
<p>其中 $\lambda>0$ 为实常数。（1）求归一化常数 $A$；（2）求粒子位置概率分布最大的位置 $x_{\max}$；（3）求粒子出现在区间 $[0, 1/\lambda]$ 内的概率。</p>
<h3>解答</h3>
<p><strong>（1）归一化常数：</strong>由统计诠释 $\int_{-\infty}^\infty |\psi(x)|^2\,\mathrm{d}x = 1$，积分区间缩为 $[0,\infty)$：</p>
<div class="doc-eq">$$1 = |A|^2 \int_0^\infty x^2 e^{-2\lambda x}\,\mathrm{d}x$$</div>
<p>利用 $\Gamma$ 函数积分公式 $\int_0^\infty x^n e^{-\alpha x}\,\mathrm{d}x = \dfrac{n!}{\alpha^{n+1}}$（$\alpha>0$），取 $n=2,\alpha=2\lambda$，得 $\int_0^\infty x^2 e^{-2\lambda x}\,\mathrm{d}x = \dfrac{2!}{(2\lambda)^3} = \dfrac{1}{4\lambda^3}$。故 $1 = \dfrac{|A|^2}{4\lambda^3}$，取 $A$ 为正实数：</p>
<div class="doc-result"><span class="lbl">第（1）问结果</span>$$A = 2\lambda^{3/2}$$</div>
<p><strong>（2）最概然位置：</strong>位置概率密度为 $\rho(x) = |\psi(x)|^2 = 4\lambda^3 x^2 e^{-2\lambda x}$。令一阶导数为零：</p>
<div class="doc-eq">$$\frac{\mathrm{d}\rho}{\mathrm{d}x} = 4\lambda^3 e^{-2\lambda x}(2x - 2\lambda x^2) = 0 \implies x = 0 \;\text{或}\; x = \frac{1}{\lambda}$$</div>
<p>因 $\rho(0)=0$ 为边界极小值，且 $x\to\infty$ 时 $\rho\to 0$，故最大值位于 $x_{\max} = \dfrac{1}{\lambda}$。</p>
<p><strong>（3）区间概率：</strong>作变量代换 $y = 2\lambda x$（$y:0\to 2$，$x^2\mathrm{d}x = \frac{y^2\mathrm{d}y}{8\lambda^3}$）：</p>
<div class="doc-eq">$$P = \int_0^{1/\lambda} |\psi(x)|^2\,\mathrm{d}x = \frac{1}{2}\int_0^2 y^2 e^{-y}\,\mathrm{d}y = \frac{1}{2}\Big[-e^{-y}(y^2+2y+2)\Big]_0^2 = 1 - 5e^{-2} \approx 0.323$$</div>
<div class="doc-think"><strong>点评：</strong>第（1）问的关键是 $\Gamma$ 型积分的运用；第（2）问强调是<strong>概率密度 $|\psi|^2$</strong> 而非波函数本身取极值；第（3）问结果约 $32.3\%$，与最概然位置恰为区间右端点的设计互为印证。</div>
"""
        },
        {
            "id": "ex2",
            "page": "P2–P3",
            "title": "习题二 · 波函数的正交性与完备性",
            "body": r"""
<p><strong>题目：</strong>已知一维无限深方势阱（$0 < x < a$）中粒子的定态波函数为 $\psi_n(x) = \sqrt{\dfrac{2}{a}}\sin\dfrac{n\pi x}{a}$（$n=1,2,3,\dots$）。（1）证明 $m\neq n$ 时 $\psi_m$ 与 $\psi_n$ 正交；（2）验证 $\psi_n$ 已归一化；（3）设 $t=0$ 时粒子处于 $\Psi(x,0) = \dfrac{1}{\sqrt{2}}[\psi_1(x)+\psi_2(x)]$，写出 $t > 0$ 时刻的波函数，并验证其始终满足归一化。</p>
<h3>解答</h3>
<p><strong>（1）正交性：</strong>利用积化和差公式 $\sin\alpha\sin\beta = \frac{1}{2}[\cos(\alpha-\beta)-\cos(\alpha+\beta)]$：</p>
<div class="doc-eq">$$\int_0^a \psi_m^*\psi_n\,\mathrm{d}x = \frac{1}{a}\int_0^a \left[\cos\frac{(m-n)\pi x}{a} - \cos\frac{(m+n)\pi x}{a}\right]\mathrm{d}x = 0 \qquad (m\neq n)$$</div>
<p>（因为对任意非零整数 $k$，有 $\int_0^a \cos\frac{k\pi x}{a}\,\mathrm{d}x = \frac{a}{k\pi}\sin(k\pi) = 0$。）</p>
<p><strong>（2）归一化：</strong>取 $m=n$，用半角公式 $\sin^2\theta = \frac{1-\cos 2\theta}{2}$：</p>
<div class="doc-eq">$$\int_0^a |\psi_n|^2\,\mathrm{d}x = \frac{2}{a}\int_0^a \sin^2\frac{n\pi x}{a}\,\mathrm{d}x = \frac{2}{a}\cdot\frac{a}{2} - \frac{1}{a}\underbrace{\int_0^a \cos\frac{2n\pi x}{a}\,\mathrm{d}x}_{=0} = 1$$</div>
<p>综合（1）（2）即得正交归一关系 $\int_0^a \psi_m^*(x)\psi_n(x)\,\mathrm{d}x = \delta_{mn}$。</p>
<p><strong>（3）含时演化与归一化保持：</strong>能级 $E_n = \dfrac{n^2\pi^2\hbar^2}{2ma^2}$（$E_2=4E_1$）。由含时薛定谔方程的线性性，每个定态分量独立乘以相位因子 $e^{-iE_n t/\hbar}$：</p>
<div class="doc-eq">$$\Psi(x,t) = \frac{1}{\sqrt{2}}\left[\psi_1(x)e^{-iE_1 t/\hbar} + \psi_2(x)e^{-iE_2 t/\hbar}\right]$$</div>
<p>计算 $|\Psi(x,t)|^2 = \frac{1}{2}|\psi_1|^2 + \frac{1}{2}|\psi_2|^2 + \operatorname{Re}\!\left[\psi_1^*\psi_2 e^{i(E_1-E_2)t/\hbar}\right]$，在 $[0,a]$ 上积分时，前两项各贡献 $\frac{1}{2}$，交叉项空间积分 $\int_0^a\psi_1^*\psi_2\,\mathrm{d}x=0$ 由正交性保证恒为零，故 $\int_0^a|\Psi(x,t)|^2\,\mathrm{d}x = 1\;(\forall t)$。</p>
<div class="doc-think"><strong>点评：</strong>任意物理允许的初态均可按完备系展开为 $\Psi(x,0)=\sum_n c_n\psi_n(x)$，其中 $c_n=\langle\psi_n|\Psi(0)\rangle$；尽管叠加态相位随时间演化，正交性保证总几率恒为 $\sum_n |c_n|^2=1$。</div>
"""
        },
        {
            "id": "ex3",
            "page": "P4",
            "title": "习题三 · 一维几率流密度",
            "body": r"""
<p><strong>题目：</strong>已知一维自由粒子波函数为 $\Psi(x,t) = A e^{i(kx-\omega t)} + B e^{-i(kx+\omega t)}$（$k,\omega>0$），第一项为右行波，第二项为左行波。（1）写出几率流密度一般式并计算 $J(x,t)$；（2）讨论是否含干涉项、是否随时间变化并说明物理意义；（3）对纯右行波（$B=0$）与经典公式 $J=\rho v$ 对比。</p>
<h3>解答</h3>
<p><strong>（1）计算：</strong>一维几率流密度定义为 $J(x,t) = \dfrac{\hbar}{2mi}\left(\Psi^*\dfrac{\partial\Psi}{\partial x} - \Psi\dfrac{\partial\Psi^*}{\partial x}\right) = \dfrac{\hbar}{m}\operatorname{Im}\!\left[\Psi^*\dfrac{\partial\Psi}{\partial x}\right]$。求导 $\dfrac{\partial\Psi}{\partial x} = ikA e^{i(kx-\omega t)} - ikB e^{-i(kx+\omega t)}$，展开 $\Psi^*\dfrac{\partial\Psi}{\partial x}$ 共四项，其中两交叉项 $-ikA^*B e^{-2ikx}$ 与 $ikAB^* e^{2ikx}$ 互为共轭，虚部恰好抵消！从而得：</p>
<div class="doc-result"><span class="lbl">一维叠加平面波几率流</span>$$J = \frac{\hbar k}{m}\left(|A|^2 - |B|^2\right)$$</div>
<p><strong>（2）物理讨论：</strong>交叉干涉项虽然在几率密度 $\rho=|A|^2+|B|^2+2\operatorname{Re}[A^*B e^{-2ikx}]$ 中产生空间驻波条纹，但驻波不传递净几率流，故对 $J$ 无贡献。$J$ 是右行流 $+\frac{\hbar k}{m}|A|^2$ 与左行流 $-\frac{\hbar k}{m}|B|^2$ 的代数和，这正是散射问题中定义透射/反射系数的基础。</p>
<p><strong>（3）纯右行波：</strong>令 $B=0$，得 $J = \dfrac{\hbar k}{m}|A|^2 = \rho v$（$\rho=|A|^2, v=p/m=\hbar k/m$），与经典流体力学“流密度 = 密度 × 速度”完全一致。同时满足定域守恒连续性方程 $\dfrac{\partial\rho}{\partial t} + \dfrac{\partial J}{\partial x} = 0$。</p>
"""
        },
        {
            "id": "ex4",
            "page": "P5–P6",
            "title": "习题四 · 球坐标系中的几率流密度",
            "body": r"""
<p><strong>题目：</strong>由 $\mathbf{J}=\dfrac{\hbar}{2mi}(\Psi^*\nabla\Psi-\Psi\nabla\Psi^*)$ 与球坐标梯度算符：（1）导出 $J_r, J_\theta, J_\varphi$；（2）分别计算以下三态的几率流并解释物理意义：(a) 出射球面波 $\Psi_a=\dfrac{A}{r}e^{i(kr-\omega t)}$；(b) 球对称实波函数 $\Psi_b=Ae^{-r/a}$；(c) 含方位角相位态 $\Psi_c = B r\sin\theta\,e^{-r/2a}e^{i\varphi}$。</p>
<h3>解答</h3>
<p><strong>（1）球坐标分量（切记度规因子 $\frac{1}{r}$ 与 $\frac{1}{r\sin\theta}$！）：</strong></p>
<div class="doc-eq">$$J_r = \frac{\hbar}{2mi}\left(\Psi^*\frac{\partial\Psi}{\partial r}-\Psi\frac{\partial\Psi^*}{\partial r}\right),\quad J_\theta = \frac{\hbar}{2mir}\left(\Psi^*\frac{\partial\Psi}{\partial\theta}-\Psi\frac{\partial\Psi^*}{\partial\theta}\right),\quad J_\varphi = \frac{\hbar}{2mir\sin\theta}\left(\Psi^*\frac{\partial\Psi}{\partial\varphi}-\Psi\frac{\partial\Psi^*}{\partial\varphi}\right)$$</div>
<p><strong>（2）三例计算与物理图像：</strong></p>
<ul>
  <li><strong>(a) 出射球面波：</strong>$J_\theta=J_\varphi=0$，$\Psi_a^*\frac{\partial\Psi_a}{\partial r} = |\Psi_a|^2\left(ik-\frac{1}{r}\right)$，实部 $-\frac{1}{r}|\Psi_a|^2$ 对虚部无贡献，故
    <div class="doc-eq">$$J_r = \frac{\hbar k}{m}\frac{|A|^2}{r^2},\qquad \oint \mathbf{J}\cdot\mathrm{d}\mathbf{a} = 4\pi r^2 J_r = \frac{4\pi\hbar k |A|^2}{m}\;\text{（与 }r\text{ 无关，体现源点外流守恒）}$$</div>
  </li>
  <li><strong>(b) 球对称实波函数：</strong>$\Psi_b$ 为实函数，虚部恒为零，故 $\mathbf{J}=\mathbf{0}$（束缚定态驻波无净流）。</li>
  <li><strong>(c) 含 $e^{i\varphi}$ 相位态：</strong>$J_r=J_\theta=0$，$\frac{\partial\Psi_c}{\partial\varphi}=i\Psi_c$，故
    <div class="doc-eq">$$J_\varphi = \frac{\hbar|\Psi_c|^2}{mr\sin\theta} = \frac{\hbar|B|^2}{m}\,r\sin\theta\,e^{-r/a}$$</div>
    方向沿 $\mathbf{e}_\varphi$ 绕 $z$ 轴环流——这正是 $Y_l^m\propto e^{im\varphi}$ 态轨道环电流与轨道磁矩的微观起源！
  </li>
</ul>
<div class="doc-think"><strong>核心规律总结（P6）：</strong>几率流的方向由波函数的<strong>相位梯度</strong>决定：写 $\Psi=\sqrt{\rho}\,e^{iS/\hbar}$，则 $\mathbf{J}=\frac{\rho}{m}\nabla S$。</div>
"""
        },
        {
            "id": "ex5",
            "page": "P7–P8",
            "title": "补充习题（12–13 题及氢原子基态期望值）",
            "body": r"""
<p><strong>补充题 12（有限深方势阱唯一束缚态条件，P7）：</strong>质量为 $\mu$ 的粒子在对称方势阱 $V(x)=-V_0\;(|x| < a)$、$V(x)=0\;(|x| > a)$ 中运动，求存在且仅存在一个束缚态的条件。</p>
<p><strong>解：</strong>令 $\alpha=\sqrt{2\mu(E+V_0)}/\hbar$，$\beta=\sqrt{-2\mu E}/\hbar$，则 $\alpha^2+\beta^2=2\mu V_0/\hbar^2$。偶宇称与奇宇称束缚条件分别为 $\beta=\alpha\tan(\alpha a)$ 与 $\beta=-\alpha\cot(\alpha a)$。最低奇宇称束缚态在 $E\to 0^-$ 处刚出现时需 $\alpha a = \pi/2$，故仅有一个（偶宇称）束缚态的充要条件为：</p>
<div class="doc-eq">$$\frac{\sqrt{2\mu V_0}}{\hbar}a < \frac{\pi}{2} \iff V_0 a^2 < \frac{\pi^2\hbar^2}{8\mu}$$</div>
<p><strong>补充题 13（无限深方势阱叠加态含时演化，P7）：</strong>粒子在 $[0,a]$ 无限深方势阱中，$t=0$ 时归一化波函数 $\psi(x,0) = \sqrt{\dfrac{8}{5a}}\left(1+\cos\dfrac{\pi x}{a}\right)\sin\dfrac{\pi x}{a}$。求：（1）$\psi(x,t)$；（2）平均能量 $\langle E\rangle$；（3）$t$ 时刻粒子位于 $[0,a/2]$ 的几率。</p>
<p><strong>解：</strong>利用倍角公式 $\left(1+\cos\frac{\pi x}{a}\right)\sin\frac{\pi x}{a} = \sin\frac{\pi x}{a} + \frac{1}{2}\sin\frac{2\pi x}{a}$，读出展开系数 $c_1=\sqrt{4/5}$，$c_2=\sqrt{1/5}$：</p>
<div class="doc-eq">$$(1)\;\psi(x,t) = \sqrt{\frac{4}{5}}e^{-iE_1 t/\hbar}\phi_1(x) + \sqrt{\frac{1}{5}}e^{-iE_2 t/\hbar}\phi_2(x),\qquad (2)\;\langle E\rangle = \frac{4}{5}E_1 + \frac{1}{5}E_2 = \frac{4\pi^2\hbar^2}{5\mu a^2}$$</div>
<div class="doc-eq">$$(3)\;P_{0\le x\le a/2}(t) = \frac{1}{2} + \frac{16}{15\pi}\cos\frac{(E_2-E_1)t}{\hbar} = \frac{1}{2} + \frac{16}{15\pi}\cos\left(\frac{3\pi^2\hbar}{2\mu a^2}t\right)$$</div>
<p><strong>补充题（氢原子基态期望值，P8）：</strong>已知 $\psi_{100}=\dfrac{1}{\sqrt{\pi a_0^3}}e^{-r/a_0}$（$a_0=\hbar^2/\mu e^2$），求：（1）最概然半径 $r_{\mathrm{mp}}$；（2）$\langle r\rangle$；（3）势能平均值 $\langle V\rangle$；（4）动能平均值 $\langle T\rangle$。</p>
<p><strong>解：</strong>（1）由 $\frac{\mathrm{d}}{\mathrm{d}r}(r^2 e^{-2r/a_0})=0$ 得 $r_{\mathrm{mp}} = a_0$；（2）$\langle r\rangle = \frac{4}{a_0^3}\int_0^\infty r^3 e^{-2r/a_0}\,\mathrm{d}r = \dfrac{3}{2}a_0$；（3）$\langle V\rangle = -\frac{4e^2}{a_0^3}\int_0^\infty r e^{-2r/a_0}\,\mathrm{d}r = -\dfrac{e^2}{a_0} = 2E_1 = -27.2\,\mathrm{eV}$；（4）由位力定理或能量守恒 $\langle T\rangle = E_1 - \langle V\rangle = +\dfrac{e^2}{2a_0} = -E_1 = +13.6\,\mathrm{eV}$。</p>
"""
        },
    ],
}

STAGE_TESTS = [
    {
        "id": "test-1",
        "title": "阶段测试一 · 解答图版（网页阅览版）",
        "short": "阶段测试一 · 答案",
        "ch": 2,
        "color": "#ffd27a",
        "pages": 20,
        "scan_dir": "scans/test-1",
        "pdf_file": "阶段测试-1-答案.pdf",
        "lead": "覆盖第 1–2 章（量子力学诞生、波函数归一化、势场反推、期望值计算与薛定谔方程基础），收录原版手写解答与批改批注共 20 页，支持逐页/连续阅览、键盘翻页与柔光护眼模式。",
        "topics": [
            "波函数归一化常数求解（多项式型与指数衰减型）",
            "由定态波函数反推粒子能级与势能函数 V(x)",
            "位置平均值 ⟨x⟩、⟨x²⟩ 与涨落 Δx 计算",
            "波函数连续性条件与一维定态基础计算题",
        ],
    },
    {
        "id": "test-2",
        "title": "阶段测试二 · 解答图版（网页阅览版）",
        "short": "阶段测试二 · 答案",
        "ch": 4,
        "color": "#b79bff",
        "pages": 16,
        "scan_dir": "scans/test-2",
        "pdf_file": "阶段测试-2-答案.pdf",
        "lead": "覆盖第 3–4 章（一维定态势阱与势垒、力学量算符、对易关系、厄米性与不确定度关系），收录原版解答图版共 16 页。",
        "topics": [
            "一维方势阱、方势垒与 δ 势边界条件匹配",
            "算符对易关系、厄米性验证与本征值求解",
            "共同本征函数、守恒量与不确定度关系证明",
            "态叠加展开与力学量测量概率计算",
        ],
    },
    {
        "id": "test-3",
        "title": "阶段测试三 · 解答图版（网页阅览版）",
        "short": "阶段测试三 · 答案",
        "ch": 8,
        "color": "#ff9fc4",
        "pages": 14,
        "scan_dir": "scans/test-3",
        "pdf_file": "阶段测试-3-答案.pdf",
        "lead": "覆盖第 5–8 章（三维中心力场与氢原子、表象变换、微扰论与电子自旋角动量耦合），收录原版解答图版共 14 页。",
        "topics": [
            "氢原子径向波函数、角动量本征值与光谱跃迁",
            "泡利矩阵运算、自旋投影概率与角动量耦合",
            "非简并微扰一级/二级修正与简并微扰久期方程",
            "Stark 效应与自旋–轨道耦合能级分裂",
        ],
    },
]
