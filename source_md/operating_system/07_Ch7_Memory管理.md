# Ch7. Memory Management

<!-- PDF Page 176 -->

> [!NOTE]
> 頁首註記：有圖有重點（原筆記右上角紅筆/藍筆備註；左上方圓圈標記「F」，右下角頁碼「169」）。

## 本章主題大綱

- `[名 ✓]` **Binding 及其時機點**
- `[名 ✓]` **Dynamic Binding**
- **Dynamic Loading**
- **Dynamic Linking**
- `[★]` **Contiguous Memory mgt. (First / Best / Worst)**
- `[★★★]` **External Fragmentation 與 Internal Fragmentation**
- `[★]` **Compaction 技術**
- `[★★★]` **Page memory Mgt.**
  - scheme
  - page Table 製作 (TLB)
  - paging 相關計算
  - page Table 太大之解決 (3 個方法)
- `[★★]` **Segment Memory Mgt.**
- **Page segment memory Mgt. (已移除)**

---

## Binding 及時機點

### (一) Binding

- **Def**：**決定程式執行的起始位址**，此一動作稱之。

### (二) Binding 時機點

1. **Compiling Time**：由 **Compiler** 決定。
2. **Loading Time**：由 **Linking loader** 決定（亦稱 Linking Time、Link loading Time）。
3. **Execution Time**：**OS 動態決定**。

```mermaid
flowchart LR
    SRC(["source code"]) --> CMP["compiler or (Assembler)"]
    CMP -->|"Binding -> Absolute obj. code (註：手寫筆誤為 Absolution obj. code)"| ABS["Absolute Loader (只作 Loading)"]
    ABS --> MEM["memory: executable object code"]

    CMP --> OBJ[("Disk: object code")]
    OBJ --> LL["Linking loader"]
    LIB1(["library"]) --> LL
    LL --> MEM

    OBJ -->|"or"| LE["Linkage editor (Linking)"]
    LIB2(["library"]) --> LE
    LE --> LOBJ[("linked obj. code")]
    LOBJ --> LD["Loader (Allocation, Relocation, Loading)"]
    LD --> MEM
```

> [!NOTE]
> - Compiling Time Binding 備註：`* 採此方式僅有 xxx.com (命令檔) OS 用`。
> - 左下角分支說明：`Linkage editor` 僅執行 `Linking`，產生 `linked obj. code` 後再交由 `Loader` 執行 `Allocation`、`Relocation` 與 `Loading` 三項工作。

<!-- PDF Page 177 -->

### (三) Loading Time Binding 與 Relocatable Object Code

```mermaid
flowchart LR
    SRC(["source code"]) --> CMP["compiler (不作 Binding)"]
    CMP --> ROBJ[("disk: Relocatable object code")]
    ROBJ --> LL["linking loader (作 Binding)"]
    LIB(["library"]) --> LL
    LL --> MEM["Memory: executable object code"]
```

#### Relocatable object code 結構與 Linking Loader 工作項目

| Relocatable object code (`LOC 0000`) | 對應修正與處理 |
| :--- | :--- |
| `Text records` | 目的碼主體內容 |
| **`Relocation 修正 info`** | `Relocation 修正` |
| **`Linking 修正 info.`** | `Linking 修正` |

**Linking Loader 作 4 個工作**：
1. **Allocation**：向 OS 要求**起始位址**
2. **Loading**
3. **`relocation 修正`**
4. **`linking 修正`**

#### 1. Relocation 修正（重定位修正）

- **Def**：**當起始位址改變，`Text records` 目的碼某些內容必須配合修正，才可正確執行**。
- **例**：採 Direct addressing mode、Indirect addressing mode 時。

**範例說明（Source code 經編譯與載入記憶體執行之位址修正）：**

1. **Source code**：
   ```text
   :
   print(x)
   :
   var x = 3
   ```
2. **obj. code**（起始位置 `LOC 0000`）：
   - `1000`：`[ opcode | ... | 3000 ]`
   - `3000`：`[ 00000 |   ]`（變數 `x` 所在位址）
3. **memory 執行**（假設 OS 分配之起始位址平移 `+4000`，變數 `x` 移至 `7000`）：
   - 原先指令中之位址欄位 `3000` 必須修正為 **`7000`**。
   - `7000`：`[ 00000 |   ]`（存放 `var x = 3` 之資料位置）。

```mermaid
flowchart LR
    SC["Source code: print(x), var x = 3"] -->|"編譯"| OC["obj. code (LOC 0000) | 1000: [opcode | ... | 3000] | 3000: [00000 | ]"]
    OC -->|"Relocation 修正 (+4000)"| MEM["memory 執行 | 5000: [opcode | ... | 7000 (原 3000 修正)] | 7000: [00000 | ]"]
```

#### 2. Linking 修正

- **Def**：**external reference symbols 之解決**。
- **eg**：`call 外部函數`、`uses "library"` / 外部 data。

```mermaid
flowchart LR
    M["main() { : call A(); : } (註: external A())"] --> C1["compiler"]
    C1 --> O1["objcode: call ???? / Link 修正 info. (請 loader 解決)"]
    AF["A() { ... }"] --> C2["compiler"]
    C2 --> O2["objcode (A() 目的碼, 標記 ★)"]
    O1 --> LL["Linking Loader"]
    O2 --> LL
    LL --> OS["OS Memory | 1000: main() -> call 7000 (原 ???? 修正) | 7000: A()"]
```

> [!NOTE]
> 原筆記左下角頁碼標記為「170」。

<!-- PDF Page 178 -->

> [!NOTE]
> 頁首灰色鉛筆備註：`系統程式概念`（指前兩頁關於 Compiler、Linking Loader 與 Relocation / Linking 之內容）。右上角日期：`101.8.31`，編號：`20`。

## Dynamic Binding

- **Def**：process **執行之起始位址是到 execution time 才動態決定，即 process 在執行時，可任意變更其起始位址**，**需要額外的 HW 支援**。

```mermaid
flowchart LR
    P["process"] --> CPU(["CPU"])
    CPU -->|"logical Address (例: 0000, 0001)"| ADD(("+"))
    subgraph MMU ["由 MMU (HW) 負責 (Memory Mgt. Unit)"]
        BR["Base Register (記目前的起始位址: 原 3000 -> 搬家後改 8000)"] --> ADD
    end
    ADD -->|"physical Address (例: 8001)"| MEM["memory: 原起始位址 3000 --搬家--> 新起始位址 8000"]
```

