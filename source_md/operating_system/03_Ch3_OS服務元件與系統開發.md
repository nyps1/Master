# Ch3：OS 應提供之 services、元件與 system development

<!-- PDF Page 26 -->
## 本章大綱

- `OS 之 services provided`
- `OS 之重要 component`
- **`system calls 介紹`**（紅筆重點標記）
- **`Virtual machine`**（紅筆重點標記）
- **`microkernel`**（紅筆重點標記）
- `設計原則`
  - `Layered approach`
  - `Policy 與 mechanism separated.`

```mermaid
flowchart LR
    Ch3["Ch3：OS 應提供之 services、元件與 system development"]
    Ch3 --> S1["OS 之 services provided"]
    Ch3 --> S2["OS 之重要 component"]
    Ch3 --> S3["system calls 介紹（紅筆重點標記）"]
    Ch3 --> S4["Virtual machine（紅筆重點標記）"]
    Ch3 --> S5["microkernel（紅筆重點標記）"]
    Ch3 --> S6["設計原則"]
    S6 --> S6a["Layered approach"]
    S6 --> S6b["Policy 與 mechanism separated"]
```

---

<!-- PDF Page 27 -->
## OS 應提供之 services

1. 程式的執行
2. I/O 運作
3. 檔案系統的處理
4. 通訊
5. 錯誤偵測
6. 資源分配
7. 記帳（accounting）
8. 保護

## OS 之重要元件（component）

- Process Mgt.
- Memory Mgt.
- Secondary Storage Mgt.
- I/O subsystem Mgt.
- File Mgt.
- Protection
- Networking
- Command Interpreter System

## System calls

### (一) Def

> [!IMPORTANT]
> 作為 **user process 與 kernel 之間的溝通介面**，當執行中的 user processes 需要 OS 提供某種服務時，則 user process 會對 OS 發出 system call 執行之請求（伴隨 Trap 先行），當 OS 收到請求（含 system call ID 及相關參數）後，則會執行一連串之 system calls 完成服務請求，並將服務結果回傳給 user process。

- **側邊補充（通知機制）**：透過 **Software interrupt** 通知 OS（指向「請求（伴隨 Trap 先行）」）。
- **模式切換補充（參考頁碼 P.24）**：`user mode -> kernel mode`。

---

<!-- PDF Page 28 -->
### (二) System calls 種類〔中央〕

1. **Process control**：`fork()`、`exit()`、`wait()`
2. **File management**：`open()`、`read()`、`write()`、`close()`
3. **Device management**：`ioctl()`、`read()`、`write()`
4. **Information maintenance**：`getpid()`、`alarm()`、`sleep()`
5. **Communication**：**processes 間的 communication 且只針對「message passing」方式提供相關 sys. calls**
   - `pipe()`、`shmget()`、`mmap()`

#### 補充（P.32）

UNIX sys. calls 多一類別：

6. **Protection**：`chmod()`、`umask()`、`chown()`

#### 程式編譯與 System call 呼叫流程

```mermaid
flowchart LR
    Src["原始程式（含 printf()）"] --> Comp["Compiler"]
    Comp ==> Obj["executable obj. code（含對 Run-time support system 之呼叫）"]
    Obj -->|執行| RTS["run-time support system"]
    RTS -->|產生一系列| Sys["system calls"]
    Sys -->|Trap| OS["O.S. (kernel)"]
```

- 函式庫呼叫範例（`ex`）：
  ```c
  fopen()
  fread()
  fwrite()
  // ...
  ```

## System call 參數傳遞方式

參數傳遞共有三種方式：

1. Register
2. Memory
3. Stack

### [法一]：使用「Registers」保存參數，OS 再自 register 取得

- **優點**：存取速度快，simple（最簡單）
- **缺點**：**不適用於大量參數之情況**

---

<!-- PDF Page 29 -->
> [!NOTE]
> **頁頂補充筆記**：`P.179 PTBR (Page table Base register)`

### [法 2]：使用「memory」，以一個 table（or Block）來儲存這些參數，同時用 1 個 register 記錄此 table 之起始位址，then pass it to O.S.

- **優點**：適用於大量參數之情況
- **缺點**：存取速度慢於 registers。

### [法 3]：使用「stack」保存參數，即 push 參數 into stack 中，then OS pop 取得這些參數。

- **優點**：操作較為 simple
- **缺點**：stack space 預留要大一些，避免 overflow。
- **補充**：（memory 及 stack 較受歡迎）

## Virtual machine（虛擬機器）

### (一) Def

> [!IMPORTANT]
> 利用 **software simulation 技術複製出一份與底層 Hardware 元件一模一樣的功能介面**，此一 abstract machine 稱之。（補充：不存在；抽象化）

- **側邊補充**：似 time-sharing sys.
- **eg.** **CPU scheduling 技術**、**virtual memory**、**spooling**

#### 示意圖

