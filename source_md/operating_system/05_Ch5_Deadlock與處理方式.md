<!-- PDF Page 100 -->
# Ch5：Deadlock 及處理方式

> 頁頂時間標記：`1h44m`（原手寫頁碼：`93`）

## 本章架構總覽

```mermaid
flowchart LR
    CH5["Ch5：Deadlock 及處理方式"] --> DEF["Def，成立的 4 個必要條件（★★★★★），例子，與 starvation 比較"]
    CH5 --> PROC["處理方式"]
    CH5 --> THM["定理（★★★）"]
    CH5 --> GRAPH["圖形應用（★★★）"]

    PROC --> P1["(1) Deadlock Prevention（★★）"]
    PROC --> P2["(2) Deadlock Avoidance（★★★）（即 Banker's algo（含 safety algo.））"]
    PROC --> P3["(3) Deadlock Detection & Recovery"]
    PROC --> P4["(4) ignores deadlock，不處理"]

    GRAPH --> G1["(1) Resources Allocation Graph (RAG) [R95]"]
    G1 --> G1C["3 點結論"]
    GRAPH --> G2["(2) RAG + claim edge [R104]"]
    GRAPH --> G3["(3) Wait-For Graph [p.110]（★★）"]

    G1C -.->|"對應"| P3
    G3 -.->|"對應"| P3
    G2 -.->|"對應"| P2
```

- **處理方式**：
  1. `Deadlock Prevention`（重要度：★★）
  2. `Deadlock Avoidance`（即 `Banker's algo`（含 `safety algo.`，原筆記手寫 `saftly algo.`））（重要度：★★★）
  3. `Deadlock Detection & Recovery`
  4. **`ignores deadlock`，不處理**
- **定理**（重要度：★★★）
- **圖形應用**（重要度：★★★）：
  1. `Resources Allocation Graph (RAG)`（`R95`）$\rightarrow$ `3 點結論`（連結至 `Deadlock Detection & Recovery`）
  2. **`RAG + claim edge`**（`R104`）（連結至 `Deadlock Avoidance`）
  3. **`Wait-For Graph`**（`p.110`，重要度：★★）（連結至 `Deadlock Detection & Recovery`）

---

## Deadlock（死結）

### (一) 定義（Def）

系統中存在一組 `processes`，形成 `circular waiting`，無法往下執行，稱之。

### (二) 死結成立的 4 個必要條件（necessary conditions）

> [!IMPORTANT]
> **即缺一個則死結必不成立。**
> 補充註記：**有 4 個存在，不一定死結。**

1. `Mutual exclusion`
2. `Hold & wait`
3. `No preemption`（原筆記寫作 `No preemptive ion`）
4. `Circular waiting`

分述如下：

#### ① 互斥（Mutual exclusion）

- **Def**：此對 `Resources` 在談的，在任何時間點，此類型之資源最多只允許一個 `process` 使用，不可多個 `processes` 同時持有使用。
- **例**：`CPU`、`memory`、`I/O-Devices`（`Disk`、`printer`、`etc.`）
- **例**：**`read-only file` 不具互斥性質** $\leftarrow$ 側邊註解：`sharable resource`

<!-- PDF Page 101 -->
> 原手寫頁碼：`94`

#### ② 持有並等待（Hold & wait）

- **Def**：`Process` **持有**部份（`partial`）`resources` 且又在**等待**其他 `processes` 身上的 `resources`。

#### ③ 不可搶奪（No preemption）

- **Def**：**`process` 不能任意剝奪其他 `process` 正持有之資源，為己所用，並須等對方用完釋放後，才有機會取得。**

#### ④ 循環等待（Circular waiting）

- **Def**：系統中存在一組 `processes`，彼此形成循環等待之情況。
- **例**：

```mermaid
flowchart LR
    P0["P0"] -->|wait| P1["P1"]
    P1 --> P2["P2"]
    P2 -.-> Pn["Pn"]
    Pn --> P0
```

> [!IMPORTANT]
> **Note**：`[恐]` ④ `implies` ②

### (三) 例子

#### I. 系統面

- `eg.` $P_A$（持有 `memory`）等待 $P_B$（持有 `Printer`），同時 $P_B$ 等待 $P_A$：

```mermaid
flowchart LR
    PA["PA (持有：memory)"] -->|等| PB["PB (持有：Printer)"]
    PB -->|等| PA
```

#### II. 日常生活面

- `eg. (Ex)` 十字路口交通死結：
  - **十字路口：資源**
  - **汽車：`process`**
  - 十字路口未淨空，形成交通死結

```mermaid
flowchart LR
    A["汽車 A (佔據路口左上)"] -->|"欲向右直行 (等 B 通過)"| B["汽車 B (佔據路口右上)"]
    B -->|"欲向下直行 (等 C 通過)"| C["汽車 C (佔據路口右下)"]
    C -->|"欲向左直行 (等 D 通過)"| D["汽車 D (佔據路口左下)"]
    D -->|"欲向上直行 (等 A 通過)"| A
```

- 分別去說明 **4 個必要條件皆成立**：
  - ① 十字路口只能一次讓一台車佔據

<!-- PDF Page 102 -->
> 原手寫頁碼：`95`

- **例**：梯子僅容 1 人通過，雙方互不相讓（上方人向下 $\downarrow$，下方人向上 $\uparrow$）。
- **例**：獨木橋（兩端人物相向而行：$\circ \rightarrow \leftarrow \circ$）。

### (四) 與 starvation 比較