- **硬體負責單元**：由 **MMU (HW)** 負責（Memory Mgt. Unit）。
- **缺點**：**執行效率差**。

---

> [!NOTE]
> 頁中左側日期註記：`8/31`。

## Dynamic loading

- **Def**：即 **"Load-on-call"**，modules **未事先載入**，而是當它於 **execution time** 時期被呼叫到時，才**載入到 memory** 中。
- **目的**：節省 memory space，提升 utilization。
- **(早期)**：**"overlay" 技術即是一種**。
  - 需要的是 **programmer 負擔**（即 programmer 要規劃 overlay structure），但 **OS 無啥額外負擔**。
  - 側邊鉛筆補充註解：**現被 virtual memory 取代**。

**例：**

```c
main()
{
    :
    if (條件式) then call A();
    else call B();
    :
}
```

另有獨立模組 `A() { : }` 與 `B() { : }`。

```mermaid
flowchart LR
    DISK[("Disk: main, A(), B()")] -->|"Load-on-call (當呼叫 A() 時)"| MEM["memory: 已載入 main() 與 A()，下方仍為空閒空間"]
```

- **缺點**：**執行效益 is poor**。

> [!NOTE]
> 原筆記右下角頁碼標記為「171」。

<!-- PDF Page 179 -->

## Dynamic Linking

- **Def**：modules codes 之間未事先 linking，而是等到 **execution time** 時，當 module 被 called，才將它載入並與其它 modules 進行 **linking 修正工作**。
- **優點**：**節省不必要的載入與 linking time**。
- **適用場景**：**適用於 "Library" linking** $\therefore$ eg. **Dynamic linking library (DLL)**。
- **動態更新特性**：**此外，當 library 內之某個 modules 更新，程式執行時也會自動使用到更新之內容**。

**ex：**
- Dynamic loading **不須 OS 支持**。
- Dynamic linking **需要 OS 支持**，及 Dynamic loading。（左側註記：`圖 5-6 <-`）

```mermaid
flowchart LR
    PA["Process A (: 使用 Process B 之 Data / fun.)"] -->|"請求"| OS(["OS"])
    OS -->|"存取"| PB["Process B"]
    PB --> OS
    OS --> PA
    PA -.->|"X (不可直接存取)"| PB
```

---

## Contiguous Memory Management（連續性配置）

> （或 **變動 Partition（分區）式之管理**）

### (一) 定義與架構

- **Def**：process **必須佔用連續的 memory space**。
- **eg**：process 大小為 800 K，則 OS 必須配置一個 800 K 的連續的 free memory Block 給它才可。
- **例**：在某個時期，memory status 如右：

| 記憶體起始位址 | 分區內容 / 狀態 | 備註 |
| :--- | :--- | :--- |
| - | `P_A`（已配置） | Process 所佔用之空間 |
| `1000` | `free 300K` | 節點欄位包含 `size` 與 `link` |
| - | `P_B`（已配置） | Process 所佔用之空間 |
| `5500` | `free 100K` | `link` 指標指向 `-> Nil` |
| - | `P_C`（已配置） | Process 所佔用之空間 |
| `8700` | `free 50K` | 可用自由區塊 |

- **現代 OS 特性**：**Process 所佔用的空間稱為 Partition（分區），Partition 數目不固定，各 Partition 大小也不一定相同**。

### (二) AV-list 管理機制

- **OS 利用 Link list 來管理 free memory Blocks，稱為 AV-list（Available list；可用空間串列）**。

> [!NOTE]
> 原筆記左下角頁碼標記為「172」。

<!-- PDF Page 180 -->

**eg：** 承上例之 AV-list 串列結構（註：`* 用 free memory Blocks 來作`）：

```mermaid
flowchart LR
    AV["AV"] --> N1["8700: 5K (註：前頁圖示為 50K)"]
    N1 --> N2["1000: 300K"]
    N2 --> N3["5000 (註：前頁圖示為 5500): 100K"]
    N3 --> NIL["Nil"]
```

### (三) 配置方法

1. **First-Fit**
2. **Best-Fit**
3. **Worst-Fit**

若 `process size = n`（即 process size），則：

1. **First-Fit**
   - **Def**：從 AV-list 中第一個 Node 開始，直到找到**「第一個」** `free memory Block size >= n` 停止或找不到夠大的為止，若找到，則配置 $n$ 大小給此 process。
2. **Best-Fit**
   - **Def**：檢視 AV-list 中**所有** free memory Blocks，找出一個 `size >= n` 且 `size - n` 之差值為最小的 Block，予以配置 $n$ 大小。
3. **Worst-Fit**
   - **Def**：Best-Fit 中之差值改**最大的**。

#### 例 1

```mermaid
flowchart LR
    AV["AV"] --> A["(A) 300K"] --> B["(B) 500K"] --> C["(C) 100K"] --> NIL["Nil"]
```

若 `process 大小 = 90K`，則：
- **First-Fit**：會配 **A** Block 之 90 K 給 process
- **Best-Fit**：會配 **C** Block 之 90 K 給 process
- **Worst-Fit**：會配 **B** Block 之 90 K 給 process

#### 例 2（P.8-45 (13)）

```mermaid
flowchart LR
    AV["AV"] --> B1["100K"] --> B2["500K"] --> B3["200K"] --> B4["300K"] --> B5["600K"] --> NIL["Nil"]
```

欲依序配置之 Process 大小為：`210K`、`410K`、`110K`、`420K`。問**哪一個配置方法最佳？**（註：`Answer 90% -> Best-fit`）

- **First-Fit 配置追蹤**：
  1. `210K`：配至 `500K` 區塊，剩餘 `290K`
  2. `410K`：配至 `600K` 區塊，剩餘 `190K`
  3. `110K`：配至上述剩餘之 `290K` 區塊，剩餘 `180K`
  4. `420K`：**無法配置**
- **Best-Fit 配置追蹤**：**皆可配置**（`210K -> 300K`、`410K -> 500K`、`110K -> 200K`、`420K -> 600K`）。

> [!NOTE]
> 原筆記右下角頁碼標記為「173」。

<!-- PDF Page 181 -->

承上：
- **(3) Worst-Fit**：`420K` **無法配置**
- $\therefore$ **Best-Fit 最佳 in this case**。

#### 比較表

| 配置演算法 | 時間效益 | 空間利用率 |
| :--- | :--- | :--- |
| **(Win) First-Fit** | **最佳** | **$\fallingdotseq$ 佳** |
| **Best-Fit** | **差** | **最佳** |
| **Worst-Fit** | **差** | **差** |

