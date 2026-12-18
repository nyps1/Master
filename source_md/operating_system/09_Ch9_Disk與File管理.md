<!-- PDF Page 222 -->

# Ch9 Disk mgt. 與 File mgt.

> （筆記右上角註記：`7`；頁底註記：`75`）

## 本章架構總覽

- **Disk mgt.**
  - `Disk system` 組成，`size` 計算（★）
  - `Disk Access Time` 組成，計算（★★★★）
  - `Disk Free space mgt.`（4 種）（★）
  - `File Allocation Methods`（3 種）（★★★★★）
  - `Disk scheduling algo.`（6 種）（★★★★★）
  - 其它名詞（紅字補充：`1~2 次`）
    - `striping`
    - `mirror`
    - `parity check`（筆記寫作 `parit check`）
    - `RAID`（★★★）
    - `formatting`（★）
    - `raw-I/O`（`(X)`）
    - `Bootstrap loader`（★）
    - `Bad sector` 處理（3 種）（★★）
    - `SWAP space mgt.`（2 種）（★）
- **File mgt.**
  - `File open`，`close` 動作（★★）
  - 一致性語意（3 種）（★★）
  - `File protection` - `Unix Access group` 設計

---

## Disk system 組成與 size 計算

### (一) 定義與結構

`Disk system` 由多片 `Disks` 組成，每片 `Disk` 通常雙面可存 `Data`，每一面（`surface`）被劃分成多個同心圓的軌道，稱為 `Track`（磁軌），每一條 `Track` 再切分成多個 `sector`（磁區）（`Block`），不同面的相同 `Track No.` 所形成之集合，稱為 `cylinder`（磁柱）。

```mermaid
flowchart LR
    subgraph PlatterView["單面磁碟結構 (俯視)"]
        Surface["Surface (碟面)"] --> Track["Track (同心圓磁軌)"]
        Track --> Sector["Sector / Block (磁區)"]
    end

    subgraph StackView["多片磁碟組與 Cylinder (側視)"]
        Arm["磁頭臂 (Arm) 與 磁頭"] -->|"讀寫每片上、下雙面 (雙面可存)"| Platters["多片 Disk Platters (固定於柱與軸)"]
        Platters -->|"不同面相同 Track No. (例如第 5 軌) 之集合"| Cylinder["Cylinder (磁柱)"]
    end
```

<!-- PDF Page 223 -->

### (二) 計算例題

**例**：`Disk system` 有 10 片 `Disks`，每片 `Disk` 是雙面可存（但最上與最底一面不存 `Data`），每面有 2048 條 `Tracks`，每條 `Track` 有 4096 個 `sectors`，每個 `sector` 可存 8 KB，求 `Disk system size` ？ GB

**&lt;Ans&gt;**：

$$
\begin{aligned}
\text{Disk system size} &= (10 \times 2 - 2) \times 2048 \times 4096 \times 8\text{ KB} \\
&= 18 \times 2^{11} \times 2^{12} \times 2^{13}\text{ bytes} \\
&= 18 \times 2^{36}\text{ bytes} \\
&= 18 \times 2^{6}\text{ GB} \\
&= 1152\text{ GB}
\end{aligned}
$$

---

## Disk Access Time

### (一) Def：主要由 3 個時間組成

$$
\text{Disk Access Time} = \text{Seek Time} + \text{Latency Time (revolution)} + \text{Transfer Time}
$$

1. **Seek Time**
   - **Def**：磁頭移到欲存取的 `Track` 上方所花之時間。
2. **Latency time (Rotation time)**
   - **Def**：將欲存取之 `sector` 旋轉到磁頭下方所花之時間。
3. **Transfer Time**
   - **Def**：`Data` 在 `Disk` 與 `memory` 之間的傳輸時間。

> [!IMPORTANT]
> 上述 3 者，通常以 **Seek Time** 佔大宗。

```mermaid
flowchart LR
    H["1. Seek Time: 磁頭徑向移至目標 Track 上方"] --> R["2. Latency Time: 碟片旋轉使目標 Sector 至磁頭下方"]
    R --> M["3. Transfer Time: Data 在 Disk 與 memory (mem) 間傳輸"]
```

### (二) 計算例題

**例 1**：`Disk` 轉速 7200 rpm，求 Avg. `revolution time`。
> （側邊註記：恐龍無）

**&lt;Ans&gt;**：

- $\text{rpm} = \text{revolution per minute}$
- $\therefore 7200\text{ rpm} = 1\text{ 分鐘轉 } 7200\text{ 圈} = 1\text{ 秒可轉 } \frac{7200}{60} = 120\text{ 圈}$
- $\therefore \text{轉一圈花 } \frac{1}{120}\text{ 秒}$
- $\therefore \text{平均 revolution time} = \left(\frac{1}{2}\right) \cdot \frac{1}{120}\text{ 秒} = \frac{1}{240}\text{ 秒}$

> （側邊圓形示意圖：標示轉一圈為完整圓周，平均旋轉等待時間為半圈 $\frac{1}{2}$ 圈）

> （原筆記頁碼：`216`）

<!-- PDF Page 224 -->

**例 2**：`Disk` 一面有 512 條 `Tracks`（鉛筆註記：**沒用到！**），一條 `Track` 有 1024 個 `sectors`，每個 `sector` 大小 $= 4\text{ KB}$，轉速 6000 rpm，求 `Transfer rate`（即一秒可傳輸 ？ 量（大小）之 `data`）。

**&lt;Ans&gt;**：

- $6000\text{ rpm} = \text{一秒可轉 } 100\text{ 圈}$（$6000 / 60 = 100$）
- **每轉一圈可傳輸一條 `Track` 容量**
- 此例 1 條 `Track` 容量 $= 1024 \times 4\text{ KB} = 4\text{ MB}$
- $\therefore \text{一秒可傳輸} = 100 \times 4\text{ MB} = 400\text{ MB}$
- $\therefore \text{Transfer rate} = 400\text{ MB/sec.}$

> [!NOTE]
> 右側綠框公式整理：
> $$T = \frac{\text{transfer bytes}}{\text{每秒轉速} \times \text{track bytes}}$$

**例 3**：承上，假設平均 `seek time`：3 秒，若 `File` 大小 $= 4\text{ MB}$，則 `read this file` 要花 ？ 秒。

**&lt;Ans&gt;**：

