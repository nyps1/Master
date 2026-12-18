<!-- PDF Page 198 -->
> 筆記日期：`101.9.11` ｜ 頁碼標記：`No. 22` / `191`

# Ch8 Virtual Memory

### 本章綱要

- **（基）★** 主要目的與附加好處
- **（基）★** Demand paging 技術
- **★★★** Page fault 處理過程
- **★★★** Effective memory access time 計算
- 影響 page fault ratio 因素
- **★★★★★** Page replacement 及其法則介紹
  - 名詞：modification Bit、Belady Anomaly、stack property
  - 法則：FIFO、OPT、LRU、LRU 近似法則、LFU 與 MFU、page Buffering 機制
- Frame 數分配多寡之影響
- **★★★★★** Thrashing 及解決方案
- **（必）★★** page size 之影響
- **★★★** Program structure 之影響
- **★★★** Copy-on-Write 技術
- **★** TLB reach

---

## Virtual memory（虛擬記憶體）

### （一）Def：主要目的

> [!IMPORTANT]
> **主要目的：允許 process size 在大於（larger than）free physical memory space 之情形下，仍能讓 process 執行。**

### （二）原則：「Partial Loading」& execution

- **作法**：
  - **（早期）**：使用「overlay」技巧（Dynamic Loading 之一種），即「Load-on-call」，但是這為 **programmer 負擔，OS 無啥負擔**。
  - **（近期）**：OS 提供「Virtual memory」features，$\therefore$ **programmer 無負擔**，可以不用「overlay」技術，純為 OS 之負擔。

### （三）除了主要目的之好處外，還有下列附帶好處

1. **memory utilization 較高**。
2. **儘可能地提高 Multiprogramming Degree，增加 CPU** <!-- PDF Page 199 -->**utilization**（$\because$ process 只抓一點點（或無）即可執行 $\therefore$ 相對地，可 Load 之 processes 數目變多）。
   - `note`: **Thrashing 除外**。
3. **I/O transfer time 較小**（$\because$ load 量少 $\therefore$ 單次傳輸時間小）。
   - `note`: **（但）I/O time、I/O 次數增加**。
4. **programmer 無負擔**，只需專心寫好程式，無須煩惱 process 過大之問題；此外，也就不需用「overlay」技術。

---

## 實現 virtual memory 的技術之一：「Demand Paging」技術（需求分頁）

### （一）基礎與 Lazy Swapper 觀念

- 是架在「Page memory mgt.」基礎上。
- **差別**：採用「**Lazy swapper**」觀念，即 **process 執行之前，無須載入全部的 pages，而是只載入部份的 pages（even 不載入任何 page）即可執行**。
  - （側註：猜準 $\rightarrow$）若 process 執行時所需要的 pages 皆在 memory 中，則一切正常無誤。
  - 但若 process 執行時企圖存取**不在** memory 中的 pages 時，稱為「**page fault**」發生，則 OS 必須處理，以便將 the lost page 載入到 free frame 後，process 才可往下執行。

### （二）Valid / Invalid Bit 欄位

為了實現 demand paging，基本上必須在 Page Table 中多加一個欄位「**Valid / Invalid Bit**」，用以指示 page 是否在 mem. 中：

- **Valid**：表在 mem. 中（合法）
- **Invalid**：表不在 mem. 中（不合法）

#### 圖示：Demand Paging 位址轉換與 Page Table 示意圖

```mermaid
flowchart LR
    subgraph Process["Process (邏輯頁面)"]
        P0["page 0"]
        P1["page 1"]
        P2["page 2"]
        P3["page 3"]
    end

    CPU["CPU"] --> LA["Logical Address: p | d"]
    LA -- "以 p 查詢" --> PT["Page Table (Frame no. | V/I bit)<br/>0: f1 | V<br/>1: f4 | V<br/>2: - | I (發生 page fault)<br/>3: - | I"]
    PT -- "取得 frame f (Valid)" --> PA["Physical Address: f | d"]
    LA -- "offset d" --> PA
    PT -- "V/I bit = I" --> PF["發生 page fault"]

    PA --> MEM["Physical Memory<br/>f0: (已佔用)<br/>f1: page 0<br/>f2: (已佔用)<br/>f3: (已佔用)<br/>f4: page 1<br/>f5: (已佔用)<br/>f6: (已佔用)"]
```

<!-- PDF Page 200 -->
> [!NOTE]
> **Valid / Invalid Bit 的權責分工**：
> - 是由 **OS** set（決定）、修改
> - **MMU** reference only

---

## Page fault 之處理

> 側註：`P.24`、`1h04m (P.8-5)`；存取位址不合法之判斷分為「合法：page fault」與「非法：終止 process（trap）」。

### 處理步驟（steps）

1. **MMU 會發出一個「address error」之中斷，通知 OS**。
2. **OS 收到中斷後，會暫停目前 process 之執行，並保存 process 之 status info.**（`general purpose reg.`、`PC`、`page table register`）。
3. **OS 會檢查此一存取位址是否合法，若非法，則終止 process；若合法，則斷定是由 page fault 所引起的**。
4. **OS 會到 memory 中確定有無 free frame 存在**；（側註：所有 frame 皆在使用中 $\rightarrow$）**若沒有，則 OS 必須執行 page replacement 動作，以空出一個 free frame**。
5. **OS 再到 Disk 中找出 the lost page 之所在位置，並啟動 Disk I/O，將 the lost page 載入到 free frame 中**。
6. **OS 修改 page table，以指出 lost page 所在的 frame no. 及將 Invalid 值改為 Valid 值**。
7. **OS 恢復中斷前 process 之執行（或通知 process 變 ready，再由 CPU scheduler 決定）**。

---

## Effective Memory Access Time 求算 in V.M.

### （一）公式

$$(1 - P) \times \text{memory access time} + P \times (\text{Page fault process time} + \text{mem. access time})$$

- `when P is page fault ratio`
- 註解：其中 $\text{Page fault process time}$ **很大**，$\text{mem. access time}$ **太小 $\therefore$ 可忽略（ignored）**。

### （二）例 1

已知：
- $\text{memory access time} = 100\text{ ns}$
- $\text{page fault process time} = 1\text{ ms}$

#### 1. 若 Page fault ratio is $10\%$，則 effective mem. access time 為何？