#### [補充]：First-Fit 的缺點與 Next-Fit 變形

- **First-Fit 有個小缺點**：往往在經過多次配置後，**AV-list 前端附近會出現一堆小小的 free memory Blocks，利用度低，卻又徒增 searching Time when allocation**。
  - 示意：`AV -> [小塊][小塊][小塊][小塊][小塊] -> [大塊] -> [中塊] -> ....`
- **解法："Next-Fit"**：是 **First-Fit 之變形**。
  - **AV-list 用 circular link list**。
  - **搜尋起點：上次配置區塊的下一個 Block 開始搜尋**。

```mermaid
flowchart LR
    AV["AV"] --> N1["Block 1"]
    N1 --> N2["Block 2 (上次配置)"]
    N2 --> N3["Block 3 (下次起點)"]
    N3 --> N4["Block 4"]
    N4 --> N5["Block 5"]
    N5 --> N6["Block 6"]
    N6 --> N1
```

---

## First / Best / Worst-Fit 等 Contiguous allocation 方法所面臨的共通問題

### (一) External Fragmentation（外部碎裂）

- **Def**：在連續性的配置策略下，若 process 大小皆大於 AV-list 中的任何一個 free memory Block，但是這些 free memory Blocks 之 size 加總是 $\ge$ process size，然而這些 free memory Blocks **並不連續** $\therefore$ **仍無法配給 process**，如此形成空間閒置，浪費不用的問題。

> [!NOTE]
> 原筆記左下角頁碼標記為「174」。

<!-- PDF Page 182 -->

**例：**

| 記憶體區塊 | 狀態 / 大小 |
| :--- | :--- |
| 區塊 1 | 已使用（斜線標記） |
| 區塊 2 | `300K`（free） |
| 區塊 3 | 已使用（斜線標記） |
| 區塊 4 | `200K`（free） |
| 區塊 5 | 已使用（斜線標記） |
| 區塊 6 | `100K`（free） |

- 若 `Process 大小 = 480K`：
  - `Free Blocks size 加總 = 300 + 200 + 100 = 600K >= process 大小 = 480K`，但**仍無法配置**。
- **經驗法則 `[恐]`**：配 $N$ 大小，平均有 **$0.5 N$ 外碎**：
  $$\Rightarrow \frac{0.5 N}{N + 0.5 N} = \frac{0.5}{1.5} = \frac{1}{3}$$
  即 **"one-third" experience rule**。

> 相對的有另外的碎裂 $\Rightarrow$

---

## Internal Fragmentation（內部碎裂）

- **Def**：**配置給 process 的空間超過 process 需求大小，此兩者的差值空間**，該 process **使用不了**，其他的 processes **也無法使用**，形成浪費，稱之。
- **例**：配置 `400K` 給 process，但 `process 大小 = 320K`，$\therefore$ 有 **$80K$ 的內碎**。

---

## 解決 External Fragmentation Problem

1. **Compaction 技術**（與第 2 項合稱：**真正解決**）
2. **Page memory mgt.**（與第 1 項合稱：**真正解決**）
3. 提供**多套 Base / limit registers** for the `code sec.` and `data sec.` of a process，**降低外碎之機會**。

---

## Compaction 技術

### (一) 定義

- **Def**：移動**執行中的 process**，使得原本是非連續的 free memory Blocks，得以聚集形成一個連續的 free Block。

> [!NOTE]
> 原筆記右下角頁碼標記為「175」。

<!-- PDF Page 183 -->

### (二) 例

原始記憶體狀態：由上而下依序為 `P_A`（`50K`）、free `200K`、`P_B`（`100K`）、free `130K`、`P_C`（`200K`）、free `100K`。經 **Compaction** 後可採以下三種方案（總連續空閒空間皆為 `430K`）：

| 原始狀態 | 方案一 | 方案二 | 方案三 |
| :--- | :--- | :--- | :--- |
| `P_A` (50K) | `P_A` (50K) | `P_A` (50K) | `P_A` (50K) |
| free (200K) | **`P_B` (100K, 搬移)** | **`P_C` (200K, 搬移)** | free (430K) |
| `P_B` (100K) | **`P_C` (200K, 搬移)** | `P_B` (100K) | `P_C` (200K) |
| free (130K) | free (430K) | free (430K) | **`P_B` (100K, 搬移)** |
| `P_C` (200K) | - | - | - |
| free (100K) | - | - | - |
| **搬移成本 (Cost)** | **搬移 `300K`** | **搬 `200K`** | **搬 `100K`** |

### (三) 困難

1. 不易制定一個 **optimal compaction policy**。
2. **Process 必須是 Dynamic Binding 支援才可以搬動 in execution time**。

---

> [!NOTE]
> 頁中鉛筆備註：`1h53`（課程時間點）；`★ physical - HW, OS 處理之東西`、`★ Logical - user process ...`。

## `[★★★]` Page Memory Management

- **(一)** **"physical" memory 視為一組 Frame（頁框）之集合**，且**各頁框大小相同**（左側紅筆註記：**硬體規定**；下方補充：`fixed-sized blocks`）。
- **(二)** **"Logical" memory** (i.e. process) **視為一組 Page（頁面）之集合**，而 **`page size = Frame size`**（下方補充：`defined by the hardware.`）。
- **(三)** **採取「非連續性」的配置策略**，即 process 大小若為 $n$ 個 pages，則 OS 只要在 memory 找到 **$n$ 個 free frames 即可配置，不一定要連續**。

> [!NOTE]
> 頁尾鉛筆註記：`integrating the hardware & OS, especially on 64-bit microprocessors.`，右下角頁碼「176」。

<!-- PDF Page 184 -->

> [!NOTE]
> 頁首上方標記圓圈「下」，鉛筆備註：
> - `連續性 = logical addr = physical addr.`
> - `非 " ≠ "`（非連續性時 `logical addr ≠ physical addr`）
> - `存於 — PCB 中 mem. mgt. 中 (mem. 中)`

- **(四)** **OS 會替每個 Process 建立一個 Page Table（分頁表）**，記錄 process 之各 page 所在的 **Frame No. (base address)**。

### `[★]` (五) 圖示