$$
\begin{aligned}
\text{Disk access time} &= \text{seek time} + \text{latency time} + \text{transfer time} \\
&= 3\text{ 秒} + \frac{1}{2} \cdot \frac{1}{100}\text{ 秒} + \frac{4\text{ MB}}{400\text{ MB/sec}} \\
&= \left(3 + \frac{1}{200} + \frac{1}{100}\right)\text{ 秒}
\end{aligned}
$$

---

## Disk Free space mgt.

1. `Bit vector`（or `BitMap`）法
2. `Link list` 法
3. `Grouping` 法
4. `Counting` 法

**例**：`Disk` 配置示意（斜線方塊：Allocated Block；空白方塊：Free Block）

| Block 0 | Block 1 | Block 2 | Block 3 |
| :---: | :---: | :---: | :---: |
| 0 (Free) | 1 (Free) | 2 (Allocated) | 3 (Allocated) |
| **4 (Free)** | **5 (Free)** | **6 (Allocated)** | **7 (Free)** |
| **8 (Free)** | **9 (Allocated)** | **10 (Free)** | **11 (Free)** |
| **12 (Allocated)** | **13 (Allocated)** | **14 (Free)** | **15 (Allocated)** |

> 紅筆標示 `Av link (Disk)` 串接所有 Free Blocks 之順序：`0 -> 1 -> 4 -> 5 -> 7 -> 8 -> 10 -> 11 -> 14`。

> （原筆記頁碼：`217`）

<!-- PDF Page 225 -->

### [1] Bit vector (BitMap)

- **Def**：每個 `Block` 用 1 個 `Bit` 表示 `free` 與否：

$$
\begin{cases}
1: & \text{表 allocated} \\
0: & \text{表 free}
\end{cases}
$$

- **例**：對應上頁 `Disk` 配置之 `BitMap`：`0011001001001101`
- **優點**：
  1. `easy implementation`
  2. **也很容易找到連續的 `free Blocks` or `first free block`**
- **缺點**：
  - **不適用於大型 `Disk`**
  - $\because$ `Block` 數目太多，造成 `BitMap` 太大，佔 `memory space`，甚至可能被迫放在 `Disk` 中，此又增加額外 I/O 負擔

### [2] Link list

- **Def**：在 `Disk` 上，直接以 `link list` 方式，串接這些 `free Blocks`。
- **優點**：大型 `Disk` 適用。
- **缺點**：
  1. 不易找出連續的 `free Blocks`
  2. 要在 `Disk` 上循 `Link`（`traverse`）找出 `free Block`，此增加大量 I/O 負擔

### [3] Grouping 法

- **Def**：在 `free Block` 上，除了 `pointer` 指向下一個 `free Block` 之外，另外，儲存一些 `free Blocks no.`。
- **例**：

```mermaid
flowchart LR
    H["可用 block"] --> B0["Block 0: [ 1 | 4 | 5 | ptr ]"]
    B0 --> B8["Block 8: [ 7 | 10 | 11 | ptr ]"]
    B8 --> B14["Block 14: [   |   |   | ptr ]"]
    B14 --> Nil["Nil"]
```

- **優點**：容易找到大量的 `free Blocks`。

### [4] Counting 法

- **Def**：在 `free Block` 內記錄後面的連續的 `free Block` 數目。

> （原筆記頁碼：`218`）

<!-- PDF Page 226 -->

> （筆記右上角註記：`Date 101.9.21 No. 20`；左側註記：`9/21`）

- **例**（接續 `[4] Counting 法`）：

```mermaid
flowchart LR
    B0["Block 0: [ 1 | ptr ]"] --> B4["Block 4: [ 1 | ptr ]"]
    B4 --> B7["Block 7: [ 1 | ptr ]"]
    B7 --> B10["Block 10: [ 1 | ptr ]"]
    B10 --> B14["Block 14: [ 1 | ptr ]"]
    B14 --> Nil["Nil"]
```

> （註：原筆記中 Block 14 亦繪製為 `1`，若對照頁 224 之 Disk 配置圖，Block 15 為 Allocated，Block 14 單獨為 1 個連續空閒區塊、其後方無連續 free block。）

- **優點**：若連續的 `free Block` 數目多，可大幅降低 `link list` 長度，適用於 `File` 的 `Contiguous allocation method` or `clustering`。

---

## File Allocation Methods

> （側邊紅星標記：`★`）

1. `Contiguous Allocation`（連續式）
2. `Linked Allocation`（連結式）
   - $\hookrightarrow$ `FAT method`
3. `Index Allocation`（索引式）
   - $\hookrightarrow$ `UNIX I-Node structure`

---

## Contiguous Allocation

### (一) Def

若 `File` 大小為 $n$ 個 `Blocks`，則 OS 必須在 `Disk` 中找到 $n$ 個連續的 `free Blocks`，才可配置。

### (二) 例

> 圖例：`□: free`

Disk 區塊配置（0 ~ 15）：

| 0 | 1 | 2 | 3 |
| :---: | :---: | :---: | :---: |
| Free | Free | Allocated | Allocated |
| **4 (File 1)** | **5 (File 1)** | **6 (File 1)** | **7** |
| Free -> File 1 | Free -> File 1 | Free -> File 1 | Free |
| **8** | **9** | **10** | **11** |
| Allocated | Allocated | Allocated | Allocated |
| **12** | **13** | **14** | **15** |
| Free | Free | Free | Free |

若 `File 1` 大小為 3 個 `Blocks`，則 OS 可以配置 `4, 5, 6` `free Blocks` 給它，且在 `physical Directory` 中記錄下列 `file allocation info.`：

**eg.**

| File Name | start | size |
| :--- | :---: | :---: |
| File 1 | 4 | 3 |

### (三) 優缺點分析

- **優點**：
  1. 平均 `seek time` 較短（$\because$ 連續的 `Blocks` 大都落在同一條 `Track` or 鄰近 `Tracks` 上）
  2. 支援 `Sequential Access` 及 `Random Access`
- **缺點**：
  1. 有 `External Fragmentation` 問題
     （Note：要解決 $\Rightarrow$ 使用 `Disk repack`（磁碟重組）；類似

> （原筆記頁碼：`219`）

<!-- PDF Page 227 -->

     `mem.` `"Compaction"` 技術）

> [!NOTE]
> **任何 `File Allocation method` 皆有內部碎裂**（$\because$ `File` 大小不見得是 `Block size` 整數倍數）。

  2. `File` 大小不易動態擴充
  3. 建 `File` 之前須事先宣告大小

