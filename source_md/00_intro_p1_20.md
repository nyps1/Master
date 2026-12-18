# 離散數學筆記整理：第 1 至 20 頁藍字例題與紫字解題過程

- **來源檔案**：Google Drive `離散.pdf`（檔案 ID：`1TZGXSOoRN3U2__URZHQfscCj43jDXX31`）
- **整理範圍**：第 1 頁至第 20 頁（註：第 20 頁底部「例 8」解題過程跨頁銜接至第 21 頁頂部，本檔已標註並補錄完整結尾）
- **篩選條件**：符合「藍色字跡例題」或「藍色字跡例題編號下方含紫色字跡解題過程」之題目（不含 `類題 (基)`、`類題 (進)` 及純觀念舉例 `ex.`）
- **命中總數**：共 11 題，分布於第 5、6、11、16、18、20 頁

---

## 目錄與逐頁盤點總表

| 頁碼 | 章節／主題 | 頁內例題編號 | 字跡特徵 | 狀態 |
| :---: | :--- | :--- | :--- | :--- |
| p. 1–4 | 目錄、1-1 命題觀念、類題 | 無 | 目錄、觀念、類題 | 略過 |
| **p. 5** | **1-1 建真值表** | **例 1** | 藍字例題＋紫／藍真值表 | **收錄** |
| **p. 5** | **1-1 真值逆推** | **例題 4** | 藍字標題＋紫字解題過程 | **收錄** |
| **p. 5–6** | **1-1 永真式判斷** | **例 2 (1)–(3)** | 藍字例題與解法＋(3) 紫字化簡 | **收錄** |
| **p. 6** | **1-1 複合命題求真值指派** | **例 3** | 藍字例題與討論＋紫字代數化簡 | **收錄** |
| p. 7–10 | 1-1 類題 (基)、類題 (進) | 無 | 類題 | 略過 |
| **p. 11** | **1-1 邏輯謎題** | **例題 5** | 藍字題幹＋紫字解題過程 | **收錄** |
| **p. 11** | **1-1 邏輯謎題** | **例題 6 (1)–(3)** | 藍字例題＋藍／紅字解題過程 | **收錄** |
| p. 12–15 | 1-1 類題、1-2 觀念與類題 | 無 | 觀念、類題 | 略過 |
| **p. 16** | **1-2 邏輯等價** | **例 1 (1)–(4)** | 藍字例題＋藍／紫字化簡 | **收錄** |
| **p. 16** | **1-2 邏輯等價與永真式** | **例 3 (1)–(3)** | 藍字例題＋紫字步驟化簡與文氏圖 | **收錄** |
| **p. 16** | **1-2 邏輯化簡** | **例 2 (1)–(2)** | 藍字例題＋藍／紅字訂正解法 | **收錄** |
| p. 17 | 1-2 類題 (基)、類題 (進) | 無 | 類題 | 略過 |
| **p. 18** | **1-2 邏輯等價** | **例 4** | 藍字標題＋紅字「較少考」（無內容） | **收錄（空題）** |
| p. 19 | 1-2 邏輯蘊含觀念、類題 (進) | 無 | 觀念、類題 | 略過 |
| **p. 20** | **1-3 論證（Argument）** | **例 8** | 藍字題幹＋紫字 `<法一>`～`<法三>`（續至 p. 21 頂部） | **收錄** |

---

## 1. 第 5 頁：1-1 例 1（建真值表）

- **字跡特徵**：藍色字跡 `例 1` 與公式框選運算順序；紫色與藍色字跡完成真值表。
- **題目**：建立以下複合命題之真值表：

$$
p \leftrightarrow \bigl[(q \land r) \to \sim(p \lor r)\bigr]
$$

