<!-- PDF Page 120 -->

# Ch6. Process Synchronization (同步)

> 別稱：**Process Communication** 或 **Inter Process Communication (IPC)**

```mermaid
flowchart LR
    Root["Ch6. Process Synchronization (同步)<br/>or Process Communication / IPC"]
    Root --> A["Process Communication 兩大方式"]
    Root --> B["Race Condition Problem"]
    Root --> C["Race Condition 之解決的兩大策略"]
    C --> C1["Disable interrupt (- CPU, 硬)"]
    C --> C2["Critical section Design (- data, 軟: SW / HW)<br/>(或 Busy waiting, spinlock)"]
    Root --> D["C.S. Design 基本認知"]
    Root --> E["正確的 C.S. Design 該滿足的 3 個 criteria"]
    Root --> F["C.S. Design 方法"]
    F --> F1["SW solution"]
    F --> F2["HW 指令支援"]
    F --> F3["Semaphore"]
    F --> F4["Monitor"]
    Root --> G["著名的同步問題之解決"]
    G --> G1["Producer - Consumer Problem"]
    G --> G2["Reader / Writer problem (First / Second)"]
    G --> G3["The sleeping Barber"]
    G --> G4["The Dinner philosophers"]
    Root --> H["Message Passing 技術"]
    H --> H1["Direct v.s. Indirect, send / receive 指令配 Blocking / Non-blocking 同步意義之表達"]
    H1 --> H2["link capacity, 指令組合"]
    H --> H3["「rendezvous」同步模式"]
```

> [!NOTE]
> **學習難點提示**：
> 本章「**難**」在三個面向：
> 1. **架構**
> 2. **理解 algo.**（數量多）
> 3. **記 algo.**

---

<!-- PDF Page 121 -->

## Process Communication 兩大方式

> 一樣 common in OS：
> - `I.` **Shared memory**（類比：交通號誌）
> - `II.` **Message passing**（類比：打電話）

| 比較項目 | Shared Memory（**快**） | Message Passing（**慢**） |
| :--- | :--- | :--- |
| **Def (定義)** | Process 之間透過對**共享變數之存取**，達到彼此溝通之目的。 | Process 依下列 steps 通訊：<br>1. 建立 Communication link<br>2. message 相互傳輸<br>3. Release link |
| **主要負擔者** | **是 Programmer 負擔** | **是 OS 之負擔** |
| **負擔與職責細節** | 1. 須提供對共享變數之**互斥存取控制**，防止 race condition。<br>2. OS 無啥負擔，just provides shared memory space. | 1. 負責 Communication link Management 及一些 exception handling。<br>2. exchange smaller amounts of data。<br>3. Programmer 無啥負擔，會用 `send`、`receive` 指令即可。 |

---

## Race Condition Problem (競爭狀況)

### (一) Def (定義)

In shared memory communication，若未對共享變數（shared variables）提供**互斥存取（mutual exclusive access）**之控制，則共享變數之最終結果值會因為 Process 之間的交錯執行順序不同而有所不同，此種 **Data inconsistency** 之問題，稱之。

### (二) 例

令 $C$ 為共享變數，初值 $= 5$：

| Process $P_1$ | Process $P_2$ |
| :--- | :--- |
| $\vdots$ | $\vdots$ |
| `C = C + 1` | `C = C - 1` |
| $\vdots$ | $\vdots$ |

當 $P_1, P_2$ 各執行一次後，$C$ 之最終值竟然可能為：**$4$ or $5$ or $6$**，此稱為 **race condition**。

#### 說明

- **Case 1**：
  - $T_1$：$P_1$ 執行 `C = C + 1`（或兩者對調）
  - $T_2$：$P_2$ 執行 `C = C - 1`
  - 最終 $C$ 之值 $= 5$。

<!-- PDF Page 122 -->

- **Case 2**：

| 時間軸 | Process $P_1$ | Process $P_2$ |
| :---: | :--- | :--- |
| $T_1$ | 執行 `C + 1` 得到 $6$，但尚未 assign 回 $C$ | — |
| $T_2$ | — | 執行 `C - 1` 得到 $4$，但尚未 assign 回 $C$ |
| $T_3$ | 將 $6$ assign 回 $C$ | — |
| $T_4$ | — | 將 $4$ assign 回 $C$ |

此時 **$C = 4$**。

- **Case 3**：
  - 上述 $T_3$、$T_4$ 對調，則 **$C = 6$**。

### 練習題 (Ex)

共享變數：$x = 1, y = 0$（旁註：$x = y * 2$）。

| Process $P_1$ | Process $P_2$ |
| :--- | :--- |
| `x = x + y` | `y = x * 2` |

$P_1$、$P_2$ 各執行一次，則 $(x, y)$ 之值為？

**`<Ans>`**

1. **順序一（先 $P_1$ 後 $P_2$）**：
   - $P_1$：`x = x + y`
   - $P_2$：`y = x * 2`
   - 結果：**$x = 1, y = 2$**

2. **順序二（先 $P_2$ 後 $P_1$）**：
   - 先執行 `y = x * 2`（原筆記標記為 $P_1: y = x * 2$）
   - 再執行 `x = x + y`（原筆記標記為 $P_2: x = x + y$）
   - 結果：**$x = 3, y = 2$**

3. **順序三（交錯執行）**：

| 時間軸 | Process $P_1$ | Process $P_2$ |
| :---: | :--- | :--- |
| $T_1$ | 執行 `x + y` 得出 $1$，但尚未 assign 回 $x$ | — |
| $T_2$ | — | 執行 `x * 2` 得出 $2$ |
| $T_3$ | `x = 1` | — |
| $T_4$ | — | `y = 2` |

結果仍為 $x = 1, y = 2$。

> [!NOTE]
> `nonpreemptive kernels`：**無** race condition。

---

<!-- PDF Page 123 -->

## 解決 Race Condition Problem 之兩大策略

- `I.` **Disable Interrupt**（從 CPU 下手）
- `II.` **Critical section Design（Busy waiting, spinlock）**（從 data 下手）

### I. Disable Interrupt

#### (一) Def (定義)

Process 在對共享變數存取之前，先行 **Disable interrupt**，直到完成對共享變數存取之後，才 **enable interrupt**。如此一來，可以保證共享變數存取之指令是 **「atomically executed」（一氣呵成）**；在此期間，CPU 不會被 preempted by the other processes。

**例**：

| Process $P_1$ | Process $P_2$ |
| :--- | :--- |
| $\vdots$ | $\vdots$ |
| **Disable interrupt** | **Disable interrupt** |
| `C = C + 1` | `C = C - 1` |
| **Enable interrupt** | **Enable interrupt** |
| $\vdots$ | $\vdots$ |

#### (二) 優點

簡單，易於實作，**適合用在 uniprocessor 環境（單一 CPU）**。

#### (三) 缺點

**Disabling interrupts 不適合用於 Multiprocessor sys. 中**，因為必須要 Disable **All** processors 中斷機制，才可以防止 race condition。

```mermaid
flowchart TD
    SM["Shared Variable (C = C + 1 / C = C - 1)"]
    P1["P1 (執行 C = C + 1)"]
    P2["P2 (執行 C = C - 1)"]
    CPU1["CPU1"]
    CPU2["CPU2"]
    CPU1 --> P1
    CPU2 --> P2
    P1 --> SM
    P2 --> SM
```

> [!IMPORTANT]
> **Multiprocessor 環境下 Disable Interrupt 之問題（time consuming）**：
> 1. **此舉會大大降低 system performance**（大量的 message 傳遞）：message is passed to all the processors，message passing 造成 entry section 延遲進入到它的 C.S.；如果 sys's clock 是靠 interrupt 更新的，也會被影響。
> 2. **風險太高**（disable 和 enable 間之空窗期）。

---

### II. Critical section Design

## C.S. Design 之基本認知

### (一) 名詞定義

- **Critical section (C.S.)（臨界區間）**：Process 中對於共享變數進行存取（r/w）的敘述之集合。
- **Remainder section (R.S.)**：Process 中除了 C.S. 以外之區間，統稱。

<!-- PDF Page 124 -->

### (二) Process $P_i$ 之結構

整個結構處於 **always active** 狀態：

```c
repeat
    /* Entry section (進入區) */
    C.S.
    /* Exit section (離開區) */
    R.S.
until False
```

> **Note**：C.S. 不一定只有 $1$ 個。

### (三) 例

令 $C$ 為共享變數（旁註：兩側 `Entry sec.` 與 `Exit sec.` 處標記「不會 / 一樣」）：

| Process $P_1$ | Process $P_2$ |
| :--- | :--- |
| **Entry sec.** | **Entry sec.** |
| `C = C + 1`（C.S.） | `C = C - 1`（C.S.） |
| **Exit sec.** | **Exit sec.** |
| R.S. | R.S. |
| `until False` | `until False` |

### (四) C.S. Design

$\Rightarrow$ 是在設計 **`Entry sec.`** 及 **`Exit sec.`** 的控制程式碼。

> [!IMPORTANT]
> **問題**：在 C.S. 中，CPU 可被搶走嗎？
> **答案**：**Yes**（因從 data 下手）。

---

## C.S. Design 之正確性必須滿足 3 個 Criteria

> [!IMPORTANT]
> **核心三大準則**（極重要）：
> 1. **Mutual exclusion**
> 2. **Progress** $\rightarrow$ No deadlock（比較 P.95）
> 3. **Bounded waiting** $\rightarrow$ No starvation

分述如下：

1. **Mutual exclusion Def**：
   在任何時間點，最多只允許 $1$ 個 Process 在它自己的 C.S. 內活動，不可同時有多個 Process 在各自的 C.S. 內活動，稱為互斥。

2. **Progress Def**：
   - **$\langle 1 \rangle$** **不想進入 C.S. 之 Process**（或在 R.S. 內活動的 Process）不可阻礙想進入 C.S. 之 Process 進入 C.S.（或不參與進入 C.S. 之決策）。及
<!-- PDF Page 125 -->
   - **$\langle 2 \rangle$** 必須在**有限的時間**內，自那些想進入 C.S. 之 Processes 中決定出哪一個 Process 可進入 it's C.S.（$\Rightarrow$ 代表 **No Deadlock**）。

3. **Bounded waiting Def**：
   自 Process 提出申請進入 it's C.S. 後到它獲准進入的這段等待時間是有限的，即若 $n$ 個 Processes 皆欲進入 C.S.，則任一 Process **至多**等 $(n - 1)$ 次後，即可進入 C.S. $\Rightarrow$ **No Starvation**。

---

## C.S. Design 之 Solution 架構圖

```mermaid
flowchart BT
    subgraph Foundation["基礎 — 焦點：正確的 C.S. design (→ 3 個 criteria，似 link list)"]
        SW["SW Solution (P.118)"]
        HW["HW Instructions support (P.126)"]
        DI["disable Interrupt (虛線)"]
    end

    subgraph Mid["中階 — 焦點：同步問題之解決 (似 queue)"]
        Sem["Semaphore (號誌) (P.131)<br/>Def、應用、種類、製作方法"]
    end

    subgraph High["高階 — 焦點：同步問題之解決 (似 queue)"]
        Mon["Monitor<br/>Def、應用、種類、製作"]
        CR["Critical region (已移除)"]
    end

    SW --> Sem
    HW --> Sem
    Sem --> Mon
```

---

## Software Solutions

- `I.` **$2$ 個 Processes**（$(P_i, P_j)$ or $(P_0, P_1)$）
  - `[Algo 1]`（$\times$）
  - `[Algo 2]`（$\times$）
  - `[Algo 3]`（$\bigcirc$）**Peterson's solution**
  - `[Ex]`：**Dekker's solution**
- `II.` **$n$ 個 Processes ($n > 2$)**
  - **Bakery's algo.**
  - `[Algo]` `[Ex]`：**Peterson's solution ($n$ 個)**（太難）

### I. $2$ 個 Processes ($P_i$ 與 $P_j$, $i \neq j$)

#### [Algo 1]

##### I. 共享變數宣告

- `turn`：`int`（值為 $i$ 或為 $j$ only），初值為 $i$ 或為 $j$ 皆可，無所謂。
- **意義**：權杖，誰擁有權杖，誰就有資格進入 C.S.。

##### II. 程式內容

<!-- PDF Page 126 -->

| Process $P_i$ | Process $P_j$ |
| :--- | :--- |
| ```c<br>repeat<br>    while (turn != i) do no-op;<br>    /* C.S. */<br>    turn = j;<br>    /* R.S. */<br>until False<br>``` | ```c<br>repeat<br>    while (turn != j) do no-op;<br>    /* C.S. */<br>    turn = i;<br>    /* R.S. */<br>until False<br>``` |

---

## Busy-waiting 之技巧

> 先談「**Busy-waiting**」之技巧：**強迫 process 暫停並等待某些同步事件的發生**。

### (一) Def (定義)

執行中的 Process 是透過 **`loop`（迴圈）敘述**之使用，來達到停滯等待（waiting）之效果。

- **例**：`while (條件式) do no-op;`（`no operation`）
- **(note)** 以 C 語言而言：`while (條件式);`（瞎忙）