---

## Linked Allocation

### (一) Def

若 `File` 大小為 $n$ 個 `Blocks`，OS 只要在 `Disk` 中可以找到 $n$ 個 `free Blocks`，不一定要連續，即可配置，此外，在 `Allocated Blocks` 之間，彼此是以 `link` 方式串連。

### (二) 例

> 圖例：`□: free block`

Disk 區塊配置（0 ~ 15）：

| 0 | 1 | 2 | 3 |
| :---: | :---: | :---: | :---: |
| Free | Free | Allocated | Allocated |
| **4** | **5** | **6** | **7** |
| Free | Free | Free | Allocated |
| **8** | **9 (File 2)** | **10** | **11** |
| Free | Allocated (File 2) | Free | Free |
| **12 (File 2)** | **13** | **14 (File 2)** | **15** |
| Allocated (File 2) | Allocated | Allocated (File 2) | Free |

```mermaid
flowchart LR
    F2["File 2"] --> B12["Block 12"]
    B12 --> B9["Block 9"]
    B9 --> B14["Block 14"]
    B14 --> Nil["Nil"]
```

若 `File 2` 大小為 3 個 `Blocks`，則 OS 可以配置例：`9, 12, 14` `free Blocks` 給它，且在 `physical Directory` 中：

| File Name | start | END |
| :--- | :---: | :---: |
| File 2 | 12 | 14 |

### (三) 優缺點分析

- **優點**：
  1. 沒有外部碎裂問題
  2. `File` 大小可以任意擴充（`if has free Blocks`）
  3. 建 `File` 之前無須事先宣告大小（`size-declaration`）（側邊鉛筆註：`28m`）
- **缺點**：
  1. 平均 `seek time` 較長（$\because$ 非連續的 `Blocks` 可能散落在不同 `track` 上）
  2. 只支援 `sequential access`（註：`retrieved in order`），**無法 `random access`**（註：`direct access`）
  3. 可靠度較差（$\because$ 萬一 `Link` 斷裂，`File` 無法完整存取）
  4. 循序存取之速度會比較慢（$\because$ 必須去 `Disk` 讀 `linking info.` 才知下一個 `Block`，I/O time 長）

> （原筆記頁碼：`220`）

<!-- PDF Page 228 -->

## FAT method (File Allocation Table)

### (一) Def

是屬於 `Linked Allocation` 之方法。

**差別**：`Data Block in Disk` 純粹只存資料，**不存 `linking info.`**，而 `linking info.` 是記錄在 `FAT` 表格中（i.e., `File mgt.`，`FAT` 可讀到 **`memory`** 中）。

### (二) 例

**Directory**：

| File Name | FAT entry |
| :--- | :---: |
| File 2 | 12 |

**FAT**：

| Index | Next Block / Marker | 說明 |
| :---: | :---: | :--- |
| 0 | ... | |
| 1 | ... | |
| $\vdots$ | $\vdots$ | |
| 9 | **14** | 下一個區塊為 14 |
| $\vdots$ | $\vdots$ | |
| 12 | **9** | 下一個區塊為 9 |
| $\vdots$ | $\vdots$ | |
| 14 | **EOF** | `END of File` |
| 15 | ... | |

> [!NOTE]
> 側邊綠筆補充：`* FAT can result in a significant number of disk head seeks, unless the FAT is cached.`

### (三) 相較於純 Linked allocation，FAT 之好處

1. `Linking info.` 之存取比較快（$\because$ `stored in FAT (mem.)`）
2. 循序存取速度也較快
3. 存取第 $i$ 個 `Block` 也比較快（$\because$ 可在 `FAT` 找到第 $i$-th `Block No.`）
4. （綠筆補充）`FAT` 可存在 `memory` 中，所以找 `pointer` 只需 `memory access` 來替代 `disk access`。

---

## Index Allocation

### (一) Def

若 `File` 大小為 $n$ 個 `Blocks`，則 OS 除了在 `Disk` 中找出 $n$ 個 `free Blocks`（不一定連續）來存放 `File Data` 之外，另須額外配置 **`Index Blocks`** 給此 `File`，`Index Block` 內會記錄 `Allocated Blocks` 之 `No.`。

### (二) 例

Disk 區塊配置（0 ~ 15）：

| 0 | 1 | 2 | 3 |
| :---: | :---: | :---: | :---: |
| Free | **Index Block** | Allocated | Allocated |
| **4** | **5** | **6** | **7** |
| Free | Free | Allocated | Free |
| **8 (File 3)** | **9** | **10** | **11 (File 3)** |
| Allocated (File 3) | Free | Free | Allocated (File 3) |
| **12** | **13** | **14** | **15 (File 3)** |
| Free | Allocated | Free | Allocated (File 3) |

若 `File 3` 大小為 3 個 `Blocks`，則 OS 可以配置 `8, 11, 15` `free Blocks` 保存 `Data`，另外配置 `No. 1` `Block` 作為 `its Index Block`，而 `physical Directory` 記錄：

| File Name | Index Block No. |
| :--- | :---: |
| File 3 | 1 |

**Index Block（Block No. 1）內容**：`[ 8 | 11 | 15 |   ]`

> （左下角鉛筆註記：`32m` 或 `J2m`；原筆記頁碼：`221`）

<!-- PDF Page 229 -->

### (三) 優缺點分析

- **優點**：
  1. 無外部碎裂
  2. 可支援 `Random Access` 及 `Sequential Access`
  3. `File` 大小可任意擴充（`if free Blocks exist`），建 `File` 之前無須宣告大小
- **缺點**：
  1. `Index Block` 佔用額外空間
  2. `linking` 空間的消耗（無用處）通常比 `linked Allocation method` 多

```mermaid
flowchart LR
    subgraph IndexMethod["Index 空間消耗 (含未使用空格)"]
        IB["[ x | x | x |   |   |   ]"]
    end
    subgraph LinkedMethod["Linking 空間消耗 (隨區塊串接)"]
        L1["[ ptr ]"] --> L2["[ ptr ]"] --> LNil["Nil"]
    end
```

  3. 若 `File Block` 數目太多，則單一一個 `Index Block` 可能無法容納 `Block No.`

---

## 如何解決單一一個 index Block 不夠容納所有 Data Blocks no. 問題？

### [法一]：使用多個 Index Blocks 且彼此以 linking 方式串連

- **例**：