### 運算優先順序（原筆記 Note）
- 優先順序由高至低：$\sim$、$\land$、$\lor$、$\to$、$\leftrightarrow$。
- **永真（Tautology）**：真值表結果全為 `1`。
- **永假／矛盾（Contradiction）**：真值表結果全為 `0`。
- 本題計算步驟順序：① $p$ → ② $(q \land r)$ → ③ $\sim(p \lor r)$ → ④ $(q \land r) \to \sim(p \lor r)$ → ⑤ $p \leftrightarrow \bigl[(q \land r) \to \sim(p \lor r)\bigr]$。

### 真值表解答（藍字欄 ⑤ 為最終結果）

| $p$ | $q$ | $r$ | ① $p$ | **⑤ 最終結果（$\leftrightarrow$）** | ② $q \land r$ | ④ $(q \land r) \to \sim(p \lor r)$ | ③ $\sim(p \lor r)$ |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 0 | 0 | 0 | 0 | **0** | 0 | 1 | 1 |
| 0 | 0 | 1 | 0 | **0** | 0 | 1 | 0 |
| 0 | 1 | 0 | 0 | **0** | 0 | 1 | 1 |
| 0 | 1 | 1 | 0 | **1** | 1 | 0 | 0 |
| 1 | 0 | 0 | 1 | **1** | 0 | 1 | 0 |
| 1 | 0 | 1 | 1 | **1** | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 | **1** | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | **0** | 1 | 0 | 0 |

---

## 2. 第 5 頁：1-1 例題 4（真值逆推）

- **字跡特徵**：藍色字跡 `例題 4`；下方全為**紫色字跡解題過程**。
- **題意還原（由解題式整理）**：已知 $q = 1$，且以下複合命題為真（值為 $1$），求 $p, r, s$ 之真值：

$$
\Bigl(q \to \bigl[(\sim p \lor r) \land \sim s\bigr]\Bigr) \land \Bigl[\sim s \to (\sim r \land q)\Bigr] \equiv 1
$$

### 解題過程（紫色字跡）
- **法一**：直接建真值表。
- **法二（逆推回去）**：
  1. 整個合取式（$\land$）為 $1$，因此前後兩個括號皆須為 $1$：
     - $q \to \bigl[(\sim p \lor r) \land \sim s\bigr] = 1$
     - $\sim s \to (\sim r \land q) = 1$
  2. 因已知 $q = 1$，由第一式（前提為 $1$ 時結論必為 $1$）可得：
     $$
     (\sim p \lor r) \land \sim s = 1 \implies (\sim p \lor r) = 1 \quad \text{且} \quad \sim s = 1
     $$
     由 $\sim s = 1$ 得 **$s = 0$**。
  3. 將 $\sim s = 1$ 代入第二式 $\sim s \to (\sim r \land q) = 1$，因前提為 $1$，結論必為 $1$：
     $$
     \sim r \land q = 1
     $$
     因已知 $q = 1$，故 $\sim r = 1$，得 **$r = 0$**。
  4. 將 $r = 0$ 代回 $\sim p \lor r = 1$，得 $\sim p = 1$，因此 **$p = 0$**。
- **結論**：$p = 0$，$q = 1$，$r = 0$，$s = 0$。

---

## 3. 第 5 至 6 頁：1-1 例 2（判斷是否為永真式 Tautology）

- **字跡特徵**：藍色字跡 `例 2`（第 5 頁底部為 `(1)`，第 6 頁頂部為 `(2)`、`(3)`）；`(3)` 右側附**紫色字跡等價化簡**。

### (1) $p \to (\sim q \lor r)$（第 5 頁）
- **解法（藍色字跡，反例法）**：
  - 欲判斷是否為 tautology，檢查是否能使原式為假（`1 -> 0`）。
  - 令前提 $p = 1$，結論 $\sim q \lor r = 0$：
    - 須 $\sim q = 0$（即 $q = 1$）且 $r = 0$。
  - 存在真值指派 $(p, q, r) = (1, 1, 0)$ 使原式為 $0$。
- **結論**：**不是永真式（not tautology）**。

