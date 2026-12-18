<!-- PDF Page 16 -->

# Ch2: I/O 運作方式與 HW resources protection

```mermaid
flowchart LR
    Ch2["Ch2: I/O 運作方式與 HW resources protection"] --> IO["I/O 運作方式"]
    Ch2 --> Int["Interrupt 機制之處理程序與種類"]
    Ch2 --> HW["Hardware resources Protection"]
    IO --> Polling["Polling"]
    IO --> Interrupted["Interrupted I/O"]
    IO --> DMA["DMA"]
    HW --> Infra["基礎建設"]
    HW --> Prot["Protection"]
    Infra --> Dual["Dual Mode 運作"]
    Infra --> Priv["Privileged instruction 特權指令"]
    Prot --> IOProt["I/O protection"]
    Prot --> MemProt["Memory protection"]
    Prot --> CPUProt["CPU protection"]
```

## I/O 運作方式

### Polling I/O（詢問式 I/O）

#### (一) Def

又稱 **Busy-waiting I/O** 或 **Programmed I/O**。

其 steps 如下：`[ users process -> kernel -> kernel I/O subsystem -> device driver -> device controller -> Device ]`

1. 執行中的 Process 對 OS 發出 I/O-request（eg. Disk read）。
2. 執行中的 Process 會 Blocked，wait for I/O-Complete（不一定）。
3. OS 取得 CPU，執行相關的 system calls，以完成 I/O-services。
   - *註（步驟 2 與 3）：有時平行。*
4. **即 CPU 會設定 I/O-command 給 device controller。**
5. **Device Controller 控制 I/O-Device 進行 real I/O-operation。**
6. CPU 可以切給其它 process 使用（表面上）。
   **然而 CPU 在執行其它 process 之過程中卻耗費大量的 CPU time 用於 polling I/O-Device controller 之資訊，以確認剛交付之 I/O 運作完成與否，有無 error, etc.**（實際上）

```mermaid
flowchart LR
    subgraph Process_State["Process 狀態"]
        PA_run["PA (running)"] -->|"②"| PA_blk["PA (Blocked)"]
        PB_run["PB (running)"]
    end
    PA_run -->|"① 發出 I/O-request"| OS["OS"]
    OS -->|"③ sys. call"| CPU["CPU"]
    PB_run -.->|"⑥ 切換執行"| CPU
    CPU -->|"④ I/O 命令"| CtrlReg["registers (一般)"]
    CPU <-->|"⑥ 不斷 polling"| OS
    OS <-->|"⑥ 不斷 polling"| CtrlReg
    subgraph Disk_Unit["Disk (機械、材質 / Disk Controller 電子機制)"]
        CtrlReg -->|"⑤"| Platter["Disk 機械、材質"]
        CtrlReg --- BufReg["Buffer registers (data)"]
    end
```

- **生活類比（ex）**：
  - 人 = CPU + OS
  - $P_A$ = 唸書
  - $P_B$ = 看 TV
  - ④ = 燒開水
  - ⑥ = Polling，一直跑去看燒好沒（因水壺不會叫）

> [!IMPORTANT]
> - $\therefore$ 並非全部用於 process execution 上
> - $\therefore$ CPU utilization 低，process throughput 不高
> - 補充概念：（不主動告知，交辦的人負責 polling）

<!-- PDF Page 17 -->

### Interrupted I/O（中斷式的 I/O）

#### (一) steps

步驟 ① ~ ⑤ 同前述 polling I/O。

6. **CPU 切給另一個 Process 執行且 I/O Device 也正在執行 I/O 運作。**
   - *註：⑤ ⑥ 同時執行（燒開水、看電視）。*
7. **當 I/O 運作完成，I/O Device Controller 會發出一個「I/O Complete」interrupt 通知 OS（CPU）。**
   - *註：凡是通知 OS 的動作，都叫 interrupt。*
8. **OS 收到 interrupt 後，會先暫停目前 Process 之執行，保存其狀態。（Ready）**
   - *註（「暫停」下方補充）：不一定，看中斷優先權。*
9. **OS 會查詢「interrupt vector」（table）判定何種中斷發生，並找出對應的 Interrupt Service Routine（ISR，或 interrupt handler）之位址。**
10. **Jump to ISR**
11. **待 ISR 完成後，return control to kernel，kernel 通知 wait Process（$P_A$）其 I/O 完成。**
12. **OS 恢復（resume）中斷之前的 process 執行（或交由 CPU scheduler 決定下一個執行的 process）。**