```mermaid
flowchart LR
    LM["process (logical memory): Page 0 (0..3), page 1 (4..7), page 2 (8..)"] -.-> CPU
    CPU(["CPU (addr. generated by the CPU)"]) --> LA["logical Address (from cpu): p | d"]
    LA -->|"p (查表)"| PT["Page table (by MMU): entry 0 -> f2, entry 1 -> f5, entry 2 -> f7"]
    PT -->|"f (frame No.)"| PA["physical Address: f | d"]
    LA -->|"d"| PA
    PA --> PM["physical memory: 0: f0(佔用), 4: f1(佔用), 8: f2(page 0), f3(空), f4(佔用), f5(page 1), f6(佔用), 28: f7(page 2)"]
```

> [!NOTE]
> 圖中 `Page table` 的每一列（格子）稱為 **`entry`**，內容儲存對應的 **`frame No.`**。

### (六) "Logical Address" 轉 "physical" Address 之過程

- **Logical address**：CPU 執行 Process 時，所送出的 Address（原始相對於 object code 開端 `0000` 位址的 **offset**）。
- **physical address**：**真正到 memory (RAM) 作存、取之位址**。

#### 轉換步驟（Step）

1. **Logical Address 原始為單一量，自動拆解成 `[ p | d ]`**：
   - **`p`**：**page No.**（index，即 `logic / virtual page no.`）
   - **`d`**：**page offset**
   - **(Note)** 拆解方式：以 `單一量` 除以 `page size`，**商數 $= p$**，**餘數 $= d$**。
   - **eg**：假設 `page size = 4`：
     - 若 `logical address = 9`：因 $9 \div 4 = 2 \cdots 1$，故 `[ p | d ] = [ 2 | 1 ]`。
     - 若 `logical address = 7`：因 $7 \div 4 = 1 \cdots 3$，故 `[ p | d ] = [ 1 | 3 ]`。
2. **依 $p$（page no.）查 page table，取得該 page 之 frame No. $f$**（`physical page no.`）。
3. **$f$ 與 $d$ 合成：`[ f | d ] = physical address`**（或計算為 **$f \times \text{page size} + d$**）。

#### 範例

- 設 `logical address = 9` $\Rightarrow$ `[ p | d ] = [ 2 | 1 ]`。
- 查表得知 `page 2` 在 `f7` frame $\Rightarrow$ `phy. address = [ f | d ] = [ 7 | 1 ]`。
- 換算實際位址 $= 7 \times 4 + 1 = 29$（即 **dynamic relocation**）。

> [!NOTE]
> 原筆記右下角頁碼標記為「177」。

<!-- PDF Page 185 -->

### (七) 優點

> 左側鉛筆註記：`70m`。

1. **沒有 External Fragmentation**。
2. 可支援 **memory sharing** 及 **memory protection** 實施。
3. 可支援 **Dynamic loading, linking**, 及 **Virtual memory** 之實施。

#### 1. memory sharing（共享）

**例：** `P_A` 與 `P_B` 共享程式碼或資料 `V_i`（佔用 2 個頁面，分別對應到實體記憶體之 `f5` 與 `f6`）：

```mermaid
flowchart LR
    PA["P_A (Page 0, 1: V_i, 2)"] --> PTA["P_A Page table: 1 -> f5, 2 -> f6"]
    PB["P_B (Page 0: V_i, 1, 2, 3)"] --> PTB["P_B 分頁表: 0 -> f5, 1 -> f6"]
    PTA --> MEM["mem: f5 與 f6 (只存一份 V_i)"]
    PTB --> MEM
```

#### 2. memory protection（保護）

$\Rightarrow$ 在 page table 加入一個欄位：**"Protection Bit"**。
- **值**：
  - **`R`**：表此 page **read only**
  - **`W`**：表此 page **r/w 皆可**

| Page No. | frame No. | Protection Bit |
| :---: | :---: | :---: |
| `0` | `f5` | `R` |
| `1` | `f7` | `W` |
| `2` | `f1` | `W` |

*(page table 示意)*

### (八) 缺點

1. **有 Internal Fragmentation**（右側註記：`worst case: n pages plus 1 byte`）。
   - **例**：`page size = 10 KB`，`process 大小 = 32 KB`
     - $\therefore$ 必須配 **4 個頁框**給它
     - $\therefore$ 內碎 $= 4 \times 10 - 32 = 8\text{ KB}$
   - **Note**：**Page size 愈大，則內碎愈嚴重**。
2. **需要額外的 HW 支援**：
   - 例：**`(1)` page Table 的製作（保存）**

> [!NOTE]
> 原筆記左下角頁碼標記為「178」。

<!-- PDF Page 186 -->

   - 例：**`(2)` logical address 轉 physical address $\Rightarrow$ by MMU**
3. **effective memory access Time 拉長**（$\because$ logical address 轉 physical address）

---

## Page Table 之製作（registers, Memory or TLB）

### `[法一]`：使用 Registers 保存 page Table 中各個 entry 內容

- **優點**：在查詢 page Table 時，**access 速度快**。
- **缺點**：**不適用於大型 page Table（or Process 太大）之情況**。

### `[法二]`：使用 memory 保存 Page Table，且利用一個 PTBR（Page Table Base Register）記錄此表在 memory 中的起始位址

> [!NOTE]
> - 左側括弧備註：分頁表與指令、資料皆存於記憶體中。
> - 右側備註：`"two memory access"` 包含兩次存取：`for page-table entry` 以及 `for the byte`（`access a user memory location`，`page table 仍在 memory`）。

- **優點**：**適用於大型 page table 之 case**，減少 `context-switch time`。
- **缺點**：**須額外多一次 memory access 存取 page table $\therefore$ Time 很久**（鉛筆備註：`0h 45m`）。

### `[法三]`：使用 TLB（Translation Lookaside Buffer register）或 Associative registers 保存 page table 中經常存取的 page No. 及對應的 Frame No.，而完整的 page Table 仍存於 memory 中

> 左側頁碼對照註記：`P.7-19`。

#### 圖示

```mermaid
flowchart LR
    CPU(["CPU"]) --> LA["logical addr.: p | d"]
    LA -->|"p"| TLB["TLB (Key: page No. | Content: frame No. -> page 5: f9, page 1: f3)"]
    TLB -->|"if Hit: 取得 f"| PA["physical addr.: f | d"]
    TLB -->|"if miss"| PT["memory: page table (以 p 查詢)"]
    LA -->|"p"| PT
    PT -->|"取得 f"| PA
    LA -->|"d"| PA
    PA --> MEM["mem."]
```

#### 底部補充名詞（鉛筆註記）