**`<Ans>`**

$$(1 - 0.1) \times 100\text{ ns} + 0.1 \times 1\text{ ms} = 90\text{ ns} + 0.1 \times 10^6\text{ ns} = 100090\text{ ns}$$

<!-- PDF Page 201 -->
#### 2. 若希望 effective mem. access time 不超過 $100\ \mu\text{s}$，則 $P$ 應 $\le ?$ 才行

**`<Ans>`**

$$(1 - P) \times 100\text{ ns} + P \times 1\text{ ms} \le 100\ \mu\text{s}$$

$$100 - 100P + P \times 10^6 \le 100 \times 10^3$$

$$999900 P \le 99900$$

$$P \le \frac{999}{9999} = \frac{111}{1111}$$

### （三）例 2：[Stallings 版本] 改良一下

> 註：原筆記將舊版回到 `logical Address` 重查的路徑標記為 `✕ 改良`，改為處理完 Page fault 後直接存取記憶體（紅線路徑）。

```mermaid
flowchart TD
    LA["logical Address: p | d"] --> TLB{"TLB Hit ?"}
    TLB -- "yes (機率 P)" --> PA["phy. address"]
    TLB -- "no (1 - P)" --> PT["Memory 查 page table"]
    PT --> PF{"Page fault ?"}
    PF -- "no" --> PA
    PF -- "yes (機率 q)" --> PFH["Page fault 處理"]
    PFH -- "改良後直接存取" --> MEM["memory"]
    PA --> MEM
```

則有效的 mem. access time 如下（$P$：代表 TLB Hit ratio，$q$：代表 page fault ratio）：

$$= \text{TLB time} + \text{memory access time} + (1 - P) \times \left(\text{memory access time (page table)} + q \times \text{Page fault process time}\right)$$

### （四）例 3（延伸主題）

- **★ 例 3**：結合「Page replacement」page 被 modified 之 ratio。

> [!IMPORTANT]
> **小結**：若 Effective mem. access time 愈小，代表 V.M. 效益愈佳，而最關鍵點：**要降低 page fault ratio**。

---

## 影響 page fault ratio 之因素

1. **Page replacement algo. 之選擇**
2. **Frame 數分配多寡之影響**
3. **Page size 之影響**
<!-- PDF Page 202 -->4. **Program structure 之影響**

---

## Page replacement（頁面替換）

### （一）Def

當 **page fault 發生且 memory 無 free frame 時**，此工作才被執行。此工作要挑選一個 **victim page**（or the replaced page），將它 **swap out** 到 backing store（e.g., Disk）中保存，以空出一個 free frame，供 lost page 載入。

#### 圖示：Page Replacement 流程

```mermaid
flowchart LR
    PF["1. page fault 發生"] --> MEM["Memory (2. 無 free frame)<br/>3. 選 victim page"]
    MEM -- "4. swap out I/O (Victim)" --> DISK["Disk (Backing Store)<br/>[Victim] / [Lost]"]
    DISK -- "5. Loading I/O (Lost)" --> MEM
```

### （二）不良影響

**額外多一次 I/O**，用以將 victim page 寫回 Disk，如此又大幅增加 page fault 處理 time。

### （三）如何降低 swap out 之 I/O 次數？

- **作法**：在 page Table 中再引進一個欄位：**「Modification Bit」（or「Dirty Bit」）**，用以表示 page 內容是否被修改過（i.e., 從它被載入到被選為 victim 的這段期間），其值：
  - `0`：表沒有
  - `1`：曾被修改過
- $\therefore$ OS 在選完 victim page 後，會檢查其 modification Bit 值，若為 `0`，則**無須**將它 swap out，故可省下 I/O 次數；若為「`1`」，則**必須** swap it out。

> [!NOTE]
> **Modification Bit（Dirty Bit）的權責分工**：
> - **MMU** set（$0 \rightarrow 1$）：當 page 內容被修改過
> - **OS** reset（$1 \rightarrow 0$）：當 page 已被寫回至 disk（OS 亦負責讀取／reference 該 bit）

---

<!-- PDF Page 203 -->
## Page replacement algo.

```mermaid
flowchart LR
    Root["Page replacement algo."] --> FIFO["FIFO"]
    Root --> OPT["OPT"]
    Root --> LRU["LRU"]
    LRU --> Counter["counter"]
    LRU --> Stack["stack"]
    Root --> LRUApprox["LRU 近似法則 (3 種)"]
    LRUApprox --> ARB["Additional Reference Bits usage"]
    LRUApprox --> SC["Second chance"]
    LRUApprox --> ESC["Enhanced second chance"]
    Root --> LFU_MFU["LFU 與 MFU"]
    Root --> PB["Page Buffering algo."]
```

---

## FIFO 法則

### （一）Def

**Loading Time 最小的（即最早載入的）page，作為 victim page**。

### ★（二）例

> 側註：`P.8-11`、`全國都會`

給予 3 個 Frames，且一開始之初，這些 frames are empty（即 pure demand paging），採 FIFO 法則，針對下列 page reference string，求 Page fault 次數？

`7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1`

> **側註（位址換算頁碼例）**：或 `page size = 100`，存取位址為 `0743, 0089, 0123, 0258, 0060, 0313`：
> $$\text{page size} \div \text{addr.} \implies \frac{\text{addr.}}{\text{page size}} \text{ 的商 } = p \quad \therefore \text{頁碼為 } 7, 0, 1, 2, 0, 3$$

**`<Ans>`**

| 參考頁面 | 7 | 0 | 1 | 2 | 0 | 3 | 0 | 4 | 2 | 3 | 0 | 3 | 2 | 1 | 2 | 0 | 1 | 7 | 0 | 1 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Frame 1 | 7 | 7 | 7 | 2 | 2 | 2 | 2 | 4 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | 7 | 7 |
| Frame 2 | - | 0 | 0 | 0 | 0 | 3 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 0 | 0 |
| Frame 3 | - | - | 1 | 1 | 1 | 1 | 0 | 0 | 0 | 3 | 3 | 3 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 1 |
| **Page Fault** | **PF** | **PF** | **PF** | **PF** | - | **PF** | **PF** | **PF** | **PF** | **PF** | **PF** | - | - | **PF** | **PF** | - | - | **PF** | **PF** | **PF** |