```mermaid
flowchart LR
    subgraph Process_State["Process 狀態"]
        PA_run["PA (running)"] -->|"②"| PA_blk["PA (Blocked)"]
        PB_run["PB (running)"] -->|"⑧ 暫停並保存狀態"| PB_rdy["PB (ready)"]
    end
    PA_run -->|"① I/O request (Disk read)"| OS["O.S. (⑨ ⑪)"]
    OS -->|"③ sys. call"| CPU["CPU (內含 ISR 執行 ⑩)"]
    PB_run <-->|"⑥ / ⑫ PB 恢復執行"| CPU
    CPU -->|"④ I/O command"| CtrlReg["Disk controller (general register)"]
    OS --- IV["Interrupt vector"]
    CtrlReg -->|"⑦ interrupt"| OS
    subgraph Disk_Unit["Disk"]
        CtrlReg -->|"⑤"| Platter["Disk 機械、材質"]
        CtrlReg --- BufReg["Buffer register"]
    end
    BufReg -->|"⑩ 資料傳輸 (耗費 CPU time / CPU 監督)"| MEM["MEM"]
```

- **生活類比（ex）**：
  - ⑤ 燒開水
  - ⑥ 看 TV
  - ⑦ 水壺發出聲音
  - ⑧ 暫停看 TV
  - ⑨ 思考什麼聲音
  - ⑩ 取開水、倒水、泡 coffee...
  - ⑪ 可以唸書了
  - ⑫ 繼續看電視

<!-- PDF Page 18 -->

#### (二) 優缺點分析

- **優點**：CPU 無須耗費大量的 time 用於 polling I/O-Device controller，而是可專注用在 process execution 上。
  - **$\therefore$ CPU utilization 較高，產能 throughput 提升，improve the system performance.**

- **缺點**：
  1. Interrupt 之處理也是必須耗費 CPU time（系統工作）的（eg. 查表、ISR 執行，etc），所以若 I/O 運作時間不長（短暫），則 Polling I/O 也許有利。
     - *註：I/O time 短、interrupt time 長。（例：強力瓦斯爐，5 秒燒開）*
  2. 若 Interrupt 發生的頻率極大頻繁，則 CPU utilization 會很低，sys. performance 很差。
     - *註：（水壺 5cc 就響）*
     - （例：以傳輸 byte 為導向 $\Rightarrow$ 不行 $\Rightarrow$ 改 block）
  3. *（為 DMA 鋪路）* CPU time 仍需用於（參與，step ⑩）Data 在 I/O-Device 與 memory 之傳輸、過程監督。
     - *註（「過程監督」補充）：處理泡 coffee 時仍無法看 TV。*
     - $\therefore$ CPU time 此時未用在 process execution 上。

### DMA（Direct Memory Access）

#### (一) Def

**DMA Controller 負責 I/O-Device 與 memory 之間的資料傳輸，其過程不需 CPU 參與監督。**

- **（優 1）** $\therefore$ **CPU 有更多時間用於 process execution 上；CPU utilization 相對更高。此外，適用於高速 Block-Transfer oriented 之 I/O-Device，eg. Disk。**
- **（優 2）**（ie. **中斷發生頻率相對較低**，interrupt frequency）
  - *註：（咖啡機、傭人）*

- **缺點**：DMA controller 之設計會讓硬體設計複雜化。（+ Bus）
- **原因**：DMA 也必須使用到 memory 及 Bus，而這會與 **CPU** 產生衝突，資源的爭奪。

```mermaid
flowchart LR
    Disk["Disk (包含 step ⑤)"] -->|"DMA 負責 (+ Bus)"| MEM["MEM"]
```

- *註：* step ⑩ 就沒做什麼事。

<!-- PDF Page 19 -->

#### (二) 匯流排與記憶體共用技術（北橋）

**一般而言，DMA controller 會採取「interleaving」（交錯）（or「cycle stealing」）技術，與 CPU 輪番使用 memory 及 Bus。**

##### 說明：機器指令週期