### (2) $\sim p \to (q \to r)$（第 6 頁）
- **解法（藍色字跡，反例法）**：
  - 假設原式為假（`1 -> 0`）：
    - 前提 $\sim p = 1 \implies p = 0$。
    - 結論 $q \to r = 0 \implies q = 1$ 且 $r = 0$。
  - 存在反例 $(p, q, r) = (0, 1, 0)$ 使原式為 $0$。
- **結論**：**不是永真式（not tautology）**。

### (3) $(p \to q) \lor (\sim p \to r)$（第 6 頁）
- **解法一（藍色字跡，反證法）**：
  - 假設原式為假（`0 v 0`），則須同時滿足 $p \to q = 0$ 且 $\sim p \to r = 0$。
  - 由 $p \to q = 0$ 得 $p = 1$（即 $\sim p = 0$）、$q = 0$。
  - 由 $\sim p \to r = 0$ 得 $\sim p = 1$、$r = 0$。
  - 出現 $\sim p = 0$ 與 $\sim p = 1$ 之**矛盾**，故無法使原式為假。
  - **結論**：**為永真式（tautology）**。
- **解法二（紫色字跡，邏輯等價化簡）**：
  $$
  \begin{aligned}
  (p \to q) \lor (\sim p \to r) &\equiv (\sim p \lor q) \lor (\sim\sim p \lor r) \\
  &\equiv (\sim p \lor q) \lor (p \lor r) \\
  &\equiv (\sim p \lor p) \lor (q \lor r) \quad (\text{交換律、結合律}) \\
  &\equiv T \lor (q \lor r) \\
  &\equiv T
  \end{aligned}
  $$
- **數學核對與手寫勘誤提醒**：原筆記紫字箭頭上寫「用 contrapositive」，實際上將 $p \to q$ 改寫為 $\sim p \lor q$ 稱為**條件句等價律（Implication Law）**；contrapositive 則是 $p \to q \equiv \sim q \to \sim p$。化簡步驟與結論 $T$ 本身完全正確。

---

## 4. 第 6 頁：1-1 例 3（求使複合命題為真之真值指派）

- **字跡特徵**：藍色字跡 `例 3` 與分情況真值分析；左側附**紫色字跡代數化簡解題過程**（標註 `Gemini => 簡化`、`分配律`）。
- **題目**：找出所有使下列命題為真（true）之 $(w, x, y, z)$ 真值組合：

$$
(\sim w \land x \land \sim y) \lor (\sim w \land \sim x \land y \land \sim z)
$$

### 解法一：藍字分情況討論（原筆記右側）
將整句視為 $P \lor Q$，欲使其為真共有三種情形：
1. **情況 ①（$P = 1$ 且 $Q = 1$）**：
   - 由 $P = (\sim w \land x \land \sim y) = 1$ 得 $w = 0, x = 1, y = 0$。
   - 代入 $Q = (\sim w \land \sim x \land y \land \sim z)$ 得 $\sim x = 0, y = 0$，故 $Q$ 必為 $0$，**無此情況（無此 condition）**。
2. **情況 ②（$P = 0$ 且 $Q = 1$）**：
   - 由 $Q = (\sim w \land \sim x \land y \land \sim z) = 1$ 得 $\sim w = 1, \sim x = 1, y = 1, \sim z = 1$。
   - 唯一解：$(w, x, y, z) = (0, 0, 1, 0)$（此時 $P = 0$ 符合條件）。
3. **情況 ③（$P = 1$ 且 $Q = 0$）**：
   - 由 $P = (\sim w \land x \land \sim y) = 1$ 得 $w = 0, x = 1, y = 0$（此時 $Q$ 自動為 $0$），而 $z$ 可為 $0$ 或 $1$。
   - 得兩組解：$(w, x, y, z) = (0, 1, 0, 0)$ 與 $(0, 1, 0, 1)$。