**$\therefore$ 共 15 次 pf**。

### （三）分析

1. **page fault ratio 相對高，效益不好**。
2. **簡單，易實施**。
3. **★ 會有「Belady Anomaly」（異常現象）**：
   - **Def**：**process 分配到的頁框數增加，其 page fault ratio 可能不降反升之異常現象**。
   - **例**：頁面參考字串如下：<!-- PDF Page 204 -->`1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`

#### 1. 分配 3 個頁框（FIFO）

| 參考頁面 | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Frame 1 | 1 | 1 | 1 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 5 |
| Frame 2 | - | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 3 | 3 | 3 |
| Frame 3 | - | - | 3 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 4 | 4 |
| **Page Fault** | **PF** | **PF** | **PF** | **PF** | **PF** | **PF** | **PF** | - | - | **PF** | **PF** | - |

- 共 **9 次**。

#### 2. 分配 4 個頁框（FIFO）

| 參考頁面 | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Frame 1 | 1 | 1 | 1 | 1 | 1 | 1 | 5 | 5 | 5 | 5 | 4 | 4 |
| Frame 2 | - | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 5 |
| Frame 3 | - | - | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 2 | 2 | 2 |
| Frame 4 | - | - | - | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 3 |
| **Page Fault** | **PF** | **PF** | **PF** | **PF** | - | - | **PF** | **PF** | **PF** | **PF** | **PF** | **PF** |

- 共 **10 次**（3 個頁框為 9 次，4 個頁框反升為 10 次，即出現 Belady Anomaly）。

---

## Stack property

> 側註：`14m`

### （一）Def

**$n$ 個頁框所包含的 pages set 必是 $(n + 1)$ 個頁框所包含的 pages set 之子集合**，滿足此性質，稱之。

### （二）性質推論

**凡是具有 stack property 之法則，必定不會有 Belady Anomaly**。

### （三）具備此性質的演算法

**OPT 與 LRU 具有 stack property**。

---

## OPT (optimal)（最佳的）法則

### （一）Def

**將來（未來）長期不會使用的 page，作為 victim page**。

### （二）例：承上

頁面參考字串：`7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1`

| 參考頁面 | 7 | 0 | 1 | 2 | 0 | 3 | 0 | 4 | 2 | 3 | 0 | 3 | 2 | 1 | 2 | 0 | 1 | 7 | 0 | 1 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Frame 1 | 7 | 7 | 7 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 7 | 7 | 7 |
| Frame 2 | - | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Frame 3 | - | - | 1 | 1 | 1 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| **Page Fault** | **PF** | **PF** | **PF** | **PF** | - | **PF** | - | **PF** | - | - | **PF** | - | - | **PF** | - | - | - | **PF** | - | - |

**$\therefore$ 9 次**。

### （三）分析

1. **page fault ratio 最低，效果最佳**（$\because$ 未卜先知）。
2. **不會有 Belady Anomaly**。
3. **無法實作出，通常作為理論上研究，被比較對象之用**。

---

<!-- PDF Page 205 -->
## LRU (Least Recently Used)

### （一）Def

**最近（過去）不常使用的 page 作為 victim page**。即「**the last reference time**」最小的 page 為 LRU page，即相當於是「**看歷史（過去）Data 作決定的 OPT 法則**」。

### （二）例

頁面參考字串：`7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1`

| 參考頁面 | 7 | 0 | 1 | 2 | 0 | 3 | 0 | 4 | 2 | 3 | 0 | 3 | 2 | 1 | 2 | 0 | 1 | 7 | 0 | 1 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Frame 1 | 7 | 7 | 7 | 2 | 2 | 2 | 2 | 4 | 4 | 4 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Frame 2 | - | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 3 | 3 | 3 | 3 | 3 | 0 | 0 | 0 | 0 | 0 |
| Frame 3 | - | - | 1 | 1 | 1 | 3 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 7 | 7 | 7 |
| **Page Fault** | **PF** | **PF** | **PF** | **PF** | - | **PF** | - | **PF** | **PF** | **PF** | **PF** | - | - | **PF** | - | **PF** | - | **PF** | - | - |

**$\therefore$ 12 次**。

### （三）分析

1. **page fault ratio 尚可接受**。
2. **不會有 Belady Anomaly**。
3. **★ LRU 的製作須大量的 Hw 支援**（$\because$ 要記頁面的 the last ref. time），$\therefore$ **製作 cost 很高**。
   - `Note`: 所以才有 **LRU 近似法則**。

---

## LRU 的製作方式

- （法一）Counter 法
- （法二）Stack 法

### [法一] Counter 法

- **Def**：利用一個 **Counter** 作為 **logical Timer** 使用，每當發生 memory access 時，則：
  - `(i)` **counter 值加 1**
  - `(ii)` **複製 Counter 值到參考頁面的「the last ref. time」欄位中**
- 將來，OS 挑 **the last ref. time 最小的 page** 為 LRU page。

### [法二] Stack 法

- **Def**：目前參考到的 page 會被置於 **stack Top 端**，而 **stack 的 Bottom（底部）**，即為 **LRU page**，而 **Frame 數目 = stack size**。

<!-- PDF Page 206 -->
> 筆記日期：`101.9.14` ｜ 頁碼標記：`No. 23` / `199`

#### 例：以 Stack 法追蹤 `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`

| Stack 層級 | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 | 備註 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Top（第 1 層）** | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 | - |
| **第 2 層** | - | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | - |
| **第 3 層（3 個頁框邊界）** | - | - | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | **3 個頁框：10 次 pf** |
| **第 4 層（4 個頁框邊界）** | - | - | - | 1 | 2 | 3 | 4 | 4 | 4 | 5 | 1 | 2 | **4 個頁框：8 次 pf**（note: FIFO 9 次） |
| **第 5 層（超過 4 個頁框）** | - | - | - | - | - | - | 3 | 3 | 3 | 4 | 5 | 1 | - |

> 由上表可見，每個時刻「3 個頁框」所包含的頁面集合皆為「4 個頁框」頁面集合的子集 $\rightarrow \therefore$ 稱 **stack property**、**stack algorithms**。

---

## LRU 近似法則

1. `Additional Reference Bits usage`
2. `** Second chance`
3. `** Enhanced second chance`