```mermaid
flowchart LR
    IF["① IF"] --> DE["② DE"] --> EX["③ EX"] --> FO["④ FO"] --> WM["⑤ WM"]
```

1. **IF**：Instruction Fetch
2. **DE**：Decode（解碼指令為何）
3. **EX**：ALU Execution
4. **FO**：Fetch operands（運算元）
   - *側邊補充：operand 從哪取得？（Addressing Mode）*
     - $\checkmark$ 指令本身（B?）
     - $\checkmark$ memory（直接、相對、間接）
     - $\checkmark$ register
5. **WM**：Write result to memory（不一定，也不一定有 result，例 jump。）

| stage | CPU 會存取 mem？ | DMA 此時可用 mem？ | 備註 |
| :--- | :--- | :--- | :--- |
| ①（IF） | **必須要** | **衝突（conflict）** | 無 |
| ②（DE） | **不用** | ok | 全 win；例：回收家具 |
| ③（EX） | **不用** | ok | 全 win；例：回收家具 |
| ④（FO） | **可能要** | **偷** | 例：渡假別墅停機車 |
| ⑤（WM） | **可能要** | **偷** | 例：渡假別墅停機車 |

##### 優先權通則與 DMA 設定項目

- **萬一 CPU 與 DMA 同時要存取 mem, Bus（有衝突），則會給予 DMA（因發生情況不多）較高優先權。**
- **一般之通則：誰對資源之使用時間、頻率較少優先給予 $\Rightarrow$ 因此可有下列好處**：
  - *生活類比：早餐店（OS）：阿兵哥 1000 張蛋餅 / 學生 1 張蛋餅*
  1. 平均 waiting time 較小。
  2. Throughput（單位時間完成的 jobs 數）較高。
  - **eg. (ch4) SJF 法則（Shortest Job First）** *（註：P.57）*

- **CPU 設定 DMA controller 的資訊項目包含**：
  1. Read or write mode *（註：與第 2 項合為「非 DMA interrupt 僅所需資訊」）*
  2. I/O-Device, source or destination address. *（註：非 DMA interrupt 僅所需資訊）*
  3. Memory, source or destination address. `(addr. reg.)`
  4. Count of bytes（傳輸量） `(data count reg.)`

<!-- PDF Page 20 -->

##### Six Step Process to Perform DMA Transfer〔中央〕（背）

1. Device driver 被告知（from user / OS）要將 disk 的資料傳至 memory 的 $X$ 位址。
2. Device driver 告訴 disk controller 要傳送 **$C$ bytes** from disk to memory at address $X$。
3. disk controller 啟動 DMA 傳輸。
4. disk controller 傳 each data to **DMA controller**。
5. DMA controller 傳資料至 memory 的 buffer $X$，並遞減 $C$。
6. 當 $C = 0$，表傳輸量完成，**DMA 發出 interrupt 給 CPU**。

```mermaid
flowchart TD
    UserOS["user / OS"] -->|"①"| Driver["Device Driver"]
    Driver -->|"②"| DiskCtrl["IDE disk controller (③ 啟動 DMA)"]
    DiskCtrl --- Disk["disk"]
    DMA["DMA Controller"] --- PCI["PCI bus"]
    DiskCtrl --- PCI
    DMA ---|"CPU memory bus"| MEM["memory (buffer)"]
    DiskCtrl -->|"④ 傳送資料至 PCI bus / DMA controller"| PCI
```

- *補充筆記：〔補充 14, 15, 16〕+ device driver 好像*
  - `user -> OS -> device driver [disk] -> disk controller -> DMA controller -> Memory.`

<!-- PDF Page 21 -->

## Interrupt 機制討論

### (一) Kernel Memory Area 結構

**在 kernel memory area 中通常會存放有：「Interrupt Vector」及一組 ISRs 程式碼。**（通知 OS，what happen 之用。）

```mermaid
flowchart LR
    subgraph IV["Interrupt Vector (memory)"]
        ID1["#1 : ISR 位址 1000"]
        ID2["#2 : ISR 位址 2800"]
        IDN["... : ..."]
    end
    subgraph ISRs["ISR 程式碼區"]
        ISR1["位址 1000 : ISR 1 副程式"]
        ISR2["位址 2800 : ISR 2 副程式"]
    end
    ID1 -->|"jump"| ISR1
    ID2 -->|"jump"| ISR2
    ISR1 -.->|"return kernel 主程式"| Kernel["kernel 主程式"]
    ISR2 -.->|"return kernel 主程式"| Kernel
```