```mermaid
flowchart TD
    subgraph UserMode["user mode"]
        UP["user / user program"]
        AP["AP"]
        Users["users"]
        K1["kernel"]
        VM1["VM"]
        K2["kernel"]
        VM2["VM"]
        AP --> K1
        AP -->|測試| K1
        K1 --- VM1
        Users --> K2
        K2 --- VM2
    end
    subgraph VirtLayer["virtualization layer（VMware 之隱藏）"]
        OS["OS (kernel)"]
        VMI["Virtual machine implement."]
    end
    UP --> OS
    UP --> OS
    VM1 --> VirtLayer
    VM2 --> VirtLayer
```

> [!IMPORTANT]
> **〔恐 2-11〕**：因 guest OS 所能提供之功能皆是對應至 host OS，∴ host OS 挑選之 key factor 為**其 system-call 是否滿足 guest OS 可提供之功能**。

---

<!-- PDF Page 30 -->
### (二) virtual machine 之好處

1. 提供測試／發展中的 OS 一個良好的負載平台（測試中的 OS run 在 V.M. 上），有下列好處：
   - **(i)** 萬一測試中的 OS 毀了（掛了），頂多只是將 virtual machine 毀壞，而這頂多只是視為一個 **user process 死掉而已**，對於 real system、user 操作、users process 之執行毫無影響。∴ **安全性高**
   - **(ii)** **其他 users 及 users processes 執行仍可持續，不須因為測試 OS 而被迫停頓**
2. 同一部 real machine 上可執行**多套 OS** on different virtual machines，目的：節省成本。
3. 因應 **cloud computing** 需求，可使用 VM 技術，利用有限的 real machines（or server）建立出數量更多的 virtual machines。
   - 可節省成本
   - 可動態調節運算資源
   - 可充份發揮 real machines 之利用率。
   - （eg. Data center 之建立、營運）

### (三)〔補充 P.40〕Virtual machine Types

1. **Para-virtualization**
   - `=> eg. Sun Solaris（補 P.46）`
2. **VMware**
3. **Simulation**：用 software 去模擬出不同的 Hardware 平台
   - 運作示意（轉換不同機器指令）：

```mermaid
flowchart TD
    Game["PS3 Game"] -->|轉換不同機器指令| PS3["PS3 CPU"]
    PS3 --> Sim["Simulation SW"]
    Sim --> Intel["Intel CPU"]
```

4. **JVM**

---

<!-- PDF Page 31 -->
## Java Virtual Machine（JVM）

### (一) Java 執行之 flow

```mermaid
flowchart TD
    Src["Java source code"] ==> Comp["Java Compiler"]
    Comp --> BC["Byte code (XXX.class)"]
    BC --> App["I. Application 方式：Byte code"]
    BC --> AppletEntry["II. Applet 方式"]
    subgraph AppExec["Application 跨平台執行"]
        App -->|可跨平台| CPUA["CPU A"]
        App -->|可跨平台| CPUB["CPU B"]
        App -->|可跨平台| CPUC["CPU C"]
        JVM["(JVM) Java Interpreter：解釋 Byte code 執行（與機器平台無關）"] --> CPUA
        JVM --> CPUB
        JVM --> CPUC
    end
    subgraph AppletExec["Applet 執行架構"]
        AppletEntry --> Home["web server Homepage（Applet = xxx.class）"]
        Browser["www Browser (client)：Applet (Byte code)"]
        Browser -->|瀏覽| Home
        Home -->|下載| Browser
        JVM -.-> Browser
    end
```

- **I. Application 方式**：`Byte code` 可跨平台交由 `(JVM) Java Interpreter` 在 `CPU A`、`CPU B`、`CPU C` 上解釋 Byte code 執行（與機器平台無關）。
- **II. Applet 方式**：`www Browser (client)` 瀏覽 `web server Homepage`（內含 `<Applet = xxx.class>`），並下載 `Applet (Byte code)` 至瀏覽器端由 `Java Interpreter (JVM)` 執行。

### (二) Byte Code

1. 是 **JVM 之 object code**.
   （∵ JVM 是虛擬的，∴ obj. code 是與平台獨立的）
2. 是中間碼型式，可以跨平台執行。
3. 而 Byte code 之執行 => 必須要有 **Java interpreter** 解譯執行，此外，Java interpreter 之執行 Byte code 之效益較差，∴ Sun Microsystem 又推出 **Just-In-Time Compiler (JITC)**，目的可以即時迅速將 Byte Code 翻譯成 **target CPU 之 object code**，再來執行以提升效益

### (三) JVM 之重點

1. 只是一個 **spec.（規格）**，NOT an implementation.
2. JVM 之製作可以用 **SW** 或 **HW** 皆可
3. JVM spec. 包含三個主要元件：
   1. **class loader**：下載
   2. **class verifier**：驗證安全性
   3. **Java Interpreter**：執行 Byte code

---

<!-- PDF Page 32 -->
4. 是 **object-oriented language**
5. 提供「**automatic garbage collection** 之功能」

## Design Principle

### I. policy 與 mechanism 宜 separated，以增進系統設計，調整其 flexibility（彈性度）

- **policy**：
  - 定義「**what**」to be done
  - **經常更改**
- **mechanism**：
  - 定義「**How**」to be do it（即 How to do it）
  - underlying mechanism **不變，甚少變更**。