當條件式持續為 `True` 時，Process 是無法往下執行的，是卡在 `while loop` 中繞行，無法 exits while loop，如此則達到 Process wait 之效果，直到條件式變為 `False`，Process 才可 exits while 往下執行。

### (二) 缺點

等待中的 process 仍需要同其它之 processes 競爭 CPU，將持續而得的 CPU time 用在無實質進展之迴圈測試執行。倘若 process 之 waiting time 很長，則此舉是浪費 CPU time，無實質之產能產出。

> **Note**：將來可用 `Block(p)`、`wait(p)` 此種 sys. call 之使用，避免 Busy-waiting。

因：

```mermaid
stateDiagram-v2
    Running --> Blocked : "Block(p) / wait for event occurs"
    Blocked --> Ready : "wait(p) / event occurs"
```

> 註：此處原筆記圖示將 `Blocked` 標示為 `Blocked (wait)`，狀態轉換標示為 `wait(p)` 與 `event occurs`（對應系統中事件發生後喚醒至 `ready` 狀態）。

<!-- PDF Page 127 -->

### (三) 優點

若 process 可以在**極短的**時間內 exits loop 往下執行，則 **`spinlock`（$= \text{Busy waiting}$）** 是有利的。

$$\text{平均離開 loop 時間} < \text{Context switching time 短}$$

> 常運用在 multiprocessor sys.，因可 spin on one processor，而其它 thread 可執行其 C.S. 在其它 processor。$\Rightarrow$ $\because$ disable interrupt 就較不適合用在 SMP。

---

#### [Algo 1] 之分析

1. **Mutual exclusion**：**ok**
   - $\langle pf \rangle$ 若 $P_i, P_j$ 要同時在 C.S. 中，必須是 `turn` 值為 $i$ 且為 $j$，但這不可能發生，$\therefore$ 只有 $P_i$ 或 $P_j$ 之一個會在 C.S. 中（at most），$\therefore$ 互斥確保。

2. **Progress**：**違反 (II)**（重點標記 $\star$）
   - **說明**：假設目前 `turn` 值為 $i$，但 $P_i$ 不想進入 C.S.（$P_i$ 可能在 R.S.）。若此時 $P_j$ 想進入 it's C.S.，則 $P_j$ 被 $P_i$ 所阻礙，無法進入 C.S.，因為唯有靠 $P_i$ 才有辦法將 `turn` 值改為 $j$，讓 $P_j$ 進入。

3. **Bounded waiting**：**ok**
   - $\langle pf \rangle$ 假設 $P_i, P_j$ 皆想進入 C.S.，令目前 `turn` 值為 $i$，$\therefore P_i$ 進入 C.S. 而 $P_j$ 正在等待入 C.S. 中。若 $P_i$ 離開 C.S. 後，又立刻想再進入 C.S.，則 $P_i$ 必定會將 `turn` 值設為 $j$，使得 $P_i$ 無法再度先於 $P_j$ 進入 C.S.，$\therefore P_j$ 等一次後即可進入 C.S.（No starvation）。

---

#### [Algo 2]

##### I. 其共享變數如下

- `flag[i..j]` of `Boolean`，初值皆為 `False`（$P_i$ is ready to enter its C.S.）。
- **意義**：

$$flag[i] = \begin{cases} \text{True} : \text{表 } P_i \text{ 有意進入 C.S.} \\ \text{False} : \text{表 } P_i \text{ 無意進入 C.S.} \end{cases}$$

##### II. 程式

<!-- PDF Page 128 -->

| Process $P_i$ | Process $P_j$ |
| :--- | :--- |
| ```c<br>repeat<br>    flag[i] = True;           /* T1: 表示有意願 */<br>    while (flag[j]) do no-op; /* T3: 若 flag[j] 為 True，Pi 卡住 */<br>    /* C.S. */<br>    flag[i] = False;          /* 表達無意願 */<br>    /* R.S. */<br>until False<br>``` | ```c<br>repeat<br>    flag[j] = True;           /* T2 */<br>    while (flag[i]) do no-op; /* T4: 若 flag[i] 為 True，Pj 卡住 */<br>    /* C.S. */<br>    flag[j] = False;<br>    /* R.S. */<br>until False<br>``` |

##### III. 分析

1. **Mutual exclusion**：**ok**（不可能同時進入）
2. **Bounded waiting**：**ok**（公平對待）
3. **Progress**：**違反 (II)**（重點標記 $\star$，太有禮貌）
   - **說明**：若 $P_i, P_j$ 分別依下列順序交錯執行（$T_1 \rightarrow T_2 \rightarrow T_3 \rightarrow T_4$），則形成 **Deadlock**，$P_i, P_j$ 皆無法進入 C.S. forever。

---

#### [Algo 3] — Peterson's solution ($\star$)

##### I. 共享變數

1. `flag[i..j]` of `Boolean`，初值皆為 `False`（**舉旗／手**）
2. `turn`：`int`，值為 $i$ 或 $j$ only（**權杖**）

##### II. 程式

| Process $P_i$ | Process $P_j$ |
| :--- | :--- |
| ```c<br>repeat<br>    flag[i] = True;  /* 表明有意 (舉手) */<br>    turn = j;        /* 禮讓對方 */<br>    while (flag[j] and turn == j)<br>        do no-op;    /* 當對方有意且權杖在對方身上，則我等 */<br>    /* C.S. */<br>    flag[i] = False; /* 無意願 (手放下) */<br>    /* R.S. */<br>until False<br>``` | ```c<br>repeat<br>    flag[j] = True;<br>    turn = i;<br>    while (flag[i] and turn == i)<br>        do no-op;<br>    /* C.S. */<br>    flag[j] = False;<br>    /* R.S. */<br>until False<br>``` |

> [!IMPORTANT]
> **關鍵設計細節**：
> - `turn = j;` 及 `while (flag[j] and turn == j)` 之「對方」設定：**離開 `while` 後把 `turn` 讓給 $j$，避免 bounded waiting 問題**（原筆記旁註：`避免 bounding waiting`）。

<!-- PDF Page 129 -->

> 頂端隨記：懂 $\rightarrow$ 表達

##### 正確性證明 ($\star\star$)

**[1] Mutual exclusion**

$\langle pf \rangle$ 若 $P_i, P_j$ 同時想進 C.S.，則 `flag[i]` 及 `flag[j]` 會皆為 `True`。當 $P_i, P_j$ 分別作到 `while` 測試時，代表它們已分別先後作過 `turn = j` 及 `turn = i` 之設定，差別只是先後有別而已，故 `turn` 值僅會為 $i$ 或為 $j$ 之其中一個。$\therefore$ 只有 $P_i$ 或 $P_j$ 一人可進 C.S.。$\therefore$ **互斥滿足**。

**[2] Progress**

$\langle pf \rangle$
- **(I)** 假設 `turn` 值為 $i$，但 $P_i$ 不想進 C.S.，即 `flag[i]` 為 `False`。若此時 $P_j$ 想進入 C.S.，則 $P_j$ 必可離開 `while`（$\because$ `flag[i]` 為 `False`）而進入 C.S.，**不會被 $P_i$ 所阻礙**。
- **(II)** 若 $P_i, P_j$ 皆想進入 C.S.，則在有限的時間內必可決定出 `turn` 值為 $i$ 或為 $j$，而讓 $P_i$ or $P_j$ 進入 C.S.。$\therefore$ **No Deadlock**。

**[3] Bounded waiting**

$\langle pf \rangle$ 假設 `turn` 值為 $i$，而 $P_i$ 已先進入 C.S.，$P_j$ 在等待中。若 $P_i$ 離開 C.S. 後（先將 `flag[i]` 設為 `False`，手放下），又立刻想再進入 C.S.，則 $P_i$ 必定會將 **`turn` 設為 $j$**，使得 $P_i$ 無法再度先於 $P_j$ 進入 C.S.。$\therefore P_j$ 至多等 $1$ 次後即可進入 C.S.。

##### 變形練習 (Ex)：對稱性修改

以 $P_i$ 原型為基準進行對稱性修改：

```c
repeat
    flag[i] = True;
    turn = i;                               /* 原為 turn = j */
    while (flag[j] and turn == i) do no-op; /* 原為 turn == j */
    /* C.S. */
    flag[i] = False;
until False
```

- **(1) 紅筆修改 — 正確！權杖互換**：將 `turn = j` 改為 `turn = i` 且 `turn == j` 改為 `turn == i`（即 `turn = i` 時 $P_j$ 進、`turn = j` 時 $P_i$ 進）。
- **(2) 正確 — 旗子互換**：`flag[i]` 代表 $P_j$ 有意、`flag[j]` 代表 $P_i$ 有意（對稱性互換，初值與設值對應調整）。
- **(3) 鉛筆＋紅筆 — 正確**：同時進行對稱性修改（權杖與旗子皆對稱互換）。

---

<!-- PDF Page 130 -->

## $n$ 個 Processes 之 C.S. Design

### Bakery's algo. (麵包店取號碼牌)

#### (一) 觀念

客人要先取得號碼牌，才可以入店買麵包。

- 號碼值最小的客人優先入店。
- 若有多個人取得相同號碼，則以 **ID 最小者**優先入座。

#### (二) 共享變數宣告如下

1. `choosing : [0...(n-1)] of Boolean;` 初值皆為 `False`
   - **意義**：

$$choosing[i] = \begin{cases} \text{True} : \text{表 } P_i \text{ 正在取號碼牌中} \\ \text{False} : \begin{cases} \text{初值} \\ P_i \text{ 已取得號碼牌} \end{cases} \end{cases}$$

2. `Number : [0..(n-1)] of int;` 初值皆為 $0$，代表各 process 之號碼值。
   - **意義**：

$$number[i] = \begin{cases} 0 : P_i \text{ 無意進入 C.S.} \\ > 0 : P_i \text{ 有意進入 C.S.} \end{cases}$$

#### (三) 數學函數 (used) 如下

1. `MAX`：取最大值（給 `number generator` 使用）。
2. `(a, b) < (c, d)`：若 $a < c$ 或 $(a == c \text{ 且 } b < d)$，則上式成立（$a == c$ 表號相同，$b < d$ 表比 ID）。

#### (四) $P_i$ 之程式如下

```c
repeat
    choosing[i] = True;                                    /* 正在取 */
    Number[i] = MAX(number[0], ..., number[n-1]) + 1;
    choosing[i] = False;                                   /* 已取得 */
    for j = 0 to (n-1) do                                  /* 一一檢測所有 processes */
    {
        while (choosing[j]) do no-op;                      /* 如正在取暫等 */
        while (number[j] != 0 and (number[j], j) < (number[i], i))
            do no-op;                                      /* number[j] != 0: 對方有意願; (number[j], j) < (number[i], i): 比 number、ID，號碼值小進 */
    }
    /* C.S. */
    Number[i] = 0;                                         /* 表明 Pi 無意 */
    /* R.S. */
until False
```

<!-- PDF Page 131 -->
### Bakery Algorithm 進階問答與正確性證明

#### Q1：為何會有多個 Processes 取得相同 `Number` 值？

`<Ans>`：令目前 $\text{MAX}(\text{Number}[0], \dots, \text{Number}[n-1])$ 值 $= k$。若 $P_i$、$P_j$（$i \neq j$）想進入 C.S.，其執行順序如下：

| 時間 | $P_i$ | $P_j$ |
| :--- | :--- | :--- |
| $T_1$ | 執行 `MAX(...) + 1` 得到 $k + 1$，但尚未 assign 回 `Number[i]` | — |
| $T_2$ | — | 執行 `Number[j] = MAX(...) + 1`（此時讀取之 `MAX(...)` 仍為 $k$），$\therefore \text{Number}[j] = k + 1$ |
| $T_3$ | 將 $k + 1$ assign 回 `Number[i]`，$\therefore \text{Number}[i]$ 也是 $k + 1$ | — |

因此，$P_i$ 與 $P_j$ 會取得相同號碼（同號）。

---

#### Q2：證明正確性

`<pf>`：

1. **`[1]` Mutual exclusion：OK**
   - **Case 1**：若各 Process 之 `Number` 值皆 $> 0$，且皆不相同 $\Rightarrow$ 則具有最小的 `Number` 值之 Process 得以進入 C.S.，其餘等待 $\Rightarrow$ 滿足唯一性（$\because$ 號碼皆不同，$\therefore$ 最小值只有一個）。
   - **Case 2**：若多個 Processes 取得相同之最小號碼值 $\Rightarrow$ 則以 Process ID 最小者得以進入 C.S.，其餘等待。又 Process ID 具唯一性，$\therefore$ 最小值也只有 1 個 Process。
   - $\Rightarrow$ 由上述兩 Case 知，互斥成立。

2. **`[2]` Progress：OK**
   - **(i)** 若 $P_i$ 不想進入 C.S.，則代表 $\text{Number}[i]$ 值為 $0$。若此時 $P_j$（$j \neq i$）想進入 C.S.，則當 $P_j$ 在 `for` loop 中檢測到 $P_i$ 時，必可跳出（exits）第二個 `while` 迴圈，不會被 $P_i$ 所阻礙。
   - **(ii)** 若多個 Processes 想進入 C.S.，則在有限的時間內，必有一個 Process（具最小 `Number` 值或同號中 Process ID 最小）可以順利執行（run）完 `for` loop，進入<!-- PDF Page 132 --> C.S.，因此 **No Deadlock**。