```mermaid
flowchart LR
    IB1["Index Block 1: [ 2 | 8 | 10 | ptr ]"] -->|"2 次 I/O (讀 IB1 + Data 2)"| D2["Data Block 2"]
    IB1 --> IB2["Index Block 2: [ 18 | 12 | 11 | ptr ]"]
    IB2 -->|"3 次 I/O (讀 IB1 + IB2 + Data 12)"| D12["Data Block 12"]
    IB2 --> IB3["Index Block 3: [ 40 | 55 |   | ptr ]"]
    IB3 -->|"4 次 I/O (讀 IB1 + IB2 + IB3 + Data 55)"| D55["Data Block 55"]
    IB3 --> Nil["Nil"]
```

- **缺點**：
  1. 會造成 `Data Block` 的平均 I/O 次數／時間增加
  2. `Random Access` 不是那麼直接

### [法二]：使用 "MultiLevel Index structure"

- **例**：`Two-level`

```mermaid
flowchart TD
    L1["Level-1 index: [ p1 | p2 | p3 | p4 ]"]
    L1 --> L2_1["Level-2 index: [ 2 | 8 | 10 | 11 ]"]
    L1 --> L2_2["Level-2 index: [ 18 | 33 | 5 | 7 ]"]
    L1 --> L2_3["Level-2 index: [ 90 | 80 | 70 | ... ]"]
    L1 --> L2_4["Level-2 index: [ . | . | . | . ]"]
    L2_2 --> D33["Data Block 33"]
```

> （**Note**：若 `Index Block` 可存 $n$ 個 `no.`，則 `Two-level` 可記錄 $n^2$ 個 `Data Blocks No.`）

- **優點**：
  1. 存取任何一個 `Data Block` 的 I/O 次數皆相同
     `eg.` 2 層 $\Rightarrow$ 3 次 I/O
  2. 大型 `File` 適合

> （原筆記頁碼：`222`）

<!-- PDF Page 230 -->

- **缺點**（接續 `[法二]`）：小型 `File` 不適合，$\because$ `Index Blocks` 太佔空間，甚至超越 `Data Block` 數

### [法三]：UNIX 的 I-Node 結構 (Combined scheme)

> （側邊紅星標記：`★`；上方補充：`FCB (file-control block)`、`index (一個 block 切成 15 格)`）

- **例**：`I-node` 有 15 個格子（`entry`），其中（`pointer`）：
  1. 第 1 ~ 第 12 個 `entry`：記錄 `Data Block No.`
  2. 第 13 格：`pointer` 指向 `single-level index`
  3. 第 14 格：指向 `Two-level index`
  4. 第 15 格：`Three-level index`

- **圖示**（`file's I-Node`）：

```mermaid
flowchart LR
    subgraph Inode["file's I-Node (15 entries)"]
        E1_12["Entry 1..12: Direct (2, 5, 8, 33, ..., 47)"]
        E13["Entry 13: Single-level ptr"]
        E14["Entry 14: Two-level ptr"]
        E15["Entry 15: Three-level ptr"]
    end

    E1_12 --> D_Direct["直接指向 Data Blocks (12 個)"]

    E13 --> S1["一層 Index Block (n 格)"]
    S1 --> SD1["Data Block No. (X, 共 n 個)"]

    E14 --> T1["Level-1 (n 格)"]
    T1 --> T2["Level-2 (各 n 格, 共 n^2 個)"]
    T2 --> SD2["Data Block No. (共 n^2 個)"]

    E15 --> Th1["Level-1 (n 格)"]
    Th1 --> Th2["Level-2 (各 n 格, 共 n^2 個)"]
    Th2 --> Th3["Level-3 (各 n 格, 共 n^3 個)"]
    Th3 --> SD3["Data Block No. (共 n^3 個)"]
```

- 若一個 `index Block` 可存 $n$ 個 `Data Blocks No.`，則 `I-Node` 可支援的 **`MAX. File size`**：

$$
\text{MAX. File size} = (12 + n + n^2 + n^3)\text{ 個 Data Blocks}
$$

- **例**（側邊鉛筆註：`1h33m`）：
  - `Block size` $= 4\text{ KB}$
  - `Block No (Address)` 佔 $4\text{ bytes}$
  - $\therefore n = \frac{4\text{ KB}}{4\text{ B}} = 1024$

- **優點**：小、大型 `File` 皆適合

> （`note`）`inode`：包含以下資訊：`ownership, permissions, and location of the file contents.`

> （原筆記頁碼：`223`）

<!-- PDF Page 231 -->

## Disk scheduling algo.

- `FCFS`
- `SSTF`
- `SCAN`
- `C-SCAN`
- `LOOK`
- `C-LOOK`

---

## FCFS (First-Come-First-Service)

### (一) Def

最早到達的 `Track request`，優先服務。

### (二) 例

`Disk Track` 總數：200 軌，編號：$0 \sim 199$，磁頭目前停在第 53 軌，剛剛服務完第 50 軌，現有下列 `Track request` 依序到達，求 `Track` 移動總數：

$$98, 183, 37, 122, 14, 124, 65, 67$$

**&lt;Ans&gt;**：

```mermaid
flowchart LR
    T53["53 (起點)"] --> T98["98"] --> T183["183"] --> T37["37"] --> T122["122"] --> T14["14"] --> T124["124"] --> T65["65"] --> T67["67"]
```

| 移動步驟 | 移動距離計算 | 移動軌數 |
| :---: | :---: | :---: |
| $53 \to 98 \to 183$ | $183 - 53$ | 130 |
| $183 \to 37$ | $183 - 37$ | 146 |
| $37 \to 122$ | $122 - 37$ | 85 |
| $122 \to 14$ | $122 - 14$ | 108 |
| $14 \to 124$ | $124 - 14$ | 110 |
| $124 \to 65$ | $124 - 65$ | 59 |
| $65 \to 67$ | $67 - 65$ | 2 |
| **總計** | | **640 軌** |

$$
\begin{aligned}
\text{Track 移動總數} &= (183 - 53) + (183 - 37) + (122 - 37) + (122 - 14) + (124 - 14) + (124 - 65) + (67 - 65) \\
&= 130 + 146 + 85 + 108 + 110 + 59 + 2 \\
&= 640\text{ 軌}
\end{aligned}
$$

### (三) 分析

1. 簡單，易於實施
2. 公平，`No starvation`
3. 排班效能不佳，軌道移動數較多，`seek time` 較長

---

## SSTF (shortest seek-time track first)