1. **`"ASID"`**：
   - **1.** `uniquely identifies each process` 及用來提供 **`address-space protection`**。
   - **2.** 不同 process 同時持有相同的 entries of TLB $\therefore$ context switch 時 TLB **不必 flushed 全部內容**（`P.5-9`）。
2. **`"wired down"`**：允許某些特定 entry **無法從 TLB 移除**，如 **kernel code**。

> [!NOTE]
> 原筆記右下角頁碼標記為「179」。

<!-- PDF Page 187 -->

### TLB 使用時之 Effective Memory Access Time (EAT) 公式

當使用 TLB 時，有效記憶體存取時間（Effective Memory Access Time, EAT）公式如下：

$$
\begin{aligned}
\text{EAT} &= p \times (\text{TLB time} + \text{mem. access time}) + (1 - p) \times (\text{TLB time} + 2 \times \text{mem. access time}) \\
&= \text{TLB time} + \text{mem. access time} + (1 - p) \times \text{mem. access time}
\end{aligned}
$$

其中，$p$ 為 **TLB Hit ratio**（TLB 命中率）。

#### 例題

已知條件如下：

- Register access time：$0\text{ ns}$（ignored）
- Memory access time：$200\text{ ns}$
- TLB access time：$10\text{ ns}$
- TLB Hit ratio：$80\%$

求以下三種情況下之 effective mem. access time（若 page table 存放於）：

1. Registers
2. Memory
3. TLB

#### 解析（Sol）

1. 存放於 Registers：$200\text{ ns}$
2. 存放於 Memory：$2 \times 200\text{ ns} = 400\text{ ns}$
3. 存放於 TLB（註：對照 P.184 2-level paging 計算）：

$$
\begin{aligned}
\text{EAT} &= 0.8 \times (\underbrace{10}_{\text{TLB}} + \underbrace{200}_{\text{mem.}}) + 0.2 \times (\underbrace{10}_{\text{TLB}} + \underbrace{2 \times 200}_{\text{page table + mem.}}) \\
&= 168 + 82 = 250\text{ ns}
\end{aligned}
$$

> [!NOTE]
> 當 TLB 命中率高時，有效存取時間會接近使用 Register 儲存 Page Table 的效能。

---

## Paging 之相關計算題型（很多）

### [型一]：使用 TLB 之有效存取時間

（計算方式如上節 TLB 之 EAT 公式與例題所示。）

### [型二]：求 Logical Address 與 Physical Address Bits 數

#### 例題

已知條件如下（側邊註解：記憶體基本定址單位為 Bytes）：

- $\text{page size} = 1024\text{ bytes}$
- $\text{Process 大小最大為 } 8\text{ 個 pages}$
- $\text{physical memory} = 32\text{ 個 frames}$

求：

1. logical address length
2. physical address length

<!-- PDF Page 188 -->

#### 解析（Ans）

1. **logical address**：結構為 `[ p | d ]`（其中 $d$ 用於計算 page size）
   - $\because \text{page size} = 1024\text{ bytes} = 2^{10}\text{ bytes}$
   - $\therefore d \text{ 佔 } 10\text{ bits}$
   - $\because \text{process 最大 } 8\text{ 個 pages}$（$2^3 = 8$），$\therefore p \text{ 佔 } 3\text{ bits}$
   - $\therefore \text{logical address length} = 3 + 10 = 13\text{ bits}$

2. **physical address**：結構為 `[ f | d ]`
   - $\because \text{memory size} = 32\text{ 個頁框}$（$2^5 = 32$）
   - $\therefore f \text{ 佔 } 5\text{ bits}$
   - $\therefore \text{physical address length} = 5 + 10 = 15\text{ bits}$

---

### [型三]：Page Table Size 之求算

#### 例 1

已知條件如下（側邊註解：用 page size 來切割 process）：

- $\text{page size} = 8\text{ KB}$
- $\text{process 大小} = 2\text{ MB}$
- $\text{page table entry 佔 } 4\text{ bytes}$

求此 process 的 page table size？

##### 解析（Ans）

1. Process 大小佔：

$$
\frac{2\text{ MB}}{8\text{ KB}} = \frac{2^{21}}{2^{13}} = 2^8\text{ 個 pages}
$$

2. $\therefore \text{its page table 有 } 2^8\text{ 個 entry}$
3. $\therefore \text{its page table size} = 2^8 \times 4\text{ bytes} = 2^{10}\text{ bytes} = 1\text{ KB}$

#### 例 2

已知條件如下：

- $\text{Logical Address} = 32\text{ bits}$
- $\text{page size} = 4096\text{ Bytes}$
- $\text{page table entry 佔 } 4\text{ bytes}$

求 MAX page table size？

##### 解析（Ans）

Logical Address 總長 $32\text{ bits}$，結構為 `[ p | d ]`：

- $\because \text{page size} = 4096\text{ bytes} = 2^{12}\text{ Bytes}$
- $\therefore d \text{ 佔 } 12\text{ bits}$，$\therefore p \text{ 佔 } 32 - 12 = 20\text{ bits}$
- $\because \text{process 最大可有 } 2^{20}\text{ 個 pages}$
- $\therefore \text{MAX page table size（筆記原文寫作 MAX page size）} = 2^{20}\text{ 個 entry} \times 4\text{ bytes} = 4\text{ MB}$

<!-- PDF Page 189 -->

> [!IMPORTANT]
> **Note**：由此可知，**page table size 太大是一個問題**。（側邊補充：多 process 環境下更為顯著；現今常見 page size 為 $4\text{ KB} \sim 16\text{ KB}$。）

#### 例 3

已知條件如下：

- $\text{page size} = 8\text{ KB}$
- $\text{page table entry 佔 } 4\text{ bytes}$
- $\text{Max. page table size 恰為一個 page}$

求 Logical Address Bits 數？

##### 解析（Ans）

- $\because \text{MAX. page table size（筆記寫作 MAX. page size）} = 1\text{ 個 page} = 8\text{ KB}$
- $\therefore \text{MAX. Page Table 會有}$：

$$
\frac{8\text{ KB}}{4\text{ bytes}} = 2^{11}\text{ 個 entry}
$$

  （側邊註解：第 3 種 entry 個數計算方式）因此 $p$ 佔 $11\text{ bits}$。

- 又 $\text{page size} = 8\text{ KB} = 2^{13}\text{ Bytes}$，$\therefore d \text{ 佔 } 13\text{ bits}$。
- $\therefore \text{Logical address Bit 數} = 13 + 11 = 24\text{ bits}$。