### (二) Interrupt 發生後，OS 之處理 steps 為何？

1. OS 收到中斷後，會先暫停目前 Process 之執行且保存其當時的執行狀態。
2. OS 依 Interrupt ID（或 Device No.）查「interrupt vector」，確認何種中斷發生，同時找出此中斷對應的 **ISR** 之位址。
3. Jump to ISR 執行。
4. ISR 完成，return control to kernel。
5. OS 恢復中斷之前的 process 執行。

### (三) Interrupt 之種類

#### [第一種分類]

1. **External interrupt**：泛指 CPU 以外的週邊設備等所發出之中斷。
   - 例：**「I/O complete」、「I/O-error」、「machine check」**（ie. 回報「Device ready」之中斷）
2. **Internal interrupt**：CPU 本身在執行 process 時，遭遇重大錯誤而發出。
   - 例：Divide-by-zero，執行 privileged instruction in user mode.

<!-- PDF Page 22 -->

3. **Software interrupt**：當 user process 在執行時，若需要 OS 提供某些服務時，**便會發出此類型中斷通知 OS，請求 OS 執行對應之服務項目（ie. sys. call）**。
   - *側邊類比：KTV 醫院服務鈕*
   - 例：「I/O-request」，「Process creation」，etc

#### [第二種分類法] 分為兩種：① Interrupt 與 ② Trap

| 比較項目 | Interrupt | Trap |
| :--- | :--- | :--- |
| **定義（就是中斷 / 因英文修飾）** | **Hardware-generated change of flow control** | **Software-generated interrupt** *（註：服務鈕 $\Rightarrow$ 火災警報鈕）* |
| **用途** | 例：「I/O-complete」、「I/O-error」、「machine check」、「Time-out」by timer. | 主要有 2 種用途：<br>1. **catch the arithmetic error** 或重大錯誤。例：Divide-by-zero, etc *（註：阱 / 井 -> 水 (service)）*<br>2. 當 user process 需要 OS 提供服務時，可發 Trap 通知 OS，讓 OS 執行對應請求。*（註：page fault，P11 P3）* |

#### [第三種分類法] 可分為（優先權問題）

1. **maskable interrupt（可遮罩）**
   - **Def**：此類型中斷發生後，可以是 **ignored（忽略）** 或 **delay processing（延後處理）**。
   - 例：software interrupt（優先權較低，eg.「I/O-complete」）
2. **non-maskable interrupt**
   - **Def**：此中斷發生後，須立刻處理。
   - 例：Trap（重大錯誤發生），I/O-error, etc

> [!IMPORTANT]
> **Note**：interrupts 是有 priority hierarchy 存在的必要。

<!-- PDF Page 23 -->

## HW Resources Protection

### 基礎建設

1. Dual Mode operations.
2. Privileged instruction（特權指令）

- *目的：做為 hardware resources protection 之基礎。*

#### Dual mode operation

##### (一) Def

system 運作模式至少可被分出兩種 mode（*註：可大於 2 種*）：**① kernel mode 與 ② user mode**。

1. **kernel mode**
   - **Def**：又稱 **supervisor mode, system mode, privileged mode**（早期〔恐〕：monitor mode），**代表 kernel 取得系統控制權**（ie. 取得 CPU 在執行 system process, system calls, ISRs, etc），**在此 mode 之下，可以執行 privileged instruction.**
2. **user mode**
   - **Def**：代表 **user process 取得 CPU 在執行狀態**，在此 mode 之下，不允許執行 privileged instruction，一旦執行，是重大 error，會發出 Trap 通知 OS，將此 user process 終止。

##### (二) 硬體支援

**Dual mode 之實施需要 extra HW 支持。**

- 例：mode bit，用來區分 kernel（`0`）或 user mode（`1`）。

#### Privileged instruction

##### (一) Def

任何可能**引起 system 重大危害**之指令，皆可視為 privileged instruction，且只允許在 **kernel mode** 下執行，不可在 **user mode** 下執行。

<!-- PDF Page 24 -->

##### (二) 例 1：常見的特權指令有