### (一) Def

距離目前磁頭最近的 `Track request` 優先服務。

### (二) 例

（同上題條件：磁頭目前位於 53 軌，請求序列為 $98, 183, 37, 122, 14, 124, 65, 67$）

```mermaid
flowchart LR
    T53["53 (起點)"] --> T65["65"] --> T67["67"] --> T37["37"] --> T14["14"] --> T98["98"] --> T122["122"] --> T124["124"] --> T183["183"]
```

> （原筆記頁碼：`224`）

<!-- PDF Page 232 -->

> （筆記上方劃掉的寫法：`(65-53) + (67-65) + (67-37) + (37-14) + (...`）

$$
\begin{aligned}
\text{Track 移動總數} &= (67 - 53) + (67 - 14) + (183 - 14) \\
&= 14 + 53 + 169 \\
&= 236\text{ 軌}
\end{aligned}
$$

### (三) 分析

1. 排班效能不錯，但並非一定最佳
   - **例**：若改走下列順序（先往左至 14 再往右掃描）：

```mermaid
flowchart LR
    S53["53"] --> S37["37"] --> S14["14"] --> S65["65"] --> S67["67"] --> S98["98"] --> S122["122"] --> S124["124"] --> S183["198 (應為 183)"]
```

   $$
   (53 - 14) + (198 - 14) = 236 - 28 < 236\text{ 軌}
   $$

   > （註：原筆記此處最末軌筆誤寫作 `198`，依前題資料與後方差值計算 $236 - 28 = 208$ 推知應為 $(53 - 14) + (183 - 14) = 39 + 169 = 208 < 236\text{ 軌}$。）

2. **不公平，可能會有 `starvation`**

```mermaid
flowchart LR
    Far["左側請求 (老早到達, 距離 Far)"] -.->|"持續等待 (Starvation)"| Head["磁頭"]
    Head <-->|"不斷優先服務右側密集新請求"| Near["右側密集請求區"]
```

---

## SCAN 法則 [恐龍自創] elevator algorithm

### (一) Def

磁頭可來回雙向移動，遇有 `Track request` 即行服務，當磁頭遇到軌道盡頭或開端，才折返提供服務。

```mermaid
flowchart LR
    Start["軌道開端 (0)"] -->|"碰觸開端折返服務沿途 X"| End["軌道盡頭 (Max)"]
    End -->|"碰觸盡頭折返服務沿途 X"| Start
```

### (二) 例

（磁頭目前位於 53 軌，移動方向向右：`目前 ->`，軌道範圍 `0 ~ 199`）

```mermaid
flowchart LR
    P53["53 (目前 ->)"] --> P65["65"] --> P67["67"] --> P98["98"] --> P122["122"] --> P124["124"] --> P183["183"] --> P199["199 (盡頭折返)"] --> P37["37"] --> P14["14"]
```

$$
(199 - 53) + (199 - 14) = 331\text{ 軌}
$$

### (三) 分析

1. 排班效果不錯
2. 在某些時刻，對於某些 `Track request`，似乎不太公平（非 `starvation`）
   - **eg.** 磁頭剛經過左側 `*` 處時，$T_1$ 時刻剛好有請求到達該位置（尚未有機會被服務）；磁頭繼續向右移動並服務右側較晚到達之多個請求，觸及右端點折返後，右半部區域可能獲得第 2 次 `serviced` 機會，才輪到左側該請求。
   - （**Note**：可用 `C-SCAN` 解）

> （原筆記頁碼：`225`）

<!-- PDF Page 233 -->

> [!IMPORTANT]
> **SCAN 演算法缺點（接續前頁）：**
> 3. **磁頭必須遇到 Track 的盡頭或開端才折返，此舉浪費不必要的 Seek Time。（Note：用 Look 解決）**

## C-SCAN (C: circular)

### (一) Def

**類似 SCAN，差別：只提供單向服務，回程不提供任何服務。**

```mermaid
flowchart LR
    subgraph C_SCAN["C-SCAN 磁頭移動示意（單向服務，回程不服務）"]
        direction LR
        S["磁頭起點"] -->|"服務請求 X"| R1["請求 1"]
        R1 -->|"服務請求 X"| R2["請求 2"]
        R2 -->|"服務請求 X"| R3["請求 3"]
        R3 -->|"移至最右端"| END["Track 盡頭"]
        END -.->|"回程快速定位（不提供服務）"| START["Track 開端"]
        START -->|"繼續單向向右服務"| R4["其餘請求 X"]
    end
```

> [!IMPORTANT]
> **爭議性：** 回程之 Track 移動數，「算」或「不算」？
> - **不算**：**回程為快速定位**。
> - 優點：比 SCAN 擁有更均勻的等待時間（more uniform wait time）。

## Look

### (一) Def

**類似 SCAN，差別：磁頭服務完該方向之最後一個請求後，即可折返提供服務，無須碰到盡頭或開端才折返。**

```mermaid
flowchart TD
    S["磁頭起點（向右移動）"] -->|"服務請求 X"| R1["該方向最後請求"]
    R1 -->|"未碰盡頭即折返向左"| R2["反方向最後請求"]
    R2 -->|"未碰開端即折返向右"| R3["後續請求"]
```

### (二) 例

磁頭起點位於 `53`，初始方向向右（`→`），請求依序涵蓋 `14`、`37`、`183`（磁頭服務至最右請求 `183` 即折返至最左請求 `14`，不碰兩端邊界）：

| 移動階段 | 起點軌號 | 終點軌號 | 移動軌數 |
| :--- | :---: | :---: | :--- |
| 向右移動服務 | 53 | 183 | $183 - 53 = 130$ |
| 折返向左移動服務 | 183 | 14 | $183 - 14 = 169$ |

總磁頭移動軌數：

$$(183 - 53) + (183 - 14) = 299 \text{ 軌}$$

<!-- PDF Page 234 -->

## C-Look

### (一) Def

**類似 Look，差別：只提供單向服務。**

```mermaid
flowchart LR
    subgraph C_Look["C-Look 磁頭移動示意（單向服務，不碰兩端邊界）"]
        direction LR
        S["磁頭起點"] -->|"服務請求"| Rmax["該方向最後請求"]
        Rmax -.->|"回程跳至最左請求（不碰開端）"| Rmin["最左端請求"]
        Rmin -->|"繼續單向向右服務"| Rnext["後續請求"]
    end
```

### (二) 例