> **上述 3 者的基礎**：在 page Table 中又加入一個欄位：**「Reference Bit」（參考位元）**表有無被參考過：
> - `0`：表**無**
> - `1`：表**有**
>
> `Note`：此 Bit 是由：
> - **MMU** set（$0 \rightarrow 1$）
> - **OS** reference 及 reset（$1 \rightarrow 0$）

---

## Additional Ref. Bits usage

> 側註：`9/14`、`少考`、`8 bit -> 8 次`、`4 bit -> 4 次`

### Def

每個 page 會有一個欄位（**Register**）保存最近 $n$ 次的 ref. Bit 值，每隔一段時間，system 會作：

1. **每個 page 之 register 右移一位，空出最左（高）位元**。
2. **Copy page 的 ref. Bit 值到 register 之最高位元**。
3. **ref. Bit reset 為 0**。

將來，要挑 **register 值最小的 page** 為 victim page；若多個 pages 之 register 值相同，則以 **FIFO** 為主。

- 補充：若 register 為 `0000`，即最近 4 次皆沒被存取到；$\because$ 越近被 access，此 register 會越大，因 ref. bit 被 copy 到 register 最左邊。

<!-- PDF Page 207 -->
#### 例

假設存取序列分為兩個週期：`1, 1, 1, 2, 1, 1, 1, 2 | 2, 2, 2, 3, 3, 3, 3`

- 第 1 週期結束後（存取過 page 1、2）：ref. Bit 分別為 `1`、`1`、`0`；移入 register 後分別為 `1000`、`1000`、`0000`，ref. Bit 重置為 `0`。
- 第 2 週期結束後（存取過 page 2、3）：ref. Bit 分別為 `0`、`1`、`1`；移入 register 後狀態如下：

| Page | register（4-bit） | ref. Bit 變化過程 |
| :--- | :---: | :--- |
| page 1 | `0 1 0 0` | `0 -> 1 -> 0` |
| page 2 | `1 1 0 0` | `0 -> 1 -> 0` |
| page 3 | `1 0 0 0` | `0 -> 1` |

**若此時要挑 victim page，則挑 Page 1**（`0100` 值最小）。

---

## Second chance（二次機會）

### （一）Def

以 **FIFO** 為基礎，搭配 **Ref. Bit** 之使用，挑 victim page 之 steps 如下：

1. 先以 **FIFO order** 挑出候選頁面（原註：挑出候選 order）。
2. 檢查此 page 的 **Ref. Bit 值若為「`1`」**，則：
   - `<i>` **給它機會，不挑它當 victim page**
   - `<ii>` **將它的 ref. Bit 值 reset 為 0**（側註：收回免死金牌）
   - `<iii>` **它的 loading time 改為現在的時間（arrival time）**（側註：順序變最晚的）
   - `<iv>` **goto 1**
   **若為「`0`」，則它就是 victim page**。

#### 示意圖

```mermaid
flowchart TD
    P5["page 5 | ref. Bit: 1 -> 0 (給機會，非 victim)"] --> P2["page 2 | ref. Bit: 1 -> 0 (給機會，非 victim)"]
    P2 --> P7["page 7 | ref. Bit: 0 (FIFO order -> victim page)"]
    P7 --> P1["page 1 | ref. Bit: 0"]
    P5 -. "loading time 改為現在時間，移至隊尾" .-> P1
```

> `note`：若 ref. Bit **皆為 0 or 1** $\rightarrow$ **退化成 FIFO** $\rightarrow$ **有 Belady**（Anomaly）。

<!-- PDF Page 208 -->
### （二）例

> 側註：`27m`

頁面參考字串：`7, 3, 1, 2, 3, 2, 5, 7, 1, 2`，3 個頁框，second-chance 法則，求 page fault 次數？

> **指標移動規則註記**：`1 -> 0 改 ↓F`（指標移至下一個）；`0 -> 1 不改 ↓F`（因只參考，不移動 FIFO 指標）。

| 步驟 / 參考頁面 | 動作說明 | 頁框狀態 `[page \| R bit]`（`*` 表 `F` 指標所在） | Page Fault |
| :--- | :--- | :--- | :---: |
| 1. `7` | 載入 `7` | `* [7\|1]`, `[-]`, `[-]` | **PF (1)** |
| 2. `3` | 載入 `3` | `* [7\|1]`, `[3\|1]`, `[-]` | **PF (2)** |
| 3. `1` | 載入 `1`（`F` 代表最早到達，被載入） | `* [7\|1]`, `[3\|1]`, `[1\|1]` | **PF (3)** |
| 4. `2` | 檢查 `7` (1$\to$0)、`3` (1$\to$0)、`1` (1$\to$0)，`F` 回到 `7` (0) $\to$ 置換 `7` | `[2\|1]`, `* [3\|0]`, `[1\|0]` | **PF (4)** |
| 5. `3` | `3` 無 page fault，將 Ref. bit 改為 `1`（但 `F` 不動，因只參考） | `[2\|1]`, `* [3\|1]`, `[1\|0]` | Hit |
| 6. `2` | `2` 無 page fault | `[2\|1]`, `* [3\|1]`, `[1\|0]` | Hit |
| 7. `5` | `F` 指 `3` (1$\to$0) $\to$ `1` (0) 置換為 `5` | `* [2\|1]`, `[3\|0]`, `[5\|1]` | **PF (5)** |
| 8. `7` | `F` 指 `2` (1$\to$0) $\to$ `3` (0) 置換為 `7` | `[2\|0]`, `[7\|1]`, `* [5\|1]` | **PF (6)** |
| 9. `1` | `F` 指 `5` (1$\to$0) $\to$ `2` (0) 置換為 `1` | `[1\|1]`, `* [7\|1]`, `[5\|0]` | **PF (7)** |
| 10. `2` | `F` 指 `7` (1$\to$0) $\to$ `5` (0) 置換為 `2` | `* [1\|1]`, `[7\|0]`, `[2\|1]` | **PF (8)** |

**$\therefore$ 8 次**。

#### 最終狀態（final）

```mermaid
flowchart LR
    A["F 指標 -> 1 | 1"] --> B["7 | 0"]
    B --> C["2 | 1"]
    C --> A
```

---

## Enhanced Second chance（加強型二次機會）