---

### [型四]：解決 Page Table Size 太大之各方案之相關計算

---

## Page Table Size 太大之解決方案

1. **[法一] Hierarchical paging**
2. **[法二] Hashing Page Table**
3. **[法三] Inverted Page Table**

---

## Hierarchical Paging

### 定義（Def）

**又稱 multilevel paging 或 paging the page table 或 forward-mapping page table**。

觀念是將過大的 page table 再用 paging 之概念加以組織結構，使得**不要一次將全部的 page table 全載入 working memory 中**，而是以**部份載入**的方式載入所需的內容，用以**減少 memory space 之需求耗費**。

例：Two-level paging

<!-- PDF Page 190 -->

### 圖示（Two-level Paging 位址轉換）

```mermaid
flowchart LR
    subgraph LA["Logical Address"]
        direction LR
        P1["P1 (x-bits, level-1)"]
        P2["P2 (y-bits, level-2)"]
        D["d (offset)"]
    end

    L1["Level-1 Page Table\n(0, 1, 2, ...)"]
    L2["Level-2 Page Table\n(儲存 Frame No. f)"]
    PA["Physical Address\n[ f | d ]"]
    MEM["Physical Memory (mem.)"]

    P1 -->|"查表"| L1
    L1 -->|"指向對應之 Level-2 table"| L2
    P2 -->|"查表"| L2
    L2 -->|"取得 f"| PA
    D --> PA
    PA --> MEM
```

### 說明

1. **Level-1 page table 有 $2^x$ 個 entry**，每個 entry 記錄**一個 level-2 page table 之位址（or pointer）**。
2. **Level-2 page table 有 $2^y$ 個 entry**，每個 entry 記錄 **frame No.**。

### 例題 1

已知條件如下：

- $\text{Logical Address} : 32\text{ bits}$
- $\text{page size} = 4\text{ KB} = 2^{12}\text{ Bytes}$
- $\text{page table entry 佔 } 4\text{ bytes}$

求 MAX. page table size？

1. single-level paging
2. two-level paging（假設 level-1 與 level-2 paging Bits 數相等）

#### 解析（Ans）

1. **single-level paging**：Logical Address 總長 $32\text{ bits}$，結構為 `[ p | d ]`（$d = 12\text{ bits}$）：
   - $\therefore p = 32 - 12 = 20$
   - $\therefore \text{MAX. page table size} = 2^{20} \times 4\text{ bytes} = 4\text{ MB}$

2. **two-level paging**：扣除 $d = 12\text{ bits}$，剩餘 $32 - 12 = 20\text{ bits}$，結構為 `[ level-1 (10 bits) | level-2 (10 bits) | offset (12 bits) ]`：
   - $\therefore \text{Level-1 bits 數} = \text{Level-2 bits 數} = \frac{20}{2} = 10\text{ bits}$
   - $\therefore \text{1 個 Level-1 page table MAX size} = 2^{10} \times 4\text{ bytes} = 4\text{ KB}$
   - $\text{1 個 Level-2 page table MAX. size} = 4\text{ KB}$
   - **$\therefore$ Process 執行時，最多需要 $4\text{ KB} + 4\text{ KB} = 8\text{ KB}$ 之 memory space for page table used**。

<!-- PDF Page 191 -->

### 例題 2

已知條件如下：

- $\text{Logical Address} : 64\text{-bits}$
- $\text{page size} = 32\text{ KB} = 2^{15}\text{ bytes}$
- $\text{page table entry 佔 } 4\text{ bytes}$

**採 multilevel paging，且每一 level 之 page table 之 MAX size 為一個 page（最多），則可分 ? 層（level）paging？**

#### 解析（Ans）

Logical Address 共 $64\text{ bits}$，結構為 `[ ? | d ]`，其中 $d$ 佔 $15\text{ 個 bits}$，其餘部份佔 $64 - 15 = 49\text{ bits}$。

- $\because$ 題目規定：任何一個 level 之 page table 的 MAX. size 頂多為一個 $\text{page} = 32\text{ KB}$，又 page table entry 佔 $4\text{ bytes}$。
- $\therefore$ 任何一個 level 之 page table 頂多有：

$$
\frac{32\text{ KB}}{4\text{ bytes}} = 2^{13}\text{ 個 entry}
$$

- $\therefore$ 任一 Level paging Bits 數要 $\le 13\text{ bits}$。
- $\therefore \left\lceil \frac{49}{13} \right\rceil = \lceil 3.xx \rceil = 4\text{ 層}$。

位址切分配置為：

`[ level-1 (10 bits) | level-2 (13 bits) | level-3 (13 bits) | level-4 (13 bits) | d (15 bits) ]`

其中 $49 = 10 + 13 + 13 + 13$。

### 缺點

> [!IMPORTANT]
> **缺點**：**需要多次的 memory access 來存取各不同 level 之 page table**。
>
> - eg. 以 two-level paging 為例，須 **3 次**的 memory access（產生實體 addr. 需：2 次）。
> - $\therefore$ **effective mem. access time 拉長**。

### 例題 3

**Two-level paging**（對照 P.180）：

- $\text{memory access time} : 200\text{ ns}$
- $\text{TLB access time} : 20\text{ ns}$
- $\text{TLB Hit ratio} : 80\%$

求 effective mem. access time。

<!-- PDF Page 192 -->

#### 解析（Ans）

$$
\begin{aligned}
\text{EAT} &= 0.8 \times (20 + 200) + 0.2 \times (20\text{ ns} + 3 \times 200\text{ ns}) \\
&= 0.8 \times 220 + 0.2 \times 620 \\
&= 176 + 124 \\
&= 300\text{ ns}
\end{aligned}
$$

---

## Hashing Page Table（雜湊分頁表）

（側邊註解：$\text{page table} = \text{hash table}$）

### 定義（Def）

利用 Hashing 技術，將 page table 視為 Hash table 看待，且有相同 Hashing address 的 page no. 及其的 frame no. 在同一個 entry（Bucket，筆記寫作 Buket）中以 **linking（chain）**方式串接起來。

### 圖示