磁頭起點位於 `53`，向右服務至最後請求 `183` 後，回程跳至最左請求 `14`，再向右服務至 `37`：

| 移動階段 | 起點軌號 | 終點軌號 | 移動軌數 |
| :--- | :---: | :---: | :--- |
| 向右移動服務 | 53 | 183 | $183 - 53 = 130$ |
| 回程移至最左請求 | 183 | 14 | $183 - 14 = 169$ |
| 繼續向右服務 | 14 | 37 | $37 - 14 = 23$ |

總磁頭移動軌數：

$$(183 - 53) + (183 - 14) + (37 - 14) = 322 \text{ 軌}$$

### (補充) 教材名稱對照

| [恐]（恐龍本） | [其它版本] |
| :--- | :--- |
| SCAN | 無 |
| C-SCAN | 無 |
| Look | SCAN |
| C-Look | C-SCAN |

## 其它名詞介紹

### 提升 Disk 存取效能 (Performance) 之技術 (P. 9-24)

**「Striping」技術**

- **Def：** **利用多部 physical Disks，組成單一的 logical Disk（eg. C drive），運用平行寫入 / 讀取之作法，提升 File 存取效能，一般可分為：**
  1. **Bit-level striping**
  2. **Block-level striping**

- **例：Block-level striping**
  將一個 `File` 切割為區塊 `0, 1, 2, 3, 4, 5, 6, 7`，**平行**寫入 4 部 Disk：

```mermaid
flowchart TD
    F["File (Blocks 0 ~ 7)"] -->|"平行分散寫入"| D0["Disk 1 (D0, D4)"]
    F -->|"平行分散寫入"| D1["Disk 2 (D1, D5)"]
    F -->|"平行分散寫入"| D2["Disk 3 (D2, D6)"]
    F -->|"平行分散寫入"| D3["Disk 4 (D3, D7)"]
```

<!-- PDF Page 235 -->

## Disk 可靠度 (Reliability) 之提升技術

（即若某一 block BAD 了，Data 如何 Recovery？）

### [一] Mirror (or Shadow) 技術

- **Def：** **為每一部正常使用的 Disk，提供一個 mirror disk，資料會同時寫入正常及 mirror Disk 中，因此萬一將來 Disk BAD 了，則可立刻用 mirror disk 取代。**
- **例：**

```mermaid
flowchart TD
    W["寫入資料"] --> D1["正常 Disk 1 (Data A)"]
    W --> M1["Mirror Disk 1 (Copy A)"]
    W --> D2["正常 Disk 2 (Data B)"]
    W --> M2["Mirror Disk 2 (Copy B)"]
```

- **優點：recovery 速度最快，可靠度最高。**
- **缺點：成本高。**

### [二] Parity Check 技術

- **例：** 假設 4 部資料磁碟與 1 部同位檢查磁碟（`P: Parity`），其中第 1 部磁碟之區塊 `4F` 損毀（`BAD`），其餘區塊內容分別為 `9C`、`87`、`2D`，而同位檢查區塊（Parity check Block）內容為 `79`。

```mermaid
flowchart LR
    D1["Disk 1: 4F (BAD)"] --> P["Parity Disk (P): 79"]
    D2["Disk 2: 9C"] --> P
    D3["Disk 3: 87"] --> P
    D4["Disk 4: 2D"] --> P
    P -.->|"利用偶同位回復 4F"| D1
```

- **因此 Parity check Block 內容計算如下（採偶同位 Even Parity）：**

| 磁碟區塊 | 十六進位 | 二進位表示 |
| :--- | :---: | :---: |
| Disk 1 | `4F` | `0100 1111` |
| Disk 2 | `9C` | `1001 1100` |
| Disk 3 | `87` | `1000 0111` |
| Disk 4 | `2D` | `0010 1101` |
| **Parity (偶同位)** | **`79`** | **`0111 1001`** |

- **結論：** **Parity check Block 內容為 `79`；利用偶同位檢查，即可由其餘資料與 `79` 回復損毀的 `4F`。**

## RAID 介紹 (Redundant Array of Independent Disk)

（分為 `RAID 0 ~ 6`，`RAID 0+1`，`RAID 1+0`）（P. 9-25）

### [1] RAID-0

- **只提供 Block-level striping，沒有 mirror 及 parity 技術提供。**
- **適用於高速存取效能之需求，而可靠度較不重要之應用。**
- `eg.` VOD (Video on Demand)、DB (Database)。

<!-- PDF Page 236 -->

```mermaid
flowchart LR
    IO["平行存取"] --> D1["Disk 1"]
    IO --> D2["Disk 2"]
    IO --> D3["Disk 3"]
    IO --> D4["Disk 4"]
```

### [2] RAID-1

- **Def：就是 mirror。**
- `eg.` 4 部資料 Disk 各自對應 1 部 Copy (`c`) Disk（共 8 部）：

```mermaid
flowchart TD
    D1["Disk 1"] <-->|"Mirror"| C1["Copy Disk 1 (c)"]
    D2["Disk 2"] <-->|"Mirror"| C2["Copy Disk 2 (c)"]
    D3["Disk 3"] <-->|"Mirror"| C3["Copy Disk 3 (c)"]
    D4["Disk 4"] <-->|"Mirror"| C4["Copy Disk 4 (c)"]
```

- **可靠度高，但 cost 貴。**

### [3] RAID-2

- **採用 ECC 技術，企圖降低 mirror 成本，但 cost 降低有限（僅少一部 Disk 而已）。另外，可靠度與 RAID-3 一樣，但成本高於 RAID-3。**
- **因此無實際產品。**
- 架構示意（4 部資料 Disk + 3 部 ECC `P` Disk，共 **7 部**）：
  - `[Disk 1]` `[Disk 2]` `[Disk 3]` `[Disk 4]` `[P]` `[P]` `[P]`

### [4] RAID-3

- **Def：提供 Bit-level striping 與 parity-check 技術。**
- 架構示意（4 部資料 Disk + 1 部集中式 Parity `P` Disk）：
  - `[Disk 1]` `[Disk 2]` `[Disk 3]` `[Disk 4]` `[P]`

### [5] RAID-4

- **Def：提供 Block-level striping 與 parity-check。**
- 架構示意（4 部資料 Disk + 1 部集中式 Parity `P` Disk）：
  - `[Disk 1]` `[Disk 2]` `[Disk 3]` `[Disk 4]` `[P]`

### [6] RAID-5