### （一）Def

以 **`< Ref. Bit , Modification Bit >`** 配對值作為挑選 victim page 之依據，**值愈小的 page 是 victim page**；若多個 pages 具相同值，則以 **FIFO** 為主。

### （二）配對值情況

| `< R bit , M bit >` | 優先順序（值） | 說明 |
| :---: | :---: | :--- |
| `< 0 , 0 >` | 最小 | **best page to replace** |
| `< 0 , 1 >` | 次小 | 需先寫回 Disk，較 `<0, 0>` 差 |
| `< 1 , 0 >` | 次大 | 最近被使用過（橘線分隔 R=0 與 R=1） |
| `< 1 , 1 >` | 最大 | 最近被使用且被修改過 |

---

## LFU 與 MFU

### （一）Def

以 page 的**累計參考次數**作為挑 victim page 之依據，分為兩種：

1. **LFU（Least Frequently Used）**：累計參考次數**最少**的 page 為 victim。
2. **MFU（Most Frequently Used）**：累計參考次數**最多**的 page 為 victim。

<!-- PDF Page 209 -->
- 若多個 pages 具相同值，則以 **FIFO** 為主。

### （二）分析

一般而言，較少採用，$\because$：
1. **Page fault ratio 也是高**。
2. **有 Belady Anomaly**。
3. **製作須大量 Hw 支援，cost 高**。

### （三）Ex

| Page | loading time | The last ref. time | R bit | M bit | 累計參考次數 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| page 1 | 187 | 714 | 0 | 1 | 733 |
| page 2 | 333 | 457 | 1 | 1 | 835 |
| page 3 | 256 | 532 | 1 | 0 | 308 |
| page 4 | 145 | 469 | 1 | 1 | 412 |
| page 5 | 281 | 811 | 0 | 0 | 335 |

則 victim page 為？

1. **FIFO**：`page 4`（看 loading time 最小者：`145`）
2. **LRU**：`page 2`（看 the last ref. time 最小者：`457`）
3. **★ Second chance**：`page 1`（看 loading time 與 R bit：loading time 最小為 page 4 但 R=1 給機會，次小為 page 1 且 R=0）
4. **Enhance second chance**：`page 5`（看 `<R, M>` 最小者：`<0, 0>`）
5. **MFU**：`page 2`（累計參考次數最多者：`835`）
6. **LFU**：`page 3`（累計參考次數最少者：`308`）

---

## Page Buffering Algo.（機制）

> 側註：`(P.8-17)`、`比較 P.91`

### `[法一]`

system 會保持一個 **free-frames pool**（私房錢，不是拿來配給 process 的 physical memory free frames），當 page fault 發生後且選了 victim page 之後（有被修改過），then：

1. **先將 missed page 先載入到 free-frames pool 中的一個 free frame，then process 即可 restart exec.**
2. **將來 victim page 寫回 disk 後，此空頁框再** *（續見下一頁 Page 210）*

<!-- PDF Page 210 -->

……加到 free-frame pool 中。

```mermaid
flowchart LR
    subgraph Mem["Memory"]
        direction TB
        F0["f0"]
        F1["f1 (victim)"]
        Fdots["..."]
        F27["f27"]
        Fnew["free frame"]
    end

    subgraph Pool["free-frames pool"]
        direction LR
        P1[" "]
        P2[" "]
        P3[" "]
        P4["X"]
        P5["victim"]
    end

    Disk[("Disk (內含 missed page)")]

    Disk -->|"1. Loading"| Fnew
    F1 -->|"3. 寫回 victim"| Disk
    Restart(["2. process restart exec."])
```

- **優點**：process **無須**等 victim page 寫回 Disk 後，才載入 lost page，之後才能 restart exec.。
  $\therefore$ **可加速** process restart exec. time after page fault with replacement。

### [法二]

OS 會 keep 一條 Link list 記錄**所有 modified pages**（modification Bit 為 1 的 pages）。OS 只要發現 paging Disk 是 idle 的時候，就將一些 modified pages 寫回 disk，且 modification Bit reset 為 0。（側邊註記：`1h15m`）

- **目的**：**提高** victim page 是 unmodified 之機率，加速 page fault 處理。

### [法三]

（註記：free-frame pool 中的內容「視為是空」）

以 `[法一]` 的 free-frames pool 為基礎，但是會**多加記錄在 free-frame pool 中的 free frame 內放的是哪個 Process 之哪個 page**。（側邊註記：`1h20m`）

```mermaid
flowchart LR
    CPU["CPU (PA 存取 page 3)"] -->|"1. page fault"| Mem

    subgraph Mem["memory"]
        direction TB
        M1["PA P5 (2. 選 victim)"]
        M2["PC P1"]
        M3["PB P2"]
        M4["PA P4"]
        M5["PA P3 (4. 放入 memory)"]
    end

    subgraph Pool["free-frames pool (視為是空)"]
        direction LR
        PoolA["PA Page 3 (3. 搜尋命中)"]
        PoolB["PB Page 7"]
        PoolC["PA P5 (7. 留存於 pool)"]
    end

    Disk[("Disk")]

    M1 -->|"replace"| PoolC
    PoolA -->|"4. 取回"| M5
    M5 -.->|"5. restart"| CPU
    PoolC -->|"6. 寫回"| Disk
```

<!-- PDF Page 211 -->

將來，page fault 了，選完 victim page（modified 過）then：

1. 先到 free-frame pool 中找有無 missed page 存在，**若有**，則此 frame 內的 page 內容即可為 process 使用（$\because$ 內容是 updated），process 可 restart right now，連載入 missed page 之 I/O 皆不用；若沒有找到，則以 `[法一]` 方式處理。（側邊紅筆註記：`看原文！！`）
   - **例**：`[法 3]` is used in VAX/VMS sys，採用 FIFO 法則且「沒有」reference Bit 法則。

> [!NOTE]
> 課本頁碼註記：`P. 818`
> 若經常發生替換掉**等下要用**的 page 時，則效能 very poor，$\therefore$ 可用此法來防止此效能 poor 之問題。

（側邊註記：`P. 8-90`、`8P`、`1h54m`）

```mermaid
flowchart LR
    subgraph Mem["resident pages (FIFO 法則)"]
        direction TB
        R1["page"]
        R2["page"]
        R3["page"]
        R4["page"]
    end
```