3. **`[3]` Bounded waiting：OK**
   - 假設 $n$ 個 Processes 皆想進入 C.S.，其 `Number` 值皆 $> 0$。令 $P_i$ 拿到**最大**的號碼牌，令為 $k$，代表其他 $(n - 1)$ 個 Processes 皆會先於 $P_i$ 進入 C.S.（假設統稱為 $P_j$，$j \neq i$）。
   - 若 $P_j$（$j \neq i$）離開 C.S. 後又立刻想再進入 C.S.，則 $P_j$ 再度取得之 `Number` 值必定大於 $k$（側邊註記：$\because$ 號碼牌是越給越大）。
   - $\therefore P_j$ 不會再先於 $P_i$ 進入 C.S.。
   - $\therefore P_i$ 至多等 $(n - 1)$ 次後即可進入 C.S.。

---

#### Q3：移除 `"while (choosing[j]) do no-op;"` 會如何？

> 題目提示：會違反何種性質？（如違反互斥，其餘 2 項也不用驗證）

`<Ans>`：**違反 Mutual exclusion**（$P_i$、$P_j$ 可同時進入 C.S.）。

- **反例說明**：令 $P_i$、$P_j$（$i \neq j$）皆想進入 C.S.，且令 Process ID 為 $i < j$，並令 $\text{Number}[0], \dots, [n-1]$ 初值皆為 $0$。若 $P_i$、$P_j$ 以下列順序交錯執行：

| 時間 | $P_i$（比喻：老太婆） | $P_j$（比喻：年青人） |
| :--- | :--- | :--- |
| $T_1$ | `choosing[i] = True` | — |
| $T_2$ | 執行 `MAX(...) + 1` 得到 $1$，但尚未 assign 回 `Number[i]` | — |
| $T_3$ | — | 執行 `choosing[j] = True`<br>`Number[j] = MAX(...) + 1`，$\therefore \text{Number}[j] = 1$<br>`choosing[j] = False`<br>$P_j$ 可順利跑完 `for` loop 進入 C.S. 中（因此時 $\text{Number}[i]$ 為 $0$［因尚未 assign 回 `Number[i]`］，$\therefore P_j$ 不會被 $P_i$ 卡住） |
| $T_4$ | 將 $1$ assign 回 `Number[i]`，$\therefore \text{Number}[i] = 1$<br>`choosing[i] = False`<br>$P_i$ 也可順利 run 完 `for` loop 而進入 C.S.（因 $P_i$ 的 $\text{Number}[i]$ 雖然與 $\text{Number}[j]$ 同號［同為 $1$］，而 Process ID 是 $i < j$，$\therefore P_i$ 不會被 $P_j$ 卡住） | — |

- $\therefore$ 互斥違反。

> [!NOTE]
> 側邊筆記註解：若恢復該行 `while (choosing[j])`（$\Delta$），年青人（$P_j$）就必須等待（wait）老太婆（$P_i$）領完號碼牌。

<!-- PDF Page 133 -->
> **\[Homework\]**
> - 2 個 Process 之 C.S. Design：Dekker's algo.（P.6-70 乙乙）
> - $n$ 個 Processes 另 1 個：P6-11 Peterson's solution（不用研究）

---

## Hw instructions support (by CPU)

由 CPU 提供的特殊硬體指令（special Hardware instruction）支援：

- **I. `Test-and-set` 指令**
- **II. `SWAP` 指令**

---

## Test-and-set

### (一) Def：此指令之功能如下

```pascal
function Test-and-set(Var Target: Boolean)
begin
    Test-and-set := Target    // 傳回 Target 之值
    Target := True;           // 且 Target 設為 True
end
```

> [!IMPORTANT]
> 考試時務必寫出：**☆ 且此指令本身已確保是 atomically executed（不可分割執行）**。

#### Note：以 C 語言格式看

```c
int Test-and-set(int *Target) {
    int temp;
    temp = *Target;
    *Target = 1;    // 進來必設 1；Lock 設為 1 (佔用)
    return temp;    // 原 target 值
}
```

- **回傳值意義**：
  - 原 `*Target` 為 `0`（表示沒人用）$\rightarrow$ `return 0` $\rightarrow$ 進入 C.S.。
  - 原 `*Target` 為 `1`（表有人在用）$\rightarrow$ `return 1` $\rightarrow$ 進入空 loop 等待。
- **常見疑問**：為何不直接 `return *Target;`？因為需要丟回**原本** `Target` 的值（在設為 `1` 之前的值）。

---

### (二) 用於 C.S. Design 上有兩個版本

#### `[Algo 1]`

1. **I. 共享變數如下**：只有一個變數
   - `Lock : Boolean = False;`（初值；拿到 `0` 之 Process 可進 C.S.）

2. **II. $P_i$ 之程式**（拿鎖去 test，屬於「亂集團」搶鎖模式）：

```pascal
repeat
    while (Test-and-set(Lock)) do no-op;
    C.S.
<!-- PDF Page 134 -->
    Lock = False;
    R.S.
until False
```

3. **分析**：
   - **(1) Mutual exclusion：OK**
     - `<pf>`：

| 時間 | $P_i$ | $P_j$ |
| :--- | :--- | :--- |
| $T_1$ | 先執行 `Test-and-set(Lock)`，會傳回 `False`（即 `return temp` 為 `0`，`while(0);` 跳出），且會將 `Lock` 設為 `True`（`*Target = 1`）。$\therefore P_i$ 可進入 C.S. | — |
| $T_2$ | — | 執行 `Test-and-set(Lock)`，會傳回 `True`（即 `while(1);` 空 loop），且將 `Lock` 設為 `True`。$\therefore P_j$ 等待（卡在 `while` 中） |

   - **(2) Progress：OK**（離開後設 `Lock = False`，不干預 Lock 設定）。
   - **☆ (3) 違反 Bounded waiting（因亂集團）**
     - **說明**：若 $P_i$ 已在 C.S. 中，而 $P_j$ 已先讓 $P_i$ 進入並正在等待進入 C.S. 中；若 $P_i$ 離開 C.S. 後，又立刻想再進入 C.S. 中，則 $P_i$ 有可能再度先於 $P_j$ 執行 `Test-and-set(Lock)` 而再度先於 $P_j$ 進入 C.S.。$\therefore P_j$ 可能發生 **Starvation**。

---

#### `[Algo 2]`：正確的解法

1. **I. 共享變數如下**：
   - ① `Lock : Boolean = False`
   - ② `waiting : [0 .. n-1] of Boolean`，初值皆為 `False`
   - **意義**：
     $$
     \text{waiting}[i] =
     \begin{cases}
     \text{True} : \text{表 } P_i \text{ 想進入，在等待進入 C.S. 中} \\
     \text{False} :
     \begin{cases}
     \text{初值} \\
     P_i \text{ 已進入 C.S. 中，不用等（沒有在等）}
     \end{cases}
     \end{cases}
     $$

2. **II. $P_i$ 的程式如下**：
   - 令 `key`、`j` 為區域變數。
   - **核心設計理念**（頂部筆記）：創造 FIFO 順序；進入 C.S. 的 2 個條件：1. 有無等待（`waiting[i]`）；2. 有無拿到 `key`。

<!-- PDF Page 135 -->
```pascal
repeat
    waiting[i] = True;                   // Pi 想進入，在等待中
    key = True;
    while (waiting[i] and key) do        // 想進 & key is 1 (去搶 lock)
        key = Test-and-set(Lock);        // 如 Lock 為 0 => key 會為 0 (acquire a lock) -> 進 C.S.，表搶到 key
    waiting[i] = False;                  // ☆ 表明 Pi 已可進入 C.S.，不用等了
    C.S.
    j = (i + 1) % n;                     // j 為 i 的 next
    while ((j != i) and (not waiting[j])) do    // 尚未繞完一圈 & Pj 沒在等（找下一個想進 C.S. 之 Pj）
        j = (j + 1) % n;
    if (j == i) then                     // 成立 -> 表其他人皆不想進入 C.S.
        Lock = False;                    // releases the lock
    else
        waiting[j] = False;              // Pj 不用等，可以進去了
    R.S.
until False
```

- **交棒搜尋 `waiting` 陣列狀態示意**：
  - **情況 A（尚有其他 Process 在等待）**：$P_i$ 在索引 $1$（剛結束 C.S.），`j` 從索引 $2$ 開始往後找，跳過 `F` 直到找到第一個 `T`（例如索引 $n-3$），將其 `waiting[j]` 設為 `False` 並交棒給它（`Lock` 保持 `True`）。

| 索引 | `0` | `1` ($P_i$, C.S.) | `2` (`j` 起點) | `...` | $n-4$ | $n-3$ (`j` 停駐點) | $n-2$ | $n-1$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `waiting` | `F` | `F` | `F` | `F` | `F` | **`T`** | `F` | `T` |

  - **情況 B（無人等待）**：`j` 繞完一圈回到 $i$（$j == i$），表示全部皆為 `F`，因此執行 `Lock = False` 釋放鎖。

| 索引 | `0` | `1` ($P_i$, C.S.) | `2` (`j` 起點) | `...` | $n-1$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `waiting` | `F` | `F` | `F` | `F` | `F` |

---

### 正確性之證明（`[Algo 2]`）

#### `[1]` Mutual exclusion

`<pf>`：$P_i$ 要進入 C.S. 之條件有二個可能（因為迴圈條件是 `while (waiting[i] and key)`）：

- **Case 1：`key` 值變為 `False`**
  - $\Rightarrow$ 代表 $P_i$ 是第一個執行 `Test-and-set(Lock)` 指令者，才能將 `key` 改為 `False`（因 `Lock` 初值為 `False`，其餘人執行時皆會拿到 `True` 而必須等待）。
  - $\therefore$ 唯一性確立。
- **Case 2：`waiting[i]` 值為 `False`**
  - $\Rightarrow$ $P_i$ 自己不會在迴圈中將 `waiting[i]` 值改為 `False`，必定是由 C.S. 離開之 Process 才有可能改變 $P_i$ 之 `waiting[i]` 值為 `False`，且每次離開只會改 $1$ 個 Process。而從 C.S. 離開者必只有 $1$ 個 Process（因只有 $1$ 個能進入）。
  - $\therefore$ 唯一性也成立。
- $\therefore$ 由上述兩個 Cases 知，互斥成立。

<!-- PDF Page 136 -->
#### `[2]` Progress

（$\because$ 離開時有執行 `Lock = False` 或 `waiting[j] = False`，皆可讓正在 `wait` 之 Process 繼續執行下去［proceed］，不干預想進 C.S. 之 Process）

`<pf>`：
- **(i)** 若 $P_i$ 不想進入 C.S.（在 R.S. 中），$\therefore P_i$ 不會與其他 Processes 競爭 `Test-and-set` 之執行，且從 C.S. 離開者也不會去改變 `waiting[i]` 值，$\therefore P_i$ 不會參與進入 C.S. 之決策。
- **(ii)** 若多個 Processes 想進入 C.S.，則在有限的時間內必有一個 Process 優先執行 `Test-and-set(Lock)` 指令而得以進入，$\therefore$ **No Deadlock**。

#### `[3]` Bounded waiting

`<pf>`：假設 $n$ 個 Processes 皆想進入 C.S.，$\therefore$ 此時 `waiting[0] ~ [n-1]` 皆為 `True`。令 $P_i$ 是第 $1$ 個進入 C.S. 者，其餘皆在 `waiting`。當 $P_i$ 離開 C.S. 後，必定會將 $P_{(i+1)\%n}$ 之 `waiting` 值改為 `False`，讓 $P_{(i+1)\%n}$ 進入 C.S.，且 `Lock` 仍維持 `True`。依此類推，進入 C.S. 之順序為：

$$P_i, \; P_{(i+1)\%n}, \; P_{(i+2)\%n}, \; \dots, \; P_{(i-1)\%n}$$

此為 **FIFO order**（循環順序 `cyclic ordering`: $i+1, i+2, \dots, n-1, 0, 1, \dots, i-1$），任一 Process 至多等 $(n - 1)$ 次，$\therefore$ **No Starvation**。

---

#### Q：將 `"waiting[i] = False"` 移除後會如何？

`<Ans>`：**違反 Progress**

- **狀態示意**：若 $P_i$、$P_j$ 皆想進入 C.S.，$\therefore \text{waiting}[i] = \text{waiting}[j] = \text{True}$。
- **反例追蹤**：
  - **$T_1$**：令 $P_i$ 先進入 C.S.，$\therefore$ `Lock` 變成 `True` 而 $P_j$ 等待；但因移除了該行，此時 `waiting[i]` 仍為 `True`（沒有改成 `False`）。
  - **$T_2$**：當 $P_i$ 離開 C.S. 後，發現 $P_j$ 想進入 C.S.，$\therefore$ 將 `waiting[j]` 改為 `False`，讓 $P_j$ 進入 C.S.，而 $P_i$ 回到 R.S. 中。
  - **$T_3$**：當 $P_j$ 離開 C.S. 後，會誤以為 $P_i$ 想進入 C.S.（$\because \text{waiting}[i]$ 為 `True`），<!-- PDF Page 137 -->而將 `waiting[i]` 改為 `False` 讓 $P_i$ 進入 C.S.（宛如通知 $P_i$「不用等了，可以進去了！」），但此時 $P_i$ 根本不想進入 C.S.，此時**違反 Progress (i)**。
  - **☆☆ 更嚴重後果**：此時 `Lock` 仍為 `True`（因為 `Lock` 設為 `False` 之條件為「其他人皆沒在等」，但剛才 $P_j$ 誤判 $P_i$ 在等而硬讓 $P_i$ 進，像硬塞 `key` 給 $P_i$），之後沒有 Process 得以進入 C.S.，形成 **Deadlock**，**違反 Progress (ii)**。