### 解法二：紫字代數化簡法（原筆記左側）
1. 提出公因式 $\sim w$ 並套用分配律：
   $$
   \begin{aligned}
   &\sim w \land \bigl[(x \land \sim y) \lor (\sim x \land y \land \sim z)\bigr] \\
   \equiv &\sim w \land \Bigl[\bigl((x \land \sim y) \lor (\sim x \land y)\bigr) \land \bigl((x \land \sim y) \lor \sim z\bigr)\Bigr] \\
   \equiv &\underbrace{\sim w}_{A} \land \underbrace{(x \oplus y)}_{B} \land \underbrace{(x \lor \sim z)}_{C} \land \underbrace{(\sim y \lor \sim z)}_{D}
   \end{aligned}
   $$
2. 令整句為真（$A, B, C, D$ 皆為 $1$）：
   - 由 $A$ 得 $w = 0$。
   - 由 $B$（$x \oplus y = 1$）分兩種情況：
     - 當 $x = 1, y = 0$：代入 $C$ 與 $D$ 恆為 $1$，故 $z = 0$ 或 $z = 1$。
     - 當 $x = 0, y = 1$：由 $C$（$0 \lor \sim z = 1$）及 $D$（$\sim y \lor \sim z = 1 \implies y \land z = 0$）得 $z = 0$。
- **最終答案（共 3 種）**：

| $w$ | $x$ | $y$ | $z$ |
| :-: | :-: | :-: | :-: |
| 0 | 1 | 0 | 1 |
| 0 | 1 | 0 | 0 |
| 0 | 0 | 1 | 0 |

- **數學核對與手寫勘誤提醒**：
  1. 原筆記右側藍字情況 ③ 抄寫結果時誤將 $w = 0$ 寫成 `w=1`（因 $\sim w = 1$ 應為 $w = 0$），底部最終答案已正確寫為 `w = 0`。
  2. 原筆記左側紫字 `by B` 第二行草稿處寫 `x=0, y=1 => z=1` 屬筆誤（結合下方 `by D: y ^ z = 0` 應得 `z = 0`），底部最終答案 `(0, 0, 1, 0)` 正確無誤。

---

## 5. 第 11 頁：1-1 例題 5（邏輯謎題：理髮師悖論）

- **字跡特徵**：藍色字跡 `例題 5 邏輯謎題` 與敘述；下方為**紫色字跡解題過程**。
- **題目（藍色字跡）**：某人（理髮師）宣稱：「我為所有不自己刮鬍子之人刮鬍子。」（令「不自己刮鬍子之人」為集合 $A$）。問此人自己是否刮鬍子？

### 解題過程（紫色字跡）
針對「此人的鬍子」進行二元分類討論：
1. **情況 (1)：假設他自己刮鬍子**
   - 依定義，他屬於自己刮鬍子的人，故**不為 $A$**。
   - 但依他的規則「只為不自己刮鬍子的人（即 $A$）刮鬍子」，因此他**不應為自己刮鬍子** → **矛盾**。
2. **情況 (2)：假設他不自己刮鬍子**
   - 依定義，他屬於不自己刮鬍子的人，故**為 $A$**。
   - 依他的規則，他必須為所有屬於 $A$ 的人刮鬍子，因此他**必須為自己刮鬍子**，與「不自己刮鬍子」衝突 → **矛盾**。
- **結論**：兩種情況皆導出矛盾，此敘述構成邏輯悖論（Barber Paradox），不存在符合此條件的理髮師。

---

## 6. 第 11 頁：1-1 例題 6（邏輯謎題：騎士與無賴 Knights and Knaves）

- **字跡特徵**：藍色字跡 `例題 6`、真值對照草表與 `(2)`、`(3)` 解法；`(1)` 為紅字完整訂正。
- **背景規則**：島上居民僅分兩種，**Knight（騎士）**恆說真話、**Knave（無賴）**恆說假話。