## Frame 數分配多寡之影響

### (一) 一般趨勢

In general，process 分配到的頁框數增加，則 page fault ratio 下降。

### (二) 硬體限制條件

OS 在分配 process 頁框數時，必須滿足**最多**與**最少**數目之限制，而此限制來自於 HW 因素：

1. **最多數目** $=$ 即 phy. memory size（phy mem. 頁框總數）。
2. **最少數目** $=$ 必須能讓 CPU 之任一機器指令皆可順利完成之數目，而此數目是：機器指令執行週期中之**最多**可能的 mem. access 次數。

- **例**：假設指令執行週期如下（`EX` 採 Direct Address mode）：

| 指令階段 | IF | DE | EX | FO | WM |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Memory Access 次數** | 1 次 mem. access | 0 次 | 採 Direct Address mode | 1 次 mem. access | 1 次 mem. access |

最多 $3$ 次 mem. access，$\therefore$ **至少要配 3 個 frame**，否則，指令無法順利完成。

<!-- PDF Page 212 -->

- **eg.**

```text
最多 = 32  ──┐
             ↕ 才是 OS 可支配
最少 = 3 個 ─┘
```

（側邊註記：`(下)`）

## Thrashing 現象

### Def

若 process 分配到的頁框（frame）數不足，則 process 會經常 page fault 且須作 page replacement，在採用 global replacement policy 下，此 process 可能會搶奪別的 process 之 Frame，造成其它 process 也 page fault 且也會去搶別人的頁框，如此一來，幾乎所有 Process 皆 page fault 且皆在**等待** pages 之 SWAP out / IN 之 disk I/O 運作完成，此時，ready Queue 迅速為空，CPU utilization 下降，而若 system 企圖調高 Multiprogramming Degree 以提升 CPU utilization，將使情形更加惡化（$\because$ 頁框數本就不足）。若此機制一再發生，則造成 system 產生：

1. **CPU utilization 急速下降**（補充：CPU 仍持續作 context switch 及處理 I/O operation，並非 idle。）
2. **I/O-Device 異常忙碌**（SWAP I/O）
3. **processes 花在 page fault 之處理時間遠大於正常執行時間**

此時，稱為 **Thrashing**。

```text
CPU 利用度
  ▲
  │          ╭──╮
  │        ╭─╯  │╲
  │      ╭─╯    │ ╲   Thrashing
  │    ╭─╯      │  ╲
  │  ╭─╯        │   ╲
  │╭─╯          │    ╲
  └─────────────┴──────▶ Multiprogramming Degree
             最佳臨界點
```

## Thrashing 之解決／預防方法

（側邊註記：`5-3 [恐]`）

### [法一]

當 Thrashing 發生，只能 **Decrease Multiprogramming Degree** 來**解決**，以提高 CPU utilization。（註記：`↳ 只有一招.`）

<!-- PDF Page 213 -->

### [法二]

利用 **Page fault frequency 之控制機制**，來**防止** Thrashing。

- **Def**：OS 會規定 process 的 page fault ratio 之**合理的上限與下限值**。

```text
page fault ratio
  ▲  ╲
  │   ╲
──┼────╲──────────────── 上限
  │     ╲
  │      ╲
──┼────────╲──────────── 下限
  │         ╲───────
  └─────────────────────▶ 頁框數
```

若 Process 的 page fault ratio：
- **case 1**：大於**上限值**，則 OS 應該**多分配一些 free frame 給此 process**，使其 $\text{ratio} \le \text{上限值}$。
- **case 2**：小於**下限值**，則 OS 應自此 process **取走多餘的頁框**，分給 case 1 process。

若所有 processes 之 page fault ratio 皆在合理區間內，則應不會 Thrashing。

### [法三]

利用 **Working set Model 技術**來**預估**各個 process 在不同執行時期所**需要的頁框數**，並以此分配**足夠的** frames 數，則可**預防** Thrashing。

## Working set Model 技術

### (一) 理論基礎：「Locality」model（局部性，集中性）

- **Def**：process 執行時，對於 memory 的存取 area，並非是均勻的，反倒是有某種**局部／集中存取**之特性。

分為兩種：
1. **Temporal locality（時間）**
   - **Def**：目前所存取的 area，過不久又會再度存取。
   - **例**：Loop、counter、subroutine（副程式）、

<!-- PDF Page 214 -->

     pure code（pure procedure）（也是副程式）、stack。

2. **Spatial locality（空間）**
   - **Def**：目前所存取之區域，其**鄰近**的區域也極可能馬上存取。
   - **例**：Array、sequential code execution、common data area、「vector」processing（向量 $=$ array）、Linear search、etc.。

### (二) 程式資料結構與演算法之評估

程式中凡是有用到符合 locality model 之 Data structure / algo. 則為「Good」for V.M.；若違反，則「BAD」for V.M.。（課本頁碼註記：`P. 8-55 (32)`）

| Data structure / Algorithm | 對 Virtual Memory 影響 | 理由說明 |
| :--- | :--- | :--- |
| stack | Good（時） | 符合時間局部性 |
| Hashing symbol table | BAD（不符合空間） | 雜湊跳躍存取不具鄰近性 |
| sequential search | Good（空） | 循序掃描符合空間局部性 |
| Binary search | BAD（不合空間） | 跳躍式比對不具鄰近性 |
| pure code | Good（時） | 可重複執行符合時間局部性 |
| vector operation | Good（空） | 陣列循序處理符合空間局部性 |
| Indirection | BAD（不合空間） | $\because$ 需 2 次 mem. access（指標跳轉） |
| goto, jump | BAD（不合空間） | 跳轉破壞循序執行局部性 |

### (三) 相關術語

1. **Working set window**：記作 $\Delta$。以 $\Delta$ 次 page reference 為統計之依據。
2. **Working set**：在 $\Delta$ 次 page reference 中，所參考到**不同 page** 所形成之 set。
3. **Working set size (WSS)**：Working set 中之元素（pages）個數。

<!-- PDF Page 215 -->

- **例**：page ref. string 如下：（`P. 8-23`）