---

## SWAP 指令（兩值互換）

### (一) Def

```c
void SWAP(int *a, int *b)
{
    int temp = *a;
    *a = *b;
    *b = temp;
}
```

且保證指令已是 **atomically executed**（手寫筆記：`atomilly execution`）。

---

### (二) 用於 C.S. Design 上

#### `[Algo 1]`

1. **I. 共享變數**：
   - `Lock : Boolean = False;`

2. **II. $P_i$ 之程式**（`key` 為區域變數）：

```pascal
repeat
    key = True;
    repeat
        SWAP(Lock, key)
    until (key == False)
    C.S.
    Lock = False
until False
```

3. **分析**：
   - **(1) Mutual exclusion = OK**
   - **(2) Progress：OK**
   - <!-- PDF Page 138 -->**(3) 違反 Bounded waiting（亂集團）**

---

#### `[Algo 2]`

借用 `Test-and-set` 之 `[Algo 2]`，僅需改寫一行：

```pascal
while (waiting[i] and key) do
    // key = Test-and-set(Lock);   --> 換成：
    SWAP(Lock, key);
```

---

## Semaphore（號誌）

> （筆記日期標記：`101.8.14` / `8/14`）

### (一) Def

解決 C.S. Design 及 Processes synchronization problem 之 Data type（資料型別）。令 `S` 是一個 semaphore type 之變數，`S` 為整數，則在 `S` 上會提供兩個 **atomic operations**：`wait(S)`（or `P(S)`）及 `signal(S)`（or `V(S)`）。

其定義如下：

1. **`wait(S)`**：
```c
while (S <= 0) do no-op;
S = S - 1;
```

2. **`signal(S)`**：
```c
S = S + 1;
```

---

### (二) 用於 C.S. Design 上，如下

1. **I. 共享變數宣告如下**：
   - `mutex : semaphore = 1;`（初值）

2. **II. $P_i$ 之程式如下**：

```pascal
repeat
    wait(mutex)
    C.S.
    signal(mutex)
    R.S.
until False
```

<!-- PDF Page 139 -->
3. **互斥分析（OK）**：

| 時間 | $P_i$ | $P_j$ |
| :--- | :--- | :--- |
| $T_1$ | 執行 `wait(mutex)`，$\because \text{mutex} = 1$，$\therefore P_i$ 可 exits `while` loop 且 `mutex` 減 $1$ 成為 $0$，$\therefore P_i$ 進入 C.S. | — |
| $T_2$ | — | 執行 `wait(mutex)`，$\because \text{mutex} = 0$，$\therefore P_j$ 卡住 |

---

### (三) 問題：Programmer 可能會誤用，造成互斥違反或 Deadlock 之問題

#### 例 1：`S : semaphore = 1;`

- **(i) 先 `signal` 後 `wait`**：
  ```pascal
  repeat
      signal(S);
      C.S.
      wait(S);
      R.S.
  until False
  ```
  $\Rightarrow$ **違反互斥**（因 $S \ge 2$，多個 Processes 可同時進入 C.S.）。

- **(ii) 連續兩次 `wait`**：
  ```pascal
  repeat
      wait(S);    // 若 P1 通過後，P2 卡在此處
      C.S.
      wait(S);    // P1 執行到此處亦卡住
      R.S.
  until False
  ```
  $\Rightarrow$ **形成 Deadlock**（無人 release）。

#### ☆ 例 2：`S1, S2 : semaphore = 1;`

| 時間 | $P_i$ | $P_j$ | 號誌狀態追蹤 |
| :--- | :--- | :--- | :--- |
| 初值 | — | — | $S_1 = 1,\; S_2 = 1$ |
| $T_1$ | `wait(S1);` | — | $S_1 = 0,\; S_2 = 1$ |
| $T_2$ | — | `wait(S2);` | $S_1 = 0,\; S_2 = 0$ |
| $T_3$ | `wait(S2);`（$P_i$ 卡住） | — | $S_1 = 0,\; S_2 = 0$ |
| $T_4$ | — | `wait(S1);`（$P_j$ 卡住） | $S_1 = 0,\; S_2 = 0$ |
| 後續（無法到達） | `signal(S1);`<br>`signal(S2);` | `signal(S2);`<br>`signal(S1);` | — |

$\therefore$ **可能形成 Deadlock（死結）**。

<!-- PDF Page 140 -->
## 簡單的 Synchronization Problem 之解決（同步問題）

### (一) 何謂 Synchronization？

**Def**：Process 因為某些 event 之發生而被迫 `waiting`，無法往下執行，必須**等**其他 Processes do something 後，才有機會往下執行。

---

### (二) 例 1

$P_1$ 與 $P_2$ 並行：
- $P_1$：`... A; ...`
- $P_2$：`... B; ...`

規定：「**敘述 $A$ 必須在 $B$ 之前執行**」，請用 Semaphore 達成。

`<Ans>`：宣告共享變數 `S : semaphore = 0;`（初值）

```mermaid
flowchart LR
    subgraph P1["P1"]
        A["A;"] --> Sig["signal(S);"]
    end
    subgraph P2["P2"]
        Wait["wait(S);"] --> B["B;"]
    end
    Sig -- "解救 (S = 0 -> 1)" --> Wait
```

- $P_1$：執行 `A;` 後呼叫 `signal(S);`（解救正在等待 $S$ 的 $P_2$）。
- $P_2$：執行 `B;` 前先呼叫 `wait(S);`（確保 $A$ 先執行完畢）。

---

### 例 2

令 `S1, S2 : semaphore = 0;`，規定執行順序必須是：**$A, B, C$**。請在 3 個 Processes 之適當處填入適當敘述完成。

- **題目框架**：
  - $P_1$：`...` `A;` `[填空 1]`
  - $P_2$：`...` `[填空 2]` `B;` `[填空 3]`
  - $P_3$：`...` `[填空 4]` `C;`

`<Ans>`：

| $P_1$ | $P_2$ | $P_3$ |
| :--- | :--- | :--- |
| `...` | `...` | `...` |
| `A;` | `wait(S1);` | `wait(S2);` |
| `signal(S1);` | `B;` | `C;` |
| — | `signal(S2);` | — |

<!-- PDF Page 141 -->
### 例 3（Cycle 執行）

`Ex:` 若要求 $A \rightarrow B \rightarrow C$ 呈現 Cycle（循環）執行，應如何設計？

`<Ans>`：宣告 `S1, S2, S3 : semaphore = 0;`（三個皆設為 $0$，搭配迴圈控制）

```mermaid
flowchart LR
    A["P1: A"] --> B["P2: B"] --> C["P3: C"] --> A
```

| $P_1$（`loop`） | $P_2$（`loop`） | $P_3$（`loop`） |
| :--- | :--- | :--- |
| `A` | `wait(S1);` | `wait(S2);` |
| `signal(S1);` | `B` | `C` |
| `wait(S3);` | `signal(S2);` | `signal(S3);` |

---

### ☆ 例 4（列出可能執行順序）

`Ex:` 宣告：
- `S1 : semaphore = 1;`（誰搶到誰先做）
- `S2 : semaphore = 0;`（**Clue**）

三個 Process 之程式碼如下：

| $P_1$ | $P_2$ | $P_3$ |
| :--- | :--- | :--- |
| `wait(S1);` | `wait(S2);` | `wait(S1);` |
| `A;` | `B;` | `C;` |
| `signal(S1);` | `signal(S1);` | `signal(S2);` |

題目：列出 $A, B, C$ 之可能執行順序。

`<Ans>`：
- 由 `S2` 初值為 $0$ 可知，$P_2$ 的 `wait(S2);` 必須等待 $P_3$ 的 `signal(S2);` 才能執行，因此 **$C \rightarrow B$（$C$ 必在 $B$ 之前）**。
- 檢查所有 $6$ 種排列：
  - ~~`ABC`~~（違反 $C \rightarrow B$）
  - **`ACB`**（**OK**：$A$ 做完放 `S1`，可接 $C$，再放 `S2` 給 $B$）
  - ~~`BAC`~~（違反 $C \rightarrow B$）
  - ~~`BCA`~~（違反 $C \rightarrow B$）
  - ~~`CAB`~~（不可能：$C$ 執行完是放 `S2`，而 `S1` 尚未歸還，無法接 $A$）
  - **`CBA`**（**OK**：$C$ 搶到 `S1` 先做，做完放 `S2` 給 $B$，$B$ 做完放 `S1` 給 $A$）
- 故可能順序為：**`ACB`、`CBA`**。

---

### 例 5（共享變數最終值計算）

`Ex:` 已知：
- `C : shared int = 5;`
- `S1 : semaphore = 1;`
- `S2 : semaphore = 0;`

求下列 Processes 執行一次後，`C` 之最終值為？

**`[1]`**
- $P_i$：`C = C + 1`
- $P_j$：`C = C - 1`

`<Ans>`：**`4 or 5 or 6`**（因無任何互斥保護，可能發生 Race Condition 導致覆寫結果）。

<!-- PDF Page 142 -->
<!-- 筆記頁碼：135 -->

**[2]**

| $P_i$ | $P_j$ |
| :--- | :--- |
| `wait(S1);` | `wait(S1);` |
| `c = c + 1;` | `c = c - 1;` |
| `signal(S1);` | `signal(S1);` |

`<Ans>` `5`

**[3]**

| $P_i$ | $P_j$ |
| :--- | :--- |
| `...` | `...` |
| `wait(S2);` | `c = c + 1;` |
| `c = c * 2;` | `signal(S2);` |

**Ans：**
$$c = c + 1 \Rightarrow c = 6$$
$$c = c * 2 \Rightarrow c = 12$$

> [!IMPORTANT]
> **心得：**
> Semaphore 之初值，扮演重要關鍵，一般而言：
> - **（互斥）** 若初值 $= 1 \Rightarrow$ 互斥控制之用
> - **（同步）** 初值 $= 0 \Rightarrow$ **強迫等待**，直到別人 do something。
> - **Note：** 初值**不限定** $0$ or $1$ 而已，看你的 Application 而定。

## 著名的同步問題之解決（Using Semaphore）

## Producer-Consumer Problem（生產者－消費者問題）

- **Producer**：process 專門產生 info 供其他人使用。
- **Consumer**：process 專門消耗別人所產出之 info。

**eg.**

```mermaid
flowchart LR
    P["列印字元之程序 (producer)"] --> C["Printer driver (Consumer)"]
```

### （一）在 Shared Memory 溝通方式下，Model 如下：

<!-- PDF Page 143 -->
<!-- 筆記頁碼：136 -->

```mermaid
flowchart LR
    P["Producer"] -->|"產生 item"| B["共享的 Buffer"]
    B -->|"取出 item"| C["Consumer"]
```

**再細分成兩類型：**

1. **Bounded Buffer（令大小 $= n$）**
   - **同步條件：**
     1. **當 Buffer 滿，Producer 被迫等**
     2. **當 Buffer 空，Consumer 被迫等**
2. **Unbounded Buffer（容量無限）**
   - **Producer 無須被迫等**
   - **Buffer 空，Consumer 等**

### （二）Bounded Buffer Producer-Consumer

#### 【程式一】

**I. 共享變數如下：**

1. `Buffer: array [0..(n-1)] of items;`
2. `in, out: int = 0;`
   - `in`：下一個空位（the next free position）
   - `out`：first full position

> 側邊註記：`1h12m`、`6-3`

**II. Producer 程式如下**（側邊註記：`Enqueue`）

```c
repeat
    { /* 區域 */
        produce an item in nextp;
        while ((in + 1) % n == out) do no-op; // Buffer 滿了
    }
    Buffer[in] = nextp; // 生產之 nextp 寫在 Buffer[in]
    in = (in + 1) % n;
until False
```

**Consumer 程式如下**（側邊註記：`Dequeue`）

```c
repeat
    while (in == out) do no-op; // Buffer 空
    nextc = Buffer[out];
    out = (out + 1) % n;
    Consume the item in nextc;
until False
```

<!-- PDF Page 144 -->
<!-- 筆記頁碼：137 -->

**分析：**

- 指標定義：
  - `in`：the next free
  - `out`：the first full
  - `in == out;` `// empty`
  - `((in + 1) % n) == out;` `// full`

Buffer 狀態示意（索引 `0, 1, 2, ..., (n-1)`）：

1. 初始與加入元素過程：初始 `in = 0, out = 0`；加入 2 個 item（索引 `0`, `1`）後，`out` 指向 `0`，`in` 移動至 `2`。
2. 滿狀態示意：