| 比較項目 | Deadlock（註：`never`） | starvation（註：買樂透 `(P.55)`） |
| :--- | :--- | :--- |
| **定義（Def）** | **一組 `processes` 形成 `circular waiting`，無法往下執行** | `Process` 因為長期無法取得完工所須資源導致遲遲無法完成 |
| **發生環境與條件** | **`No preemptive` 之要求** | **容易發生在不公平、`preemptive` 環境** |
| **處理方式** | **`prevention`、`Avoidance`、`Detection & Recovery`** | **`"Aging"` 技術** |

---

## Resources Allocation Graph（資源分配圖）RAG

### (一) 定義（Def）

令 $G = \langle V, E \rangle$ 是有向圖，代表 `RAG`，其中：

#### I. 頂點（Vertex）：由兩類型

1. `Process`：以圓形 $\bigcirc$ 表示
2. `Resource`：以矩形內含圓點（如 $\boxed{\bullet\;\bullet}$）表示，其中「**`•`**」之數目代表資源之數量（`the number of instance`）

#### II. 邊（Edge）：有兩類型

1. $P_i \rightarrow R_j$：申請邊（`Request`）
2. $P_i \leftarrow R_j$（即 $R_j \rightarrow P_i$）：分配邊（`Allocation`）

```mermaid
flowchart LR
    Pi1(("Pi")) -->|"申請邊 (Request)"| Rj1["Rj"]
    Rj2["Rj"] -->|"分配邊 (Allocation)"| Pi2(("Pi"))
```

<!-- PDF Page 103 -->
> 原手寫頁碼：`96`

### (二) 例

```mermaid
flowchart TD
    P1(("P1")) --> R1["R1 (1 instance: •)"]
    R1 --> P2(("P2"))
    P2 --> R2["R2 (1 instance: •)"]
    R2 --> P3(("P3"))
    P3 --> R3["R3 (2 instances: ••)"]
    R3 --> P1
    R3 --> P2
```

### (三) 3 點結論（★★★）

> [!IMPORTANT]
> **3 點結論**：
> 1. **`No cycle`，則 `No Deadlock`**
> 2. **有 `cycle`，不一定有 `deadlock`**
> 3. **除非每一類型資源皆為單一數量（`single-instance`），則有 `cycle` $\Leftrightarrow$ 有 `Deadlock`**

#### 舉例：② 例（有 `cycle` 但無 `deadlock`）

```mermaid
flowchart TD
    P1(("P1")) --> R1["R1 (1 instance: •)"]
    R1 --> P2(("P2"))
    P2 --> R2["R2 (2 instances: ••)"]
    R2 --> P1
    R2 --> P3(("P3"))
```

- **說明（紅筆重點）**：此例雖有 `cycle` 存在（$P_1 \rightarrow R_1 \rightarrow P_2 \rightarrow R_2 \rightarrow P_1$），但 `system` 並無死結，原因：因 $P_3$ 一定會完工，且會釋放出 1 個 $R_2$ 資源，可配給 $P_2$，此時 `RAG` 無 `cycle` 存在，$\therefore$ `No Deadlock`。

---

## 死結之處理

- **I. `Deadlock Prevention`（預防）**
- **II. `Deadlock Avoidance`（避免）**
- **III. `Deadlock Detection & Recovery`（偵測 & 恢復正常）**

### I. 及 II. 有共通的優缺點

- **優點**：保證 `system never enters deadlock states.`
- **缺點**：
  1. `Resources utilization` 不高，`throughput` 不高

<!-- PDF Page 104 -->
> 頁頂標記：`No. 12`，`Date 101: 7: 31`（原手寫頁碼：`97`）

  2. 可能有 `starvation`

### III. Deadlock Detection & Recovery 的優缺點

- **缺點**：
  1. 系統有可能進入死結
  2. `cost` 相當高（健檢，治療）
- **優點**：`resources utilization`、`throughput` 相對較高

---

## Deadlock prevention

> 側邊註記：缺：`low device utilization & reduced sys. throughput.`

> [!IMPORTANT]
> **原則**：**讓 4 個必要條件之其中一個不成立，則死結 `never occurs`。**

### (1) 破除 "Mutual exclusion"

- $\Rightarrow$ **辦不到**。
- **原因**：此性質是大多數資源與生俱有（`Inherent`）的性質，$\therefore$ 無法破除。

### (2) 破除 "Hold & wait" 條件

可有下列 2 個作法：

- **`[法一]`**：規定：**「除非 `process` 可一次取得完工所需的資源，才准許持有資源，否則不可持有任何資源」。**
  - 補充註記：有 `Hold` 沒 `wait`⋯⋯（比喻：吃 3 碗才飽／魯肉飯）。
  - **缺點**：
    1. $\Rightarrow$ `resources utilization` $\downarrow$（資源利用度低）
    2. $\Rightarrow$ `easy "starvation"`（第 5 需 2 碗）
- **`[法二]`**：允許 `process` 先持有部份資源，但是一旦 `process` 要提出其他資源申請之前，**必須先釋放所持有之全部資源才可提出申請**。（註：使原本 `Hold` 不再成立）

### (3) 破除 "No preemptive" 條件

- **作法**：改為 `"preemptive"`
- `eg.` `based on process's priority`
- $\Rightarrow$ 雖無死結，但有可能 `starvation`

<!-- PDF Page 105 -->
> 原手寫頁碼：`98`

### (4) 破除 "Circular waiting"

- **作法**：`"Resources Ordering"` 方法
- `OS` 會：
  1. 賦予每一類型資源一個 **`unique resource ID`**
  2. 且規定：**`Process` 必須依照 `Resource ID` 「遞增」（`Ascending`）方式提出申請**

- **例**：