- **Def：提供 Block-level striping 與 parity-check 技術，但不同於 RAID-3 與 RAID-4，其 parity check Block 是分散存放，非集中存放。**

<!-- PDF Page 237 -->

- 架構示意（Parity 區塊 `P` 分散存放於各 Disk 不同位置）：

| Disk 1 | Disk 2 | Disk 3 | Disk 4 | Disk 5 |
| :---: | :---: | :---: | :---: | :---: |
| **`P`** | Data | Data | Data | Data |
| Data | **`P`** | Data | Data | Data |
| Data | Data | **`P`** | Data | Data |
| Data | Data | Data | **`P`** | Data |
| Data | Data | Data | Data | **`P`** |

### [7] RAID-6

- **採用類似 Reed-Solomon 技術（P+Q 技術），重複存放 parity 之技術，可防止多部（2 部）Disks 之 BAD，仍可回復，但 cost 太高（$\ge$ mirror）。**
- **因此無實際產品。**

### [8] RAID-0 與 RAID-1 之組合

- **用在高效能及高可靠度要求之環境中。**
- **組合方式有二：** `(P. 9-30 圖)`
  1. **RAID 0+1**
  2. **RAID 1+0**

#### ① RAID 0+1（先 striping，再整體 mirror）

```mermaid
flowchart TD
    subgraph Stripe_A["Stripe 1 (Striping)"]
        direction LR
        A1["Disk 1"] --- A2["Disk 2"] --- A3["Disk 3"] --- A4["Disk 4"]
    end
    subgraph Stripe_B["Stripe 2 (整體 Mirror)"]
        direction LR
        B1["Disk 5"] --- B2["Disk 6"] --- B3["Disk 7"] --- B4["Disk 8"]
    end
    Stripe_A <-->|"Mirror"| Stripe_B
```

#### ② RAID 1+0（先個別 mirror，再 striping）

```mermaid
flowchart LR
    subgraph Pair1["Mirror Pair 1"]
        D1["Disk 1"] <-->|"Mirror"| M1["Disk 5"]
    end
    subgraph Pair2["Mirror Pair 2"]
        D2["Disk 2"] <-->|"Mirror"| M2["Disk 6"]
    end
    subgraph Pair3["Mirror Pair 3"]
        D3["Disk 3"] <-->|"Mirror"| M3["Disk 7"]
    end
    subgraph Pair4["Mirror Pair 4"]
        D4["Disk 4"] <-->|"Mirror"| M4["Disk 8"]
    end
    Pair1 ---|"Striping"| Pair2 ---|"Striping"| Pair3 ---|"Striping"| Pair4
```

> [!IMPORTANT]
> **RAID 1+0 優於 RAID 0+1（因為單一 Disk BAD 可拿 its mirror 與其它 striping 繼續運作）。**
> 若在 RAID 0+1 中發生單一磁碟毀損（single disk failure in 0+1, entire stripe is inaccessible），整組 stripe 都將無法存取，只剩另一組 stripe 可使用。

<!-- PDF Page 238 -->

## Formatting (格式化) (P. 9-18)

分為兩種：

1. **Physical formatting (or Low-level)**
2. **Logical formatting**
   - `user (OS)` 使用 Disk 之前，仍須作 2 件事：
     - ① **Partition**
     - ② **Logical format**
       - OS 建立 File management system 所需之 Data structure，eg. free space mgt.、FAT、I-Node、empty physical Directory, etc.。

## Raw-I/O (P. 9-19)

- **將 Disk 視為大型 Array 使用** `(a set of sectors)`
- **無任何 File sys. 支援**
- **存取速度快**
- **但不易使用**

## Bootstrap Loader

- **目的：** 開機後，將 OS (kernel) object code 自 Disk 載入至 RAM 中。

### I. (早期)

```mermaid
flowchart TD
    P["1. Power On"] -->|"啟動"| ROM["2. 執行 ROM 中的 Bootstrap Loader"]
    ROM -->|"目的：指向 Disk 中的 kernel obj. code"| DISK["Disk 中的 kernel obj. code"]
    DISK -->|"3. Loading 載入至 RAM"| RAM["RAM 中的 kernel obj. code"]
    RAM --> INIT["4. 執行系統初始化動作"]
    INIT --> DONE["5. 完成開機"]
```

- **缺點：**
  1. **Bootstrap Loader 不易更改（因為要換 ROM）。**
  2. **有時，Bootstrap Loader size 過大，無法置入 ROM 中。**

<!-- PDF Page 239 -->

### II. (現代) `[Beck]`

```mermaid
flowchart TD
    P["1. Power On"] -->|"啟動"| ROM["2. 執行 ROM 中的小型的 (simple) Bootstrap Loader (= Bootstrap records)"]
    ROM -->|"目的：指向 Disk"| D_BOOT["Disk 中的完整的 Bootstrap Loader (= Bootstrap Loader)"]
    D_BOOT -->|"3. Loading 載入至 RAM"| R_BOOT["4. 執行 RAM 中的完整的 Bootstrap Loader"]
    R_BOOT -->|"目的：指向 Disk"| D_KERN["Disk 中的 kernel obj. code"]
    D_KERN -->|"5. Loading 載入至 RAM"| R_KERN["6. 執行 RAM 中的 kernel obj. code"]
    R_KERN --> DONE["7. 開機完成"]
```

> [!IMPORTANT]
> **放在 Disk 的固定 sectors (Blocks) 稱為 Boot Blocks (sectors)，而擁有 Boot Blocks 之 partition 之 Disk 稱為 Boot Disk (or system Disk)。**

## Bad Sectors 之處理

### (一) Sectors 為何 BAD？何時 BAD？

1. **生產時就 BAD** `or`
2. **正常使用一段時間後 BAD**

### (二) 方法

- **[法一]：Mark Bad sectors，以後不用了**
- **[法二]：Spare sectors（備料）、forwarding**
- **[法三]：sector slipping**

#### [法一]：Mark Bad sectors (P. 9-20)

- `例：` **IDE Disk controller 採用。**

#### [法二]：Spare Sectors (Sector Sparing / Forwarding)

- `例：` **SCSI disk controller。**
- 磁碟空間配置：
  - 上半部：**OS 可以運用的、看得到的 sectors**（若其中某 sector 損毀成為 `BAD`）。
  - 下半部：**spare sectors**（例如編號 `300` 等備用磁區）。
