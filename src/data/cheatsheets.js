/**
 * 13-Chapter Discrete Mathematics Formula & Pitfall Cheatsheets.
 * Complemented at runtime by the 5 parsed conceptual Appendices from the source Markdown files.
 */

export const CHEATSHEETS = [
  {
    chapterId: 'ch01',
    title: '01 · 邏輯與量詞',
    formulas: [
      { name: '蘊含與等價化簡', tex: '\\begin{aligned} p \\to q &\\equiv \\sim p \\lor q \\\\ \\sim(p \\to q) &\\equiv p \\land \\sim q \\end{aligned}' },
      { name: 'De Morgan 與量詞否定', tex: '\\begin{aligned} \\sim(\\forall x\\, P(x)) &\\equiv \\exists x\\, \\sim P(x) \\\\ \\sim(\\exists x\\, P(x)) &\\equiv \\forall x\\, \\sim P(x) \\end{aligned}' },
      { name: '量詞消去安全順序（紅字重點）', tex: '\\text{先執行 EI 抓全新 } c \\;\\longrightarrow\\; \\text{再執行 UI 代入同 } c' },
    ],
  },
  {
    chapterId: 'ch02',
    title: '02 · 集合與排容原理',
    formulas: [
      { name: '冪集合與奇偶子集對稱', tex: '\\begin{aligned} |\\mathcal{P}(A)| &= 2^n \\\\ \\sum_{k\\text{ even}} \\binom{n}{k} &= \\sum_{k\\text{ odd}} \\binom{n}{k} = 2^{n-1} \\; (n \\ge 1) \\end{aligned}' },
      { name: '錯排數 Derangement', tex: 'D_n = n! \\sum_{k=0}^{n} \\frac{(-1)^k}{k!} = (n-1)(D_{n-1} + D_{n-2})' },
      { name: '車多項式禁位配對', tex: '\\begin{aligned} \\text{Valid} &= \\sum_{k=0}^{n} (-1)^k r_k (n-k)! \\\\ R(C_1 \\cup C_2, x) &= R(C_1, x) R(C_2, x) \\end{aligned}' },
    ],
  },
  {
    chapterId: 'ch03',
    title: '03 · 函數、鴿籠與漸近成長',
    formulas: [
      { name: '函數計數（$|A| = m, |B| = n$）', tex: '\\begin{aligned} \\text{All} &= n^m \\; , \\; \\text{1-1} = P(n, m) \\\\ \\text{Onto} &= \\sum_{k=0}^{n} (-1)^k \\binom{n}{k}(n-k)^m = n!\\, S(m, n) \\end{aligned}' },
      { name: '廣義鴿籠下界', tex: '\\begin{aligned} \\text{Max Box} &\\ge \\lceil N / k \\rceil \\\\ \\text{保證 } m \\text{ 隻同籠需 } N &= k(m-1) + 1 \\end{aligned}' },
      { name: '多項式界定與超多項式分界', tex: '\\log n \\ll n^k \\ll n^{\\log n} \\ll 2^n \\ll n! \\ll n^n' },
    ],
  },
  {
    chapterId: 'ch04',
    title: '04 · 數論與數學歸納法',
    formulas: [
      { name: 'Bézout 與模乘法反元素', tex: '\\begin{aligned} \\gcd(a, m) = 1 &\\iff \\exists s, t:\\; as + mt = 1 \\\\ &\\implies a^{-1} \\equiv s \\pmod{m} \\end{aligned}' },
      { name: 'Fermat 小定理與 Euler 定理', tex: '\\begin{aligned} a^{p-1} &\\equiv 1 \\pmod{p} \\\\ a^{\\phi(m)} &\\equiv 1 \\pmod{m} \\quad (\\gcd(a,m)=1) \\end{aligned}' },
      { name: '強歸納郵票下界 (Frobenius)', tex: '\\gcd(a, b) = 1 \\implies \\text{最大不可表整數} = ab - a - b' },
    ],
  },
  {
    chapterId: 'ch05',
    title: '05 · 排列組合與 Stirling 數',
    formulas: [
      { name: '重複組合 (相同球入相異箱)', tex: 'H(n, m) = \\binom{m + n - 1}{m} = \\binom{m + n - 1}{n - 1}' },
      { name: '第二類 Stirling 數遞迴', tex: 'S(m, n) = S(m-1, n-1) + n \\cdot S(m-1, n) \\quad , \\quad B_m = \\sum_{k=1}^{m} S(m, k)' },
      { name: '不相鄰插空公式', tex: '\\text{先排 } m \\text{ 個安全元，再於 } m+1 \\text{ 空隙插入 } k \\text{ 元：} m! \\cdot P(m+1, k)' },
    ],
  },
  {
    chapterId: 'ch06',
    title: '06 · 生成函數 (OGF / EGF)',
    formulas: [
      { name: 'OGF 負二項定理', tex: '\\frac{1}{(1 - ax)^k} = \\sum_{n=0}^{\\infty} \\binom{n + k - 1}{n} a^n x^n' },
      { name: 'EGF 偶數次與奇數次因子', tex: '\\frac{e^x + e^{-x}}{2} = \\sum_{k=0}^{\\infty} \\frac{x^{2k}}{(2k)!} \\quad ; \\quad \\frac{e^x - e^{-x}}{2} = \\sum_{k=0}^{\\infty} \\frac{x^{2k+1}}{(2k+1)!}' },
      { name: 'EGF 係數讀法', tex: 'e^{kx} = \\sum_{n=0}^{\\infty} k^n \\frac{x^n}{n!} \\implies \\left[\\frac{x^n}{n!}\\right] c \\cdot e^{kx} = c \\cdot k^n' },
    ],
  },
  {
    chapterId: 'ch07',
    title: '07 · 遞迴關係',
    formulas: [
      { name: '重根特徵解結構', tex: 'r \\text{ 為 } m \\text{ 重根} \\implies a_n^{(h)} = (A_0 + A_1 n + \\dots + A_{m-1} n^{m-1}) r^n' },
      { name: '非齊次撞根補償', tex: 'f(n) = d \\cdot s^n \\text{ 且 } s \\text{ 為 } m \\text{ 重特徵根} \\implies a_n^{(p)} = C \\cdot n^m \\cdot s^n' },
      { name: '費氏數列恆等式 (p. 186)', tex: '\\sum_{i=1}^{2n} F_i F_{i-1} = F_{2n}^2 \\quad , \\quad F_n = F_{n-1} + F_{n-2}' },
    ],
  },
  {
    chapterId: 'ch08',
    title: '08 · 圖論 I (基本結構與平面圖)',
    formulas: [
      { name: '握手定理與補圖邊數', tex: '\\sum_{v \\in V} \\deg(v) = 2|E| \\quad ; \\quad |E(G)| + |E(\\overline{G})| = \\binom{n}{2}' },
      { name: '歐拉平面圖公式與上界', tex: 'v - e + r = 2 \\; ; \\; e \\le 3v - 6 \\; ; \\; \\text{無三角形：} e \\le 2v - 4' },
      { name: '連通度不等式與 $K_{m,n}$', tex: '\\kappa(G) \\le \\kappa\'(G) \\le \\delta(G) \\quad ; \\quad \\kappa\'(K_{m,n}) = \\min(m, n)' },
    ],
  },
  {
    chapterId: 'ch09',
    title: '09 · 圖論 II (歐拉、漢米頓、流)',
    formulas: [
      { name: 'Euler Circuit 充要條件', tex: '\\text{無向：全偶度點} \\quad ; \\quad \\text{有向：}\\forall v,\\; \\deg^-(v) = \\deg^+(v)' },
      { name: '著色多項式刪邊收縮定理', tex: 'P(G, k) = P(G - e, k) - P(G / e, k) \\quad , \\quad P(T_n, k) = k(k-1)^{n-1}' },
      { name: '最大流最小切集定理', tex: '\\max |f| = \\min_{(S, T)} c(S, T) = \\sum_{u \\in S, v \\in T} c(u, v)' },
    ],
  },
  {
    chapterId: 'ch10',
    title: '10 · 樹與生成樹',
    formulas: [
      { name: '樹的葉節點公式', tex: '|E| = |V| - 1 \\quad ; \\quad L = 2 + \\sum_{d \\ge 2} (d - 2) n_d' },
      { name: '滿 m 元樹三量關係', tex: 'n = mi + 1 \\quad ; \\quad n = i + l \\quad ; \\quad l = (m - 1)i + 1' },
      { name: 'Cayley 標號樹公式', tex: 'n \\text{ 個相異標號頂點之生成樹總數} = n^{n-2}' },
    ],
  },
  {
    chapterId: 'ch11',
    title: '11 · 關係、偏序與布林代數',
    formulas: [
      { name: '等價關係 vs 偏序關係', tex: '\\text{Equiv} = \\{R, S, T\\} \\; (\\text{計數 } B_n) \\quad ; \\quad \\text{Poset} = \\{R, \\text{Antisym}, T\\}' },
      { name: '整除格為布林代數充要條件', tex: '(D_n, \\mid) \\text{ 為布林代數} \\iff n \\text{ 無平方質因數 (Square-free)}' },
      { name: '布林函數總數', tex: 'n \\text{ 變數布林函數總數} = 2^{2^n} \\; ; \\; \\text{有限布林代數基數必為 } 2^k' },
    ],
  },
  {
    chapterId: 'ch12',
    title: '12 · 代數系統與群論',
    formulas: [
      { name: '有限集二元運算計數 (|A| = n)', tex: '\\text{All} = n^{n^2} \\; ; \\; \\text{Comm} = n^{\\frac{n(n+1)}{2}} \\; ; \\; \\text{With } e = n \\cdot n^{(n-1)^2}' },
      { name: 'Lagrange 定理', tex: 'H \\le G \\implies |H| \\mid |G| \\; ; \\; |G| = [G : H] \\cdot |H|' },
      { name: '群同態核定理', tex: 'f: G \\to G\' \\text{ 為 1-1} \\iff \\ker(f) = \\{e_G\\}' },
    ],
  },
  {
    chapterId: 'ch13',
    title: '13 · 有限狀態機與形式語言',
    formulas: [
      { name: 'Moore vs Mealy 輸出長度', tex: '|\\text{out}_{\\text{Moore}}| = |w| + 1 \\quad ; \\quad |\\text{out}_{\\text{Mealy}}| = |w|' },
      { name: 'Chomsky 語言包含階層', tex: '\\text{Regular (Type-3)} \\subset \\text{CFG (Type-2)} \\subset \\text{CSG (Type-1)} \\subset \\text{RE (Type-0)}' },
      { name: 'Subset Construction (NFA -> DFA)', tex: 'Q_{\\text{DFA}} \\subseteq \\mathcal{P}(Q_{\\text{NFA}}) \\quad ; \\quad F_{\\text{DFA}} = \\{S \\mid S \\cap F_{\\text{NFA}} \\ne \\emptyset\\}' },
    ],
  },
];