| 題號 | 持有 | 欲申請 | 結果與說明 |
| :--- | :--- | :--- | :--- |
| `(1)` | $R_1$ | $R_3$ | $\Rightarrow$ `OK` |
| `(2)` | $R_3$ | $R_1$ | $\Rightarrow$ **不行，須先釋放 $R_3$ 才行** |
| `(3)` | $R_1, R_5$ | $R_3$ | $\Rightarrow$ **須先放掉 $R_5$ 才行** |

- **證明（`<pf>`）**：
  假設在這樣的作法規定下，系統存在有一組 `Process`：$P_0 \sim P_n$ 形成 `circular waiting` 如下：

```mermaid
flowchart LR
    P0["P0 (持有 r0)"] -->|wait| P1["P1 (持有 r1)"]
    P1 --> P2["P2 (持有 r2)"]
    P2 -.-> Pn["Pn (持有 rn)"]
    Pn --> P0
```

  令 $P_0 \sim P_n$ 所持有的 `resources` 為 $r_0 \sim r_n$。
  因此，**若 `cycle` 存在，則 `resource ID` 必可推出**：

  $$r_0 < r_1 < r_2 \dots < r_n < r_0$$

  **竟然推出 $r_0 < r_0$ 此一式子，但此式子矛盾（必不成立）。**
  $\therefore$ 系統不會存在有 `Circular waiting`。

<!-- PDF Page 106 -->
> 原手寫頁碼：`99`

---

## Deadlock Avoidance（避免）

### 定義（Def）

`Process` 提出資源申請後，`OS` 可執行一個 `"Banker's Algo"`（含 `safety algo.`）判斷倘若核准此申請後，系統是否會處於 `Safe state`：

- 若是 `safe`，則真的核准
- 若 `unsafe`，則否決此 `process` 之此次申請，`process` 必須等一段時間再提申請

```mermaid
flowchart TD
    subgraph SystemStates["系統狀態包含關係"]
        Safe["Safe state"]
        subgraph Unsafe["Unsafe state"]
            Deadlock["Deadlock"]
        end
    end
```

- **`Deadlock` 是 `unsafe` 之 `subset`**
- **`unsafe` 有可能進入 `Deadlock`**
- 就是像 `Bank` 評估借款人之風險
- 補充說明：
  - `each processes declare the maximum number of resources of each type that it may need`
  - `The algo. dynamically examines the resource-allocation to ensure that a circular-wait condition can never exist.`

---

## Banker's Algo.

### I. Data structure used

（令 $n$：`process` 數目，$m$：`resources` 種類數）

1. **`Request_i : [1 ... m]`**
   - 代表 $P_i$ 所提出的各式資源申請量
2. **`Allocation : n * m` 矩陣**
   - 代表目前各個 `process` 所持有（`Hold`）的各式資源數量
3. **`MAX : n * m` 矩陣**（`maximum demand`）
   - 代表各 `process` 完工所需的各式資源最大量
4. **`Need : n * m` 矩陣**（★，`remaining resource need / to complete its task.`）
   - 代表各 `process` 尚需（欠）多少各式資源量才可完工
   - **`Need = MAX - Allocation`**
5. **`Available : [1 ... m]`**（★，`還有幾種 resource type are available.`）
   - 系統目前可用的資源數量
   - **`Available = 資源總量 - Allocation`**（總資源減去所有已分配量）

<!-- PDF Page 107 -->
> 原手寫頁碼：`100`

### 銀行借貸類比

- `MAX = 2500 萬`（房價），`Available = 5000 萬`（試算貸款後改為 `4200 萬`）
- `Allocation = 1000 萬`（試算貸款後改為 `1800 萬`；存款）
- `Need = 1500 萬`（試算貸款後改為 `700 萬`；房價 $-$ 存款 `MAX - Allocation`）
- `Request_i = 800 萬`（貸款）

### II. Procedures

- **`step 1:` `checking` `Request_i <= Need_i ?`**（旁註：要的比需求多？）
  - 若成立，則 `goto [2]`
  - 不成立，則終止 `Process i`（不合理直接砍）
- **`step 2:` `checking` `Request_i <= Available`**
  - 若成立，則 `goto [3]`
  - 否則，代表系統資源量目前不足 $\therefore$ $P_i$ **`waits until resource enough.`**（不需重新申請）
- **`step 3:` `[試算，科目金額預調]`**
  - 借款人：
    - **`Allocation_i = Allocation_i + Request_i`**
    - **`Need_i = Need_i - Request_i`**（剛 `check`）
  - 銀行：
    - **`Available = Available - Request_i`**（原筆記寫作 `Available_i = Available_i - Request_i`（剛 `check`））
- **`step 4:` 執行 `"Safety algo."`**
  - 若傳回 `"safe"`，則核准 $P_i$ 此次申請
  - 若傳回 `"unsafe"`，則否決 $P_i$ 此次申請，$P_i$ `waits for a while and re-apply again`

---

## Safety algo.

### I. Data structures used

除原先上述外，再加入：

1. **`Work : [1 ... m]`**
   - 代表系統目前可用資源數量之累計
2. **`Finish : [1 ... n]` `of Boolean`**
   - $\Rightarrow$ **`Finish[i] =`**

<!-- PDF Page 108 -->
> 原手寫頁碼：`101`

   $$\begin{cases} \text{True} & : P_i \text{ 已完工} \\ \text{False} & : P_i \text{ 尚未完工} \end{cases}$$

### II. Procedure

- **`Step 1:` 設定初值**
  - **`Work = Available`**
  - `Finish[1 ... n]` 皆設 `false`