### (1) A 說「A and B are knights」，B 說「A is a knave」
- **解法（紅字訂正過程）**：
  - **若 A 為 knight（所言為真）**：
    - A 說「A 與 B 皆為 knight」為真 → 推得 B 亦為 knight（應說真話）。
    - 但 B 說「A is knave」為假，與 B 為 knight 衝突 → **矛盾**。
  - **若 A 為 knave（所言為假）**：
    - A 說「A 與 B 皆為 knight」為假（與 A 為 knave 相符，不矛盾）。
    - B 說「A is knave」為真 → 故 B 為 knight。
- **結論**：**A is knave，B is knight**。
- **數學核對與手寫勘誤提醒**：原筆記紅字在「if A is knave, 則所言假」下一行寫成 `A: A and B is knight, 真`，此處「真」屬筆誤，應為「假」（因為 A 是 knave 所言必為假，且事實上 A 已是 knave，故「A 與 B 皆為 knight」確實為假）；最終結論「A is knave, B is knight」完全正確。

### (2) A 說「A $\lor$ B is knave（至少一人為無賴）」，B 沒說話（nothing）
- **解法（藍色字跡）**：
  - **若 A 為 knight（所言為真）**：
    - 「A 或 B 為 knave」為真；因 A 已是 knight，故必推得 **B 為 knave**（完全一致）。
  - **若 A 為 knave（所言為假）**：
    - 「A 或 B 為 knave」為假，其否定為「A 與 B 皆為 knight（$A \land B$ is knight）」，與假設 A 為 knave 衝突 → **矛盾**。
- **結論**：**A = knight，B = knave**。

### (3) A 說「A is knight」，B 說「B is knight」
- **解法（藍色字跡）**：
  - **若 A 為 knight（所言為真）**：A 說「我是 knight」為真（成立）；但無法判定 B 之身分（無論 B 是 knight 或 knave 皆會說自己是 knight）。
  - **若 A 為 knave（所言為假）**：A 說「我是 knight」為假（同樣成立）；B 亦無法判定。
- **結論**：**無法判定（no conclusion）**。

---

## 7. 第 16 頁：1-2 例 1（何者與 $(p \to q) \lor (p \to r)$ 等價）

- **字跡特徵**：藍色字跡 `例 1 何者等價` 與 `(1)`、`(3)`、`(4)`；左側 `(2)` 含**紫色字跡逐步等價化簡**。

### 核心化簡（紫色字跡，對應 `(2)`）
$$
\begin{aligned}
(p \to q) \lor (p \to r) &\equiv (\sim p \lor q) \lor (\sim p \lor r) \\
&\equiv (\sim p \lor \sim p) \lor (q \lor r) \\
&\equiv \sim p \lor (q \lor r) \\
&\equiv p \to (q \lor r)
\end{aligned}
$$

### 各選項核對（藍色字跡）
- **(1)** 比較 $(p \to q) \lor (p \to r)$ 與 $p \to (q \land r)$：
  - 左式為 $\sim p \lor (q \lor r)$，右式為 $\sim p \lor (q \land r)$，兩者**不等價**（筆記打叉）。
- **(2)** $(p \to q) \lor (p \to r) \equiv \sim p \lor (q \lor r)$（即 $p \to (q \lor r)$，**等價**）。
- **(3)** 比較 $\sim p \lor q \lor \sim p \lor r$（即 $\sim p \lor q \lor r$）與 $\sim p \lor (q \land \sim r)$：**不等價**。
- **(4)** $\sim p \lor (\sim q \land r)$：**不等價**。

---

## 8. 第 16 頁：1-2 例 3（邏輯等價驗證與永真式化簡）

- **字跡特徵**：藍色字跡 `例 3` 與題幹 `(1)`、`(2)`、`(3)`；`(3)` 下方為完整**紫色字跡代數化簡與文氏圖吸收律推導**。

### (1) 比較 $(\sim p \lor q) \to r$ 與 $p \to (\sim q \lor r)$（右側藍／紅字）
- 左式化簡：$\sim(\sim p \lor q) \lor r \equiv (p \land \sim q) \lor r$（紅筆將誤寫之 $\lor$ 圈改為 $\land$）。
- 右式化簡：$\sim p \lor (\sim q \lor r) \equiv \sim p \lor \sim q \lor r$。
- **結論**：兩式**不等價**（$\not\equiv$）。