```text
◀──────── Δ = 10 ────────▶│
2, 6, 1, 5, 7, 7, 7, 7, 5, 1 │ 6, 2 ...
                             ▲
                           t1 時間

◀──────── Δ = 10 ────────▶│
3, 4, 4, 4, 3, 4, 3, 4, 4, 4 │ ....
                             ▲
                            t2
```

若 $\Delta = 10$ 次：
- $t_1$ 之 $\text{working set} = \{1, 2, 5, 6, 7\}$，此時 $\text{WSS} = 5$。
- $t_2$ 之 $\text{working set} = \{3, 4\}$，此時 $\text{WSS} = 2$。

### (四) OS 如何運用？

（註記：$D, M, WSS_i$）

- 令 $n$：process 數目
- $WSS_i$：$P_i$ 在某時期之 working set size
- $M$：free phy. memory 總數
- 求出 $D = \sum_{i=1}^{n} WSS_i =$ 頁框總數需求量（$\sum$ 代表加總每一 process）

分成兩種情況：
- **case 1**：$D \le M$，則 OS 依 $WSS_i$ 之值分給 $P_i$ **足夠的** frame 數，可防止 Thrashing。
- **case 2**：$D > M$，則 OS **選一些** processes，將它們 **SWAP out**，以降低 $D$ 值，直到 $D \le M$ 再分配。（否則 thrashing will occur）

### (五) 優缺點與轉換成本範例

- **優點**：
  1. 可預防 Thrashing。
  2. 對 prepaging 有所助益（預先猜測並載入所需 pages）。
- **缺點**：
  1. 不易制定精確的 working set。
  2. 若前後時期的 working set 內容差異很大，則 I/O Transfer time 會拉長。
- **例**：
  - `(1)` $\xleftarrow{\{1, 2, 3\}} \mid \xrightarrow{\{4, 5, 6\}}$ $\Rightarrow$ $6$ 次 I/O
  - `(2)` $\xleftarrow{\{1, 2, 3\}} \mid \xrightarrow{\{2, 3, 4\}}$ $\Rightarrow$ $2$ 次 I/O

<!-- PDF Page 216 -->

（頁首日期註記：`Date 101.9.18 No. 24`）

## Page size 之影響

（側邊註記：`P. 8-26~28`、`9m -`）

若 **page size 愈小**，則：

| 評價 | 項目 | 變化趨勢 | 說明 |
| :--- | :--- | :--- | :--- |
| 缺 | ① Page fault ratio | **愈高** | 單一分頁容納資料少，易頻繁 miss |
| 缺 | ② Page Table size | **愈大** | entry 多 |
| 缺 | ③ I/O Time、I/O 次數 | **愈長（多）** | I/O 啟動次數增加 |
| 優 | ④ 內碎 | **輕微** | 最後一頁浪費空間較少 |
| 優 | ⑤ I/O Transfer Time | **愈小** | 單次傳輸資料量小（與 ③ 形成對比） |
| 優 | ⑥ Locality | **愈佳** | 分頁僅載入精確所需的局部內容 |

```mermaid
flowchart LR
    subgraph Small100["page size: 100 K (總計 200 K)"]
        direction TB
        S1["page 0 (100 K)"]
        S2["page 1 (100 K)"]
    end

    subgraph Small50["page size: 50 K (總計 200 K)"]
        direction TB
        T0["page 0 (50 K)"]
        T1["page 1 (50 K)"]
        T2["page 2 (50 K)"]
        T3["page 3 (50 K)"]
    end
```

> [!IMPORTANT]
> ※ **趨勢**：朝向 **Larger（大的）** page size 設計。
> $\rightarrow$ 看原文－會出選擇題。

## Program structure 之影響

1. **I.** Program 中所使用的 Data structures and Algo. 最好符合 Locality model，才是 Good，否則 BAD。
2. **II.** Array 元素在程式中的處理順序（先前已談過），最好與 Array 元素在 memory 中之存放方式**一致**，才是好的（Row-major or column-major）。

### 例 1

- `A: array [1..128, 1..128] of int;`
- 每個 int 佔 $1\text{ byte}$，$\text{page size} = 128\text{ bytes}$
- 採 Row-major stored in memory
- 求下列之程式之最多可能的 page fault 次數（假設程式皆已在 memory 中，只有 Array 元素尚未載入）

**(i)**
```pascal
for i = 1 to 128 do
    for j = 1 to 128 do
        A[i, j] = 0
```

**(ii)**
```pascal
for j = 1 to 128 do
    for i = 1 to 128 do
        A[i, j] = 0
```

<!-- PDF Page 217 -->

#### &lt;Ans&gt;

$\because$ 每一列元素 $= 128$ 個 bytes $= 1$ 個 page size

```mermaid
flowchart LR
    subgraph Pages["Array 在 Page 中的配置"]
        direction TB
        P0["page 0: A[1,1], [1,2], ..., [1,128]"]
        P1["page 1: A[2,1], [2,2], ..., [2,128]"]
        Pdots["..."]
        P127["page 127: A[128,1], ..., [128,128]"]
    end

    subgraph Mem["mem (僅 1 個可用 frame)"]
        direction TB
        F["frame"]
    end

    P0 -.->|"1. p.f."| F
    P1 -.->|"2. p.f. (覆蓋)"| F
```

- **(i) 採 row-major 處理順序**
  $\Rightarrow$ 每清一列元素發生 **1 次** page fault。
  共 $128$ 列，$\therefore$ 最多 $128$ 次 page fault。
- **(ii) 採 column-major 處理**
  $\Rightarrow$ 每清一行發生 **128 次** page fault。
  共有 $128$ 行，$\therefore$ 產生 $128 \times 128$ 次 page fault。

### 例（習題）

（側邊註記：`42m`、`[Ex] P. 8-57 (37)`）

- $\text{page size} = 200$
- $3$ 個頁框，採 LRU
- `A: array [1..100, 1..100] of int.`

**①**
```pascal
for j = 1 to 100 do
    for i = 1 to 100 do
        A[i, j] = 0
```

**②**
```pascal
for i = 1 to 100 do
    for j = 1 to 100 do
        A[i, j] = 0
```

```mermaid
flowchart LR
    subgraph Process["Process 位址空間"]
        direction TB
        Code["0 ~ 199: 程式碼 (page 0, size 200)"]
        Arr["200 ~ ...: Array"]
    end

    subgraph Mem["mem (3 個頁框)"]
        direction TB
        M0["程式碼"]
        M1["empty"]
        M2["empty"]
    end

    Code --> M0
```