1. **modify / set the timer 值**（for CPU protection）
2. **I/O 指令**（for I/O protection）I/O control *（next page）*
3. **modify / set the Base 與 limit register**（for memory protection）
4. **clear memory**
5. **Turn off（or Disable）interrupt**
6. **change（switch）mode to kernel mode？**

##### 例 2：〔恐〕EX: P3-42 34

- $\times$ (1) change to user mode
- $\checkmark$ (2) change to monitor mode
- **〔爭〕** (3) Read from monitor memory *（`*` read 到別的 process 資料）*
- $\checkmark$ (4) Write into monitor memory
- **〔爭〕** (5) Fetch an instruction from monitor memory
  - *補充說明：機器指令週期 `IF | DE | ...`，在 `IF` 階段（箭頭指到 `IF` 標示「說此可擋掉」；`DE` 標示 $\checkmark$）。*
- $\times$ (6) Turn on timer interrupt
- $\checkmark$ (7) Turn off timer interrupt

- **Ans**：
  - (1) 〔恐〕：(2)(3)(4)(7)
  - (2) 〔交大〕：(2)(5)(4)(7)

### HW resources 保護

1. I/O protection
2. memory protection
3. CPU protection

#### I/O protection

##### (一) 目的

防止 user process **直接執行 I/O 操作**，**避免 I/O-Devices 誤用**及**降低 user process 操作 I/O 之複雜度**。

<!-- PDF Page 25 -->

##### (二) 作法

**所有的 I/O 指令均設為 privileged instruction.** 即要委託 OS 代為操作。

```mermaid
flowchart TD
    subgraph User_Mode["user mode"]
        U1["user process 執行"] --> U2["發出 sys. call 呼叫"]
        U3["user process"]
    end
    subgraph Kernel_Mode["kernel mode"]
        K1["kernel 執行"] --> K2["sys. calls (eg. I/O 指令)"]
    end
    U2 -->|"Trap (change mode)"| K1
    K2 -->|"結果 (mode change)"| U3
```

##### (因配分) Notes（若怕太少內容，可加入）

1. Dual mode 內容
2. privileged instruction 內容
3. **Memory Protection** 防止「interrupt vector」及「ISRs 副程式」內容被修改
   - *側邊註記：$\rightarrow$ 防止跳到 user process；防止 ISRs 被蓋掉 $\leftarrow$*
   - $\Rightarrow$ **防止 user process 在 kernel mode 之下取得控制權。**

#### Memory Protection

##### (一) 目的

防止 user process 去存取**其他 process 的 mem.** 及 **kernel Area memory.**

##### (二) 作法

使用 **Base 與 limit** 一套 registers 記錄 process 在 memory 中的**起始位址**與 **Process size**，且 process 執行時，會進行下列之檢查：

```mermaid
flowchart LR
    P["process"] --> CPU["CPU"]
    CPU -->|"Address"| C1{"< Base ?"}
    C1 -->|"Yes"| Illegal["illegal memory area (非法)"]
    C1 -->|"No"| C2{">= Base + limit ?"}
    C2 -->|"Yes"| Illegal
    C2 -->|"No"| Legal["legal memory area (合法)"]
```

- *註：交由 MMU（硬體）負責（Memory Management Unit）。*

<!-- PDF Page 26 -->

##### 例

| Memory 位址區間 | 內容 | 暫存器設定 |
| :--- | :--- | :--- |
| $0 \sim 999$ | 其他記憶體區域 | 無 |
| $1000$（起始位址）$\sim 1499$（終止位址） | Process（$\text{size} = 500$） | Base：$1000$<br>limit：$500$ |

- $\checkmark$ 此外，Base / limit register 值之修改 / set 須設為 **privileged instruction**.

#### CPU protection

##### (一) 目的

防止 user process 長期佔用 CPU，而不釋放之問題。

##### (二) 作法

利用 Timer 且 OS 會規定 process 使用之 **Max. Time Quantum** 之值，當 process 取得 CPU 後，Timer 之初值 = Max. Time Quantum，隨著 process 之執行，Timer 值逐漸遞減，直到 Timer 值 = $0$，則 Timer 會發出「Time-out」中斷通知 OS，以便讓 OS 強制取回 CPU。

- $\checkmark$ 此外，Time（Timer）值之設定與修改須設為 **privileged instruction**。