### (2) 比較 $(\sim p \land \sim q) \lor r$ 與 $\sim p \lor r \lor \sim q \lor r$（右側藍字）
- 依分配律，$(\sim p \land \sim q) \lor r \equiv (\sim p \lor r) \land (\sim q \lor r)$，而非以 $\lor$ 連接。
- **結論**：兩式**不等價**（$\not\equiv$）。

### (3) 驗證 $\bigl[(\sim q \lor r) \land \sim p\bigr] \leftrightarrow \sim\Bigl(\bigl((\sim p \to \sim r) \land q\bigr) \lor p\Bigr)$ 是否為永真式（is tautology）
- **紫色字跡逐步化簡右側**：
  $$
  \begin{aligned}
  &\sim\Bigl(\bigl((\sim p \to \sim r) \land q\bigr) \lor p\Bigr) \\
  \equiv &\sim\Bigl(\bigl((p \lor \sim r) \land q\bigr) \lor p\Bigr) && \text{（條件句等價律：}\sim p \to \sim r \equiv p \lor \sim r\text{）} \\
  \equiv &\sim\Bigl((p \land q) \lor (\sim r \land q) \lor p\Bigr) && \text{（分配律）} \\
  \equiv &\sim\Bigl((\sim r \land q) \lor (p \land q) \lor p\Bigr) && \text{（交換律）} \\
  \equiv &\sim\bigl((\sim r \land q) \lor p\bigr) && \text{（吸收律：}(p \land q) \lor p \equiv p\text{）} \\
  \equiv &\sim(\sim r \land q) \land \sim p && \text{（笛摩根律）} \\
  \equiv &(r \lor \sim q) \land \sim p && \text{（笛摩根律）}
  \end{aligned}
  $$
- **紫色筆記文氏圖補充（吸收律）**：$(A \land B) \lor B$ 若強行重複套用分配律會造成無窮展開；透過文氏圖觀察，交集 $(A \cap B)$ 與 $B$ 取聯集即為 $B$，因此 $(A \land B) \lor B \equiv B$。
- **結論**：化簡結果 $(r \lor \sim q) \land \sim p$ 與左式 $(\sim q \lor r) \land \sim p$ 邏輯等價，故原雙條件式**為永真式（tautology）**。

---

## 9. 第 16 頁：1-2 例 2（邏輯式化簡）

- **字跡特徵**：藍色字跡 `例 2` 與題目；`(1)` 含紅字訂正，`(2)` 為藍色字跡完整推導。

### (1) 化簡 $(\sim p \lor \sim s) \to (\sim s \land p)$
- **解題過程（藍字＋紅字訂正）**：
  $$
  \begin{aligned}
  (\sim p \lor \sim s) \to (\sim s \land p) &\equiv \sim(\sim p \lor \sim s) \lor (\sim s \land p) \\
  &\equiv (p \land s) \lor (\sim s \land p) && \text{（笛摩根律；紅字訂正原本誤寫的 }\sim s\text{）} \\
  &\equiv p \land (s \lor \sim s) && \text{（逆用分配律 }ab + ac = a(b+c)\text{）} \\
  &\equiv p \land T \\
  &\equiv p
  \end{aligned}
  $$
- **結論**：等價於 **$p$**。

### (2) 化簡 $\sim(p \leftrightarrow q)$
- **解題過程（藍色字跡）**：
  $$
  \begin{aligned}
  \sim(p \leftrightarrow q) &\equiv \sim\bigl((p \to q) \land (q \to p)\bigr) \\
  &\equiv \sim\bigl((\sim p \lor q) \land (\sim q \lor p)\bigr) \\
  &\equiv \sim(\sim p \lor q) \lor \sim(\sim q \lor p) \\
  &\equiv (p \land \sim q) \lor (q \land \sim p)
  \end{aligned}
  $$