- **`Step 2:` 看是否可以找到 $P_i$，滿足**（時間標記：`1h26m`）：
  - `(i) Finish[i] == False` 且
  - `(ii) Need_i <= Work`（紅筆註記：**所欠的資源數量是系統可供應的，可配其資源 $\rightarrow$ 完工 $\rightarrow$ `release` 資源**）
  - 若可找到，則 `goto [3]`
  - 否則，`goto [4]`
- **`Step 3:` 設定：`Finish[i] = True` 且 `Work = Work + Allocation_i`（`release resources.`），`then goto [2]`**
- **`Step 4.` 檢查 `Finish` 陣列**
  - 若皆為 `True`，則傳回 `safe`
  - 否則，傳回 `unsafe`

---

### 例題：`[恐 P.300] P.5-14 Example`

題目條件：資源 `(A, B, C) = (10, 5, 7)`

#### ① 求出 `Need` 及 `Available`

| Process | Need `(A, B, C)`（原始） | Need `(A, B, C)`（試算 $P_1$ 申請後） |
| :--- | :--- | :--- |
| $P_0$ | `7 4 3` | `7 4 3` |
| $P_1$ | `1 2 2` | `0 2 0` |
| $P_2$ | `6 0 0` | `6 0 0` |
| $P_3$ | `0 1 1` | `0 1 1` |
| $P_4$ | `4 3 1` | `4 3 1` |

- `Available`：`(3, 3, 2)`
- 試算過程 `Work` 變化追蹤：`(2, 3, 0)` $\rightarrow$ `(5, 3, 2)` $\rightarrow$ `(7, 4, 3)`

#### ② 若此時 $P_1$ 提出 `(A, B, C) = (1, 0, 2)` 申請，是否核准？理由

- **Ans**：`Run "Banker's Algo"`
- **Step ①**：`check Request_1 <= Need_1`（原筆記寫 `Request_i <= Need_i`）
  - $(1, 0, 2) \le (1, 2, 2)$
  - $\because$ 成立，$\therefore$ `goto ②`
- **Step ②**：`check Request_1 <= Available`（原筆記寫 `Request_i <= Available`）
  - $(1, 0, 2) \le (3, 3, 2)$
  - $\because$ 成立，$\therefore$ `goto ③`

<!-- PDF Page 109 -->
> 原手寫頁碼：`102`

- **Step ③**（試算更新）：
  - `Allocation_1 = Allocation_1 + Request_1`（原筆記寫 `Allocation_i = Allocation_i + Request_i`）
    $$= (2, 0, 0) + (1, 0, 2) = (3, 0, 2)$$
  - `Need_1 = Need_1 - Request_1`
    $$= (1, 2, 2) - (1, 0, 2) = (0, 2, 0)$$
  - `Available = (3, 3, 2) - (1, 0, 2) = (2, 3, 0)`（旁註：`✓`）
- **Step ④**：**依此試算值，執行 `Safety algo.`**
  - **`Safety Algo.`**
  - **①** `Work = Available = (2, 3, 0)`
    - `Finish` 陣列（索引 `0, 1, 2, 3, 4`）：初始 `[F, F, F, F, F]`（執行後索引 `1` 轉為 `T`）
  - **②** $\because$ 可以找到 $P_1$ 滿足：
    - `(i) Finish[1]` 為 `False` 且
    - `(ii) Need_1 <= Work`，即 $(0, 2, 0) \le (2, 3, 0)$
    - $\therefore$ `goto [3]`
  - **③** 設定 `Finish[1]` 為 `True` 且
    - `Work = Work + Allocation_1`（原筆記寫 `Work + Allocation`，並於右上方標註 `Allocation`）
      $$= (2, 3, 0) + (3, 0, 2) = (5, 3, 2)$$
    - `goto [2]`
  - **②** $\because$ 可找到 $P_3$ 滿足 $\therefore$ `goto [3]`
  - **③** 設 `Finish[3]` 為 `True` 且
    - `Work = (5, 3, 2) + (2, 1, 1) = (7, 4, 3)`（`+` 後方上標小字註明 `Allocation`）
    - `goto ②`
  - **② $\leftrightarrow$ ③**：$\therefore P_0, P_2, P_4$ 皆可 `finish`
  - **②**：找不到 $P_i$ 滿足 $\therefore$ `goto ④`
  - **④** 檢查 `Finish`：
    - $\because$ 皆為 `True` $\therefore$ 傳回 `safe`
    - $\therefore$ **$P_1$ 之申請核准**
    - **此例的 1 個 `"safe sequence"` 為 $P_1, P_3, P_0, P_2, P_4$**

<!-- PDF Page 110 -->
> 筆記頁碼：103

## Safe State

> [!IMPORTANT]
> **Def：** 存在 $\ge 1$ 組「Safe sequence」，使得 OS 未來可依此 process 順序分配它們所 need 之資源量，可讓所有 processes 未來皆可順利完工。

### 延續例題（承上頁 Banker's Algorithm 題目）

- **Ex：** 延上題，$P_4$ 提 $(3, 3, 0)$ 申請是否核准？
  - **<Ans>** **無法核准** $\because$ 系統目前可用資源不足（經試算 $\text{available} = (2, 3, 0)$）。

- **Ex：** $P_0$ 提 $(0, 2, 0)$？
  - **<Ans>** 否，unsafe state（無任一 $\text{Need}$ 可滿足 $\text{work}$）。

### 例 2：`P.5-65 53`

已知各 process 之資源配置狀態如下表：

| Process | Allocation | MAX | Need |
| :--- | :---: | :---: | :---: |
| $P_1$ | `1 0 2 1 1` | `1 1 5 1 2` | `0 1 3 0 1` |
| $P_2$ | `2 0 1 1 0` | `5 2 2 1 0` | `3 2 1 0 0` |
| $P_3$ | `1 1 0 1 0` | `3 1 3 1 0` | `2 0 3 0 0` |
| $P_4$ | `1 1 1 1 0` | `1 1 2 2 1` | `0 0 1 1 1` |