| 索引 | 0 | 1 | 2 | ... | (n-1) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 內容 | X | （空） | X | X | X |
| 指標 | | `↑ in` | `↑ out` | | |

> [!IMPORTANT]
> **此時 Producer 無法再加入 item**
> $\because$ **Buffer 滿（$\because (in + 1) \bmod n == out$ 了）**
> **由此可知：【程式一】最多可利用 $(n - 1)$ 格 space（at most），`in` 所指之格不用。**

#### 【程式二】：最多可利用 $n$ 格空間（`[恐] Ex`）

**I. 共享變數：多加 1 個變數**

```c
count: int = 0; // 代表 Buffer 內之 item 個數
```

**II. Producer 程式如下**

```c
repeat
    produce an item in nextp;
    while (count == n) do no-op; // 滿
    Buffer[in] = nextp;
    in = (in + 1) % n; // 前進下格
    count++;
until False
```

**Consumer 程式如下**

```c
repeat
    while (count == 0) do no-op; // 空
    nextc = Buffer[out];
    out = (out + 1) % n;
    count--;
    Consume the item in nextc;
until False
```

> 底部註記：參考 DS P.74

<!-- PDF Page 145 -->
<!-- 筆記頁碼：138 -->

> [!IMPORTANT]
> **分析：** 上述程式可充份利用 $n$ 格空間，但是 **`count` 此一共享變數卻有可能產生 race condition problem** $\therefore$ **仍不見得正確**。

### 利用 Semaphore 解 Producer-Consumer Problem

**背後思考之角度（要考慮）：**

1. 同步條件之滿足 `// synchronization`
2. 共享變數要作互斥控制，防止 race condition
   - `↳ eg: Buffer`（內含 `in`, `out`, `count`）

**I. 共享變數宣告如下：**

除了 `Buffer`, `in`, `out`, `count` 之外，另加上：

1. **`mutex: semaphore = 1`**
   - $\Rightarrow$ **作為對 `Buffer` 之互斥控制，防止 race condition**
2. **`empty: semaphore = n`**
   - $\Rightarrow$ **代表 `Buffer` 內之（空格數目），因此若為 $0$，表 `Buffer` 滿 $\Rightarrow$ 卡住 producer $\rightarrow$ 用作同步**
3. **`full: semaphore = 0`**
   - $\Rightarrow$ **代表 `Buffer` 內（填入 item 之格數），$\therefore$ 若為 $0 \Rightarrow$ 代表 `Buffer` 空，用以卡住 consumer $\rightarrow$ 用作同步**

**II. Producer 程式**（側邊註記：`【code 變簡單】`）

```c
repeat
    produce an item in nextp; // n 到 0 時
    wait(empty); // (start 等空格) 同步 // Buffer 滿，則等 consumer
    wait(mutex); // 互斥存取，可通過？
    add nextp into Buffer
    signal(mutex); // 解除互斥
    signal(full); // 可救 consumer（強迫 consumer 等待之同步）
until False
```

<!-- PDF Page 146 -->
<!-- 筆記頁碼：139 -->

**Consumer 程式**

```c
repeat
    wait(full); // 同步
    wait(mutex);
    retrieve an item in nextc from Buffer
    signal(mutex);
    signal(empty); // 接著 producer
    Consumes the item in nextc
until False
```

> 側邊註記：`（下）18m`

**Ex：順序互換之問題**

```c
// Producer
...
T1: wait(mutex);
T2: wait(empty); // (P) 卡
...
signal(mutex);
signal(full);
...
```

**會如何？**

`<Ans>` **可能形成 Deadlock**

**eg.：** 若目前 **Buffer 滿**，`mutex = 1 -> 0`；**要先 check 是否為滿，否則不可先控制 `mutex`**。

```c
// Consumer
T3: wait(mutex); // (C) 卡，2 方皆卡住
wait(full);
```

> 底部註記：
> 思考：初始：$n$ 分空，$0$ 分滿 － 合理
> 但 code 相反
> 生產者等空，消費者等滿（因其為 $0$ wait 合理）

<!-- PDF Page 147 -->
<!-- 筆記頁碼：140 -->

## Reader-Writer Problem（讀取者－寫入者問題）

### （一）描述：

```mermaid
flowchart LR
    R["Readers (多個)"] -->|"只有 reading 動作"| D["共享 Data objects"]
    W["Writers (多個)"] -->|"寫入、更新"| D
```

**必須滿足的基本的同步條件：**

1. **R 與 W 互斥**
2. **W 與 W 互斥**

**此外，可再細分為兩類型：**

- **I. First reader/writer Problem**
  - $\Rightarrow$ **對 reader 有利，writer 不利之 case**
  - $\therefore$ **writer 可能 starvation**
- **II. Second read/writer Problem**
  - $\Rightarrow$ **對 writer 有利，reader 不利**
  - $\therefore$ **reader 可能 starvation**

### First Reader / Writer Problem

#### （一）何謂對 reader 有利，writer 不利？

```mermaid
flowchart LR
    T2["T2: W1 到"] -->|"卡住"| CS["T1: R1 已在 reading (R2, R3, R4... 皆先於 W1 進入)"]
    T3["T3: R2 到，可進入"] -->|"進"| CS
    T4["T4: R3 到，可進"] --> CS
    T5["T5: R4 到"] --> CS
    CS -->|"走"| Exit["離開"]
```

> [!IMPORTANT]
> **因此若此時有源源不絕之 reader 到達，則 writers 可能 starvation。**

#### （二）共享變數宣告如下：

1. **`wrt: semaphore = 1;`**
   - $\Rightarrow$ **提供 R/W（reader）與 W/W（writer）之基本互斥控制，同時兼**

<!-- PDF Page 148 -->
<!-- 筆記頁碼：141 -->

   - **用作同步 $\rightarrow$ 兼提供對 writer 不利之控制（對 writer 作互斥控制）**
     - 頂部註記（指向「用作同步」）：`first or last reader (enter / exit c.s.)`
2. **`readcnt: int = 0;` `// 統計 readers 個數`**
3. **`mutex: semaphore = 1`**
   - $\Rightarrow$ **對 `readcnt` 作互斥，防止 race condition**

#### （二）Writer 程式如下：

```c
...
wait(wrt); // 同步（卡住 writer）
執行 writing 工作
signal(wrt);
...
```

#### Reader 程式如下：

> 側邊註記：`(P1 ... P2) ->`（卡）

```c
wait(mutex); // 通過 readcnt 互斥
readcnt = readcnt + 1; // 對 reader 個數加 1
if (readcnt == 1) then wait(wrt); // first (*): 同步，探測可否通過 R/W 互斥
signal(mutex); // 解除 readcnt 之互斥
執行 reading 工作;
wait(mutex);
readcnt = readcnt - 1;
if (readcnt == 0) then signal(wrt); // last: 表 no reader，解除 R/W 互斥
signal(mutex);
```

**`* readcnt == 1` 成立，表示？**

- **你是第 1 個 reader，1st reader**
- （第 1 個探兵，後面還有十萬大軍，也組起對 reader 的有利防衛）
- 看有無 writer：
  - 有，就卡住
  - 無，通過，且順便擋住 writer
- **佇列狀態分析：**
  - （同步）第 1 個 reader 卡在 `wrt` $\rightarrow$ `one reader is queued on wrt. (wrt)`
  - （互斥）後續 readers 卡在 `mutex` $\rightarrow$ `(n-1) readers are queued on mutex`

<!-- PDF Page 149 -->
<!-- 筆記頁碼：142 -->

> 頁首註記：`Date 101.8.17 No. 17`

**Demo 1：為何對 reader 有利？** `readcnt = 0 -> 1 -> 2 -> 3`

```mermaid
flowchart LR
    T2["T2: W1 到"] -->|"卡在 wrt"| CS["T1: R1 到 (R2, R3 共用進入)"]
    T3["T3: R2 到，R2 也進"] --> CS
    T4["T4: R3 到，R3 也進"] --> CS
```

**Q：`readcnt = 0 -> 1`**

```mermaid
flowchart LR
    T2["T2: R1 到 (readcnt = 1, 卡在 wait(wrt))"] --> CS["T1: W1 已在寫"]
    T3["T3: R2 到 (readcnt = 1, 卡在 wait(mutex))"] --> CS
    T4["T4: R3 到 (readcnt = 1, 卡在 wait(mutex))"] --> CS
```

> 側邊註記：`6-24 ∴ second`、`8/17`

### Second Reader / Writer Problem

#### （一）何謂對 writer 有利，reader 不利？

```mermaid
flowchart LR
    T4["T4: W3 到 (等待)"] --> CS["T1: W1 已寫入中"]
    T3["T3: W2 到 (卡)"] --> CS
    T2["T2: R1 到，卡住"] --> CS
```

- `T5`: $W_1$ 走了，**優先放 $W_2$ 進**
- `T6`: $W_2$ 走，**優先放 $W_3$ 進**
- **$\Rightarrow$ 即若還有 writers waiting，則會優先放 writer 進**

#### （二）Solution：P.6-24 【Stallings 版】

**I. 共享變數宣告如下：**

1. `readcnt: int = 0;`（與 `x` 進行互斥控制）
2. `writecnt: int = 0;`（與 `y` 進行互斥控制）
3. `x: semaphore = 1;`
4. `y: semaphore = 1;`

<!-- PDF Page 150 -->
<!-- 筆記頁碼：143 -->

5. `z: semaphore = 1; // 作為 reader 進入區控制`
6. `wsem: semaphore = 1;`
   - **$\Rightarrow$ 提供 R/W，W/W 互斥之同步條件滿足**
7. `rsem: semaphore = 1;`
   - **$\Rightarrow$ 作為對 reader 不利之機制**

**II. Reader 程式**

```c
wait(z);
    wait(rsem); // 能否過對 reader 不利之控制？
        wait(x);
            readcnt = readcnt + 1;
            if (readcnt == 1) then wait(wsem);
        signal(x);
    signal(rsem);
signal(z);
執行 reading 工作
wait(x);
    readcnt = readcnt - 1;
    if (readcnt == 0) then signal(wsem); // 原筆記寫為 read == 0
signal(x);
```

**Writer 程式**

```c
wait(y);
    writecnt++;
    if (writecnt == 1) then wait(rsem); // 第 1 個 writer 築起對 reader 不利之控制
signal(y);
wait(wsem); // 可否過 R/W, W/W 之互斥控制？
    執行 writing 工作;
    wait(y);
        writecnt--;
        if (writecnt == 0) then signal(rsem); // (no writers) 解除對 reader 不利之控制 → 釋放 reader
```

<!-- PDF Page 151 -->
<!-- 筆記頁碼：144 -->

```c
signal(wsem); // 解除 R/W, W/W 互斥控制（放 waiting Wi 進）
signal(y);    // （註：原筆記括號線交叉標示先 signal(wsem) 再 signal(y)）
```

**Demo：對 writer 有利**

- `writecnt = 0 -> 1 (T1) -> 2 (T3) -> 3 (T4) -> 2 (T5) -> 1 (T6)`
- `rsem = 1 -> 0`
- `wsem = 1 -> 0`
- `z = 1 -> 0`
- `readcnt = 0`

```mermaid
flowchart LR
    T4["T4: W3 到 (卡 wsem)"] --> CS["T1: W1 寫入中"]
    T3["T3: W2 到 (卡 wsem)"] --> CS
    T2_1["T2-1: R2 到 (卡在 z)"] --> CS
    T2["T2: R1 到 (卡在 rsem)"] --> CS
```

- `T5`: $W_1$ 走，放 $W_2$ 進
- `T6`: $W_2$ 走，放 $W_3$ 進
- `T7`: 若 $W_3$ 走，`writecnt = 0`，`signal(rsem)`，$R_1$ 才有機會進入

## The Sleeping Barber Problem（理髮師睡覺問題）

> 註：`[Modern 版]`（筆記寫作 `Morden 版`）、`P.6-25`、（客戶也會睡覺）

### （一）問題：

- 若無客人，則 Barber 睡覺
- 客人到達，且 Barber is busy：
  1. if 有等待椅子，則坐下等待
  2. else leaves the shop

### （二）共享變數宣告如下：

1. **`Customers: semaphore = 0;`**
   - **$\Rightarrow$ 強迫 Barber waiting (sleeping) 之用 if no customer present**
2. **`Barbers: semaphore = 0;`**
   - **$\Rightarrow$ 強迫 customer waiting (sleeping) if the Barber is Busy now.**
3. **`waiting: int = 0;`**
   - **$\Rightarrow$ 統計坐在 waiting chair 上之客人數量**
   - 側邊註記：
     - `waiting = n`，客戶走人
     - `< n`：客戶坐下 `+1` / 客戶起身理髮 `-1`
4. **`mutex: semaphore = 1`**
   - **$\Rightarrow$ 作為對 `waiting` 之互斥控制，防止 race condition**

<!-- PDF Page 152 -->
<!-- 筆記頁碼：145 -->

### （三）Barber 之程式

> 側邊註記：一開始沒客人 $\rightarrow$ `wait(Customer);`；剪完再 `wait`