- **結論**：等價於 **$(p \land \sim q) \lor (q \land \sim p)$**（即互斥或 $p \oplus q$）。

---

## 10. 第 18 頁：1-2 例 4（標註「較少考」）

- **字跡特徵**：頁面左上角有紅字「較少考」與藍色字跡 `例 4`。
- **原筆記狀況**：該處僅書寫標題 `例 4` 與「較少考」註記，下方留白無抄錄題幹或解題過程（頁面中段直接接續 `類題 (進)` 標題）。

---

## 11. 第 20 頁：1-3 例 8（論證有效性 Valid 判別）

- **字跡特徵**：藍色字跡 `例 8 是否 valid` 與語句符號化；右側與下方皆為**紫色字跡解題過程**。
- **跨頁說明**：本題起於**第 20 頁下半部**（含 `<法一>` 及 `<法二>` 前半段），並於**第 21 頁頂部**接續完成 `<法二>` 後半段與 `<法三>`，為保持推導閉環以下一併標註補錄。

### 題目與符號化（藍字題幹＋紫字符號）
設定原子命題：$p$ 為 `rain`、$q$ 為 `grow`、$r$ 為 `hot`（故 $\sim r$ 為 `not hot`、$\sim q$ 為 `not grow`）。

- 前提 $P_1$：若 `rain` 則 `grow` $\implies p \to q$
- 前提 $P_2$：若 `not hot` 則 `not grow` $\implies \sim r \to \sim q$
- 前提 $P_3$：若 `not hot` 則 `rain` $\implies \sim r \to p$
- 結論 $Q$：若 `not hot` 則 `hot` $\implies \sim r \to r$

$$
\begin{array}{l}
p \to q \\
\sim r \to \sim q \\
\sim r \to p \\
\hline
\therefore \; \sim r \to r
\end{array}
$$

### 解題過程（紫色字跡）

#### `<法一>` 真值表法（第 20 頁）
檢驗以下條件句是否為永真式（透過建置真值表驗證）：

$$
\bigl[(p \to q) \land (\sim r \to \sim q) \land (\sim r \to p)\bigr] \to (\sim r \to r)
$$

#### `<法二>` 反證法／找反例，由結論往前推（第 20 頁起，續至第 21 頁頂部）
1. **【p. 20】** 假設此論證為 `invalid`（存在反例），即所有前提 $P_1, P_2, P_3 \equiv T$，但結論 $Q \equiv F$。
2. **【p. 20】** 由結論 $Q: (\sim r \to r) \equiv F$（須 `1 -> 0`），得 $\sim r = 1$ 且 $r = 0$，即 **$r = 0$**。
3. **【p. 21 頂部接續】** 代入 $P_3: (\sim r \to p) \equiv T$，因 $\sim r = 1$，故必得 **$p = 1$**。
4. **【p. 21 頂部接續】** 代入 $P_2: (\sim r \to \sim q) \equiv T$，因 $\sim r = 1$，故 $\sim q = 1$，得 **$q = 0$**。
5. **【p. 21 頂部接續】** 代回 $P_1: (p \to q)$ 得 $1 \to 0 \equiv F$，與假設 $P_1 \equiv T$ 發生**矛盾**。
6. **結論**：不存在反例，故此論證為 **valid**。

#### `<法三>` 推論規則證明（第 21 頁頂部接續）
1. 由 $P_1: p \to q$ 與 $P_3: \sim r \to p$，套用**三段論證（Hypothetical Syllogism）**，得 $P_4: \sim r \to q$。
2. 對 $P_2: \sim r \to \sim q$ 取 **contrapositive**，得 $P_5: q \to r$。
3. 由 $P_4: \sim r \to q$ 與 $P_5: q \to r$，再次套用**三段論證**，得 $\sim r \to r$。
4. **結論**：成功推導出結論 $Q$，故此論證為 **valid**。