- **Available：** `0 0 x 1 1`
- **題目：** 求 $x$ 之 $\min$，使得目前為 safe state。

#### Safety 演算法試算過程

1. 令初始 $\text{work} = (0, 0, x, 1, 1)$。
2. 暫時令 $x = 1$，則 $\text{work} = (0, 0, 1, 1, 1)$：
   - $\Rightarrow P_4$ ok（$\text{Need}_4 = (0, 0, 1, 1, 1) \le \text{work}$）。
   - 釋放後 $\text{work} = (0, 0, 1, 1, 1) + (1, 1, 1, 1, 0) = (1, 1, 2, 2, 1)$。
   - 此時檢查剩餘 processes 之 $\text{Need}$（$P_1$ 的 $\text{Need}_1 = (0, 1, 3, 0, 1)$ 第 3 項為 $3 > 2$；$P_2, P_3$ 第 1 項分別為 $3, 2 > 1$），皆無法滿足，故需將 $x + 1$（改令 $x = 2$）。
3. **再將 $x + 1$（即修正 $x = 2$）**：
   - 初始 $\text{work} = (0, 0, 2, 1, 1)$。
   - $\Rightarrow P_4$ ok：$\text{work} = (0, 0, 2, 1, 1) + (1, 1, 1, 1, 0) = (1, 1, 3, 2, 1)$。
   - $\therefore P_1$ ok：$(1, 1, 3, 2, 1) + (1, 0, 2, 1, 1) = (2, 1, 5, 3, 2)$。
   - $\Rightarrow P_3$ ok：$(2, 1, 5, 3, 2) + (1, 1, 0, 1, 0) = (3, 2, 5, 4, 2)$。
   - $\Rightarrow P_2$ ok。
4. 結論：
   - $\checkmark$ **safe sequence：** $4, 1, 3, 2$（即 $\langle P_4, P_1, P_3, P_2 \rangle$）。
   - $\checkmark$ **$x = 2$**。

> `[Homework] P.5-59 47 *`

---

<!-- PDF Page 111 -->
> 筆記頁碼：104

## Banker's Algorithm 之 Time Complexity 分析

令 $n$ 為 process 數目，$m$ 為 Resources 種類數。

### 步驟時間複雜度分析

- **Step ①：** $O(m)$
  - 檢查 $\text{Request}_i \le \text{Need}_i$（每個 process 檢查 $m$ 個資源）。
- **Step ②：** $O(m)$
  - 檢查 $\text{Request}_i \le \text{Available}$（每個 process 檢查 $m$ 個資源）。
- **Step ③（試算分配）：** $O(m)$
- **Step ④（執行 safety algo）：**
  - `step 1`：
    - 設 `work` $\Rightarrow O(m)$
    - 設 `Finish` $\Rightarrow O(n)$
  - ★ `[2] <-> [3]` 迴圈：
    - 此 loop 會需要檢查之 processes 數目（最差情況）：
      $$n + (n - 1) + (n - 2) + \dots + 1 = \frac{(n + 1)n}{2}$$
    - 每一次檢查：
      - $\text{Need} \le \text{work} \Rightarrow$ 花 $O(m)$
      - 及設定 $\text{work} = \text{work} + \text{Allocation} \Rightarrow$ 花 $O(m)$
    - $\therefore [2] \leftrightarrow [3]$ 共花 **$O(n^2 \times m)$ time**。
  - `[4]` 檢查 `Finish` 陣列 $\Rightarrow$ 花 $O(n)$。

> [!IMPORTANT]
> 由以上分析可知：Banker's algo. 花 **$O(n^2 \times m)$** 之 time $\Rightarrow$ **很耗時間**。

## Single-Instance 資源的 Deadlock Avoidance（R.A.G. 搭配 Claim Edge）

若每一類型資源之數量是單一量（single-instance），則可有較簡易之作法 $\Rightarrow$ 利用 **R.A.G.** 搭配 **「claim」edge** 使用，作 deadlock avoidance。

### (一) Claim edge（宣告邊）

- **Def：** 以 $P_i \dashrightarrow R_j$ 表示（由 Process $P_i$ 指向 Resource $R_j$ 之虛線有向邊）。
- **意義：** 代表 $P_i$ 未來需要 $R_j$，即未來會對 $R_j$ 提出申請。

```mermaid
flowchart LR
    Pi(("Pi")) -.-> Rj["Rj"]
```

---

<!-- PDF Page 112 -->
> 筆記頁碼：105

### (二) step：假設 $P_i$ 目前提出 $R_j$ 申請

1. **① 檢查圖中有無 $P_i \dashrightarrow R_j$ claim edge 存在**：
   - 若有，則 `goto ②`；若無，則終止 $P_i$。
2. **② 檢查 $R_j$ 資源是否 available**：
   - 若是，則 `goto ③`；不是，則 $P_i$ waits until $R_j$ is available。
3. **③ `[試算]`**：
   - 暫時將 $P_i \dashrightarrow R_j$ 改為 Allocation edge：$P_i \leftarrow R_j$（即 $R_j \rightarrow P_i$）。
4. **④ Run "Safety algo"**：
   - **即檢查圖中是否有 cycle 存在**：
   - **若有，則傳回 `unsafe`；沒有 cycle，則傳回 `safe`。**

### 演練例題