- **例**：
  - 「**CPU protection using Timer**」=> mechanism.
  - 「**MAX Time Quantum 值之大小**」=> policy.

### II. Layered Approach（層次化）

- **Def**：
  1. 採取「**Top-Down**」decomposition，system 會被切割成幾個元件，再將元件以 Layered 方式組織。
  2. 規定「**上層只可以用下層功能元件**」，**但下層不可以使用上層**。
  3. 採取「**Bottom-up**」方式**測試**
- **優點**：
  1. 模組化分工，降低開發**時間**及複雜度。
  2. 易於 testing、debugging、maintain。
- **缺點**：**不易劃分出精確的層次架構**

#### 層次測試與依賴循環示意圖

```mermaid
flowchart LR
    subgraph Testing["Bottom-up 測試順序"]
        direction TB
        L2["Layer 2"]
        L1["Layer 1（如測試有問題，必是 Layer 1）"]
        L0["Layer 0（= ok）"]
        L0 -->|測試| L1 -->|測試| L2
    end
    subgraph Cycle["層次劃分困難示意（相互用到）"]
        direction TB
        A["A"] -->|用到| B["B"]
        B -->|用到| C["C"]
        C -->|用到| A
    end
```

---

<!-- PDF Page 33 -->
## Microkernel（微核心）

### (一) 來源與起因

由**卡內基-美隆大學**提出，以「**Mach**」為代表。

- **起因**：想要簡化 UNIX 架構

### (二) Def〔恐〕

> [!IMPORTANT]
> **將 kernel 中一些 non-essential services（非重要、非基本必須）自 kernel 中移除，改成在 user-site（mode）以 system library / function 方式提供服務或 user process 自行處理**，一般而言，microkernel 提供下列三個 minimum services：

1. **process Management**
2. **basic memory Management**（無 virtual memory）
3. **Communication**（i.e. process communication），提供「**message passing**」方式，主要負責 **user processes 與 Services that run in user-site 之間的通訊／溝通**。

> [!NOTE]
> **頁底補充**：shared memory 是 programmer 責任

#### Microkernel 運作架構示意圖

```mermaid
flowchart TD
    subgraph UserMode["user mode"]
        Svc["services"]
        UP["user process"]
    end
    subgraph KernelMode["kernel mode (microkernel)"]
        PM["process mgt."]
        MM["memory mgt."]
        PC["Process communication"]
    end
    UP -->|"(1) 請求服務"| PC
    PC -->|"(2) pass 請求"| Svc
    Svc -->|"(3) 執行服務後 (4) 回傳結果"| PC
    PC -->|"(5) 回傳結果"| UP
```

- **步驟說明**：
  1. `user process` 向 kernel mode 內之 `Process communication` 請求服務（① 請求服務）。
  2. `Process communication` 將請求轉交給 user mode 內的 `services`（② pass 請求）。
  3. `services` 於 user mode 中執行服務（③ 執行服務）。
  4. `services` 將執行結果回傳給 `Process communication`（④ 回傳結果）。
  5. `Process communication` 再將結果回傳給 `user process`（⑤ 回傳結果）。

### (三) 優點

1. **(a) 服務的增、刪容易**，因為大多數的 services 是 run 在 **user-site**，∴ 增刪不致影響 kernel 也要變更，即使有，也是小修改服務。
2. **(b) more secure / (c) more reliable（因 simpler kernel design）：安全性高**：萬一 services fails，因為 services 大都 run 在 **user-site**，頂多相當於 user-process 死掉而已，對系統及其它 users、process 無危害
3. **移植性高** => **容易將 microkernel port to new HW**

---

<!-- PDF Page 34 -->
**architecture**（∵ microkernel 服務較少）

### (四) 缺點

對於 user-process 請求服務之 **response 不夠迅速，執行時間久** ∵ 充斥大量的 **messages 傳遞及處理**。

> [!NOTE]
> **Note**：microkernel 之相反詞：**Monolithic kernel（商業考量）**
>
> **Def**：所有 services run in kernel mode，優缺相反。

## OS system structure〔(新) 恐〕

OS 系統結構類型：

- **(0) simple**（eg：DOS）
- **(1) Layered Approach**
- **(2) microkernel**
- **(3) modules**（例：Sun Solaris）

### Modules 架構特色

- **Dynamic loadable kernel modules.**
- **modules 容易 attach / de-attach.**
- 效能比 microkernel 好
- 各 modules 可**彼此溝通**（相較 Layer 而言）

#### Sun Solaris Kernel Modules 示意圖

```mermaid
flowchart TD
    Core["shell solaris. kernel"]
    M1["File mgt"]
    M2["process mgt"]
    M3["（其他 module）"]
    M4["（其他 module）"]
    M5["（其他 module）"]
    Core --- M1
    Core --- M2
    Core --- M3
    Core --- M4
    Core --- M5
```

#### The Mac OS X structure

```mermaid
flowchart TD
    AppEnv["application environments and common services"]
    subgraph KernelEnv["kernel environment"]
        BSD["BSD"]
        Mach["Mach"]
    end
    AppEnv <--> BSD
    AppEnv <--> Mach
```