#### &lt;Ans&gt;

**※ 自己假設：每個 int 佔 1 byte，Array 採 Row-major 方式存於 memory 中。**

$\therefore$ 每二列元素 $= 200\text{ byte} = 1$ 個 page size（陣列共 $100 \times 100 = 10000\text{ bytes}$，共佔 $10000 / 200 = 50$ 個 pages）。

- **① 採 column-major 處理**
  $\Rightarrow$ 每清一行發生 **$50$ 次** p.f.。
  共有 $100$ 行，$\therefore$ 產生 $5000$ 次 PF。

<!-- PDF Page 218 -->

```mermaid
flowchart TB
    subgraph ArrayPages["Row-major 分頁配置 (每頁 2 列)"]
        direction TB
        Pg0["page 0: [1,1], [1,2], ..., [1,100] 與 [2,1], [2,2], ..., [2,100]"]
        Pg1["page 1: [3,1], ... 與 [4,1], ..."]
        Pgdots["..."]
        Pg49["page 49: [99,1] 與 [100,1]"]
    end
```

（說明：column-major 依第 $1, 2, \dots, 100$ 行由上往下掃描，每行跨過 `page 0` 至 `page 49`。）

- **② 採 row-major 處理**
  $\Rightarrow$ 每清 $2$ 列元素發生 **1 次** p.f.（於存取 `[1,1]`, `[3,1]`, `[5,1]`... 時發生 page fault）。
  最多 $100 / 2 = 50$ 次 p.f.。

## 「Copy-on-Write」技術

- **優點**：
  1. 加速 process 的 creation。
  2. 減少產生 new pages 之數量。

主要是討論 3 種 `fork()`：
1. 傳統的 `fork()` without「copy-on-write」技術
2. `fork()` with「copy-on-write」技術
3. `vfork()`（virtual mem. `fork()`）

### [1] `fork()` without「copy-on-write」(rapid process creation)

（側邊註記：`P. 43`）

- **Def**：傳統的 `fork`，當 parent 建立出 child process 之初，系統須**配置 child process 之所需 frames**（i.e. 數目與父相同）且要**複製** Parent 的 context 到 child frames 中。
- **圖示**：

```mermaid
flowchart LR
    subgraph Parent["父 (Parent)"]
        direction TB
        PCode["code sec."]
        PData["Data sec."]
    end

    subgraph Child["子 (Child)"]
        direction TB
        CCode["code sec."]
        CData["Data sec."]
    end

    PCode -->|"copy"| CCode
    PData -->|"內容均自父 copy 過來"| CData
```

- **缺點**：
  1. memory allocation for child process，此需求消耗了 memory space（空間）。
  2. Copy Parent 之內容也是要耗時間（時間）。
  而上述這 $2$ 個缺點，在當 child 生出後立刻執行 `execlp()` 時，是更顯不必要及浪費。

<!-- PDF Page 219 -->

### [2] `fork()` with「copy-on-write」技術

- **Def**：當 parent 建立 child 之初，先讓 parent 與 child **共享** parent 之 memory space（此 shared pages 標記為 copy-on-write pages），之後，若有任一方之 process 要**寫入**（改變）something 到某個 page 時，（例：寫入 Data，改變 stack；……）為避免此一寫入會影響另一方 process，則 OS 會 **copy**（複製）此 page 內容到 new allocated frame，讓此 process 使用，稱為「Copy-on-Write」，因此，會被 **modified** 之共享 page 須標示是「copy-on-write」page，而不被 modified pages（例：read-only binary code），**無須**標示 copy-on-write。（側邊註記：`P. 8-31`、`原文 1h24m`）
- **圖示**：

```mermaid
flowchart LR
    Parent["parent"]
    Child["child"]

    subgraph Mem["mem."]
        direction TB
        Data["Data sec."]
        Code["Code sec."]
        Stack["Stack sec."]
    end

    NewFrame["2. new frame: stack (copy)"]

    Parent --> Data
    Parent --> Code
    Parent --> Stack

    Child --> Data
    Child --> Code
    Child -.->|"X (1. 寫入 data，原指標斷開)"| Stack
    Child -->|"3. 改指向新框"| NewFrame
```

### [3] `vfork()` - virtual memory fork

- **Def**：parent 生出 child 後，**child 與 parent 共享相同的 pages（address space）但未提供 copy-on-write 技術**，適用於「**生出 child 後，child 立刻執行 `execlp()` 時**」。
- **例**：UNIX 的 shell user interface。（側邊註記：`P. 8-33`、`1h45m`）

## TLB reach

- **Def**：the amount of memory accessible from the TLB.

### (一) 計算公式與範例

$$\text{TLB reach} = \text{TLB entry 數目} \times \text{Frame size}$$

- **eg.** $\text{TLB reach} = 3 \times 4\text{ KB} = 12\text{ KB}$

```mermaid
flowchart LR
    P["P"] --> TLB

    subgraph TLB["TLB (3 個 entry, page size = 4 KB)"]
        direction TB
        E1["page 5 ｜ f0"]
        E2["page 1 ｜ f2"]
        E3["page 2 ｜ f4"]
    end

    subgraph Mem["memory"]
        direction TB
        f0["f0 (已配置)"]
        f1["f1"]
        f2["f2 (已配置)"]
        f3["f3"]
        f4["f4 (已配置)"]
        f5["f5"]
    end

    E1 --> f0
    E2 --> f2
    E3 --> f4
```

<!-- PDF Page 220 -->

### (二) 加大 TLB reach 之方法

TLB 愈大，愈好。如何加大 TLB reach？

- **(法一)：加大 TLB entry 數目**
  $\Rightarrow$ **缺點**：
  1. cost 貴。
  2. 仍不足以包含 working set。
- **(法二)：加大 page size**
  $\Rightarrow$ **缺點**：內部碎裂嚴重。

> [!IMPORTANT]
> **現行解法**：提供不同 size 的 pages，由 **OS 管理**，非 HW，TLB 由 OS 管理。

（側邊註記：`P. 8-35`、`2h02m`）

<!-- PDF Page 221 -->

（本頁為空白頁）