初始 R.A.G. 狀態如下（$R_1, R_2$ 皆為 single-instance 資源）：
- $R_1 \rightarrow P_1$（Allocation edge）
- $P_2 \rightarrow R_1$（Request edge）
- $P_1 \dashrightarrow R_2$（Claim edge）
- $P_2 \dashrightarrow R_2$（Claim edge）

```mermaid
flowchart TD
    R1["R1 (1 instance)"] --> P1(("P1"))
    P2(("P2")) --> R1
    P1 -.-> R2["R2 (1 instance)"]
    P2 -.-> R2
```

#### (1) 若此時 $P_2$ 提出 $R_2$ 申請，核准？

- **<Ans>** 試算將 $P_2 \dashrightarrow R_2$ 暫時配為 $R_2 \rightarrow P_2$：

```mermaid
flowchart TD
    R1["R1 (1 instance)"] --> P1(("P1"))
    P2(("P2")) --> R1
    P1 -.-> R2["R2 (1 instance)"]
    R2 -->|"暫時配"| P2
```

- 檢查圖中有 cycle 存在（$P_1 \dashrightarrow R_2 \rightarrow P_2 \rightarrow R_1 \rightarrow P_1$）。
- $\therefore$ **unsafe state** $\therefore$ **否決**。

#### (2) 若 $P_1$ 提申請 $R_2$ 呢？

- **<Ans>** 試算將 $P_1 \dashrightarrow R_2$ 暫時配為 $R_2 \rightarrow P_1$：

```mermaid
flowchart TD
    R1["R1 (1 instance)"] --> P1(("P1"))
    P2(("P2")) --> R1
    R2["R2 (1 instance)"] --> P1
    P2 -.-> R2
```

- 檢查圖中無 cycle 存在。
- $\therefore$ **safe** $\Rightarrow$ **核准！！**

---

<!-- PDF Page 113 -->
> 筆記頁碼：106

### 例：說明：「unsafe」不一定是 Deadlock

- **<Ans>** 承上題圖示（$P_2$ 取得 $R_2$ 後進入 unsafe state）：

```mermaid
flowchart TD
    R1["R1 (1 instance)"] --> P1(("P1"))
    P2(("P2")) --> R1
    P1 -.-> R2["R2 (1 instance)"]
    R2 --> P2
```

- **例如：** $P_1$ 在對 $R_2$ 提申請之前就已完成對 $R_1$ 之使用且釋放出，則此時的 RAG 並無 cycle 存在 $\therefore$ **No Deadlock**。

---

## 單一種類資源系統之 Deadlock-Free 定理

> [!IMPORTANT]
> **定理：** 系統中有 $m$ 個 resources（單一種類）被 $n$ 個 processes 共享，若滿足下列 2 條件：
> 1. $1 \le \text{MAX}_i \le m$ 且
> 2. $\sum_{i=1}^{n} \text{MAX}_i < n + m$
>
> 則保證 **sys. is Deadlock free**。

### 例 1

系統中有 $6$ 部 printers，且每個 process 最多需要 $2$ 部才可以完成工作，則在保證 sys. is Deadlock free 之要求下，最多允許？個 processes in the system。

- **<Ans>**
  - 已知 $m = 6$，$\text{Max}_i = 2$。
  - $2$ 個條件須滿足：
    1. $1 \le \text{Max}_i \le m \Rightarrow 1 \le 2 \le 6$ $\therefore$ 成立。
    2. $\sum_{i=1}^{n} \text{Max}_i < n + m \Rightarrow 2n < n + 6 \therefore n < 6$。
  - $\therefore$ 最多 **$5$ 個 processes**。

---

<!-- PDF Page 114 -->
> 筆記頁碼：107

### Ex（延伸練習）

$10$ 部 printers，Max 需 $3$ 部。

- **<Ans>**
  - $m = 10$（註：原筆記此處筆誤寫為 $m = 6$ 與 $1 \le 3 \le 6$，下方不等式已正確代入 $m = 10$），$\text{Max}_i = 3$，滿足：
    1. $1 \le 3 \le 10$（原筆記寫 $1 \le 3 \le 6$），成立。
    2. $\sum_{i=1}^{n} \text{Max}_i < n + m \Rightarrow 3n < n + 10 \Rightarrow 2n < 10 \Rightarrow n < 5$。
  - $\therefore$ 最多 **$4$ 個 processes in sys.**。
  - 側邊極限配置示意（對應 $m = 10, \text{Max} = 3, n = 4$）：
    - 分配量：$3, 3, 2, 2$（總和 $10$）；對應 $\text{Need}$：$0, 0, 1, 1$。
  - 筆記中段推演草稿（對應前例 $m = 6, \text{Max} = 2, n = 5$ 之配置檢查）：
    - `Available`：由 $1$ 減為 $0$
    - `Allocation`：$2, 1, 1, 1, 1$（總和 $6$）
    - `Need`：$0, 1, 1, 1, 1$

### 例 3：證明題 `[常考]`