```c
repeat
    wait(Customer); // if NO 客人，則 sleeping
    wait(mutex); // 通過對 waiting 互斥
    waiting--; // 坐在 waiting chair 上之客戶數少 1
    signal(Barbers); // 叫醒客人（對應 Customer 之 wait(Barbers)）
    signal(mutex); // 解除 waiting 互斥控制
    cut-hair();
until False
```

### Customer 之程式

```c
wait(mutex); // 通過 waiting 之互斥？
if (waiting < n) then {
    waiting++;
    signal(customer); // 叫醒 Barber（對應 Barber 之 wait(Customer)）
    signal(mutex); // 解除 waiting 互斥
    wait(Barbers); // if Barber Busy now then sleeping.
    get-haircut();
}
else { // 離開店，不進入店內
    signal(mutex); // 解除 waiting 互斥
}
```

## The Dining Philosophers Problem（哲學家晚餐問題）

### （一）描述：

```mermaid
flowchart LR
    P0["哲學家 (左上)"] -->|"T0 取得"| C0["筷子 0"]
    P0 -->|"T5 無法取得 (等)"| C1["筷子 1"]
    P1["哲學家 (左下)"] -->|"T1 取得"| C1
    P2["哲學家 (右下)"] -->|"T2 取得"| C2["筷子 2"]
    P3["哲學家 (右上)"] -->|"T3 取得"| C3["筷子 3"]
    P4["哲學家 (上方)"] -->|"T4 取得"| C4["筷子 4 (一根筷子)"]
```

- 哲學家狀態：
  - `thinking` or `eating`
  - `hungry`
- **必須能夠取得左右兩筷子才能 eating，否則等待**

### （二）用 Semaphore 解

- （但此 solution 不正確）$\sim$ **deadlock**
- **思考點：以【筷子】為主角，筷子之使用 $\Rightarrow$ 必須互斥使用**

<!-- PDF Page 153 -->

### I. 共享變數如下：

- `chopstick = [0..4] of semaphore`，**初值皆為 1**

### II. $P_i$（哲學家 $i$ 號，$i = 0..4$）之程式如下

> [!NOTE]
> 側邊補充（對應下文 `[方法一]`）：宣告 `NO: semaphore = 4;`，並在 `hungry now;` 前加入 `wait(NO);`，在 `thinking now;` 前加入 `signal(NO);`。

```pascal
/* [方法一] 補充宣告：NO: semaphore = 4; */
repeat
    /* wait(NO);  <-- [方法一] 補充 */
    hungry now;
    wait(chopstick[i]);          // 拿左邊
    wait(chopstick[(i+1)%5]);    // 拿右邊
    eating now;
    signal(chopstick[i]);        // 放左邊
    signal(chopstick[(i+1)%5]);  // 放右邊
    /* signal(NO); <-- [方法一] 補充 */
    thinking now;
until False
```

### 分析：

有可能產生 Deadlock

> [!IMPORTANT]
> **例：** 若 $P_0 \sim P_4$ 哲學家**皆依序取得他們左邊筷子之後**，then，**每位哲學家皆無法取得右筷子，形成 Deadlock**。

### 解決方法：

#### `[方法一]`：至多允許 4 位哲學家上餐桌

- **Why ?（複習定理）**：
  - 參數定義：
    - $n$：processes
    - $2$：需 2 支筷子
    - $m$：5 根筷子（$m = 5$）
  - 定理推導（$1 \le MAX_i = 2 \le m$）：
    $$\sum_{i=1}^{n} MAX_i < n + m$$
    $$\therefore 2n < n + 5$$
    $$\therefore n < 5$$

#### `[方法二]`：規定：「除非哲學家可一次同時取得兩筷子，才准許持有筷子，否則不可持有任何筷子」

$\Rightarrow$ **破除「Hold & wait」條件**

#### `[方法三]`：使用 Asymmetric 作法

規定「偶數號」哲學家先取左再取右，「奇數號」哲學家先取右再取左

<!-- PDF Page 154 -->

$\Rightarrow$ **破除「Circular waiting」條件**

---

## Semaphore 的種類

> 補充說明：`supported as O.S. sys. calls.`

### （分類一）：依號誌值之值域來分

分為：
1. Binary semaphore
2. Counting semaphore

### （分類二）：semaphore 定義中是否有用到 Busy-waiting 技術來分

分為：
1. 有：Spinlock semaphore
2. 沒有：Non-Busy-waiting semaphore

---

## Binary semaphore 與 Counting semaphore

### I. Binary semaphore

#### Def：令 `S = Binary-semaphore`，其定義如下：

```c
wait(S):
    while (S <= 0) do no-op;
    S = S - 1;

signal(S):
    S = S + 1;
```

> [!IMPORTANT]
> 若 $S$ 之初值為 1，且正常用於 C.S. Design 上，則 **$S$ 值只會為 0 or 為 1 之兩個可能值，不會為負數，且無法統計（知道）有多少 processes 卡在 `wait(S)` 中**。

- **e.g.** `S = binary semaphore = 1` $\rightarrow$ `0` $\rightarrow$ `1`（依進出狀態變化）

```mermaid
flowchart TB
    W["等待中之 Processes：P4, P3, P2"] -->|"wait(S);"| CS["C.S. (Critical Section)"]
    CS -->|"signal(S);"| RS["R.S. (P1 離開進入 R.S.)"]
```

### II. Counting semaphore（計數型號誌）

#### (一) Def：

號誌值之值域不限定只有 0 或 1 兩種，而是**可以為負值，且若值為 $-N$，則代表有 $N$ 個 processes 卡在 wait 中**。

<!-- PDF Page 155 -->

> 頁首右上角註記：`像 →`（對照下頁 Non-Busy waiting Semaphore 之結構）

#### ★ (二) 請用 Binary semaphore 定義出 Counting semaphore

（`C: counting semaphore`，`wait(C)?`、`signal(C)?`）

##### I. 共享變數宣告如下：

1. `Value: int;` // 代表 Counting semaphore 號誌值
2. `S1: Binary semaphore = 1;`
   $\Rightarrow$ **提供對 `Value` 之互斥控制，防止 race condition**
3. `S2: Binary semaphore = 0;`
   $\Rightarrow$ **強迫 process 暫停 if `Value < 0`**

##### II. 定義：

```c
wait(C):
    wait(S1); // 對 value 之存取作互斥保護
    value--;
    if (value < 0) then
    {
        signal(S1); // 先解除 S1
        wait(S2);   // 再卡住 process
    }
    else {
        signal(S1); // 解除 S1
    }
```

```c
/* 當卡住時 (例如 value = -1)，由 signal(C) 執行喚醒 (value + 1 -> -1 + 1 = 0) */
signal(C):      // 從此看 -> start ->
    wait(S1);
    value++;
    if (value <= 0) then signal(S2); // value <= 0 代表先前有人卡住，要救
    signal(S1);
```

##### Demo：

- 初始設定：`counting-semaphore : 1`
- `value` 追蹤變化：`1` $\rightarrow$ `0` $\rightarrow$ `-1` $\rightarrow$ `-2` $\rightarrow$ `-1` $\rightarrow$ `0`
- 流程示意：
  - $P_1$ 進入 C.S.（`value` 由 1 變為 0）
  - $P_2$ 呼叫 `wait(C)` 卡住（`value` 變為 -1）
  - $P_3$ 呼叫 `wait(C)` 卡住（`value` 變為 -2）
  - $P_1$ 離開 C.S. 呼叫 `signal(C)` 進入 R.S.，並透過 `signal(S2)` 喚醒等待中的 process（`value` 依序回復至 -1、0）

> 頁尾註記：`P.6-63 (14) 24m`

<!-- PDF Page 156 -->

> 頁首左上角註記：`← 像`

## Spinlock semaphore 與 Non-Busy waiting semaphore

### I. Spinlock semaphore

#### Def：

在 `wait(S)` 之定義中，使用了 **Busy-waiting** 之技巧，讓 process waiting。

```c
wait(S):
    while S <= 0 do no-op;
    S = S - 1;

signal(S):
    S = S + 1;
```

- **缺點：** 前 notes.（P.11P）
- **優點：**（筆記留白）

### ★ II. Non-Busy waiting Semaphore

> 英文補充：`places a process into a waiting queue, then control is transferred to CPU scheduler`

#### 定義：（重定義 sema）

```c
struct Semaphore
{
    value: int; // 號誌值
    Q: a list of waiting processes 即為一個 queue.
};
```

令 `S: semaphore`

`wait(S)` 之定義如下：

```c
S.value--;
if (S.value < 0) then {
    add this process P to S.Q;
    Block(P); // system call，把 P 之 state：從 running 變成 Blocked
}
```

`signal(S)` 之定義如下：

```c
S.value++;
if (S.value <= 0) then {
    remove a process P from S.Q; // 原寫 resume 劃線改為 remove
    wakeup(P); // 此 sys. call 將 P 從 Blocked -> ready
}
```

<!-- PDF Page 157 -->

## 製作 semaphore

> 紅筆註解：`// 用來解同步，骨子裡保持互斥`

### (一) 製作之目的：

**即是如何讓號誌值不會有 race condition 發生**（`or 如何 ensure wait(S) 及 signal(S) 是 atomic operation ?`）

$\Rightarrow$ 又回到 **race condition** 之解決策略去：
1. Disable interrupt
2. C.S. Design 基礎：
   - SW solution
   - HW 指令支援：
     - `Test-and-set` or
     - `SWAP`

### (二) 製作方式與定義對照表

| 製作方式 \ semaphore 定義 | Non-Busy waiting | Spinlock Semaphore |
| :--- | :--- | :--- |
| Disable interrupt | `[Algo 1]`（可行） | `[Algo 3]`（可行） |
| C.S. Design 基礎 | `[Algo 2]`（由 `[Algo 1]` 替換而來） | `[Algo 4]`（由 `[Algo 3]` 替換而來） |

### (三) Algorithm：

#### `[Algo.1]` `// 加入 disable interrupt 的 point`

- **`wait(S)`：製作**

```c
disable interrupt;
S.value--;
if S.value < 0 then {
    add process P to S.Q;
    enable interrupt;
    Block(P);
}
else enable interrupt;
```

- **`signal(S)`：製作**

```c
disable interrupt;
S.value++;
if S.value <= 0 then {
    remove process P from S.Q;
    wakeup(P);
}
enable interrupt;
```

#### `[Algo.2]`

將 `[Algo.1]` 中的：
- `Disable interrupt` 換成 $\Rightarrow$ `Entry section`
- `Enable interrupt` 換成 $\Rightarrow$ `Exit section`

而 `Entry section` 程式碼如下：（接下頁）

<!-- PDF Page 158 -->

- **HW：**
  - ★ `Test-and-set`（註：**考**）or
  - ★ `SWAP`（註：**考**）or
- **SW：** `SW solution`（如 `e.g. Bakery algo.`）
- **`Exit section` 程式碼如下：**（對應之離開區段實作程式碼）

> 側邊時間註記：`1h13m`

#### `[Algo 3]`

- **`wait(S)`：**

```c
disable interrupt;
while S <= 0 do {
    enable interrupt;
    no-op;
    disable interrupt;
}
S = S - 1;
enable interrupt;
```

- **`signal(S)`：**

```c
Disable interrupt;
S = S + 1;
Enable interrupt;
```

#### `[Algo 4]`

$\Rightarrow$ 將 `[Algo 3]` 中的 `disable` 和 `enable` 改成 `entry section` 和 `exit section`。

---

## Busy-waiting 有可能 avoid altogether 嗎？（完全避免）

**Ans: NO**，以 semaphore 的製作來看：

| 定義層次 | 製作層次 | 說明與評估 |
| :--- | :--- | :--- |
| Spinlock（有 busy waiting） | 定義層次即包含 busy-waiting | 本身即存在 busy-waiting |
| Non-Busy waiting semaphore | 1. `disable interrupt`（有侷限性，**不 OK**） | 看不到 Busy waiting，但是「**不適合用在 multiprocessors**」 |
| Non-Busy waiting semaphore | 2. `C.S. design`（SW solution or HW 指令，**無法避免**） | **Busy-waiting 依然存在於 `entry sec.` 中**（實現／施 semaphore 之主要缺點） |

<!-- PDF Page 159 -->

> 日期與頁次標記：`Date 101.8.24 No. 18`

## Monitor

### (一) Def：

用以解決 **synchronization Problem** 之高階**資料結構（Data structure）**（解決同步問題之 class）。

Monitor 的定義主要包含 3 個組成區：（似 class）
1. 共享變數宣告區（似 private）
2. a set of Procedures 區
3. 初始（initialization）區

> [!IMPORTANT]
> **共享變數區內的 Data 只可以被 Monitor 內之 Procedures 存取，外界不可直接存取。**

### (二) Monitor 定義之語法格式：

```pascal
type monitor-Name = Monitor
{
    /* 1. 共享變數宣告區 */
    Var 共享變數宣告

    /* 2. Procedures 區 */
    Procedure entry fun-Name 1 (參數)   // (public)
    begin
        ... Body
    end;

    Procedure entry fun-Name 2 (參數)
    begin
        ... Body
    end;

    Procedure entry ...
        ...
    end;

    /* 3. 初始區 */
    begin
        初始值設定
    end
}
```