```mermaid
flowchart LR
    subgraph LA["Logical Address"]
        direction LR
        P["p"]
        D["d"]
    end

    HF["Hashing Function\neg. H(p) = p % 10"]
    HT["Hashing Page Table\n(0, 1, 2, ..., 9)"]

    subgraph Chain["Bucket 2 Linked List (搜尋符合的 page no.)"]
        direction LR
        N1["(1) page no. | (2) frame no. f | (3) Link"]
        N2["P12 | f3 | Link"]
        N3["P22 | f8 | Nil"]
        N1 --> N2 --> N3
    end

    PA["Physical Address\n[ f | d ]"]
    MEM["Physical Memory (mem.)"]

    P --> HF
    HF -->|"Hashing Address"| HT
    HT -->|"index 2"| N1
    N1 -->|"回傳 f"| PA
    D --> PA
    PA --> MEM
```

### 例題（清大，側邊註解：少考）

已知條件如下：

- $\text{Hashing function} ; H(p) = p \bmod 53$
- $\text{page table entry 佔 } 4\text{ bytes}$

求 Hashing page table size？

#### 解析（Ans）

$$
53 \times 4 = 212\text{ Bytes}
$$

### 缺點

在 link list 中**線性搜尋**找到符合的 page no. 之 time 耗費較久。

---

## Inverted Page Table（反轉分頁表）

### 定義（Def）

以 **physical memory** 為記錄對象，若 phy. mem. 有 $n$ 個 frames，則 Inverted page table 就有 $n$ 個 entry（即 $\text{frame 數} = \text{entry 數}$），每個 entry 記錄此頁框是存放哪個（process）的哪個（page），即以 `<process ID, page no.>` 型式記錄。

<!-- PDF Page 193 -->

> [!NOTE]
> **address-space identifier 目的**：$\because$ 不同 process 可能參考到相同 virtual address，$\therefore$ 此值唯一可辨認是哪個 process 位址空間。

**$\therefore$ 以 `<Process ID, page No>` 型式記錄，且整個系統只有一份表格。**

### 圖示（側邊比喻：教室座位表）

```mermaid
flowchart LR
    CPU["CPU"]
    subgraph LA["Process ID + Logical Address"]
        direction LR
        PID["Process ID"]
        P["p"]
        D["d"]
    end

    IPT["Inverted Page Table (index 0 .. n-1)\nindex 0: (process ID, page no)\nindex 2: (Pc, page 7)\n...: (PA, page 5), (PB, page 3)"]
    PA["Physical Address\n[ f | d ]"]
    MEM["Physical Memory (mem.)"]

    CPU --> LA
    PID -->|"查表"| IPT
    P -->|"查表"| IPT
    IPT -->|"比對命中 index 2 -> f"| PA
    D --> PA
    PA --> MEM
```

### 例題

已知條件如下：

- $\text{physical memory size} = 1\text{ GB}$
- $\text{page size} = 8\text{ KB}$
- $\text{page table entry 佔 } 4\text{ bytes}$

求「Inverted page Table」size？

#### 解析（Ans）

- phy. memory 有：

$$
\frac{1\text{ GB}}{8\text{ KB}} = \frac{2^{30}}{2^{13}} = 2^{17}\text{ 個 Frames}
$$

- $\therefore \text{Inverted page Table 有 } 2^{17}\text{ 個 entry}$
- $\therefore \text{大小} = 2^{17} \times 4\text{ bytes} = 512\text{ KB}$

### 缺點

1. 須一一比對 `<process ID, page No.>`，**$\therefore$ linear search time 很長，耗時**。
2. **★ 喪失了支援 memory sharing 之優點**。
   - （側邊示意圖說明：在實體頁框表格中，頁框 `f3` 記錄 `<PA, page 1>`、頁框 `f4` 記錄 `<PA, page 2>`、頁框 `f99` 記錄 `<PB, page 0>`、頁框 `f100` 記錄 `<PB, page 1>`；若 `PB` 想與 `PA` 共享 `f3` 或 `f4`，因每個實體頁框僅對應單一 `<process ID, page no.>` 欄位而無法直接記錄多個 Process 共享同一頁框。）

---

## Segment Memory Management（分段記憶體管理）

1. **（一）** physical memory 視為一個連續的 free memory Block（一開始時），如同 contiguous memory mgt. 之看法。
2. **（二）** Logical memory（i.e., process）視為一些 **segment（段）**的集合，**段的觀點與 user 一致**。
   - 例：**段** = Code segment, Data segment, stack segment 等，

<!-- PDF Page 194 -->

   且各段大小不一定相同。

3. **（三）配置觀念**：
   1. 段與段之間可以是**非連續性配置**。
   2. 單一一個段而言，必須佔用**連續的 memory space**。
4. **（四）** kernel 會替每個 process 建立「**segment table**」記錄各段的 **Base（起始位址）** 與 **limit（大小）**。

### （五）圖示

```mermaid
flowchart LR
    subgraph PROC["Process Segments"]
        direction TB
        S0["S0: 10K (code segment)"]
        S1["S1: 30K (Data segment)"]
        S2["S2: 50K (stack 段)"]
    end

    CPU["CPU"]
    subgraph LA["Logical Addr."]
        direction LR
        S["s"]
        D["d"]
    end

    ST["Segment Table (limit | base)\n0: 100K | 8000\n1: 300K | 1000\n2: 50K | 5000"]
    CHK{"d < limit ?"}
    ERR["非法存取"]
    ADD(("+"))
    MEM["Physical Memory\n1000: 30K\n5000: 80K\n8000: 120K\n16000: 30K"]

    PROC --> CPU
    CPU --> LA
    S --> ST
    D --> CHK
    ST -->|"limit"| CHK
    CHK -->|"no"| ERR
    CHK -->|"y"| ADD
    ST -->|"base"| ADD
    ADD --> MEM
```

### （六）Logical Address 轉 Physical Address 過程

步驟（steps）：

1. Logical Address 為兩個量：`[ s | d ]`
   - `s`：segment No.
   - `d`：segment offset
2. 依 `s` 查 Segment Table，取得段的 `limit` 與 `Base`。
3. **★ 檢查 `d < limit`？**若不成立，則為**非法存取**。
4. 若成立，則 `Base + d` 為 physical address。

<!-- PDF Page 195 -->

### 例題

已知分段表如下：

| Segment No. | limit | Base |
| :---: | :---: | :---: |
| 0 | 339 | 1000 |
| 1 | 450 | 5700 |
| 2 | 1280 | 6900 |

求下列 Logical Address `<s, d>` 之 physical address：

1. `<0, 330>`
2. `<1, 400>`
3. `<2, 1380>`

#### 解析（Ans）