- **<pf>**
  - 令此時系統的資源全部配置給 processes，即：
    - $\checkmark$ $\text{Available} = 0$ 或 $\sum_{i=1}^{n} \text{Allocation}_i = m$。
  - $\checkmark$ 依 Banker's Algo.：
    $$\sum_{i=1}^{n} \text{Need}_i = \sum_{i=1}^{n} \text{MAX}_i - \sum_{i=1}^{n} \text{Allocation}_i$$
    其中 $\sum_{i=1}^{n} \text{Allocation}_i = m$，故：
    $$\therefore \sum_{i=1}^{n} \text{MAX}_i = \sum_{i=1}^{n} \text{Need}_i + m$$
  - 依條件 (2) $\sum_{i=1}^{n} \text{MAX}_i < n + m$：
    $$\therefore \sum_{i=1}^{n} \text{Need}_i + m < n + m$$
    （兩邊消去 $m$）
    $$\therefore \sum_{i=1}^{n} \text{Need}_i < n$$
  - **鴿籠原理（Pigeonhole Principle）直觀示意：**
    - 有 $n$ 個 Process，但 $\sum_{i=1}^{n} \text{Need}_i < n$（至多分配 $n - 1$ 個需求給 $n$ 個 process，必至少有一個 process 為 `no need`）。
  - **此式代表至少有 $\ge 1$ 個 process 之 $\text{Need}$ 為 $0$**，代表此 $P_i$ **必可完成工作**，且 $P_i$ 至少會釋放 $\ge 1$ 個 resource 給其他 Process 使用（$\rightleftharpoons$ release resource）。
    - 原因：依照條件 (1) $\text{Max}_i \ge 1$，加上 $\text{Need}_i = 0$ $\therefore$ 可知 $\text{Allocation}_i$ 必 $\ge 1$（$\because P_i$ 至少有 $1$ 個 resources 可 release）。
  - 這樣又可讓剩下的 process 之中又有 $\ge 1$ 個 Processes 之 $\text{Need}$ 為 $0$，又可完成工作；依此類推，所有 processes 皆可完工。
  - $\therefore$ **系統確定不會有 Deadlock。**
  - （筆記頁底註記：$\sum_{i=1}^{n} \text{Need}_i < n - 1$，原筆記末行筆誤或草稿註記，完整不等式應為 $\sum_{i=1}^{n} \text{Need}_i < n$）

---

<!-- PDF Page 115 -->
> 筆記頁碼：108

## Deadlock Detection and Recovery

### Deadlock Detection Algorithm

#### I. Data structures used

令 $n$ 為 process 個數；$m$ 為 resources 種類數。

1. `Allocation`：$n \times m$ 矩陣
2. `Available`：$[1 \dots m]$ 陣列
3. `Request`：$n \times m$ 矩陣（**不同處**：取代 Banker's Algorithm 的 `Need`）
   - $\Rightarrow$ 目前各 process 提出的各式資源申請量
4. `Work`：$[1 \dots m]$ 陣列
5. `Finish`：$[1 \dots n]$ of Boolean

#### II. procedures

- **Step ① 設定初值：**
  - `work = available`
  - `finish[i]` 依 $P_i$ 是否持有資源而定：
    $$\text{finish}[i] = \begin{cases} \text{True}, & \text{if } \text{Allocation}_i = 0 \quad (\text{排除了：有 request，No body wait it；無人 wait 其，因莫無 resource}) \\ \text{False}, & \text{if } \text{Allocation}_i \neq 0 \quad (P_i \text{ 是否持有資源？}) \end{cases}$$
    （側邊註記：$\text{Allocation}_i = 0$ 時，即使有 request，也沒有其他 process 等待它，因為它本身未佔用任何 resource。）
- **Step ② 看能否找到 $P_i$ 滿足：**
  - `<i>` `Finish[i] = False` 且
  - `<ii>` $\text{Request}_i \le \text{work}$（系統可供應 $P_i$ 所提出申請）
  - 若可找到，則 `goto ③`，否則 `goto ④`。
- **Step ③：**
  - 設定 `Finish[i]` 為 `True`，且 $\text{work} = \text{work} + \text{Allocation}_i$，then `goto ②`。
- **Step ④：**
  - 檢查 `Finish`，若皆為 `True`，則代表**目前系統無死結**；否則，**系統有死結，且 `Finish[i]` 為 `False` 者，陷入死結中**。

> **例：`P.5-18`**

---

<!-- PDF Page 116 -->
> 筆記頁碼：109

### Deadlock Detection 例題演練

系統資源配置如下（資源種類為 $A, B, C$）：

| Process | Allocation (`A B C`) | Request (`A B C`) | Available (`A B C`) |
| :---: | :---: | :---: | :---: |
| $P_0$ | `0 1 0` | `0 0 0` | `0 0 0` |
| $P_1$ | `2 0 0` | `2 0 2` | |
| $P_2$ | `3 0 3` | `0 0 0` | |
| $P_3$ | `2 1 1` | `1 0 0` | |
| $P_4$ | `0 0 2` | `0 0 2` | |

- **題問：** 請問目前有無 deadlock？若有，哪些 process 陷入死結？

#### `<Ans>`

1. **① 設初值：**
   - `work = Available = (0, 0, 0)`
   - `Finish`：

| Index | `0` | `1` | `2` | `3` | `4` |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **Finish** | `F` | `F` | `F` | `F` | `F` |

   （$\because$ `Allocation` 皆 $\neq 0$）

2. **② 找到 $P_0$，滿足：**
   - `(i)` `Finish[0]` 為 `False` 且
   - `(ii)` $\text{Request}_0 \le \text{work}$
   - $\therefore$ `goto ③`
3. **③ 設定 `Finish[0]` 為 `True`，且 $\text{work} = \text{work} + \text{Allocation}_0$：**
   - $\text{work} = (0, 0, 0) + (0, 1, 0) = (0, 1, 0)$，`goto ②`。
4. **② 找到 $P_2$，滿足條件** $\therefore$ `goto ③`。
5. **③ 設 `Finish[2]` 為 `True`，且 $\text{work} = (0, 1, 0) + (3, 0, 3) = (3, 1, 3)$，`goto ②`。**
6. **② $\leftrightarrow$ ③ 依此類推**，$P_1, P_3, P_4$ 皆可 finish。
7. **④ 檢查 `Finish`：**
   - $\because$ 皆為 `True` $\therefore$ **目前無死結**。