### ★ (三) 特質：

**Monitor 本身已確保是「mutual exclusion」之性質。**

保證：「**在任何時間點，最多只允許一個 process 在 Monitor 內活動，不會同時多個 processes 在 Monitor 內活動**」，即「任何時間點，最多只允許一個 process 呼叫 Monitor 內之某個 procedure 執

<!-- PDF Page 160 -->

行，不可有多個 processes 同時呼叫 Monitor 內之多個 procedure 執行」。

```mermaid
flowchart LR
    subgraph External["外部 Processes 與 Entry Queue"]
        direction TB
        PA["Process A (T1: 已呼叫)"]
        PD["PD (被迫等待)"]
        PB["PB (call 被迫等)"]
        PC["PC (被迫等)"]
        EQ["entry Queue: (PB, PC, PD)"]
    end

    subgraph MonitorStruct["Monitor 內部架構"]
        direction TB
        Shared["共享變數區 (Shared Data)"]
        WQ["waiting queue (x: condition, 解同步)"]
        P3["Procedure 3 (執行中)"]
        P1["Procedure 1"]
        P2["Procedure 2"]
        Init["初始區"]
    end

    PA -->|"已呼叫"| P3
    PD -.->|"被迫等待"| P3
    PB -.->|"call 被迫等"| P1
    PC -.->|"被迫等"| P2
    P3 <-->|"存取"| Shared
    Shared --- WQ
```

如此可確保：**共享變數區內之共享變數（不會）發生「race condition」Problem**。

$\Rightarrow$ **好處：**
**Programmer 無須煩惱 race condition 之發生，不須寫下對共享變數互斥存取之控制碼，只須專心解同步問題（如何滿足同步條件）**，這點是 semaphore 辦不到的事。

> 側邊補充舉例：`e.g. readcnt, count, waiting` $\rightarrow$ `No mutex`

---

## 「Condition 型態」變數 in a Monitor definition

### (一) 目的：

Condition type 之變數是為了提供給 **Programmer 解同步問題**之用。

### (二) Def：

假設 `x: condition` type 是此類型變數，則在 `x`（共享變數）上會提供兩個 **operations** 供 process 呼叫使用：

1. **`x.wait`**（側邊註記：`Block(p)` / `卡住自己`）：
   執行此 operation 的 process，會被強迫 waiting，且此 process 會置入於 `x` 變數附屬的 **waiting Queue** 中（內定為 **FIFO**）。
2. **`x.signal`**（側邊註記：`wakeup` / `救別人`）：
   **若先前曾有 Process 卡在 `x` 之 waiting Queue 中，則此運作會自 Queue 中移一個 process，且恢復其執行，否則，此運作無任何作用。**

<!-- PDF Page 161 -->

### (三) 例 1：用 Monitor 解 The Dining Philosophers problem

`<Ans>`

#### I. 定義 Monitor

```pascal
type dining-ph = Monitor
Var
    state = [0..4] of (thinking, hungry, eating);
    self  = [0..4] of condition;

procedure entry pickup (i = 0..4)
begin
    state[i] = hungry;
    test(i); // 測試自己
    if (state[i] != eating) then self[i].wait; // 自己卡住
end

procedure test (k = 0..4) // private 函數
begin
    /* 左右沒在吃，自己也餓時 */
    if (state[(k+1)%5] != eating and   // 左邊
        state[k] == hungry and
        state[(k+4)%5] != eating) then // 右邊
    {
        state[k] = eating;
        self[k].signal; // 叫醒自己 (若 waiting queue 中無 process，無作用)
    }
end

procedure entry putdown (i = 0..4)
begin
    state[i] = thinking;
    test((i+1)%5); // 給左、右邊哲學家機會，測試是否可吃 (i+1, i+4 不吃飯時)
    test((i+4)%5);
end

/* 初始區 */
begin
    for i = 0 to 4 do
        state[i] = thinking;
end
```

<!-- PDF Page 162 -->

#### II. Monitor 之使用

共享變數宣告：

```pascal
dp: dining-ph; // dp 是一個 dining-ph Monitor 之變數 (dp 為 object，dining-ph 為 class)
```

Then，$P_i$（哲學家 $i$ 號）之程式如下：

```pascal
repeat
    hungry now;
    dp.pickup(i);
    eating;
    dp.putdown(i);
    thinking;
until False
```

> 側邊筆記（Jungle）：因 monitor 一次只允許 1 個 process 執行 procedure，所以可解原 semaphore 有 deadlock 問題。

---

## Conditional Monitor

### (一) 緣由：

在某些應用問題中，所需要的 condition 變數之 waiting Queue **不是 FIFO Queue**，而是 **priority Queue**，表示 process 若被置入此 priority Queue 時，必須要將它的 **priority value** 一併放入 Queue 中，以便將來作為 delete Queue 之依據。

### (二) `x: condition`，`x` 在使用時，語法格式為：

1. `x.wait(c);` `// c 代表 process 之 priority value`
2. `x.signal`

### (三) 例 2：設計一個 Monitor 擔任**資源分配**之工作（資源是互斥性質）且規定「**process ID 愈小的，優先取得資源**」

> 側邊註記：`恐 內文`（註：「資源」若 busy，則等待）

`<Ans>` **思考重點：**

1. **非優先權之需求** $\Rightarrow$ 會表現在 **Monitor 定義撰寫中**。
2. **優先權之需求** $\Rightarrow$ 不需要寫在 Monitor 的定義當中，而是用一段話去描述你的 Queue 是 **priority**

<!-- PDF Page 163 -->

**Queue 且如何運作即可**。

#### I. Monitor 的定義

```pascal
type ResourceAllocator = Monitor
Var
    Busy: Boolean; // 代表資源可用與否
                   // True:  表 resource 目前被別人取得
                   // False: 可用
    X: condition;

procedure entry Acquire (i: process_ID)
begin
    if (Busy) then X.wait(i); // 自己卡住
    Busy = True;              // 表示取得資源
end

Procedure entry Release()
begin
    Busy = false; // 資源 free
    X.signal();   // 解救別人
end

/* 初 (initialization_code()) */
begin
    Busy = false;
end
```

#### II. 使用方式

宣告：

```pascal
R: ResourceAllocator
```

Then，$P_i$（$i$ 為此 process ID）之程式如下：

```pascal
...
R.Acquire(i);
使用資源
R.Release();
...
```

<!-- PDF Page 164 -->
> （原筆記頁碼：157）

### III. Priority Queue 之 Monitor 說明

> [!IMPORTANT]
> **此 Monitor 內的 `x` condition 變數之 waiting Queue 及 monitor 的 entry Queue 是 priority Queue，規定 process ID（註：此處指 priority number，課本是「time」）最小者，優先自 Queue 中移出。**

#### ★ 例 3：`[Ex] : (p.6-56 ⑦) (6.5)`

File 可被多個 processes 同時存取，但須滿足 2 個要求：
1. **（優先權需求）** priority Number 愈小者，可優先存取 file。
2. **（非優先權需求）** 所有正在存取此 file 之 processes 的 priority Number 加總必須 $< n$。

**`<Ans>`** eg. 令 $n = 10$

```mermaid
flowchart LR
    P1["T1: P1 (priority = 1)"] -->|"存取"| File["File (目前 sum = 1 + 2 + 6 = 9 < 10)"]
    P2["T2: P2 (priority = 2)"] -->|"存取"| File
    P6["T3: P6 (priority = 6)"] -->|"存取"| File
    P5["T4: P5 (priority = 5)"] -.->|"被迫等 (9 + 5 = 14 ≮ 10)"| File
```

- $T_1, T_2, T_3$ 時刻：$P_1, P_2, P_6$ 依序存取 `File`，加總為 $1 + 2 + 6 = 9 < 10$。
- $T_4$ 時刻：$P_5$ 欲存取 `File`，**被迫等**（$\because 9 + 5 = 14 \not< 10$）。
- **$T_5$ 時刻：$P_1$ 走了，$P_5$ 仍無法存取**（$\because 9 - 1 + 5 = 13 \not< 10$）。

##### I. Monitor 之定義

```pascal
type Coordinator = Monitor
Var
    sum : int;       // 初始值為 0，process priority No. 之加總
    x : condition;

Procedure entry Access (i : priority No.)
begin
    while (sum + i >= n) do // 如果用 if，被 wakeup 後，就會往下執行，故再用 while 再次測試 sum + i < n
        x.wait(i);

    sum = sum + i;
end

Procedure entry Leave (i : priority No.)
begin
    sum = sum - i;
    x.signal;
end
```

<!-- PDF Page 165 -->
> （原筆記頁碼：158）

初始化區塊（初）：

```pascal
begin
    sum = 0;
end
```

##### II. 使用方式

宣告：

```pascal
FC : Coordinator;
```

$P_i$（$i$：process 之 priority No.）之程式如下：

```pascal
...
FC.Access(i);
存取此 File;
FC.Leave(i);
...
```

##### III. Priority Queue 的說明

> [!IMPORTANT]
> 此 monitor 之 `x` condition 變數的 waiting Queue 及 entry Queue 採用 priority Queue，且 **priority No. 最小之 process，優先自 Queue 移出且 resume execution**。

#### 例 4：`p.6-72 ㉔ [Ex] (6.18)`（優先權需求）

有 **3 部 printers 分配給 processes 使用**，規定：**process priority Number 愈小者，優先取得 printer 使用**。

##### I. Monitor 的定義

```pascal
type PrintersAllocator = Monitor
Var
    P : [0..2] of Boolean; // 代表 P[0], P[1], P[2] 3 部 printer 使用狀況
                           // True : 表 Allocated，False : 表 Free
    x : condition;

procedure entry Apply (i : process priority No.,   // input
                       pid : 可取得之 printer No.) // output
begin
```

<!-- PDF Page 166 -->
> （原筆記頁碼：159）

```pascal
    if (P[0] and P[1] and P[2]) then x.wait(i);
    if (not P[0]) then pid = 0;
    else if (not P[1]) then pid = 1;
    else pid = 2;
    P[pid] = True;
end;

Procedure entry Release (pid : printer No.)
begin
    P[pid] = False;
    x.signal;
end
```

初始化區塊（初）：

```pascal
begin
    for i = 0 to 2 do P[i] = False;
end
```

##### II. 使用方式

宣告：

```pascal
PA : PrintersAllocator;
```

$P_i$（`i`：process priority No.，`pid`：printer ID.）之程式如下：

```pascal
...
PA.Apply(i, pid);
使用 printer[pid];
PA.Release(pid);
...
```

##### III. 同前述的例題

（同例 3 之 Priority Queue 規則。）

<!-- PDF Page 167 -->
> （原筆記頁碼：160）

## Monitor 的種類

### (一) 緣由（如何區分？區分角度為？）

假設先前有 process `Q` 卡在 `x : condition` 的 waiting Queue 中，目前，有一 Process `P` 在 monitor 內活動，**若 `P` 執行了 `x.signal`，會將 `Q` 自 waiting Queue 中移除，恢復 `Q` 的執行，此時 `P`、`Q` 兩者同時在 Monitor 內活動，此舉違反了「互斥」**。

```mermaid
flowchart TD
    WQ["waiting Queue (x.condition): Q"] -->|"P 執行 x.signal 將 Q 移除並恢復"| M_Left["Monitor 內部: Q (自 x.wait 恢復)"]
    subgraph Monitor["Monitor 互斥區域"]
        M_Left
        M_Right["Procedure (begin ... x.signal ... end): P 活動中"]
    end
```

- $\therefore$ 不能讓此事發生，原則 $\Rightarrow$ **只能有 1 個執行，`P` or `Q` 選 1 個**
- $\therefore$ 才分出 monitor 的種類。

### (二) 分為三類

1. **`[1]` `P` waits `Q` until `Q` exits monitor (finish) or `Q` is blocked again**
   - 又稱為 **`[Hoare]` monitor**（Hoare 為 monitor 發明人）或 **`"signal-and-wait"`**。
2. **`[2]` `Q` waits `P` until `P` finish or `P` is blocked**
   - 又稱為 **`"signal-and-continue"`**（即 Mesa monitor）。
3. **`[3]` `P` exits monitor right now and let `Q` resume execution until `Q` finish or `Q` is blocked again**
   - `P` 才可進入 monitor 執行（`P` 排在 entry Queue 排頭）。
   - eg. Concurrent C / Pascal 語言採用。

### (三) 分析

1. **（最差）`(1)` `[2]` 此 type 之 Monitor（signal-and-continue / Mesa）**
   - **缺點**：因為 **`Q` 不一定可被恢復執行**，因為允許 `P` 往下執行，`P` 可能改變了可讓 `Q` 恢復執行之條件值，導致 `Q` 仍卡住，沒有被救到。
2. **`(2)` `[3]` 此 type 之 Monitor**
   - **優點**：保證 `Q` 一定可被立即恢復執行。
   - **缺點**：威力不如 `[Hoare]` Monitor，在 Process `P` **一進一出** monitor 期間頂多救一個 `Q`，不像 `[Hoare]` monitor