- 運作機制：
  - 當 OS 存取到 `BAD` sector 時，**SCSI 轉向對 spare-sector 存取**（`replace the bad sector with a spare`）。

<!-- PDF Page 240 -->

- **spare sectors：在 Low-level formatting 已作好，OS 看不到，無法運用；SCSI controller 看得到，可用。**
- **缺點：SCSI 這種轉向的動作，可能破壞掉 Disk scheduling 之效能。**
- **例：**
  - 磁頭原位於 `7th 軌`，要存取 `5 軌` 的 `17 sec.`（但該磁區為 `BAD`）。
  - **OS：認為僅 2 軌 movement 而已**；實際上 **SCSI 轉向**移至 `189th 軌` 的 `300 sec.`，造成大幅度的額外磁頭移動。

```mermaid
flowchart LR
    T7["7th 軌"] -->|"OS 認為僅移動 2 軌"| T5["5 軌 (17 sec. BAD)"]
    T5 -->|"SCSI 實際轉向至備用磁區"| T189["189th 軌 (300 sec.)"]
```

- **解決方法：應把 spare sectors 分散放到每一條 Track (or cylinder) 上，所以當某 sector BAD，儘量利用同一個 track (cylinder) 的 spare sector。**

```mermaid
flowchart TD
    subgraph Track_N["同一條 Track (or Cylinder)"]
        S1["一般 Sector"] --- S2["BAD Sector"]
        S2 -->|"SCSI 同軌內轉向"| SP["Spare Sector (位於同 Track 尾端)"]
    end
```

#### [法三]：Sector Slipping (滑動)

- **例：** 假設 `17 sec.` 為 `BAD`，後方一直到 `203`（`spare sector`）為連續可用空間：
  1. 自尾端往前依序進行搬移複製（由下往上執行）：將 `202` 複製（`copy`）至 `203`（`spare sector`），`201` 複製至 `202`，依此類推，直到將原本 `18` 複製移出。
  2. **then 18 當 17 的 spare**（整體磁區編號向後滑動一格，維持邏輯順序連續性，不破壞 Disk scheduling）。

## SWAP Space Mgt

### (一) SWAP space 空間 size 宜超估，比低估來得安全

```mermaid
flowchart LR
    MEM["mem. (滿，包含 victim page)"] -->|"無法寫入"| DISK["Disk / SWAP space (滿)"]
```

- **優：提供 virtual mem. sys. 最佳之 throughput。**
- **缺：降低效能。（58）**

<!-- PDF Page 241 -->

### (二) SWAP space 管理方式 (9-22)

#### I. File system

- `優：easy implementation`
- `缺：沒有效率`
  1. `search directory`
  2. `多餘的 disk I/O`
  3. `external Fragmentation`

#### II. Independent partition

- `優：access / swapping speed 快（因無 file system）`
- `缺：`
  1. `Internal Fragmentation`
  2. `Swap space 固定，要增加只能重新 partition`

## File Open 與 File Close 動作

### (一) 緣由

**對 file 進行任何一次操作之前，OS 皆須先到 Disk 中的 physical Directory 中找出 file 的配置資訊，此舉有 2 個缺失：**

1. `searching File 之 time 太長（∵ File 數目眾多）`
2. `多餘的 I/O 動作，時間變長`

為了解此問題，設計了 File open 與 File close 機制。

### (二) File open

- **Def：** **當 File 第一次被使用時，OS 會到 Disk 中的 phy. Directory 找出 file 的配置資訊，then copy 此資訊到 kernel memory 中的一個 table 去，稱「Open File Table」，將來，再對此 File 作任何操作之前，即可到此 table 中找到 File 之配置資訊，由於 open File Table size 不大（eg. DOS 內定 20），∴ searching file time ↓、I/O 次數 ↓。**

### (三) File close 動作

- **Def：** 當 file 不再使用時，則 OS 會將 open File table 中此 File 的**配置 info 寫回到 Disk 的 physical Directory**，且將它自 table 中移除。

- **Note：**
  - `(1)` `File open, close 動作` 可由：
    - **Programmer 自己作（大部份）** `or`
    - *(接下頁)*

<!-- PDF Page 242 -->

    - `OS 自動作`
  - `(2)` `（查）` **當 File 被多個 processes 共享時**，Open File Table 分為兩層：
    - **process-open-File table**：`process 對此 File 操作之私有資訊，eg. 檔案指標、存取權利`。
    - **system-open-File table**：**保存共享 / 不變之屬性** `（共通）`。

## 一致性語意 (Consistency Semantics) (P. 10-9)

當 File 被共享時，其共享模式為何？

*(註：內容一致：Unix, Immutable)*

### ① Unix semantic

- `例：訂票系統的「座次表」`
- **特性：**
  1. **互斥存取 needed**
  2. **內容一致，任何時間點，任何 user 看到皆相同**

### ② Session semantic

- `例：網站上的「空白報名表」file 供下載填寫`
- **特性：**
  1. `存取不受限制`
  2. `內容不一致`

### ③ Immutable semantic (不可改變) `-shared-files`

- `例：「總經理公告文件」`
- **缺：**
  1. `read-only，內容不能改變`
  2. `檔名不可重覆`
- **優：** `所有 process 皆可 read，操作無互斥等待所形成延遲限制；檔案內容絕對一致，無不一致之問題。`

## File Protection

### I. physical protection

- `防止因為 Device BAD 所造成的 File lost`
- **方法：「Backup」only**

### II. Logical protection

- `防止非法使用者之不當存取`
- **方法：**
  1. `Name protection`
  2. `password protection`
  3. `Access list`
  4. *(接下頁)*

<!-- PDF Page 243 -->

  4. **Access group**

#### 例：UNIX (Access group)

- **將 users 分為三類：**
  1. **Owner**
  2. **group (or member)**
  3. **others (or universe)**
- `File 存取權利有三：`
  1. **r : read**
  2. **w : write**
  3. **x : execute**
- 權限位元與指令對應範例：

| 身分分類 | `owner` | `group` | `others` |
| :--- | :---: | :---: | :---: |
| **二進位權限** | `111` | `101` | `100` |
| **符號表示** | `rwx` | `r-x` | `r--` |
| **八進位數值** | `7` | `5` | `4` |

- **命令：`chmod 754`**

---

*(筆記頁尾學習備忘)*
1. `(1) 筆記 架構熟`
2. `(2) 作題目（分類題庫內）`
3. `(3) 計算、申論`
4. `(4) 原文書 翻譯`