#### 變體練習（`Ex:` 若 $P_2$ 之 Request 為 `(0, 0, 1)`）

- $P_0$ 完工後，$\text{work} = (0, 1, 0)$。
- 再找不到滿足之 $P_i$。
- **④ `Finish` 中，並非皆為 `True`** $\therefore$ 此時有死結存在，且 **$P_1, P_2, P_3, P_4$ fall in deadlock**。

---

<!-- PDF Page 117 -->
> 筆記頁碼：110

### 時間複雜度分析

- **分析：** 此 algo. 之 time complexity 也是 **$O(n^2 \times m)$** $\therefore$ 也很耗時耗成本，加上還要乘上偵測的頻率（次數）$\therefore$ **total cost $\uparrow$**。

### Deadlock Recovery

作法（打破死結，恢復正常）：

```mermaid
flowchart TD
    Root["Deadlock Recovery 作法 (打破死結，恢復正常)"]
    M1["[法一] kill process in the deadlock"]
    M2["[法二] Resources Preemptive"]
    M1_1["[法一] kill All processes in a deadlock => cost 高 (先前成果全部 reset)"]
    M1_2["[法二] kill one process, then 再使用 Detection algo. 看有無死結？若還有，再 repeat again => cost 高 (回合數 x 偵測 cost)"]
    M2_1["(1) 選擇一些 victim processes (e.g., lower-priority)"]
    M2_2["(2) 剝奪其持有 resources"]
    M2_3["(3) 恢復這些 victim process 尚未使用這些資源時的 state (記錄 log) => 最為困難、cost 高之原因"]

    Root --> M1
    Root --> M2
    M1 --> M1_1
    M1 --> M1_2
    M2 --> M2_1 --> M2_2 --> M2_3
```

- **`[法一]`：kill process in the deadlock**
  - **`[法一]`：kill All processes in a deadlock**
    - $\Rightarrow$ **cost 高**（這些 jobs 之先前成果全部 reset）。
  - **`[法二]`：kill one process, and then 再使用 Detection algo. 看有無死結？若還有，則再 repeat again。**
    - $\Rightarrow$ **cost 高**（$\because$ 回合數 $\times$ 偵測 cost）。
- **`[法二]`：Resources Preemptive（資源搶奪）**
  - `steps`：
    1. 選擇一些 victim processes（筆記寫 `viction`，即 victim）（e.g., lower-priority）。
    2. 剝奪其持有 resources。
    3. 恢復這些 victim process 尚未使用這些資源時的 state（記錄 log）。
       - $\Rightarrow$ **此 step 最為困難**。
       - $\Rightarrow$ **cost 高之原因**。

## Single-Instance 資源的 Deadlock Detection（Wait-For Graph）

若每一類型資源皆為 single-instance 之條件下，則有較 simple 的 deadlock Detection 之作法 $\Rightarrow$ 利用 **Wait-For Graph**。

### (一) Def

Wait-for Graph 是由 R.A.G. 簡化而得。令 $G = \langle V, E \rangle$ 為有向圖代表 Wait-for Graph，其中：

1. **Vertex：** 代表 **Process** 而已。
2. **Edge：** 例 $P_i \rightarrow P_j$，代表 **$P_i$ waits for $P_j$**。

---

<!-- PDF Page 118 -->
> 筆記頁碼：111

### (二) 由 RAG 如何簡化而得？

在 RAG 中，若出現如下結構：

```mermaid
flowchart LR
    Pi(("Pi")) -->|"申請"| R["Resource"] -->|"分配給"| Pj(("Pj"))
```

則在 Wait-for Graph 簡化成：

```mermaid
flowchart LR
    Pi(("Pi")) --> Pj(("Pj"))
```

### (三) 偵測死結作法

> [!IMPORTANT]
> 在 Wait-for Graph 中，**有 cycle 存在，則目前有死結，否則無死結**。

### 例題演練

**例：** R.A.G. 如下：

```mermaid
flowchart TD
    P5(("P5"))
    R1["R1"] --> P2(("P2"))
    P1(("P1")) --> R1
    R2["R2"] --> P1
    P2 --> R3["R3"]
    R3 --> P5
    P2 --> R4["R4"]
    R4 --> P3(("P3"))
    P2 --> R5["R5"]
    P3 --> R5
    R5 --> P4(("P4"))
    P4 --> R2
```

- **(1) 畫出 Wait-For Graph**
- **(2) 目前有無死結？**

#### `<Ans>`

- **(1) Wait-For Graph：**
  - 由 RAG 邊推導：
    - $P_1 \rightarrow R_1 \rightarrow P_2 \implies P_1 \rightarrow P_2$
    - $P_2 \rightarrow R_3 \rightarrow P_5 \implies P_2 \rightarrow P_5$
    - $P_2 \rightarrow R_4 \rightarrow P_3 \implies P_2 \rightarrow P_3$
    - $P_2 \rightarrow R_5 \rightarrow P_4 \implies P_2 \rightarrow P_4$
    - $P_3 \rightarrow R_5 \rightarrow P_4 \implies P_3 \rightarrow P_4$
    - $P_4 \rightarrow R_2 \rightarrow P_1 \implies P_4 \rightarrow P_1$

```mermaid
flowchart TD
    P5(("P5"))
    P1(("P1")) --> P2(("P2"))
    P2 --> P5
    P2 --> P3(("P3"))
    P2 --> P4(("P4"))
    P3 --> P4
    P4 --> P1
```

- **(2) 有死結** $\because$ 有 cycle 存在（如 $P_1 \rightarrow P_2 \rightarrow P_4 \rightarrow P_1$）。

---

<!-- PDF Page 119 -->
> （本頁為空白頁）