<!-- PDF Page 168 -->
> （原筆記頁碼：161；頂端註記：`P.6-104 (64) 5pm`、`(4) signal-and-continue`）

   可救多個 `Q`。
3. **`(3)` `[Hoare]` Monitor**
   - **優點**：
     1. 保證 `Q` 一定可被 resume execution。
     2. powerful than `[type 3]` monitor。

```mermaid
flowchart TD
    subgraph HoareMonitor["[Hoare] Monitor 運作示意 (單次進入可救多個 Q)"]
        RQ["救命恩人 Queue (暫存執行 x.signal 後的 P)"]
        Enter["P 進"] --> S1["x.signal (救第 1 個 Q)"]
        S1 -->|"P 暫停並進入"| RQ
        RQ -->|"Q 結束或阻塞後救回 P"| S2["x.signal (救第 2 個 Q)"]
        S2 -->|"P 再次暫停並進入"| RQ
        RQ -->|"Q 結束或阻塞後救回 P"| Exit["P 出"]
    end
```

#### `Ex`：用 Monitor 定義 semaphore `(R131) (R147)`

**`<Ans>`** `type semaphore Monitor`（counting semaphore）

```pascal
type semaphore = Monitor
Var
    value : int;       // 號誌值
    x : condition;

Procedure entry wait()
begin
    value--;
    if value < 0 then x.wait;
end

Procedure entry signal()
begin
    value++;
    x.signal;
end
```

初始化區塊（初）：

```pascal
begin
    value = 1;
end
```

<!-- PDF Page 169 -->
> （原筆記頁碼：162；頂端註記：`Date 101.8.28 No. 19`）

## Monitor 的製作 using semaphore

> 參考標註：`(P.150 比較)`、`(100 交大)`、`(102 交大)`

### (一) Monitor 製作應滿足之需求

1. **「互斥」性質之確保**（本不考慮，在 `x.wait`、`x.signal` 不考慮）。
2. **`[Hoare]` Monitor**：`P` waits `Q` until `Q` finishes or `Q` is Blocked again（`Q` exits，**先救救命恩人**）。
3. **Condition 變數（eg. `x`）之 `x.wait` 與 `x.signal` 製作**。

### (二) 共享變數宣告

1. **`mutex : semaphore = 1;`**
   - $\Rightarrow$ 提供 monitor 之「互斥」確保。
2. **`next : semaphore = 0;`**（`P` 救別人，`P` 是救命恩人）
   - $\Rightarrow$ **強迫 `P` 卡住 if `P` 執行 `x.signal`**。
3. **`next-count : int = 0;`**（救命恩人計數）
   - `// 統計 P 之個數`
4. **`x-sem : semaphore = 0;`**
   - $\Rightarrow$ **強迫 `Q` 卡住 if `Q` 執行 `x.wait`**。
5. **`x-count : int = 0;`**（有人卡住才有用）
   - `// 統計 Q 之個數`

### (三) 製作之程式碼如下

#### I. 就互斥確保而言

> [!IMPORTANT]
> **我們會在 monitor 中每一個 Procedure 的 Body 前、後加入一些額外控制碼。**

```mermaid
flowchart LR
    EQ["mutex (entry queue)"] -->|"wait(mutex)"| P1
    subgraph Monitor["Monitor 內部"]
        WQ["waiting queue (x-sem) for x.condition"]
        NQ["救命恩人 Queue (next)"]
        P1["Procedure xxx (begin -> 前置控制碼 -> Body -> 後置控制碼 -> end)"]
        P2["Procedure xxx (begin -> 前置控制碼 -> Body -> 後置控制碼 -> end)"]
    end
```

- 變數角色對照：`next : P`，`x : Q`（考慮 Hoare 之性質）。

例：

```c
Procedure entry xxxx(xxx)
begin
    wait(mutex);
    Body;
    if (next-count > 0) then // 先前有 P 卡住（有無救命恩人被卡住）
        signal(next);        // 救 P（符合 Hoare monitor）
    else
        signal(mutex);       // 放外面的進入 Monitor
end
```

<!-- PDF Page 170 -->
> （原筆記頁碼：163）

> [!NOTE]
> 頂端核心口訣：
> `★ [ P signal 救 Q ; Q wait 救 P ]`
> - `x.wait` $\Rightarrow$ 必為 `Q` invoke（在 body 中）
> - `x.signal` $\Rightarrow$ 必為 `P` invoke（在 body 中）

#### II. Condition 變數（eg. `x`）之 `x.wait` 與 `x.signal` 製作碼

##### `[1]` `x.wait` 之製作 code 如下（`// Q invoke`）

```c
x-count++;                // Q 個數加 1（有人卡住）
if (next-count > 0) then  // x.wait 已在 Body 中，不用互斥 mutex，先救救命恩人
    signal(next);         // （此段邏輯同 Procedure 結尾控制碼）
else
    signal(mutex);
wait(x-sem);              // Q 卡住（x.wait 之精神）
x-count--;                // Q 被救起，Q 個數少 1
```

- 左側補充：`Q is blocked again`。

##### `[2]` `x.signal` 之製作碼如下（`// P invoke`）

```c
if (x-count > 0) then     // 表示先前有 Q 卡住；有 Q 才救，無則無影響
{
    next-count++;         // P 個數加 1
    signal(x-sem);        // 先救 Q（x.signal 精神）
    wait(next);           // P 卡住
    next-count--;         // P 被救後，P 個數少 1
}
```

#### `Ex：[恐]`：証明 Monitor 與 semaphore 在解決同步問題的能力是相同的

**`<Ans>`**

```mermaid
flowchart LR
    M["Monitor"] -->|"I. 製作"| S["Semaphore"]
    S -->|"II. 製作"| M
```

$\because$ **Monitor 可以製作 semaphore 且 semaphore 也可製作出 Monitor** $\therefore$ **兩者能力相同**。

Then，列出 **I** 及 **II** 的製作內容。

> 底部考試重點註記（考）：① `semaphore`、② `C.S. Design`、③ `Monitor`。

<!-- PDF Page 171 -->
> （原筆記頁碼：164）

## "Message Passing" 溝通方式

分為兩型：
- `I. Direct communication`
- `II. Indirect communication`

### I. Direct communication

分為：
- `(1) Symmetric（對稱）`
- `(2) Asymmetric（非對稱）`

#### (1) Symmetric

- **Def**：**送方（sender）與收方（receiver）兩者須相互指名對方的 process ID，才能建立 Communication Link**。
- **指令**：

| `P`（送方） | `Q`（收方） |
| :--- | :--- |
| `...` | `...` |
| `send(Q, message)` | `Receive(P, mes)` |
| `...` | `...` |

#### (2) Asymmetric

- **Def**：**只有送方須指名收方的 process ID，但收方無須指名送方，當它收到 message 後，才記錄送方 ID 即可**。
- **指令**：

| `P` | `Q` |
| :--- | :--- |
| `send(Q, message)` | `Receive(id, mes)` |

### II. Indirect communication

- **Def**：**送方與收方是透過 shared mailbox（郵箱，信箱）建立 communication link**。
- **指令**：

| `P` | `Q` |
| :--- | :--- |
| `...` | `...` |
| `send(A, mess)` | `receive(A, mes)` |
| `...` | `...` |

> 其中 `A` 是 `P`、`Q` 之 shared mailbox。

<!-- PDF Page 172 -->
> （原筆記頁碼：165）

### 比較表：Direct (symmetric) vs Indirect

| 比較項目 | Direct (symmetric) | Indirect |
| :--- | :--- | :--- |
| **(1) Def** | **收送雙方須互相指名對方 ID，才可建立 communication link** | **雙方是透過 shared mailbox 才能建立 communication link** |
| **(2) 連結專屬性** | **Communication link 是專屬於溝通之雙方** | **Communication link 是可以被多組 processes 共享** |
| **(3) 連結數量限制** | **溝通之雙方頂多只能存在一條 communication link** | **溝通之雙方是可以存在多條 communication link** |

#### `(2)` 圖示

- **Direct (symmetric)**：`P` 與 `Q` 之間建立專屬 link，其餘 process（`R`、`W` 與 `S`、`X`）無法共用此 link。

```mermaid
flowchart LR
    P["P"] --- Link["專屬 Link"] --- Q["Q"]
    R["R"] -.->|"不可共用 (X)"| Link
    W["W"] -.->|"不可共用 (X)"| Link
    Link -.->|"不可共用 (X)"| S["S"]
    Link -.->|"不可共用 (X)"| X["X"]
```

- **Indirect**：多組 processes（`P` 與 `Q`、`R` 與 `S`、`W` 與 `X`）可共享同一個 mailbox `A`。

```mermaid
flowchart LR
    P["P"] --> A["Mailbox A"]
    R["R"] --> A
    W["W"] --> A
    A --> Q["Q"]
    A --> S["S"]
    A --> X["X"]
```

#### `(3)` 圖示

- **Direct (symmetric)**：`P` 與 `Q` 之間頂多只能存在一條 link（多餘連線被禁止）。

```mermaid
flowchart LR
    P["P"] ---|"唯一允許之 Link"| Q["Q"]
    P -.->|"禁止建立第 2 條 (X)"| Q
    P -.->|"禁止建立第 3 條 (X)"| Q
```

- **Indirect**：`P` 與 `Q` 之間可以透過多個 mailboxes（`A`、`B`、`C`）存在多條 communication link。

```mermaid
flowchart LR
    P["P"] --- A["Mailbox A"] --- Q["Q"]
    P --- B["Mailbox B"] --- Q["Q"]
    P --- C["Mailbox C"] --- Q["Q"]
```

## 用 message passing 技巧解 producer-consumer problem

**Producer 程式：**

```pascal
repeat
    ...
    produce an item in nextp
    send(consumer, nextp)
until False
```

**Consumer 程式：**

```pascal
repeat
    Receive(Producer, nextc)
    Consume the item in nextc
until False
```

## 在 message-passing 之下如何呈現「Synchronization」之意義

有兩種方式說明：
- `(1) Link capacity`
- `(2) Blocking, Non-Blocking, send, Receive 指令組合`

<!-- PDF Page 173 -->
> （原筆記頁碼：166）

## Link capacity

- **Def**：**（假設（規定）：收方若未收到 message，則會被迫暫停）**
  **在 communication link 上會有一個附屬的 Queue，用以保存暫留的 message，（除了正在傳輸中的訊息之外）**。

```mermaid
flowchart LR
    P["P (送了 m1, m2, m3, m4)"] -->|"m1 (傳輸中)"| Q["Q"]
    P -.->|"暫留"| Queue["附屬 Queue: m4, m3, m2"]
```

- $\therefore$ **Queue 的 size $\Rightarrow$ Link capacity**

共分為三種：
1. **zero capacity** $\rightarrow$ **若 Queue 滿，則 sender 被迫 wait**
2. **bounded capacity**（eg. Queue size $= n$） $\rightarrow$ **若 Queue 滿，則 sender 被迫 wait**
3. **unbounded capacity** $\Rightarrow$ **sender 無須被迫等待**

### ① Zero Capacity

- **Def**：Sender 送出訊息之後，**必須等待直到 receiver 收到訊息之後，才可往下執行**。
  若收方未收到 message，則被迫等待，直到收到之後才可往下，**此種同步模式又稱為 `"rendezvous"`（原筆記拼寫 rendzvous）[法文中的約會，偶遇，...]**。

| `P` | `Q` |
| :--- | :--- |
| `send(Q, mes)` | `Receive(P, mes)` |
| `Receive(Q, "Ack");` | `send(P, "Ack");` |

## 指令

> 參考頁碼：`P.6-42`

1. **`Blocking-send`** `// 送方需等收方，收到為止`
2. **`Blocking-receive`**
3. **`Non-Blocking-send`**
4. **`Non-Blocking-receive`**

### 例 1："rendezvous" 同步模式

| `P` | `Q` |
| :--- | :--- |
| `...` | `...` |
| `Blocking-send(Q, m)` | `Blocking-receive(P, m)` |
| `...` | `...` |

<!-- PDF Page 174 -->
> （原筆記頁碼：167；左上時間標記：`1h58m`）

### 例 2：`P.6-76 ㉑（考試重點） (98 中山)`

**Process 必須要從 `A` and `B` mailbox 收到 message，順序 `A, B` or `B, A` 皆可。**

**`<Ans>`** 先用 non-blocking 快速判斷。

```c
Non-Blocking-Receive(A, mes); // see if mailbox A has mail
if (mes == NULL) then {       // A 沒收到 (B -> A)
    Blocking-receive(B, mes); // 先從 B 收 mes
    Blocking-receive(A, mes); // 再從 A 等 mes
}
else                          // A 有收到 (A -> B)
    Blocking-receive(B, mes); // 從 B 等 mes B
```

## Exception handling

- **`[一]`：message lost，該如何？**
  - $\Rightarrow$ 由 OS 負責偵測 message lost？若 lost，則通知 sender 再重送。
- **`[二]` 在 symmetric mode，採 rendezvous 同步模式之下，萬一有一方終止，掛了，但未通知對方，則會造成另一方 waiting forever。**
- **`[三]` Symmetric mode 下之 process 建立，resume 之孤島問題。**

<!-- PDF Page 175 -->
（本頁為空白頁）