1. $\because 330 < 339\ \therefore \text{合法}\quad \therefore 330 + 1000 = 1330$
2. $\because 400 < 450\ \therefore \text{合法}\quad \therefore 400 + 5700 = 6100$
3. $\because 1380 \not< 1280\ \therefore \text{非法存取}$

### （七）優點

1. **「無」Internal Fragmentation**。
2. **可支援 memory sharing、memory protection，且比 page 容易實施**。
   - **例（Segmentation，側邊註解：人切）**：Process 依邏輯分為 `S0`（Code segment）與 `S1`（Data segment），在 Segment Table 中各段可明確設定 Protection bit（如段 `0` 為 `R`、段 `1` 為 `W`）。

```mermaid
flowchart LR
    subgraph SEG_PROC["Process (人切)"]
        direction TB
        CS["S0: Code segment"]
        DS["S1: Data segment"]
    end

    ST["Segment Table\n0: limit | base | R\n1: limit | base | W"]
    SEG_PROC --> ST
```

   - **例（Paging，側邊註解：例：切蛋糕、機切）**：若以固定大小分頁切割，Page 0 可能同時包含 Code segment 與部份 Data segment，導致 Page Table 的 Protection bit 無法單純設為唯讀或可寫（標示 `?`）；若將 Data segment 往下移至 Page 1 以區隔權限，則 Page 0 剩餘空間與 Page 1、Page 2 末端**會有內部碎裂**。

```mermaid
flowchart LR
    subgraph PAG_PROC["Process (機切 / 切蛋糕)"]
        direction TB
        P0["page 0: code segment (+ 空隙或 Data segment)"]
        P1["page 1: Data segment (+ 內部碎裂)"]
        P2["page 2: 內部碎裂空間"]
    end

    PT["Page Table\n0: frame no | ?\n1: frame no | W\n2: frame no | W"]
    PAG_PROC --> PT
```

3. **可支援 Dynamic loading、linking 及 virtual memory 之實施**。

<!-- PDF Page 196 -->

### （八）缺點（側邊註解：`<R178>`）

1. **「有」External Fragmentation**。
2. **需要額外的 HW 支援**：
   - eg. segment table 的製作
   - logical address 轉 phy. address
3. **effective mem. access time 更長**。
   - `*` $\therefore \text{time} : \text{segment} > \text{Inverted page table} > \text{contiguous（page table ...）}$

---

## 比較表：Page Memory Management vs. Segment Memory Management

| 比較項目 | page mem. mgt. | Segment mem. mgt. |
| :--- | :--- | :--- |
| 各單位大小 | 各 page size 均相同 | 各 segment 大小不一定相同 |
| 內部碎裂 | 有內碎 | 無內碎 |
| 外部碎裂 | 無外碎 | 有外碎 |
| memory sharing、protection | 較困難實施（R178） | 容易實施（5-6） |
| 與 user 對 mem 看法 | 不一致 | 一致 |
| Logical Address | 單一量（自動拆解成 `[ p \| d ]`，`p` 為 page no.，`d` 為 page offset） | 兩個量：`[ s \| d ]`（`s` 為 segment no.，`d` 為 segment offset） |
| 合法性檢查 | 無須 check（`page offset < page size`） | 須 check（`段 offset < 段大小 ?`） |
| 表格記錄內容 | page Table 記錄 Frame no. | segment Table 記錄段 limit 及 base |

---

## Paged Segment Memory Management（分頁式的分段）

**（觀念：段再分頁）**

1. **（一）動機**：想要保有分段對 mem. 看法與 user 一致之優點，且想解決外碎問題。（側邊註解：$\leftarrow$ 錯誤動機）
2. **（二）** Logical memory（process）視為一組**「段」**之集合，且各段再視為 pages 之集合（段由 pages 所構成）。
3. **（三）** physical memory 視為一組 Frames 之集合（$\because$ 最終是 pages）。
4. **（四）** OS 會替每個 Process 建立 segment table，記錄段的 limit 與段的 page table 之位址；也會替每個段建立 Page Table，記錄段中之各個 Page 所在的 Frame no.。

<!-- PDF Page 197 -->

### （五）圖示（假設 $\text{page size} = 50\text{K}$）

位址變數與拆解公式：

- $s$：segment no.
- $d$：segment offset
- $p$：page no.
- $d''$：page offset
- 長除法拆解關係：$d \div \text{page size}$，**商 $= p$**，**餘 $= d''$**。

```mermaid
flowchart LR
    subgraph PROC["Process"]
        direction TB
        S0["段 0 (100K)"]
        S1["段 1 (150K)"]
    end

    CPU["CPU"]
    subgraph LA["Logical Address"]
        direction LR
        S["s"]
        D["d"]
    end

    ST["Segment Table (limit | page table 位址)\n0: 100K | ptr -> 分頁表 0\n1: 150K | ptr -> 分頁表 1"]
    CHK{"d < limit ?"}
    ERR["非法存取"]
    DIV["以 page size 分解 d\n商 = p, 餘 = d''"]
    PD["[ p | d'' ]"]
    PT0["段 0 分頁表\n0: f2\n1: f5"]
    PT1["段 1 Page Table\n0: f4\n1: f0\n2: f7"]
    PA["phy. addr.\n[ f | d'' ]"]
    MEM["Memory (f0 ~ f7)\nf0: S1 page 1\nf2: S0 page 0\nf4: S1 page 0\nf5: S0 page 1\nf7: S1 page 2"]

    PROC --> CPU
    CPU --> LA
    S -->|"查"| ST
    D --> CHK
    ST -->|"limit"| CHK
    CHK -->|"No"| ERR
    CHK -->|"Yes"| DIV
    DIV --> PD
    ST -->|"取出段的 page table"| PT0
    ST -->|"取出段的 page table"| PT1
    PD -->|"p 查表"| PT0
    PD -->|"p 查表"| PT1
    PT0 -->|"f"| PA
    PT1 -->|"f"| PA
    PD -->|"d''"| PA
    PA --> MEM
```

### （六）特性

1. **「無」外部碎裂，但「有」內碎**。
2. Table 數目多，佔空間。
3. logical address 轉 physical address 過程繁瑣，effective mem. access time 更長。
4. 保有分段對 memory 看法與 **user** 一致之優點。

---

## Summary

| 碎裂類型 | First-fit 等 | page | segment | paged segment |
| :--- | :---: | :---: | :---: | :---: |
| **外碎** | 有 | 無 | 有 | 無 |
| **內碎** | 無 | 有 | 無 | 有 |
