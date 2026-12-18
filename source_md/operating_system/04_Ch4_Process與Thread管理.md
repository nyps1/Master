<!-- PDF Page 35 -->
# Ch4 Process Mgt. 與 Thread Mgt.

> [!NOTE]
> 原手寫筆記頁碼：P.34

### 本章綱要與考點標註

| 重要度 / 題型標記 | 主題項目 | 備註 |
| :--- | :--- | :--- |
| （基） | Process Def. 與 program 不同 | |
| （選） | PCB 內容 | |
| ★★ | Process 之 STD | |
| ★★★ | Process control operations（以 UNIX 為例） | |
| （解） | Context switching | |
| （解） | Dispatcher, dispatch latency | |
| ☆ | 評估 cpu scheduling performance 之 5 個 criteria | |
| ☆ | Multiprocessors sys. 排班設計考量 | |
| ★★ | Real-Time system scheduling 設計 | |
| ★★ | Thread Mgt. | 重點標記（王） |
| ★★★ | cpu scheduling Algo 介紹 | **計算題** |

---

## Process（程序；處理程序）

### (一) Def

> [!IMPORTANT]
> **A program in execution（執行中的程式），是 OS 分配 resources 之對象單位。**
> （e.g. cpu time, memory, I/O-Device, ...）

- 左側頁碼註記：`（P.82）`

### Process 建立後，主要組成包含

```mermaid
flowchart LR
    P["Process 組成"] --> PID["Process ID"]
    P --> PC["programming counter"]
    P --> REG["cpu registers (value)"]
    P --> STK["stack - temporary"]
    P --> CODE["code section (text section)"]
    P --> DATA["Data section"]
    P --> HEAP["heap（與 heap mem 不同 P.82）"]

    STK --> STK_D["local variables / return address / function parameters"]
    CODE --> MEM["memory space（私有獨立，非共用）"]
    DATA --> MEM
    DATA --> DATA_D["global variables (static)"]
```

1. **Process ID**
2. **programming counter**
3. **cpu registers (value)**
4. **stack - temporary**：存放「local variables」、return address、function parameters
5. **code section**（又稱 text section）與 **Data section**：構成 **memory space**（**私有獨立，非共用**）；其中 Data section 存放「global variables」（static）
6. **heap**（與 heap mem 不同，參考 P.82）

### Process 與 Program 之比較

| 比較項目 | Process | Program |
| :--- | :--- | :--- |
| 定義 | A program in execution. | Just a File stored in storage device |
| 性質 | 「Active」entity. | 「Passive」entity. |

---

<!-- PDF Page 36 -->
> [!NOTE]
> 原手寫筆記頁碼：P.35

## Process Control Block (PCB) 內容

### Def

OS 為了管理 processes，會在 **kernel memory area** 中，針對每一個 process，分別建立一個表格 or Block，稱 **PCB**，記錄該 Process 之所有相關資訊，包含下列資訊 `[恐]`：

1. **Process Number (or ID)**
   - 是 **unique（唯一的）**
2. **Process state**
   - e.g. ready、running、blocked (wait), etc...
3. **Programming counter**
   - 內放 **next instruction 之位址**（30 分）
4. **CPU registers (value)**
   - e.g. Accumulator, stack pointer (Top), psw, etc.
5. **CPU scheduling info.**
   - Process 之優先權值，到達時間，etc.
6. **Memory Management info.**
   - e.g. Base / limit registers 或 Page Table, etc.
7. **Accounting info.**
   - e.g. Process 使用了多少 cpu time、resources，還有多少可用，etc.（系統性能調教依據）
8. **I/O status info.**
   - e.g. **此 process 發出哪些 I/O-request，處理 status 為何，分配給此 process 之 I/O-Devices No**, etc.

- 補充例題參考：`Ex: P.4-75 (29)`、`P.4-78 (34)`

---

<!-- PDF Page 37 -->
> [!NOTE]
> 原手寫筆記頁碼：P.36（頁首標註：No. 6，Date 101:7:10）

## Process 之 STD (State Transition Diagram 狀態轉換圖)

### (一) 目的

描述 Process 之 lifecycle

### (二) 版本多

1. `[恐]` 5 個 states 之 STD
2. `[stalling]` 7 個 states 之 STD
3. UNIX STD

### 1. `[恐]` 5 個 states 之 STD

```mermaid
stateDiagram-v2
    New --> Ready : ① long-term
    Ready --> Running : ② short-term
    Running --> Ready : ③
    Running --> Blocked : ④
    Blocked --> Ready : ⑤
    Running --> Terminate : ⑥
```

> [!NOTE]
> 狀態圖補充標註：處於 **Ready** 狀態時，**Process 仍在 memory 中**。

#### 狀態說明表（States）

| State | Description |
| :--- | :--- |
| New (created) | Process 被建立，但尚未配置 memory resources，或系統 admits this Job, and put it in Job Queue. |
| Ready | **Process 被載入到 memory，放在 ready Queue 中，伺機爭取 cpu。**(ready for execution) |
| Running | Process 取得 cpu 執行中 |
| Blocked (wait) | Process 因為等待某些事件之發生，而置入 wait Queue 中，例：wait for I/O-complete, wait for Event occurs。<br>**Note: In Blocked state, process 是沒有資格去搶 cpu。** |
| Terminate (Exit) | Process 正常（or 不正常）結束工作 |

#### 課本附圖對照（5-State Process Diagram）

```mermaid
stateDiagram-v2
    state "new" as new_s
    state "ready" as ready_s
    state "running" as running_s
    state "waiting" as waiting_s
    state "terminated" as term_s

    new_s --> ready_s : admitted (①)
    ready_s --> running_s : scheduler dispatch (②)
    running_s --> ready_s : interrupt
    running_s --> waiting_s : I/O or event wait
    waiting_s --> ready_s : I/O or event completion
    running_s --> term_s : exit
```

---

<!-- PDF Page 38 -->
> [!NOTE]
> 原手寫筆記頁碼：P.37

#### 狀態轉換說明表（Transitions）

| Transition | Description |
| :--- | :--- |
| ① | 由 **long-term scheduler** 挑選一些 Jobs，將他們載入到 memory 中，ready for execution |
| ② | 由 **short-term scheduler** 負責自 **ready Queue** 中挑出 highest priority process，並分派 (dispatch) cpu 給此 process (scheduler dispatch) |
| ③ | **執行中的 process 被迫放棄 cpu**，例：1. Time-out，2. Interrupt 發生，3. 高優先權者 preempts, etc.（記憶口訣：**TPI**） |
| ④ | **執行中的 process 因為 waits for I/O-complete, wait for event occurs.** |
| ⑤ | **Process 所等待的事件發生了，例：I/O-complete, Event occurs.** |
| ⑥ | Process 完成工作或被 Abort. |

### 2. `[stalling 版]` 7 個 states 之 STD

```mermaid
flowchart LR
    New(["New"])
    ReadySusp(["Ready/suspended"])
    BlockSusp(["Block/suspended"])
    Ready(["Ready"])
    Running(["Running"])
    Blocked(["Blocked"])
    Exit(["Exit"])

    New -->|"⑤ Admit"| ReadySusp
    New -->|"④ Admit"| Ready
    ReadySusp -->|"② activate (SWAP IN)"| Ready
    Ready -->|"③ swapped"| ReadySusp
    Ready -->|"Dispatch"| Running
    Running -->|"Time out"| Ready
    Running -->|"⑦ (suspend)"| ReadySusp
    Running -->|"Release"| Exit
    Running -->|"Event waits"| Blocked
    Blocked -->|"Event occurs"| Ready
    Blocked -->|"① swapped (swap out)"| BlockSusp
    BlockSusp -->|"⑥"| Blocked
    BlockSusp -->|"Event occurs"| ReadySusp
```

- **圖示重點補充**：
  - **Ready**、**Running**、**Blocked**（in memory）：**消耗 memory 空間**。
  - **Ready/suspended**、**Block/suspended**（in Disk）：**解決 memory 不夠用的問題**。
  - 轉換 **①、②** 由 **medium-term** scheduler 負責。

| Suspended 狀態 | 說明 |
| :--- | :--- |
| **Blocked / suspended** | Blocked in Disk (not in memory) |
| **Ready / suspended** | Ready in Disk |

---

<!-- PDF Page 39 -->
> [!NOTE]
> 原手寫筆記頁碼：P.38

#### Stallings 7-State 轉換說明表（Transitions）

| Transition | Description |
| :--- | :--- |
| ① | 「Block in memory」之 process 被 swap out 到 Disk 中 waits for some event occurs。通常由 **medium-term scheduler** 實施 |
| ② | 當某些 process 完工，釋放出足夠 memory space 時，**medium-term scheduler** 可將 ready / suspended 之 process SWAP IN 回 memory 中繼續執行。 |
| ③ | 這條 transition 存在有兩個理由：<br>(1) 唯有將 ready process SWAP OUT 到 Disk 時，才得以釋放出足夠的 memory space 給高優先權時 or<br>(2) 所有在 Blocked state 的 process 之優先權皆高於 ready state |
| ④ ⑤ | 取決於當時的 memory space 是否足夠，若足夠，$\Rightarrow$ 則 $\text{New} \xrightarrow{④} \text{ready}$，否則 $\Rightarrow$ $\text{New} \xrightarrow{⑤} \text{ready / suspended}$<br>（**④ 與 ② 如同時，④ 先進**） |
| ⑥ | **poor design**，因為 Blocked / suspended 優先權皆高於 ready / suspended process，$\therefore$ **kernel 將高優先權 SWAP IN** 且 OS believes them will become **ready** ASAP<br>（側邊註記：種族歧視 $\rightarrow$） |
| ⑦ | **當有 1 個高優先權的 Blocked / suspended process 即將 becomes Ready 之際，kernel 可強迫 Running 中之低優先權 process，一次 release 出 cpu 及 memory space，供高優先權者使用。** |

---

<!-- PDF Page 40 -->
> [!NOTE]
> 原手寫筆記頁碼：P.39

#### `[stalling 版]` 7 個 states 之 STD（重繪對照圖）

```mermaid
flowchart LR
    New(["New"])
    ReadySusp(["Ready/suspend"])
    BlockSusp(["Blocked/suspend"])
    Ready(["Ready"])
    Running(["Running"])
    Blocked(["Blocked"])
    Exit(["Exit"])

    New -->|"⑤ Admit"| ReadySusp
    New -->|"④ Admit"| Ready
    ReadySusp -->|"Activate ②"| Ready
    Ready -->|"③ suspend"| ReadySusp
    Ready -->|"Dispatch"| Running
    Running -->|"Time out"| Ready
    Running -->|"suspend ⑦"| ReadySusp
    Running --> Exit
    Running -->|"Event wait"| Blocked
    Blocked -->|"Event occurs"| Ready
    Blocked -->|"① suspend"| BlockSusp
    BlockSusp -->|"⑥"| Blocked
    BlockSusp -->|"Event occurs"| ReadySusp
```

### 3. UNIX STD（YZ 補充 P.34）

#### Figure 3.15 UNIX Process State Transition Diagram

```mermaid
stateDiagram-v2
    state "Created" as Created
    state "Ready to Run\nIn Memory" as ReadyMem
    state "Ready to Run\nSwapped" as ReadySwap
    state "User Running" as UserRun
    state "Kernel Running" as KernelRun
    state "Preempted" as Preempted
    state "Asleep in\nMemory" as AsleepMem
    state "Sleep,\nSwapped" as SleepSwap
    state "Zombie" as Zombie

    [*] --> Created : fork
    Created --> ReadyMem : enough memory
    Created --> ReadySwap : not enough memory (swapping system only)
    ReadyMem --> ReadySwap : swap out
    ReadySwap --> ReadyMem : swap in
    SleepSwap --> ReadySwap : wakeup
    AsleepMem --> SleepSwap : swap out
    AsleepMem --> ReadyMem : wakeup
    KernelRun --> AsleepMem : sleep
    KernelRun --> Zombie : exit
    KernelRun --> KernelRun : interrupt, interrupt return
    ReadyMem --> KernelRun : reschedule process
    KernelRun --> UserRun : return
    UserRun --> KernelRun : system call, interrupt
    KernelRun --> Preempted : preempt
    Preempted --> UserRun : return to user
    Preempted --> ReadyMem : (dashed transition)
```

> [!IMPORTANT]
> **Zombie：** **Exit** state，**process 完成工作後，會保留一些結果、資訊供它的 parent process collects**
>
> 考法：申論、填空、解釋

---

<!-- PDF Page 41 -->
> [!NOTE]
> 原手寫筆記頁碼：P.40

## Scheduler 之種類介紹

- I. Long-Term scheduler
- II. Short-Term scheduler
- III. Medium-Term scheduler

### I. Long-term scheduler

#### (一) Def

又稱 **Job scheduler**，目的是從 **Job Queue** 中挑出一些 Jobs，載入到 **memory** 中，ready for execution。
- 補充註記：處於 **ready** 狀態（in memory）；**UNIX、Windows 皆無**。

#### (二) 特質

1. **執行的頻率：三者中最低**
2. **可調控 Multiprogramming Degree**（only $\uparrow$）
   - 補充註記：Multiprogramming Degree 即「memory 中 process 數量」。
3. **可調控 cpu-Bound 與 I/O-Bound Job 之混合比例**
4. **Batch system 可採用，但 real-time 及 Time-sharing system 不採用（不需要）**
   - 補充註記：（對 users 不公平，只要 users 合法）

#### * I/O-Bound Job（與 CPU-Bound Job 對照）

- **Def**：
  - **I/O-Bound Job**：此類型工作需要大量的 I/O-operation，但對於 cpu computation (time) 之需求量相對很少 $\therefore$ 其工作取決於 I/O-Device 之 speed。
    - 例：成績單列印，薪資處理及列印
  - **CPU-Bound Job**：此類型工作需要大量的 cpu operation，但對於 I/O 之 operation (time) 之需求量相對很少 $\therefore$ 其工作取決於 cpu 之 speed。
    - 例：氣象預估，科學計算模擬，etc.

### II. Short-term scheduler

#### (一) Def

又稱 **process scheduler**、**cpu scheduler**
- 目的：從 **ready Queue** 中挑出 Highest-priority process，並分派 **cpu** 給此 process。

---

<!-- PDF Page 42 -->
> [!NOTE]
> 原手寫筆記頁碼：P.41

#### (二) 特性

1. **執行頻率：最高**
   - 補充註記：負責 `ready -> running` 轉換（process 仍在 memory 中），決定優先權。
2. **無法調控 Multiprogramming Degree**
3. **無法調控 I/O-Bound 與 cpu-Bound Job 之混合比例**

```mermaid
flowchart LR
    CPU_B["cpu-Bound Job"] -->|"高優先權"| IO["I/O-Device"]
    IO_B["I/O-Bound Job"] --> IO
    CPU_B --> CPU["cpu"]
    IO_B -->|"高優先權"| CPU
```

- 範例說明：
  - （看誰需要資源少）
  - `* I/O bound progs 需較少 quantum，讓其優先執行`
4. **所有 system 皆有此 scheduler**

### III. Medium-term scheduler

- 關聯機制：**virtual memory**

#### (一) Def

常用於 **Time-sharing system**，當 **memory space 不夠且又有其它 processes 需要 more memory space 時**，則此 scheduler 會啟動執行，即會挑選一些 processes（e.g. **Blocked** state 者，Lower-priority 者）將它們 **swap out** 到 backing store（i.e, Disk）中暫存 processes image，以空出 **memory space** 給其它 processes 使用，將來當 memory space 比較足夠時，（e.g. 有人完工了），再將其 **SWAP IN** 回 memory 中執行

#### (二) 特性

1. **執行頻率：居中**
2. **可調控 multiprogramming Degree**（透過 **SWAP IN / out**）
3. **可調控 cpu-Bound 與 I/O-Bound Jobs 之混合比例。**
4. **Time-sharing sys. 使用（$\because$ due to virtual memory）**
   **但 real-time（特別是 hard real-time）、Batch 不採用**

---

<!-- PDF Page 43 -->
> [!NOTE]
> 原手寫筆記頁碼：P.42

## Process control operations (sys. calls)

### (一) 相關 operations 包含有

例：**建立、終止、暫停、恢復執行** processes，設定／修改／讀取 process's attributes 值

### (二) 基礎的理論

#### (1) 任何 process 均可 create 出自己的 child processes.

```mermaid
flowchart LR
    P["parent process"] -->|"建立"| C1["child process"]
    C1 --> C1_1["child"]
    C1 --> C1_2["child"]
    P --> C2["child"]
    C2 --> C2_1["child"]
```

- 補充註記（`[恐] P.112`、比較 `P.82`）：
  - `(child)`: The new process consists of a copy of the **address space** of the original process $\therefore$ 可易溝通

#### (2) 建立 child process 之目的：作工

做的**工作項目**：
- (i) **與 parent 相同工作** `e.g. vi`
- (ii) **不同工作** `e.g. server, ftp`

#### (3) child process 建立之後，所需之 resources 由誰提供：

- **（法一）：OS 提供**
- **（法二）：parent process 提供**

#### (4) Parent 生出 child process 後，兩者之互動模式：

- **（法一）：父與子 concurrent execution**
- **（法二）：Parent wait for child until child exits（終止）**

#### (5) 若 parent process terminates，則 its child process 會：

- **（法一）：一併終止，稱「cascading termination」**
- **（法二）：存活下來，則 resources 從何取得？**
  - （法一）：**OS 供應**
  - （法二）：**從 grandparent 或祖先 processes 取得**

---

<!-- PDF Page 44 -->
> [!NOTE]
> 原手寫筆記頁碼：P.43

## UNIX 的相關 system calls

### `[1]` fork()

- 關聯概念：`creation of a process`
- **Def**：此 **system call** 用以**建立** child process 之用，而 **fork()** 的傳回值依下列 cases 及對象有所不同：
  - **fork() 失敗**：（生不出 child $\because$ 資源不足）
    - 傳回 **< 0（負）之值**給 system、parent
  - **fork() 成功**：
    - kernel 會傳回：
      - **0 值給 child process**
      - **> 0 值給 parent process，而此值是代表 child 之 process ID**

### `[2]` wait()

- **Def**：此 sys. call 用以**暫停 process 執行直到某 event 發生**（e.g. child 終止）

### `[3]` exit()

- **Def**：此 sys. call 用以**請 OS 將 process 終止之用**，通常：
  - `exit(0)`：表正常終止
  - `exit(1)`：表不正常終止

### `[4]` execlp()（或 exec()、execv() ...）

- 關聯概念：`exec()`
- **Def**：此 sys. call 用以**載入特定的 binary code 到 mem. 中執行之用**（**Note: child 作特定工作之用**）
- **e.g.**
  ```c
  execlp("/bin/ls", "ls", NULL);
  ```
  - 原筆記手寫為 `exclp("/bin/ls", "ls", NULL);`
  - `"/bin/ls"`：**目錄**
  - `"ls"`：**檔名**
  - `NULL`：**系統參數**
- 補充註記：
  - `running of a new program`
  - `(destroying the memory image of the program containing the exec() system call)` 消滅在 memory 中的 image.

---

<!-- PDF Page 45 -->
> [!NOTE]
> 原手寫筆記頁碼：P.44（頁首標註：No. 7，Date 101:7:13）

### UNIX `fork()` 圖示（P.4-9）

> [!IMPORTANT]
> `fork()` **is system call 非函式**

#### (1) before `fork()`

```mermaid
flowchart LR
    PCB_P["PCB 父"] --> DATA_P["Data sec. (父)"]
    PCB_P --> CODE_P["Code sec. (父)"]
```

#### (2) after `fork()`

```mermaid
flowchart LR
    PCB_P["PCB 父"] --> DATA_P["Data sec. (父)"]
    PCB_P --> CODE_P["Code sec. (父)"]
    PCB_C["PCB 子"] --> CODE_C["Code sec. (子) => the copy of 父之 code sec."]
    PCB_C --> DATA_C["Data sec. (子)"]
```

- 變數回傳與記憶體空間說明：
  - 父程序：`pid 值 > 0`（**子 ID**）
  - 子程序：`pid 值 = 0`
  - **不同 memory space**

#### (3) if child 執行 `execlp()` 後（做不同工作）

（筆記原文寫作 `exclp()`，例：載入 `xxx.bin`）

```mermaid
flowchart LR
    PCB_P["PCB 父"] --> DATA_P["Data sec. (父)"]
    PCB_P --> CODE_P["Code sec. (父)"]
    PCB_C["PCB 子"] --> CODE_NEW["Code sec. xxx.bin"]
    PCB_C --> DATA_NEW["Data sec."]
```

- 說明：**不再是 (父) 之 code sec. 內容**

---

## 程式撰寫與追蹤

### 例 1

寫一個程式，建立一個 child process 執行 `ls` 命令，且 parent 須等待直到 child 終止後，再印出 `"child completes"`

<!-- PDF Page 46 -->
> 筆記原頁標記：`P.45`

### 例 1 解答（P. 4-9）

```c
void main()                     // ← 父
{
    pid = fork();
    if (pid < 0) {              // ← 子
        printf("fork failed\n");
        exit(-1);
    }
    else if (pid == 0) {        // 子
        execlp("/bin/ls", "ls", NULL);
        exit(0);
    }
    else { // pid > 0           // 父
        wait(NULL);             // 父等子
        printf("child completes\n");
    }
    xxxx                        // 父子都會做
}
```

### 例 2

題目：child 執行 $sum = 1 + 2 + \dots + 10$，仿上題印出 `sum` 值。

#### 解答（假設共享變數寫法）

```c
int sum = 0; // 假設 sum 是一個共享變數
void main() {
    int pid;
    pid = fork(); // 假設成功建立
    if (pid == 0) { // child
        for (int i = 1; i <= 10; i++)
            sum += i;
        exit(0); // child 終止（紅筆標註）
    }
<!-- PDF Page 47 -->
    else if (pid > 0) { // parent（紅筆標註）
        wait(NULL);
        printf("sum = %d\n", sum);
        exit(0);
    }
}
```

> 筆記原頁標記：`P.46`

> [!NOTE]
> 1. 此處的 `sum` 在實際的 UNIX coding 中，並非是「父」與「子」共享；相反的，兩者皆有各自的 `sum`。
> 2. 正確的寫法，有下列方式可作：

#### ［法一］：透過 File 操作

利用 `fopen`、`fwrite`、`fread`、`fclose` 等檔案操作函式進行資料傳遞：

```mermaid
flowchart LR
    Child["子：(1) 計算出 sum"] -->|"(2) 寫入檔案"| File["例 test.txt：55"]
    File -->|"(1) 讀檔"| Parent["父：(2) 印出 sum 值"]
```

#### ［法二］：使用 UNIX 的 `pipe` sys. call

```mermaid
flowchart LR
    subgraph Step1["(1) 寫"]
        direction LR
        C1["子"] --> P1["pipe"] --- F1["父 (封住)"]
    end
    subgraph Step2["(2) 讀"]
        direction LR
        P2["pipe (左端封閉)"] -->|"讀"| F2["父"]
    end
```

### 例 3：［追蹤題型］（P. 4-52）（Ex）

```c
int main() {
    pid = fork();
    if (pid < 0) {
        fprintf(stderr, "Fork Failed");
        return 1;
    }
<!-- PDF Page 48 -->
    else if (pid == 0) { // 子
        pid1 = getpid();
        printf("child : pid = %d", pid);   // A（此處 pid 為 0）
        printf("child : pid1 = %d", pid1); // B（此處 pid1 為自己的 ID）
    }
    else { // 父
        pid1 = getpid();
        printf("parent : pid = %d", pid);   // C（此處 pid 為子 ID = 2603）
        printf("parent : pid1 = %d", pid1); // D（此處 pid1 為自己的 ID）
        wait(NULL);
    }
    return 0;
}
```

> 筆記原頁標記：`P.47`

題目：假設「父」與「子」之 ID 分別是 `2600` 及 `2603`，則 `A, B, C, D` 值為何？

#### 解答

| Process | 輸出標記 | 變數值 |
| :--- | :---: | :--- |
| **父（ID = 2600）** | `C` | `pid = 2603` |
| **父（ID = 2600）** | `D` | `pid1 = 2600` |
| **子（ID = 2603）** | `A` | `pid = 0` |
| **子（ID = 2603）** | `B` | `pid1 = 2603` |

> [!IMPORTANT]
> `getpid()` 為取得自己之 ID。

<!-- PDF Page 49 -->
> 筆記原頁標記：`P.48`

### 例 4：（P. 4-53）

```c
int value = 5;
int main() {
    pid_t pid;
    pid = fork();
    if (pid == 0) {
        value += 15;
        return 0;
    }
    else if (pid > 0) {
        wait(NULL);
        printf("PARENT : value = %d" value); // (line A)
        return 0;
    }
}
```

題目：求 `line A` 之值為何？

#### 解答

- **父**：`pid > 0`，`value = 5`
- **子**：`pid = 0`，`value = 5` $\rightarrow$ `value = 20`

因此，parent 仍然印 **`5`**。

### 例 5

#### （I）寫出執行結果

```c
void main() {
    int pid;
    pid = fork();
    if (pid == 0)
        print("A\n");
    else if (pid > 0)
        printf("B\n");
}
```

##### 解答

> [!IMPORTANT]
> **「父」與「子」是 concurrently exec.**

因此執行結果為：

- `A` 後 `B`，或 `B` 後 `A`

<!-- PDF Page 50 -->
> 筆記原頁標記：`P.49`

#### （II）

```c
void main() {
    int pid;
    pid = fork();
    if (pid == 0)
        printf("A\n");
    else if (pid > 0)
        printf("B\n");
    printf("C\n"); // 紅筆標註
}
```

##### 解答

共有 4 種可能輸出順序：

1. `A`, `B`, `C`, `C`
2. `A`, `C`, `B`, `C`
3. `B`, `A`, `C`, `C`
4. `B`, `C`, `A`, `C`

#### （III）

```c
void main {
    int pid;
    c = 5; // 紅筆標註
    pid = fork();
    if (pid == 0)
        c = c + 1; // 紅筆標註
    else if (pid > 0)
        c = c - 1;
    printf("%d", c); // 紅筆標註
}
```

##### 解答

`64` or `46`

<!-- PDF Page 51 -->
> 筆記原頁標記：`P.50`

#### （IV）

```c
int c = 5 // 共享變數 by 父與子（紅筆標註）
void main() {
    int pid
    pid = fork();
    if (pid == 0)
        c = c + 1;
    else if (pid > 0)
        c = c - 1;
    printf("%d", c);
}
```

##### 解答

`65` or `45` or `55` or `64` or `46`

如拆更細如下（側邊時間標記：`1h13m`）：

| 步驟 | 子 Process | 父 Process | 備註 |
| :---: | :--- | :--- | :--- |
| 1 | `c = [c + 1]` | | |
| 2 | `印 c` | | |
| 3 | | `c = [c - 1]` | 紅筆標註：執行中「被搶走」CPU（Interleaving） |
| 4 | | `印 c` | |

$\Rightarrow$ 亦可能產生 `44` or `66`。

### 例：（P. 4-54）

```c
void main()
{
    fork(); // 藍線標記
    fork(); // 綠線標記
    fork(); // 橘線標記
}
```

題目：How many processes are created?（包含 `main()`）

#### 解答

```mermaid
flowchart TD
    Main["main"] -->|"第 1 次 fork()"| C1["子"]
    Main -->|"第 2 次 fork()"| C2["子"]
    C1 -->|"第 2 次 fork()"| C3["子"]
    Main -->|"第 3 次 fork()"| C4["子"]
    C1 -->|"第 3 次 fork()"| C5["子"]
    C2 -->|"第 3 次 fork()"| C6["子"]
    C3 -->|"第 3 次 fork()"| C7["子"]
```

$\Rightarrow$ **8 個**

<!-- PDF Page 52 -->
> 筆記原頁標記：`P.51`

### Ex：條件式 `fork()`

```c
void main() {
    fork();
    if (fork() == 0)
    {
        fork(); // 綠線標記
        fork(); // 橘線標記
    }
}
```

#### 解答

```mermaid
flowchart TD
    Main["main"] -->|"第 1 個 fork()"| C1["子"]
    Main -->|"if (fork() == 0)"| R1["子 (== 0)"]
    C1 -->|"if (fork() == 0)"| R2["子 (== 0)"]
    R1 -->|"第 1 個 fork() (綠)"| G1["子"]
    R2 -->|"第 1 個 fork() (綠)"| G2["子"]
    R1 -->|"第 2 個 fork() (橘)"| O1["子"]
    G1 -->|"第 2 個 fork() (橘)"| O2["子"]
    R2 -->|"第 2 個 fork() (橘)"| O3["子"]
    G2 -->|"第 2 個 fork() (橘)"| O4["子"]
```

$\Rightarrow$ **10 個**（含 `main`、第 1 個 `子`、`== 0` 的 2 個紅字 `子`、2 個綠字 `子`、4 個橘字 `子`）

### Ex：（交大）迴圈與條件式 `fork()`

```c
void main() {
    for (i = 0; i < 3; i++)
    {
        if (fork() == 0)
        {
            fork(); // 藍線標記
            fork(); // 橘線標記
            fork(); // 黑線標記
        }
    }
}
```

#### 解答

1. **Part 1（$i = 0$，第 1 回合）**：
   `main` 執行 `if (fork() == 0)` 產生 1 個子 process 進入 `if` 區塊，區塊內連續執行 3 次 `fork()`，該子 process 衍生出共 $8$ 個 processes，加上原 `main` 共計 $9$ 個 processes。

```mermaid
flowchart TD
    Main["main"] -->|"if (fork() == 0)"| R1["子 (== 0)"]
    R1 -->|"第 1 個 fork() (綠)"| G1["子"]
    R1 -->|"第 2 個 fork() (橘)"| O1["子"]
    G1 -->|"第 2 個 fork() (橘)"| O2["子"]
    R1 -->|"第 3 個 fork() (黑)"| B1["子"]
    G1 -->|"第 3 個 fork() (黑)"| B2["子"]
    O1 -->|"第 3 個 fork() (黑)"| B3["子"]
    O2 -->|"第 3 個 fork() (黑)"| B4["子"]
```

   - 樹狀展開共得：$1 + 8 = 9\text{ 個}$

2. **Part 2（$i = 1$，第 2 回合）**：
   - 當 Pass 1 的 9 個 processes（皆視為此回合的 `main`），各生出 $8$ 個子 processes：
   - $9 \times 8 = 72\text{ 個}$

3. **Part 3（$i = 2$，第 3 回合）**：
   - 目前共有 $72 + 9 = 81$ 個 processes，各再衍生 $8$ 個：
   - $81 \times 8 = 648\text{ 個}$

4. **累計總數**：
   $$\therefore \text{累計} = 9 + 72 + 648 = 729\text{ 個}$$

<!-- PDF Page 53 -->
> 筆記原頁標記：`P.52`

## Context Switching

### （一）Def

> [!IMPORTANT]
> **當 CPU 欲從執行中的 process 切換給另一個 process 執行時，kernel 必須保存執行中的 process 之狀態資訊（即 save its P.C., CPU registers, stack, etc. into its PCB）且也要載入另一個 process 之狀態資訊（即 restore its P.C., CPU registers value, etc. from its PCB），此一工作稱之。**

- 側邊補充（PCB 狀態資訊對照）：
  - ① CPU registers
  - ③ process state
  - ④ memory-management information

### （二）如何降低 Context Switching 負擔

- **［法一］：多加利用 Registers（if 數量夠多）**
  - **作法**：讓每一個 process 有各自的 registers set，如此一來，CPU 在不同 process 間切換時，kernel 只需切換 "registers set pointer"，將 pointer 指向另一個 registers set，即完成 context switching（不須 memory store、restore 之動作）。
- **［法二］：使用 multithreading 技術（P. 82）**
- **［法三］（折衷）：讓 system process 與 user process 有各自的 registers set**
  - $\therefore$ 兩者的切換，只須更改 registers set pointer 即可（system / user 自己對自己仍用 memory）。

## Dispatcher（分派器）

### （一）Def

此一模組是將 CPU 授權給經由 CPU scheduler 所挑出之 process，主要工作有三項：

1. Context switching
2. Change mode to usermode（側邊時間標記：`1h 56m`）
3. Jump to execution entry of that users process.

> [!IMPORTANT]
> （P. 111）上述這三個工作之時間和稱為 **"Dispatch latency"（分派延遲）**（P. 81）$\hookrightarrow$ real time。

<!-- PDF Page 54 -->
> 筆記原頁標記：`P.53`

> [!NOTE]
> `Dispatch latency` 愈短愈好，可讓 process 即早取得 CPU（開工）。

（側邊標記：`⑦`）

## 評估 Scheduling Performance 之 5 個 Criteria

1. **CPU utilization** $\uparrow$（愈高愈好）
2. **Throughput** $\uparrow$（愈高愈好）
3. **Waiting time** $\downarrow$（愈低愈好）
4. **Turnaround time** $\downarrow$（愈低愈好）
5. **Response time** $\downarrow$（愈低愈好）

分述如下：

### 1. CPU 利用率（CPU Utilization）

`In real system: 40% ~ 90%`

- **Def**：CPU 用在 process execution 之 time。
- 補充關係式：
  $$\text{CPU total time} = \text{process exec. time} + \text{context switching} + \text{idle time}, \dots$$

### 2. 產能（Throughput）

- **Def**：單位時間內完成的 Jobs 數目（the numbers of processes）。

### 3. 等待時間（Waiting Time）

- **Def**：process 待在 ready Queue 中等待取得 CPU 之等待時間總和。
- **例**：

| 時間點 | $0$ | $10$ | $15$ | $23$ | $30$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **事件** | 進 ready Queue | 取得 CPU（執行中） | 放 CPU（`...`） | 再取得 CPU（執行） | 完成 |

$$\therefore \text{its waiting time} = (10 - 0) + (23 - 15) = 18$$

### 4. 完成時間（Turnaround Time）

- **Def**：自 process 進入 system 到 process 完成工作的這一段時間值，稱之。（進入可能是 blocked, ready, running）

<!-- PDF Page 55 -->
> 筆記原頁標記：`P.54`

- **例**：以上例而言：
  $$\text{turnaround time} = (30 - 0) = 30$$

### 5. 回應時間（Response Time）

- **Def**：自 user command 交付給 system，到系統產生出第一個回應的時間。（不表工作做完 $\rightarrow$ time sharing）
- **Note**：**在 Time-sharing sys.、user-interactive application 中非常強調**（紅筆標註）。

## CPU Scheduling 法則介紹

1. FIFO（or FCFS）
2. SJF
3. SRTF（SRJF、SRTN）
4. Priority
5. RR
6. Multilevel Queues
7. Multilevel Feedback Queues

## FIFO（First-In, First-Out / FCFS）

### （一）Def

最早到達（即 Arrival Time 最小）的 process，優先取得 CPU。

### （二）例（P. 4-19）

| Process | CPU Burst Time |
| :---: | :---: |
| `P1` | `24` |
| `P2` | `3` |
| `P3` | `3` |

到達時間皆為 `0`，到達順序：`P1, P2, P3`，畫出 Gantt chart，求：
1. Avg. waiting time
2. Avg. turnaround time

<!-- PDF Page 56 -->
> 筆記原頁標記：`P.55`

#### 解答

**Gantt Chart**：

| 排程區間 | $0 \sim 24$ | $24 \sim 27$ | $27 \sim 30$ |
| :--- | :---: | :---: | :---: |
| **執行 Process** | `P1` | `P2` | `P3` |

1. $\text{Avg. waiting time} = [(0 - 0) + (24 - 0) + (27 - 0)] / 3 = 17$
2. $\text{Avg. turnaround time} = [(24 - 0) + (27 - 0) + (30 - 0)] / 3 = 27$

### （三）分析

1. 簡單，易製作。
2. **排班效能最差**（i.e., Avg. waiting time 最長 or Avg. turnaround time 最長）。
   - 側邊藍筆註記：分析效能「只看這 2 個」（waiting time 與 turnaround time）。
3. **會有 Convoy Effect（護衛效應）**：
   - **Def**：許多 processes 均在等待一個需要很長的 CPU time 才可完工的 process 完成工作，才有機會取得 CPU，如此會造成**平均等待時間**大幅增加之不良效應。
4. 公平的。
5. No starvation。
6. Non-preemptive（不可插隊的）。

## Starvation（飢餓現象）

### （一）Def

Process 因為長期無法取得完工所需的各式資源，以致於它遲遲無法完成工作，本身形成 **"indefinite blocking"（不明確的）** 之現象。通常在不公平（① 優先權）環境，有可能發生，若再加上 ② preemptive 機制，則更容易發生。

### （二）解法：利用 "Aging" 技術

- **Def**：隨著 process 待在系統的時間增加，我們也逐漸調高它的優先權值，經過有限的時間，此 process 之優先權值會變最大 $\therefore$ 可取……（下接第 57 頁）

<!-- PDF Page 57 -->

得資源完成工作。

> [!NOTE]
> `soft real-time sys.` 中不採用「Aging」（參考 `P.61`）。

## Non-preemptive 與 preemptive 排班法則 [白話文版]

### I. Non-preemptive

#### (一) Def

**除非 running Process 自願釋放 cpu（例：完成工作、wait for I/O-complete or some event occurs），其它 process 才有機會取得 cpu，否則大家必須 waiting，不可逕自搶奪。**

#### (二) 優、缺點

- **優點**：
  - `race condition` 不會發生
  1. **process 之完工時間較可以預期**（不會被插隊）
  2. **`context switching` 次數相對較少**
- **缺點**：
  1. **平均 waiting / turnaround time 通常較長**（`∵ Convoy effect`，參考 `P.55`）
  2. **不適用於 real-time system、Time-sharing sys.**（`Time-sharing sys.` 適用 `RR`）

### II. Preemptive

#### (一) Def

**執行中的 process 有可能（被迫）放棄 cpu，將 cpu 切給另一個 process 使用（e.g. Time-out、高優先權 process 插隊、Interrupt 發生，etc.）。**

```mermaid
flowchart LR
    R["running"] --> RD["ready"]
```

#### (二) 優、缺點與上述相反

### [另一角度]

**從「cpu 排班決策發生的時機點」來區分 preemptive or Non-preemptive。**

<!-- PDF Page 58 -->

下列四個時機點：

```mermaid
flowchart LR
    R1["Running (從 Running Exit)"] -->|"① 自願 (wait for I/O-complete / event occurs)"| B1["Blocked"]
    R2["Running"] -->|"② 被迫 (Time-out / interrupt)"| RD2["Ready"]
    B3["Blocked"] -->|"③ 對別人造成被迫效果：高優先權 (I/O-complete, event occurs)"| RD3["Ready"]
    R4["Running (從 Running Exit)"] -->|"④ 自願 (完成工作)"| E4["Exit"]
    SR["suspended / ready"] -->|"SWAPIN (原因出在 priority)"| RD4["Ready"]
    N["New (原因出在 priority)"] --> RD5["Ready"]
```

1. **①（自願）** `Running → Blocked`：`e.g. wait for I/O-complete / event occurs`
2. **②（被迫）** `Running → Ready`：`e.g. Time-out (interrupt)`
3. **③（對別人造成被迫效果）** `Blocked → Ready`（高優先權）：`e.g. I/O-complete, event occurs`
4. **④（自願）** `Running → Exit`：`e.g. 完成工作`
   - 註記：綠色圓圈標記代表「從 `Running` Exit」。

> [!IMPORTANT]
> - **若排班決策只會發生在 ①、④ cases（不會包含 ② 或 ③），則為 Non-preemptive（cooperative）法則，否則即為 preemptive。**
> - **Note：凡是有包含 `XXX → Ready` 者，即為 preemptive。**
>   - `e.g.` 加上：
>     - `suspended / ready → Ready`（經由 `SWAPIN`，原因出在 priority）
>     - `New → Ready`（原因出在 priority）

## SJF (Shortest Job First)

> 筆記日期標註：`7/17`（頁首日期 `101 : 7 : 17`）

### (一) Def

具有最小的 `cpu Burst time` 之 process，優先取得 cpu。

### (二) 例

| Process | cpu time |
| :---: | :---: |
| $P_1$ | 6 |
| $P_2$ | 8 |
| $P_3$ | 7 |
| $P_4$ | 3 |

- 到達時間皆為 0
- 採 SJF，求 `Avg. waiting time`。

<!-- PDF Page 59 -->

#### `<Ans>`

排程甘特圖（Gantt Chart）：

| Process | $P_4$ | $P_1$ | $P_3$ | $P_2$ |
| :--- | :---: | :---: | :---: | :---: |
| **時間區間** | 0 – 3 | 3 – 9 | 9 – 16 | 16 – 24 |

$$\therefore \text{A.W.T} = \frac{(0 - 0) + (3 - 0) + (9 - 0) + (16 - 0)}{4} = 7$$

### (三) 特性

1. **排班效能最佳（optimal），即 Avg. waiting / turnaround time 最小**，說明：

   | 排班順序 | 第一段（0 起） | 第二段 |
   | :--- | :---: | :---: |
   | **原順序** | `Long Job` | `short Job` |
   | **SJF 調整後** | `short Job` | `Long Job` |

   **`short Job` 所減少之 waiting time 必定會 $\ge$ `Long Job` 所增加的 waiting time。$\therefore$ 由此可知，it's optimal。**
2. **不公平（偏好 short Job）**
3. **會有 starvation**
4. **Non-preemptive**
   - （SJF 可分為 Non-preemptive 及 preemptive 兩種，preemptive SJF 另取名為 **SRTF**）
5. **SJF 不適合用於 short-term scheduler**（因為執行頻率太高，所以很難在極短的時間間隔內精算出 process 之 `Next cpu burst time` $\therefore$ 不適合；所有 process 之 `cpu burst time` 是根據上一次或片段預估的，因 long-term 執行頻率較長，才較可預估），相反地，**long-term scheduler 較為合適**。
   - $\Rightarrow \therefore$ 實際上難實現，可能並非是 optimal。

## 如何預估 process 之 Next cpu burst time

### (一) 公式

- `[恐]`：「加權平均指數」預估公式
- `[Modern 版]`：稱「Aging」公式

<!-- PDF Page 60 -->

$$\tau_{n+1} = \alpha \cdot t_n + (1 - \alpha) \cdot \tau_n$$

- $\alpha$：加權值，$0 \le \alpha \le 1$
- 時序：
  - $t_n$：上次**實際**的 `cpu burst time`
  - $\tau_n$：上次**預估**值
  - $\tau_{n+1}$：本次**預估**值

### (二) 例

$\alpha = \frac{1}{2}$，給予 `cpu burst time` 一連串實際值：30, 50, 40, 30, 20，求下次 `cpu burst time` 預估值？

#### `<Ans>`

$\alpha = \frac{1}{2}$

| 時序 | $t_0$ | $t_1$ | $t_2$ | $t_3$ | $t_4$ | 下次 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **實際值** | 30 | 50 | 40 | 30 | 20 | |
| **預估值** | 30 | 30 | 40 | 40 | 35 | |
| **對應符號** | $\tau_0 = t_0$ | $\tau_1$ | $\tau_2$ | $\tau_3$ | $\tau_4$ | $\tau_5$ |

計算步驟（每一項由前一步的 $(t_k, \tau_k)$ 推算 $\tau_{k+1}$）：

$$\tau_1 = \frac{1}{2} t_0 + \frac{1}{2} \tau_0 = \frac{1}{2} \cdot 30 + \frac{1}{2} \cdot 30 = 30$$

$$\tau_2 = \frac{1}{2} t_1 + \frac{1}{2} \tau_1 = \frac{1}{2} \cdot 50 + \frac{1}{2} \cdot 30 = 40$$

$$\vdots$$

$$\tau_5 = \frac{1}{2} t_4 + \frac{1}{2} \tau_4 = \frac{1}{2} \cdot 20 + \frac{1}{2} \cdot 35 = \frac{55}{2} = \underline{27.5}$$

### (三) 意義

例：$\alpha = \frac{1}{2}$

$$\begin{aligned}
\tau_1 &= \frac{1}{2} t_0 + \frac{1}{2} \tau_0 \\
\tau_2 &= \frac{1}{2} \cdot t_1 + \frac{1}{2} \underline{\tau_1} \\
&= \frac{1}{2} t_1 + \frac{1}{2} \left[\frac{1}{2} t_0 + \frac{1}{2} \tau_0\right] \\
&= \frac{1}{2} \cdot t_1 + \frac{1}{4} \cdot t_0 + \frac{1}{4} \tau_0 \\
\tau_3 &= \frac{1}{2} \cdot t_2 + \frac{1}{2} \underline{\tau_2} \\
&= \frac{1}{2} t_2 + \frac{1}{2} \left[\frac{1}{2} \cdot t_1 + \frac{1}{4} \cdot t_0 + \frac{1}{4} \tau_0\right] \\
&= \underline{\frac{1}{2} t_2 + \frac{1}{4} t_1 + \frac{1}{8} t_0 + \frac{1}{8} \tau_0} \quad \text{（歷史越久，權值愈小）}
\end{aligned}$$

$$\tau_{n+1} = \alpha \cdot (t_n) + (1 - \alpha) \cdot (\tau_n)$$

- $t_n$：`the recent cpu time`
- $\tau_n$：`「the history」cpu burst time`

<!-- PDF Page 61 -->

- 若 $\alpha = 1$，代表預估值**只包含 `the recent cpu time`，但忽略 / 丟棄 `the history cpu time info.`**
- 若 $\alpha = 0$，則丟棄「`the recent cpu time`」，**完全以 `history` 組成爲主。**

## SJRF (or SRTF or SRTN)

`Shortest Remaining-Time Job First (Next)`

### (一) Def

即「**Preemptive SJF**」法則，即**剩餘時間最短優先**，例：若新到達的 process 之 `cpu time` 比目前執行中的 process 的剩餘 `cpu burst time` 還要小，則**新的 process 可以插隊執行**。

### (二) 例

| Process | 到達時間 | cpu burst time |
| :---: | :---: | :---: |
| $P_1$ | 0 | 8 |
| $P_2$ | 1 | 4 |
| $P_3$ | 2 | 9 |
| $P_4$ | 3 | 5 |

求 `Avg. waiting time`，針對：① SRTF ② SJF ③ FIFO。

#### `<Ans>`

#### ① SRTF

| Process | $P_1$ | $P_2$ | $P_2$（檢查 $P_3$） | $P_2$（檢查 $P_4$） | $P_4$ | $P_1$ | $P_3$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **時間區間** | 0 – 1 | 1 – 2 | 2 – 3 | 3 – 5 | 5 – 10 | 10 – 17 | 17 – 26 |
| **狀態追蹤** | $t=1$ 時 $P_1$ 剩 7，$P_2$ 插隊 | $t=2$ 時 $P_2$ 剩 3 | $t=3$ 時 $P_2$ 剩 2 | $P_2$ 執行完畢 | | | 總時間 $26$（應與 $8+4+9+5$ 同） |

$$\therefore \text{A.W.T} = \frac{[(0 - 0) + (10 - 1)]_{P_1} + (1 - 1)_{P_2} + (17 - 2)_{P_3} + (5 - 3)_{P_4}}{4} = \frac{26}{4} = \underline{6.5}$$

<!-- PDF Page 62 -->

#### ② SJF

| Process | $P_1$ | $P_2$ | $P_4$ | $P_3$ |
| :--- | :---: | :---: | :---: | :---: |
| **時間區間** | 0 – 8 | 8 – 12 | 12 – 17 | 17 – 26 |

$$\therefore \text{A.W.T} = \frac{(0 - 0)_{P_1} + (8 - 1)_{P_2} + (17 - 2)_{P_3} + (12 - 3)_{P_4}}{4} = \frac{31}{4} = \underline{7.75}$$

#### ③ FIFO

| Process | $P_1$ | $P_2$ | $P_3$ | $P_4$ |
| :--- | :---: | :---: | :---: | :---: |
| **時間區間** | 0 – 8 | 8 – 12 | 12 – 21 | 21 – 26 |

$$\therefore \text{A.W.T} = \frac{(0 - 0) + (8 - 1) + (12 - 2) + (21 - 3)}{4} = \frac{35}{4} = \underline{8.75}$$

### (三) 特性

1. **與 SJF 相比，SRTF 具有較小的 Avg. waiting & turnaround time，但相對付出較多的 `context switching` 代價**
2. **不公平**
3. **有 starvation**
4. **Preemptive**

## Priority (優先權) scheduling Algo.

### (一) Def

**具有 Highest-Priority 之 process，優先取得 cpu，若權值相同，則以 FIFO 爲準。**

- 側邊機制與策略註記：
  - `mechanism`：`How`
  - `policy`：參數、權值

### (二) 例 1

| Process | cpu time | Priority number |
| :---: | :---: | :---: |
| $P_1$ | 10 | 3（同權值，依 FIFO） |
| $P_2$ | 1 | 1 |
| $P_3$ | 2 | 3（同權值，依 FIFO） |
| $P_4$ | 1 | 4 |
| $P_5$ | 5 | 2 |

- 到達時間皆為 0
- 順序 $P_1 \sim P_5$

<!-- PDF Page 63 -->

**Non-preemptive priority 法且「the smaller priority number implies the higher priority.」，求 `Avg. waiting time`。**

#### `<Ans>`

- 依序進入 Ready Queue：

| Process | $P_2$ | $P_5$ | $P_1$ | $P_3$ | $P_4$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **時間區間** | 0 – 1 | 1 – 6 | 6 – 16 | 16 – 18 | 18 – 19 |

$$\therefore \text{A.W.T} = \frac{(0 - 0) + (1 - 0) + (6 - 0) + (16 - 0) + (18 - 0)}{5} = \frac{41}{5} = \underline{8.2}$$

### 例 2

| Process | 到達時間 | cpu time | Priority number |
| :---: | :---: | :---: | :---: |
| $P_1$ | 0 | 10 | 4 |
| $P_2$ | 2 | 1 | 3 |
| $P_3$ | 3 | 2 | 2 |
| $P_4$ | 5 | 1 | 1 |
| $P_5$ | 6 | 5 | 3 |

- 採 **preemptive priority 法則**

#### `<Ans>`

| Process | $P_1$ | $P_2$ | $P_3$ | $P_4$ | $P_5$ | $P_1$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **時間區間** | 0 – 2 | 2 – 3 | 3 – 5 | 5 – 6 | 6 – 11 | 11 – 19 |
| **狀態追蹤** | $t=2$ 時 $P_1$ 剩 8 | | | | | |

$$\therefore \text{A.W.T} = \frac{[(0 - 0) + (11 - 2)]_{P_1} + (2 - 2)_{P_2} + (3 - 3)_{P_3} + (5 - 5)_{P_4} + (6 - 6)_{P_5}}{5} = \frac{9}{5}$$

### (三) 特性

1. **是一個具參數化的法則，即給予不同的 priority 高低之定義，就可產生不同的排班行爲。**

   例：

   | 優先權定義 | 衍生法則 | 推論 |
   | :--- | :---: | :--- |
   | (1) `Arrival time` 愈小，優先權愈高 | **FIFO** | $\therefore \text{FIFO} \subseteq \text{priority}$ |

<!-- PDF Page 64 -->

   | 優先權定義 | 衍生法則 | 推論 |
   | :--- | :---: | :--- |
   | (2) `cpu burst time` 愈小，優先權高 | **SJF** | $\therefore \text{SJF} \subseteq \text{priority}$ |

   **同理 $\text{SRTF} \subseteq \text{priority}$**

2. **不公平**
3. **有 starvation**（右側註記：`P.11 soft real-time.`）
4. **可分爲 Non-preemptive 及 preemptive**

## RR (Round-Robin 輪迴) 法則

> 英文補充：`is similar to FCFS, but preemptive is added to switch between processes`

### (一) Def

**`Time-sharing system` 採用，OS 會規定一個 `cpu time Quantum (or slice)`，當 process 取得 cpu 後，若未能在此 Quantum 內完成工作，則 Timer 會發出「Time-out」interrupt 通知 OS，OS 則強制此 process 放掉 cpu（回 Ready Queue），給其它 process 使用，而此 process 則等下一輪再取 cpu 執行，此外，每一輪中之 processes 是以 FIFO 順序取 cpu。**

### (二) 例 1

| Process | cpu time |
| :---: | :---: |
| $P_1$ | 10 |
| $P_2$ | 2 |
| $P_3$ | 5 |
| $P_4$ | 7 |

- 到達時間皆爲 0
- 順序 $P_1 \sim P_4$
- 採 **RR（Quantum = 4）**
- 求 `Avg. waiting time`

#### 排程甘特圖

| Process | $P_1$ | $P_2$ | $P_3$ | $P_4$ | $P_1$ | $P_3$ | $P_4$ | $P_1$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **時間區間** | 0 – 4 | 4 – 6 | 6 – 10 | 10 – 14 | 14 – 18 | 18 – 19 | 19 – 22 | 22 – 24 |
| **剩餘時間** | $P_1$ 剩 6 | | $P_3$ 剩 1 | $P_4$ 剩 3 | $P_1$ 剩 2 | | | |

$$\therefore \text{A.W.T} = \frac{[(0 - 0) + (14 - 4) + (22 - 18)]_{P_1} + (4 - 0)_{P_2} + [(6 - 0) + (18 - 10)]_{P_3} + [(10 - 0) + (19 - 14)]_{P_4}}{4} = \frac{47}{4}$$

<!-- PDF Page 65 -->

### 題目類型分類

- **簡單**：
  1. 非 RR 法則，到達時間皆爲 0
  2. 非 RR 法則，到達時間不同
  3. RR 法則，到達時間皆爲 0（**Quantum 愈小，愈麻煩**）
- **複雜**：
  4. RR 法則，到達時間不同
  5. **行爲模式**（可搭配：① + 非 RR / 到達時間、② RR、③ $\cdots$）

### 例 2（類型 ④）

| Process | 到達時間 | cpu time |
| :---: | :---: | :---: |
| $P_1$ | 0 | 8 |
| $P_2$ | 2 | 4 |
| $P_3$ | 5 | 9 |
| $P_4$ | 8 | 5 |

- 採 **RR（Quantum = 3）**
- 求 `Avg. waiting time`

#### `<Ans>`

排程甘特圖：

| Process | $P_1$ | $P_2$ | $P_1$ | $P_3$ | $P_2$ | $P_4$ | $P_1$ | $P_3$ | $P_4$ | $P_3$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **時間區間** | 0 – 3 | 3 – 6 | 6 – 9 | 9 – 12 | 12 – 13 | 13 – 16 | 16 – 18 | 18 – 21 | 21 – 23 | 23 – 26 |
| **狀態追蹤** | $P_1$ 剩 5（$P_1$ 回 Ready Queue） | $P_2$ 剩 1 | $P_1$ 剩 2 | | | | | | | |

Ready Queue 追蹤表（`進入 Ready Queue 的時間`）：

| 進入時間 | 0 | 2 | 3 | 5 | 6 | 8 | 9 | 12 | 16 | 21 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Process** | $P_1$ | $P_2$ | $P_1$ | $P_3$ | $P_2$ | $P_4$ | $P_1$ | $P_3$ | $P_4$ | $P_3$ |

$$\therefore \text{A.W.T} = \frac{[(0 - 0) + (6 - 3) + (16 - 9)]_{P_1} + [(3 - 2) + (12 - 6)]_{P_2} + [(9 - 5) + (18 - 12) + (23 - 21)]_{P_3} + [(13 - 8) + (21 - 16)]_{P_4}}{4} = \frac{39}{4}$$

<!-- PDF Page 66 -->

### 爭議性（頁首標記：`下`）

| Process | cpu time | 到達時間 |
| :---: | :---: | :---: |
| $P_1$ | 8 | 0 |
| $P_2$ | 4 | 2 |
| $P_3$ | 5 | 4 |

- 採 **RR（Quantum = 2）**

則在 $t = 2$ 時產生排班順序爭議（$P_1$ Time-out 與 $P_2$ 到達同時發生）：

- 爭議點：

| 時間區間 | 0 – 2 | 2 – 4 |
| :--- | :---: | :---: |
| **情況** | $P_1$ | `?` |

- Ready Queue 同時進入情況：

| 進入時間 | 2 | 2 |
| :---: | :---: | :---: |
| **Process** | $P_1$ | $P_2$ |

（$P_1$、$P_2$ 同時進入 Ready Q）

- 兩種可能做法：
  1. `0 – 2: P1` $\mid$ `2 – ...: P2`（對應 `more fair`）
  2. `or` `0 – 2: P1` $\mid$ `2 – ...: P1`（對應 `減少 context switching`）

### 例（P.4-115）

> 右側鉛筆註記：`8m`

| Process | 到達時間 | 行爲模式 |
| :---: | :---: | :--- |
| $P_a$ | 0 | $5\text{ cpu} + 5\text{ I/O} + 4\text{ cpu}$ |
| $P_b$ | 3 | $6\text{ cpu}$ |
| $P_c$ | 4 | $3\text{ cpu} + 2\text{ I/O} + 2\text{ cpu} + 4\text{ I/O} + 3\text{ cpu}$ |

- 採 **RR（Quantum = 4）**，**假設新到 process 排在 Time-out 之前**

#### `<Ans>`

排程甘特圖：

| Process | $P_a$ | $P_b$ | $P_c$ | $P_a$ | $P_b$ | $P_c$ | idle | $P_a$ | $P_c$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **時間區間** | 0 – 4 | 4 – 8 | 8 – 11 | 11 – 12 | 12 – 14 | 14 – 16 | 16 – 17 | 17 – 21 | 21 – 24 |
| **備註** | | | $t=11$ 完成 cpu，去做 I/O | $t=12$ 完成 cpu，去做 I/O | | 本段使用 2 cpu | | 本段使用 4 cpu | 本段使用 3 cpu |

Ready Queue 追蹤表（`進入 Time`）：

| 進入 Time | 0 | 3 | 4 | 4 | 8 | 13 | 17 | 20 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Ready Q** | $P_a$ | $P_b$ | $P_c$ | $P_a$ | $P_b$ | $P_c$ | $P_a$ | $P_c$ |

- 註記：$13$ 時 $P_c$ 回來。

`I/O (wait queue)` 追蹤表（`I/O 完成時間` $\rightarrow$ `再進入 Ready Queue 時間`）：

| I/O 完成時間 | $11 + 2 = 13$ | $12 + 5 = 17$ | $16 + 4 = 20$ |
| :---: | :---: | :---: | :---: |
| **Process** | $P_c$ | $P_a$ | $P_c$ |

<!-- PDF Page 67 -->

### 例（P.4-111 80）

> 旁註：`也很機車！`、`33m`

- **$P_a$ 的 waiting time =**
  （有 2 派，✓ 待在 Ready Queue 的 waiting time 片段和）
  $$(0 - 0) + (11 - 4) + (17 - 17) = 7$$
  （$12 \sim 17$ 是在等 I/O）
- **$P_b$ 的 waiting time =**
  $$(4 - 3) + (12 - 8) = 5$$
- **$P_c$ 的 waiting time =**
  $$(8 - 4) + (14 - 13) + (21 - 20) = 6$$

> 《進考場如遇到 最後再算》

### (三) 特性

1. **Time-sharing sys. 使用**
2. **公平的**
3. **No starvation**
4. **Preemptive**
5. **也是可參數化的法則**（旁註：`P.31`）
   - `mechanism`：`RR`（`How`）
   - `Policy`：`Quantum`（參數）
6. **★ RR 排班效能取決於 `time Quantum` 大小之制定**

   例：

   | Quantum | 衍生法則 | 說明 |
   | :--- | :---: | :--- |
   | `(1)` $\infty$ | **FIFO**（$\therefore \text{FIFO} \subseteq \text{RR}$） | RR 會變成 FIFO，則排班效能最差 |
   | `(2)` 極小值 | （無） | 則 `context switching` 太頻繁，$\therefore \text{cpu utilization} \doteqdot 0$ |

   - **通常，「若 Quantum 值可讓 80% 的 process 在 Quantum 內完工」，則效能較佳。**

<!-- PDF Page 68 -->

## Multilevel Queues（多層佇列）

### (一) Def

1. 將原本單一條 ready queue 分成許多不同優先權等級的 ready queues。
2. Queue 與 Queue 之間排班法則。
3. 每個 Queue 也須有自己的排班法則。
4. **不允許 process 在不同的 queue 間移動**（`permanently` $\rightarrow$ 永遠在那條 Queue 中）。

#### 圖示與架構

```mermaid
flowchart LR
    subgraph Queues["Ready Queues（依優先權由高至低排列）"]
        direction TB
        Q1["高優先權：Q1 (RR = 2) | P1, P4, P1, P5"]
        Q2["中優先權：Q2 (RR = 10) | P3"]
        Q3["低優先權：Q3 (FIFO) | P2"]
        Q1 -->|"順序"| Q2 -->|"順序"| Q3
    end
    Q1 -->|"1. P1, P4, P1, ..."| CPU["CPU"]
    Q2 -->|"2. P3, ..."| CPU
    Q3 -->|"3. P2"| CPU
```

> [!NOTE]
> 原圖筆記補充（時間標記 `57m`）：
> - 在 $Q_1$ 中，$P_1$ 執行 $2$ 單位時間後因 **Time-out** 重新排回 $Q_1$ 尾端（位於 $P_4$ 之後，$P_1$ 總計需要 $4$ 單位時間）；待高優先權佇列 $Q_1$ 清空後，才依序執行中優先權 $Q_2$（$P_3$）與低優先權 $Q_3$（$P_2$）。
> - **Queue 之間通常採 Preemptive priority 法則**。

### (二) 特性

> [!NOTE]
> 補充說明：可用不同 quantum size 滿足不同需求。

1. **可參數化之項目眾多** $\therefore$ **增強排班系統設計，及效能調整之 Flexibility（彈性度）**。
   - 例：
     - (i) Queue 之數目
     - (ii) Queue 之間的排班法則
     - (iii) 每個 Queue 之法則
     - (iv) process 放入哪個 Queue 之準則
2. **不公平**
3. **Preemptive**
4. **易 starvation**

<!-- PDF Page 69 -->

> [!NOTE]
> 原筆記頁首標記：`No. 9`、`Date: 101:7:20`。

## Multilevel Feedback Queues

### (一) Def

類似 Multilevel Queues，差別在於：**允許 process 在不同佇列之間移動，可防止 starvation**。

- 例：採類似 **「Aging」** 技術：每隔一段時間將 process 上移到上一層 Queue；此外，也可混搭「**降級**」之作法。

#### 例題與架構圖

```mermaid
flowchart LR
    subgraph MFQ["Multilevel Feedback Queues"]
        direction TB
        Q1["高優先權：Q1 (RR = 2) ← time quantum 小"]
        Q2["中優先權：Q2 (RR = 4)"]
        Q3["低優先權：Q3 (RR = 10)"]
        Q1 -->|"未完成下放"| Q2 -->|"未完成下放"| Q3
    end
    Q1 --> CPU["CPU"]
    Q2 --> CPU
    Q3 --> CPU
```

一開始，Process 到達後皆置入 $Q_1$，若未能在 $Q_1$ 之 Queue 內完成，則 process 下放到 $Q_2$，依此類推。

- 題目條件：
  - **到達時間皆為 $0$**
  - **順序為 $P_1 \sim P_4$**
  - **畫出 Gantt chart**

| Process | CPU time（初始） | 在 $Q_1$ ($RR=2$) 執行後剩餘 | 在 $Q_2$ ($RR=4$) 執行後剩餘 | 在 $Q_3$ ($RR=10$) 執行 |
| :--- | :--- | :--- | :--- | :--- |
| $P_1$ | $10$ | $8$（下放 $Q_2$） | $4$（下放 $Q_3$） | $0$（完成） |
| $P_2$ | $3$ | $1$（下放 $Q_2$） | $0$（完成） | － |
| $P_3$ | $1$ | $0$（完成） | － | － |
| $P_4$ | $5$ | $3$（下放 $Q_2$） | $0$（完成） | － |

#### \<Ans\> Gantt Chart

| 區間 | $0 \sim 2$ | $2 \sim 4$ | $4 \sim 5$ | $5 \sim 7$ | $7 \sim 11$ | $11 \sim 12$ | $12 \sim 15$ | $15 \sim 19$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Process** | $P_1$ | $P_2$ | $P_3$ | $P_4$ | $P_1$ | $P_2$ | $P_4$ | $P_1$ |
| **所在佇列與備註** | $Q_1$（後放入 $Q_2$） | $Q_1$（後放入 $Q_2$） | $Q_1$（完成） | $Q_1$（後放入 $Q_2$） | $Q_2$（執行 $4$，後放入 $Q_3$） | $Q_2$（完成） | $Q_2$（完成） | $Q_3$（完成） |

### (二) 特性

1. 可參數化項目多，Flexibility 高
2. **Preemptive**
3. **不公平**
4. **No starvation**

<!-- PDF Page 70 -->

## [補充][Stalling 版] HRRN (Highest Response-Ratio Next) 法則

### (一) Def

具有**最大的 Response-Ratio 值**之 process 優先取得 CPU。其中：

$$\text{Response-Ratio} = \frac{S + W}{S}$$

- $S$：service time（i.e., CPU burst time）
- $W$：waiting time

$$\left. \begin{array}{l} \text{service time 短} \\ \text{waiting 等愈久} \end{array} \right\} \Rightarrow \text{Response-Ratio 愈高}$$

此外，[Stalling] says it is：**公平**、**No starvation**、**Non-Preemptive**。

> [!NOTE]
> 側邊補充註記：公平 $\neq$ starvation（概念上需區分兩者）。

### (二) 例

| Process | 到達時間 | CPU time |
| :---: | :---: | :---: |
| $P_1$ | $0$ | $8$ |
| $P_2$ | $1$ | $7$ |
| $P_3$ | $2$ | $3$ |
| $P_4$ | $4$ | $5$ |

#### \<Ans\> Gantt Chart 與計算步驟

| 時間區間 | $0 \sim 8$ | $8 \sim 11$ `[1]` | $11 \sim 18$ `[2]` | $18 \sim 23$ |
| :--- | :---: | :---: | :---: | :---: |
| **Process** | $P_1$ | $P_3$ | $P_2$ | $P_4$ |

1. **`[1]`（於時間 $t = 8$ 挑選下一個 process）**：
   - $P_2$ 的 R.R. 值 $= \dfrac{S + W}{S} = \dfrac{7 + (8 - 1)}{7} = \dfrac{14}{7} = 2$
   - $P_3$ 的 R.R. 值 $= \dfrac{3 + (8 - 2)}{3} = 3$ **（$\checkmark$ 最大，優先執行）**
   - $P_4$ 的 R.R. 值 $= \dfrac{5 + (8 - 4)}{5} = \dfrac{9}{5}$

2. **`[2]`（於時間 $t = 11$ 挑選下一個 process）**：
   - $P_2$ 的 R.R. 值 $= \dfrac{S + W}{S} = \dfrac{7 + (11 - 1)}{7} = \dfrac{17}{7} = \dfrac{85}{35}$ **（$\checkmark$ 最大，優先執行）**
   - $P_4$ 的 R.R. 值 $= \dfrac{5 + (11 - 4)}{5} = \dfrac{12}{5} = \dfrac{84}{35}$

<!-- PDF Page 71 -->

## Summary

### I. Non-preemptive 法則

- **FIFO**
- **SJF**
- **Non-preemptive Priority**
- **HRRN**

### II. No starvation

- **FIFO**
- **RR**
- **Multilevel Feedback Queues**
- **HRRN**

> [!NOTE]
> **FIFO** 與 **HRRN** 同時具備「Non-preemptive」與「No starvation」兩項性質。

### III. 包含關係

Ex：下列哪個不正確？

- (A) $\text{FIFO} \subset \text{Priority}$ － 改到達時間
- (B) $\text{SJF} \subset \text{Priority}$ － 改最短時間
- (C) $\text{FIFO} \subset \text{RR}$ － $\text{RR } \infty \rightarrow \text{FIFO}$
- **(D) $\text{SJF} \subset \text{RR}$** **（$\times$ 不正確）**
- (E) $\text{RR} \subset \text{Multilevel Feedback Queues}$ － super big set

## CPU utilization 計算

### 例 1：`P.4-86 50 [恐][Ex]`（筆記標記 `40m`）

- $10$ 個 I/O-bound tasks
- $1$ 個 CPU-bound tasks
- I/O Bound Job：每隔 $1\text{ ms}$ 發出 I/O-request，且 I/O-request 會花 $10\text{ ms}$ 完成
- Context switching overhead $= 0.1\text{ ms}$
- All processes are long-running task
- **求 CPU utilization？if RR 法則 adopted.**

> [!NOTE]
> 左側補充分析（筆記標記 `1h07m`）：
> - $\hookrightarrow$ 無 idle $\leftarrow$ ready queue 隨時都有 process
> - 因 $10$ 個 I/O-bound 各花 $1\text{ ms}$ $+ 1$ 個 CPU-bound，共 $11$ 個。

<!-- PDF Page 72 -->

（續例 1，筆記標記 `45m`）

- `(1)` $\text{Quantum} = 1\text{ ms}$
- `(2)` $\text{Quantum} = 10\text{ ms}$

#### \<Ans\>

##### (1) $\text{Quantum} = 1\text{ ms}$

- **$1$ 個 I/O-bound 行為**：
  - 執行 $1\text{ ms}$ 時，Time-out 又（剛好）也發出 I/O 請求（issue an I/O operation once for every ms $\hookrightarrow$ block），接著進行 Context Switch（C.S.）花 $0.1\text{ ms}$。
  - 備註：time quantum $= 1\text{ ms}$ $\rightarrow$ `(ready)`。
  - $\therefore$ total 花 $1.1\text{ ms}$ **CPU time**。
- **$10$ 個 I/O-bound Jobs**：
  - $\therefore$ total 花 $10 \times 1.1 = 11\text{ ms}$ **CPU time**。
- **$1$ 個 CPU-bound 行為**：
  - 執行 $1\text{ ms}$ $\rightarrow$ Time out，接著 C.S. 花 $0.1\text{ ms}$。
  - $\therefore$ total 花 $1.1\text{ ms}$。

| 行為類別 | 單次 CPU 執行時間 | Context Switch (C.S.) | 觸發原因 | 總花費時間 |
| :--- | :---: | :---: | :--- | :---: |
| $1$ 個 I/O-bound | $1\text{ ms}$ | $0.1\text{ ms}$ | Time-out 且剛好發出 I/O 請求 | $1.1\text{ ms}$ |
| $1$ 個 CPU-bound | $1\text{ ms}$ | $0.1\text{ ms}$ | Time-out | $1.1\text{ ms}$ |

$$\begin{aligned} \text{CPU 的利用率} &= \frac{\text{CPU 花在 Process exec. Time}}{\text{CPU total time}} \\ &= \frac{10 \times 1\text{ ms} + 1 \times 1\text{ ms}}{11 + 1.1\text{ ms}} = \frac{11}{12.1} \times 100\% = 90.9\% \doteq 91\% \end{aligned}$$

> [!NOTE]
> 分子說明：I/O-bound 項以 `1 ms` 發出 I/O 計；CPU-bound 項以 `quantum` 計。

##### (2) $\text{Quantum} = 10\text{ ms}$

- **$1$ 個 I/O-Bound**：
  - 執行 $1\text{ ms}$ 即發出 I/O-request，等不到 Time-out（狀態由 `Running` $\rightarrow$ `Block`），接著 C.S. 花 $0.1\text{ ms}$。
  - $\therefore$ total 花 $1 + 0.1 = 1.1\text{ ms}$。
  - $\therefore$ $10$ 個 I/O-Bound 花 $10 \times 1.1 = 11\text{ ms}$。
- **$1$ 個 CPU-Bound Job**（左側補充：有影響，因 I/O bound 仍是每 $1\text{ ms}$ issue I/O operation）：
  - 執行 $10\text{ ms}$ $\rightarrow$ Time-out，接著 C.S. time 花 $0.1\text{ ms}$。
  - $\therefore$ total 花 $10 + 0.1 = 10.1\text{ ms}$。

| 行為類別 | 單次 CPU 執行時間 | Context Switch (C.S.) | 觸發原因 | 總花費時間 |
| :--- | :---: | :---: | :--- | :---: |
| $1$ 個 I/O-bound | $1\text{ ms}$ | $0.1\text{ ms}$ | 發出 I/O-request（等不到 Time-out） | $1.1\text{ ms}$ |
| $1$ 個 CPU-bound | $10\text{ ms}$ | $0.1\text{ ms}$ | Time-out | $10.1\text{ ms}$ |

$$\therefore \text{CPU 利用率} = \frac{10 \times 1\text{ ms} + 1 \times 10\text{ ms}}{11 + 10.1\text{ ms}} = \frac{20}{21.1} \times 100\% \doteq 94\%$$

> [!IMPORTANT]
> 計算準則歸納：
> - **I/O-bound**：看多久發 I/O request
> - **CPU-bound**：看 Quantum 大小

<!-- PDF Page 73 -->

### 例 2：`[Stalling]`

- Process，每個 $T$ time 發出 I/O-request
- RR 法則，Quantum $= Q$ time
- Context switching $= S$ time
- **求 CPU utilization**

#### \<Ans\>

##### (1) $S < T < Q$

在達到 Quantum $Q$ 之前，執行 $T$ time 後即發出 I/O 請求，接著進行 Context Switch 花費 $S$ time。

$$\therefore \text{CPU utilization} = \frac{T}{S + T}$$

##### (2) $S < T = Q$

執行 $T = Q$ time 後，發生「發 I/O request or Time out」，接著進行 Context Switch 花費 $S$ time。

$$\therefore \text{CPU utilization} = \frac{T}{S + T} \text{ or } \frac{Q}{S + Q}$$

##### (3) $S < Q < T$

在發出 I/O 請求（$T$）之前，先於 $Q$ time 時發生 Time out，接著進行 Context Switch 花費 $S$ time。

$$\therefore \frac{S}{Q + S}$$

> [!NOTE]
> 原筆記此處分子手寫為 $S$（即 $\frac{S}{Q+S}$）。依據 CPU utilization 定義（執行時間佔總時間之比例），與第 (4)、(5) 小題一致，正確應為 $\frac{Q}{Q + S}$。

##### (4) $S = Q < T$

執行 $Q$ time 後發生 Time out，接著進行 Context Switch 花費 $S$ time（與 $Q$ 等長）。

$$\therefore \text{CPU utilization} = \frac{Q}{Q + S} = \frac{Q}{Q + Q} = 50\%$$

##### (5) $Q \text{ nearly } 0$

幾乎剛開始執行就發生 Timeout，隨即花費 $S$ time 進行 Context Switch。

$$\therefore \text{CPU utilization} = \frac{Q}{Q + S} = \frac{0}{0 + S} = 0$$

<!-- PDF Page 74 -->

## Multiprocessors system 之排班設計考量

> [!NOTE]
> 原筆記右上角標記：`P.7`。

### (一) 架構

#### I. ASMP：Master-slave 架構

$\Rightarrow$ 類似 single-processor 作法，無啥好談。

#### II. SMP

方法：
1. **所有 Processors 共享一個 Common ready Queue**
2. **每個 Processors 有 Private ready Queue**

##### `[1]` Common Ready Queue

- **Def**：當 processor idle，就到 common ready Queue 去取 process 出來執行。
- **設計重點**：要確保共享的 **ready Queue 是互斥存取**，不會有資料錯誤（or race condition）之問題。否則可能會造成 **Process 的重複執行**或 **process ignored** 之問題（註：當大家都做 second 時會造成 process ignored）。
- **例**：

```mermaid
flowchart TD
    subgraph CRQ["Common ready Queue"]
        P1["P1"] --- P2["P2"] --- P3["P3"]
    end
    P1 --> CPU1["CPU1"]
    P1 --> CPU2["CPU2"]
```

- **無須考慮「Load Balancing」問題**。

##### `[2]` Private Ready Queue

- **eg.**：

```mermaid
flowchart TD
    subgraph CPU1_Grp["CPU1 (very busy)"]
        CPU1["CPU1"] --> Q1["Private Ready Queue：P1, P2, P3"]
    end
    subgraph CPU2_Grp["CPU2 (idle)"]
        CPU2["CPU2"] --> Q2["Private Ready Queue：空 (P5 已完成/移出)"]
    end
    subgraph CPU3_Grp["CPU3 (idle)"]
        CPU3["CPU3"] --> Q3["Private Ready Queue：空 (P6 已完成/移出)"]
    end
```

- $\therefore$ process 只會存取自己的 ready Queue，去抓工作執行。
- **設計重點**：應避免有的 CPUs very busy，有的 CPUs idle，即負載不均，that is，**「Load Balancing」是設計重點**，其中技術有：

<!-- PDF Page 75 -->

1. **「push」migration** － Top-down（老闆）
2. **「pull」migration** － bottom-up（自動自發，同事愛）

> [!NOTE]
> 原筆記右上角頁碼標記：`P.203`。

##### (1) 「push」migration（老闆）

- **Def**：A **specific task** periodically checks the load on each processor and - if it finds an **imbalance** - evenly distributes the load by **pushing** processes from overloaded to idle or less-busy processor.

##### (2) 「pull」migration（自動自發，同事愛）

- **Def**：It occurs when an idle processor **pulls** a waiting task from a busy processor.

- **此兩種可混合使用，不需互斥機制，可 in parallel**。
- 但 load balancing 會降低 processor affinity，比如 data 在某 processor's cache memory，push and pull from a processor to another 就會使此好處無效。

## Processor Affinity（喜好）

### (一) 原理

在 multiprocessors 中，一旦 process 被放在某個 processor 上執行，則在執行期間，**我們不希望 process 被換到另一個 processor 上執行**，因為 **The contents of cache memory must be invalidated（抹去）for the first processor, and the cache for the second processor must be repopulated（複製）, cost 太高**。

### (二) 兩個型式

1. **Soft affinity**：it is possible for a process to migrate between processors，企圖保持讓 a process 在同樣 processor 執行，**但不保證一定不移轉**。
2. **Hard affinity**：provides a system calls that

<!-- PDF Page 76 -->

support it. Allowing a process to specify that it is **not** to migrate to other processors.
- 例：Linux 是指定**不要**移轉到哪些 processors。

## Real-time system 之排班設計考量

> [!NOTE]
> 原筆記右上角標記：`P.768`。

### I. Hard real-time system

架構：
1. **schedulable 與否？（可排程化）**
   - 即 CPU 是否負荷得了？
2. 在 schedulable 情形下，再來考慮是否 **meet real-time event 之 deadline？（期限）**
   - 排班法則：
     1. **Rate-Monotonic 法則**
     2. **EDF 法則**

## Schedulable 公式

### (一) Def

若

$$\sum_{i=1}^{n} \frac{C_i}{P_i} \le 1$$

成立，則 **schedulable**，否則 **Non-schedulable**。

- where：
  - $n = \text{real-time event 個數}$
  - $C_i$：$\text{Event}_i$ 所需的 **CPU burst time**（側邊舉例：裝 milk 時間）
  - $P_i$：$\text{Event}_i$ 發生的週期（**Period time**）（側邊舉例：每隔 $10\text{ s}$ 裝 milk）

- 週期示意與比例意義：
  - 每次「到達」時需執行長度為 $C_i$ 的 CPU burst，並在「再到達」（間隔 $P_i$）之前完成。
  - $\dfrac{C_i}{P_i} = \text{Event}_i$ 所佔用 **CPU time 之比例（CPU 產能）**。
  - 若總和 $> 1$，則**無法排班**。

### (二) 例

有 $4$ 個 real-time event 發生週期分別是 $100\text{ ms}$，$200\text{ ms}$，$100\text{ ms}$，$1\text{ sec}$，其所需 CPU burst time 分別是 $3\text{ ms}$，$100\text{ ms}$，$15\text{ ms}$ 及 $X\text{ ms}$，在 schedulable 要求下，$X$ 不得超過 $? \text{ ms}$

<!-- PDF Page 77 -->

#### \<Ans\>

$$\frac{30}{100} + \frac{100}{200} + \frac{15}{100} + \frac{X}{1000} \le 1$$

$$\therefore 0.3 + 0.5 + 0.15 + \frac{X}{1000} \le 1$$

$$\frac{X}{1000} \le 0.05 \qquad \therefore X \le 50\text{ ms}$$

> [!NOTE]
> 勘誤說明：第 76 頁題幹手寫第一個 event 之 CPU burst time 為 $3\text{ ms}$，但第 77 頁解答代入為 $\frac{30}{100}$（即題意原應為 $30\text{ ms}$）；若依 $3\text{ ms}$ 計算，則為 $0.03 + 0.5 + 0.15 + \frac{X}{1000} \le 1 \Rightarrow X \le 320\text{ ms}$。

## Rate-Monotonic 排班法則

> [!NOTE]
> 原筆記標記：`P.4-35`。

### (一) 背景

例：

| Process | period time | CPU time |
| :---: | :---: | :---: |
| $P_1$ | $50$ | $20$ |
| $P_2$ | $100$ | $35$ |

此例：$\dfrac{20}{50} + \dfrac{35}{100} = 0.75 \le 1 \quad \therefore$ 是 **schedulable**。

**假設排班時以 $P_2$ 優先權較高，看是否滿足 deadline 要求：**

| 時間區間 | $0 \sim 35$ | $35 \sim 55$ | 備註 |
| :--- | :---: | :---: | :--- |
| **Process** | $P_2$ | $P_1$ | $t = 0$ 時 $P_1, P_2$ 到；$t = 50$ 時 $P_1$ 又到（$P_1$ 至 $t=55$ 才完成）；$t = 100$ 時 $P_2$ 又到 |

- 結論：**$P_1$ 並未滿足 deadline 要求**。

### (二) Rate-Monotonic 法則

> [!NOTE]
> Monotonic 註記：單調的。

#### (一) Def

**具有最小的 period time 者，優先權最高。採「static priority」policy（固定，不變化）且 preemptive。**

#### 例

| Process | period time | CPU time |
| :---: | :---: | :---: |
| $P_1$ | $50$ | $20$ |
| $P_2$ | $100$ | $35$ |

**採用此法則，draw Gantt chart 且是否 meet deadline？**

<!-- PDF Page 78 -->

#### \<Ans\>

$P_1$ 之優先權較高（$\because$ period time 小）。

| 時間區間 | $0 \sim 20$ | $20 \sim 50$ | $50 \sim 70$ | $70 \sim 75$ | $75 \sim 100$ | $100 \sim$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Process** | $P_1$ | $P_2$（執行 $30$） | $P_1$ | $P_2$（執行剩餘 $5$） | idle | $P_1$ |
| **事件與備註** | $t=0$：$P_1, P_2$ 到 | $t=50$：$P_1$ 又到，插斷 $P_2$（$P_2$ 剩 $5$） | $P_1$ 完成 | $P_2$ 完成 | － | $t=100$：$P_1, P_2$ 又到 |

- 結論：**$P_1, P_2$ 皆滿足 deadline**。

#### 例 2

| Process | period time | CPU time |
| :---: | :---: | :---: |
| $P_1$ | $50$ | $25$ |
| $P_2$ | $80$ | $35$ |

#### \<Ans\>

$$\frac{25}{50} + \frac{35}{80} = 0.5 + 0.4 \le 1$$

$P_1$ 之優先權高（$\because$ period time 小）。

| 時間區間 | $0 \sim 25$ | $25 \sim 50$ | $50 \sim 75$ | $75 \sim 85$ | $85 \sim 100$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Process** | $P_1$ | $P_2$（執行 $25$） | $P_1$ | $P_2$（執行 $10$） | idle |
| **事件與備註** | $t=0$：$P_1, P_2$ 到 | $t=50$：$P_1$ 到，插斷 $P_2$ | $P_1$ 完成 | **$t=80$：$P_2$ 又到了**（上一輪 $P_2$ 於 $85$ 才完成） | 標記 $t=100$ |

- 結論：**$\therefore P_2$ misses its deadline** $\quad$ $\therefore$ 用下一個法則。

## EDF (Earliest-Deadline-First) 法則

### (一) Def

**採「Dynamic」priority policy with preemptive. 誰的 deadline 小（早）誰優先。**

### (二) 例

承上例，改用 EDF。

#### \<Ans\>

| 時間區間 | $0 \sim 25$ | $25 \sim 60$ | $60 \sim 85$ | $85 \sim 100$ | $100 \sim 125$ | $125 \sim 145$ | $145 \sim 150$ | $150 \sim$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Process** | $P_1$ | $P_2$ | $P_1$ | $P_2$（執行 $15$） | $P_1$ | $P_2$（執行剩餘 $20$） | idle | $P_1$ |
| **事件與備註** | `(1)` $t=0$：$P_1, P_2$ 到 | `(2)` $t=50$：$P_1$ 又到（deadline $100 > P_2$ 的 $80$），故 $P_2$ 繼續執行至 $60$ | `(3)` $t=80$：$P_2$ 又到（deadline $160 > P_1$ 的 $100$），$P_1$ 繼續至 $85$ | $P_2$ 執行至 $t=100$（$P_2$ 剩 $20$） | `(4)` $t=100$：$P_1$ 又到（deadline $150 < 160$），插斷 $P_2$ | $P_2$ 完成 | － | $t=150$：$P_1$ 到；$t=160$：$P_2$ 到（$P_1$ 繼續） |

<!-- PDF Page 79 -->
> 筆記編號：10 ｜ 日期：101.7.24 ｜ 原筆記頁碼：78

### EDF（Earliest Deadline First）排程追蹤（續）

- 時間 $0$ ：`(1)` 此時 $P_1$ 的 $\text{deadline} = 50 < P_2$ 的 $\text{deadline} = 80$ ，**$\therefore P_1$ 高**
- 時間 $50$ ：`(2)` $P_2$ 優先權高（ $\because P_2$ 之 $\text{deadline} = 80 < P_1$ 之 $\text{deadline} = 100$ ）
  - $\therefore P_2$ 續作
- 時間 $80$ ：`(3)` $P_1$ 優先權高（ $\because P_1$ 之 $\text{deadline} = 100 < P_2$ 之 $\text{deadline} = 160$ ）
- 時間 $100$ ：`(4)` $P_1$ 優先權高（ $\because P_1$ 之 $\text{deadline} = 150 < P_2$ 之 $\text{deadline} = 160$ ）
  - **$\therefore P_1$ 插隊**
  - **$\therefore P_1$ 、 $P_2$ 皆滿足**

> 側邊日期註記：`7/24`

### P.4-37 原文重點

1. Rate-monotonic 是「static priority」中最 optimal 的 policy，如果一組 processes 不能被此排班法則搞定，那其他也是「static priority」之 policy 也不能將其排班搞定。
2. CPU utilization practice 不會達到 100%：
   - **The worst-case CPU utilization for scheduling $N$ process is** $N \cdot (2^{1/N} - 1)$ （當 $N$ 為 $\infty$ ， $\Rightarrow 69\%$ ）
   - 註：原筆記此處手寫公式為 $2 \cdot (2^{1/n} - 1)$ ，依教科書原文標準公式應為 $N \cdot (2^{1/N} - 1)$ 。
   - `eg.` $n = 2$ ：
     $$2 \cdot (2^{\frac{1}{2}} - 1) = 2(\sqrt{2} - 1) \fallingdotseq 2 \times 0.414 = 0.828 \fallingdotseq 83\%$$

## 測試是否可用 Rate-monotonic 排班

- $\infty$ processes：69%
- 2 processes：<u>83%</u>
- 以 RM 之例而言：
  $$\frac{25}{50} + \frac{35}{80} = 94\% > 83\%$$
- $\therefore$ 無法用 Rate-monotonic 作排班。

---

<!-- PDF Page 80 -->
> 原筆記頁碼：79

## Soft real-time system 之 CPU scheduling 設計考量

1. 要能支援「**Preemptive priority**」法則
2. 不允許「Aging」之作法
3. > [!IMPORTANT]
   > **重要（雙星號標記）**：要盡量降低「**kernel Dispatch Latency**」之 time，使得 real-time processes 到達之後，可即早取得 CPU 執行。

### (一) 緣由（背景說明）

一般而言，當 kernel 在執行某些 system process 時（`eg.` system call、ISR、`etc.`），**是不允許 users process Preempts kernel 的**，例：Linux。

- **目的**：是要確保 kernel 的 data structures 之**正確性**，防止 race condition 問題。
  - `eg.` `C = C + 1`（kernel 執行 Read-Modify-Write 存取共用變數示意）。
- 然而，**此舉對 real-time process 相當不利**，why？
  - `eg.` 當 kernel 正在執行一個 **lengthy（long-time）system call** 時（例：I/O services），則 real-time process 必須等 kernel 完成此一 lengthy sys. call 後，才能取得 CPU，造成 Dispatch latency time 太長。

### (二) 解決原則

**要 Preempts kernel 且仍要保證 kernel Data structure 之正確性**。

### (三) [法一]：「Preemption Point」in long-duration sys. calls

- **Def**：在 system call 程式碼中，加入「**Preemption Point**」（代表在此時機點插隊，sys. call 之執行是安全的，即 `safe locations`）。將來 sys. call 執行時，若遇到 preemption point，它會先停下來，檢查目前是否有 real-time process 存在或到達，若有，則讓 real-time process 插隊執行。

---

<!-- PDF Page 81 -->
> 原筆記頁碼：80

- **缺點**：一般而言，system calls 中可加入的「preemption point」數目並不多，$\therefore$ Dispatch latency **仍然過長**。

### (四) [法二]：允許 kernel 隨時可被 preempted

允許 kernel 隨時可被 preempted，但必須對 kernel 的 Data structures 及 shared resources 提供嚴密的「**互斥**」存取機制（Ch6），防止任何 race condition 之發生。

- **缺點**：可能會發生「**Priority Inversion**」（優先權反轉／倒置）之問題。

#### Priority Inversion（優先權反轉／倒置）

- **Def**：高優先權 process 所需要的一些 **shared data / resources**，恰被一些低優先權 process 所把持或使用中，且高優先權又無法搶奪這些 shared data / resources 使用（$\because$ 會發生 race condition problem），形成高優先權 process 等待低優先權 process 釋放這些 data / resource 之情況。但低優先權 process 又遲遲無法取得 CPU 執行，以完成對 shared data / resources 之使用並 release，**造成高優先權 process 等待時間太長之問題**。

```mermaid
flowchart LR
    L1["L (低優先權 Process)"] -->|"1. 取得 CPU 執行"| Shared["共享 Data / resources"]
    L2["L (低優先權 Process)"] -->|"3. lock 資源並等待 CPU"| Shared
    M["中度優先權 Processes (M1, M2, ..., Mn) 搶佔 CPU"] -.->|"5. time out / 持續延遲 L 取得 CPU"| Shared
    H["H (高優先權 Process) + CPU"] -->|"2. 到達並搶走 CPU"| HWait["4. 嘗試使用共享資源 (被迫等待)"]
    HWait -->|"無法搶奪互斥資源"| Shared
```

---

<!-- PDF Page 82 -->
> 原筆記頁碼：81

#### 解法：「Priority Inheritance」（優先權繼承）

- **Def**：**讓低優先權 process 先暫時繼承高優先權之權值**，以便儘快可取得 CPU 執行，完成對 shared data / resources 之使用；一旦使用完，低優先權必須 release 出 shared data / resources 之使用權及 CPU，**且恢復原先之低優先權值**。

## real-time system 下的 Dispatch latency 示意圖 (P.4-34)

```mermaid
flowchart LR
    subgraph ResponseTime["response time (從 event 發生到對事件有回應)"]
        direction LR
        E["event 發生"] --> I["中斷處理 (real-time Process 建立)"]
        subgraph DL["dispatch latency"]
            direction LR
            C["Conflict phase"] --> D["Dispatch phase"]
        end
        I --> C
        D --> R["real-time process 執行"]
        R --> Resp["對事件有回應"]
    end
```

### Dispatch latency Time (P.52)

1. **I. Conflict phase**：
   > 側邊紅字註記：兩工作（不見得都發生）
   - ① Preempts kernel
   - ② 低優先權釋放高優先權 process 之所需 data / resources。
2. **II. Dispatch phase**：`dispatcher to stop one process and start another running.`
   > 側邊註記：(先前)
   - ① Context switching。
   - ② change mode to **user mode**（P.24）
   - ③ jump to the user process。

---

<!-- PDF Page 83 -->
> 原筆記頁碼：82

## Thread Management（執行緒）

> 本章節架構與考點重要度標記：
- `*` Thread (or Multithreading) Def 及 Benefits
- `*` Process v.s. Thread
- `*` user thread v.s. kernel thread
- `○` Multithreading Model（3 種）
- `少` Multithreading issues（議題）
  - `fork()`
  - **signal delivery**（紅圈標記）
  - Threads pool

## Thread（or Multithreading）

### (一) Def

1. thread 又稱為：「**Lightweight process**」
2. 是 OS 分配 **CPU time** 之對象單位（P.34）
   - `[恐]` **the basic unit of CPU utilization**
3. 同一個 process 內可有多條 threads，而這些 threads 彼此**共享**此 process 的：
   > 側邊註記：軟（共享）
   - **code section**
   - **data section**
   - **other OS resources**（`eg.` open files、signal、`etc.`）
   - **Memory space = Address space = Heap memory**（以上名詞相同，指 OS 配置 process 的記憶體空間；同 `fork()`，比較 P.42）
4. 每條 thread 各自有自己的（**private；非共享**）組成，包含：
   > 側邊註記：硬（非共享）
   - **program counter**（原筆記寫為 `programming counter`）
   - **CPU registers (value)**
   - **stack (memory)**
   - **state、thread ID、`etc.`**
   > 側邊補充註記：
   > - 程式語言之 Heap memory：指標 `allocate` / `new`
   > - `↑ creating a thread 僅需如此`
   > - `? 若 process creation，需配置新的 address space ?`
   > - `（↑ 查來源，與 P.42 矛盾）`

---

<!-- PDF Page 84 -->
> 原筆記頁碼：83

### 圖示：Multithreading Model 與 Single-threaded Model

#### 1. Multithreading Model

```mermaid
flowchart TD
    subgraph P["Process (Multithreading Model)"]
        direction TB
        Shared["共享資源區: code sec. | data sec. | other OS section (files)"]
        subgraph T1["Thread 1"]
            T1_P["PC / stack / CPU registers"]
        end
        subgraph T2["Thread 2"]
            T2_P["PC / stack / CPU registers"]
        end
        subgraph T3["Thread 3"]
            T3_P["PC / stack / CPU registers"]
        end
        subgraph T4["Thread 4"]
            T4_P["PC / stack / CPU registers"]
        end
        Shared --- T1
        Shared --- T2
        Shared --- T3
        Shared --- T4
    end
    CPU["CPU"] --> T1
    CPU --> T2
```

#### 2. 傳統 Process = single-threaded Model

> 側邊類比圖示：車（引擎）對應 `process` 內含單一 `thread`。

```mermaid
flowchart LR
    subgraph PA["Process A"]
        direction TB
        PA_S["code sec. | data sec."]
        PA_P["PC | stack | CPU registers"]
        PA_T["thread (Block)"]
        PA_S --- PA_P --- PA_T
    end
    subgraph PB["Process B"]
        direction TB
        PB_S["code sec. | data sec."]
        PB_P["PC | stack | CPU registers"]
        PB_T["thread"]
        PB_S --- PB_P --- PB_T
    end
    CPU["CPU"] --> PB_T
```

### (二) 好處（八股）

1. **Responsiveness**
2. **Resources Sharing**
3. **Economy**（$\because ② \Rightarrow \therefore ③$）
4. **Utilization of Multiprocessors architecture**

分述如下：

- **① Responsiveness**（`√`）：若 process 內執行中的 thread is Blocked，則 CPU 可以切給 process 內之其他 available thread 執行。

---

<!-- PDF Page 85 -->
> 原筆記頁碼：84

  - $\therefore$ process **不會** Blocked，只要還有 available threads。
  - $\therefore$ 若將 Multithreading 用於 user interactive applications，可以增加對 user's responsiveness。
- **② Resource Sharing**：因 process 內之 threads 共享此 process's code section，$\therefore$ 在同一個位址空間上可有多個工作同時執行。
- **③ Economy**（`√`）：因 threads 會彼此共享同一個 process 之 memory 及 other OS resources，所以 thread 的私有資訊少，thread creation 及 thread 間之 **context switching** 更快，more efficient。
- **④ Scalability（可擴展性）**：kernel 可將同一個 process 內之不同 threads 平行在不同 CPU 上執行，$\therefore$ 增進 concurrency 程度（加速 process 執行）。
  - $\hookrightarrow$ **process 與 thread：「效能不同」**
    - process $\rightarrow$ `command interpreter`
    - thread $\rightarrow$ `server`
    - 增進 multiprocessor 的架構。

## Process v.s. Thread

> 側邊重要度標記：`*`

| 比較項目 | Process | Thread |
| :--- | :--- | :--- |
| ① 定義別稱 | Heavyweight process | Lightweight process |
| ② 資源分配單位 | OS 分配 **Resources** 之對象單位 | OS 分配 **CPU time** 之對象單位 |
| ③ 資源共享 | Process 之間無共享之 resources 及 memory（除 shared memory 溝通之外） | 同一個 process 內的 threads 彼此共享此 process 的 **memory** 及 **other OS resources**。 |
| ④ 建立與切換成本 | Process 之 creation、context switching 較慢，管理成本高 | thread 的較快，管理成本低 |
| ⑤ 阻塞影響 | Process 內之 single-thread 若 Blocked，則整個 process 也 Blocked | process 內只要還有 thread 可 run，則 process **不會被 Blocked**。 |

---

<!-- PDF Page 86 -->
> 原筆記頁碼：85

| 比較項目（續） | Process | Thread |
| :--- | :--- | :--- |
| ⑥ 多處理器效益 | Multiprocessors 架構之效益發揮較差 | 較佳 |
| ⑦ 同步互斥需求 | 不須提供互斥存取機制（除了 shared memory 溝通之外） | **必須對 threads 共享的 resources 及 Data，提供互斥存取控制，防止資料不正確之問題** |
| 適用時機 | 一個時間點只有一個 task 執行時，例：`command interpreter`、Unix 的 `shell` | 一個時間點有多個 tasks 同時執行，`eg.` client-server model 之 `server`。 |

## User(-level) thread 與 Kernel(-level) thread

- **區分角度**：Thread management（thread 的 creation、destroy、scheduling、context switching、`etc.`）**是由誰負責**。

### I. user Thread

#### (一) Def

Thread management 是由在 **user site 的 thread library 負責**（`i.e.` 提供 API，供 user process 呼叫使用）稱之。

- **不須 kernel 之介入干預**
- **kernel 不知道有 user thread 存在**

#### (二) 優缺點

- **優點**：**fast (creation) and (context switching)**，$\therefore$ 管理成本便宜。
- **缺點**：
  1. 若 process 內的執行中之 user thread 發出一個「Blocking」system call（`eg.` I/O request），且 **kernel is single-threaded**（不知有 user-threading），則整個 process 也會被 Blocked，即使 Process 內還有 other available threads 可 run。

---

<!-- PDF Page 87 -->
> 原筆記頁碼：86

```mermaid
flowchart TD
    subgraph P["Process"]
        UT1["user thread 1 (Blocked)"]
        UT2["user thread 2 (Ready)"]
        UT3["user thread 3 (Ready)"]
        UT4["user thread 4 (Ready)"]
    end
    UT1 -->|"Blocking system call"| K["single-thread kernel (只認知只有 single thread)"]
    K -->|"CPU 切給"| OP["others process"]
```

> 側邊圖註：kernel 世界不知有其他的 thread，認知是 process 發出，喪失 Responsiveness 及 (2)。

  2. **Multiprocessors 架構效益發揮較差**。

#### (三) 例

**凡是 thread library 皆為此類**：

- UNIX 的 **pthread** library
- Solaris 的 Green、**UI-Threads** library
- Mach 的 **c-threads** library

### II. kernel threads

#### (一) Def

thread mgt. **完全由 kernel 負責**，知道每一條 thread 之存在。

#### (二) 優缺

**與上述相反**。
- $\hookrightarrow$ involved kernel 監督

#### (三) 例

**現代的 OS 均有**（讀原文，P.4-41）

### 例題（CPU Time 分配比例）

**Ex**：有 2 個 processes $P_A$ 、 $P_B$ 如下（ $P_A$ 含 3 條 threads， $P_B$ 含 2 條 threads）：

假設 CPU time 是以**對象數目平均分配之原則**，則 $P_A$ 、 $P_B$ 各分到 `?%` CPU time if all threads are：
1. user thread
2. kernel thread

`<Ans>`（解答見次頁）

---

<!-- PDF Page 88 -->
> 筆記編號：11 ｜ 日期：101.7.27 ｜ 原筆記頁碼：87

**`<Ans>`（續）**：

1. $\because$ kernel 不知有 user threads，只知道有 2 個 process
   $$\therefore P_A\text{、}P_B \text{ 各分 } 50\% \text{ CPU time}$$
2. $\because$ kernel 知道共有 5 條 threads 要搶 CPU time
   - $\therefore$ 一條各分 20%
   - $\therefore P_A$ 可分得 $3 \times 20\% = 60\%$
   - $P_B$ 可分得 $2 \times 20\% = 40\%$

## Thread library 之 Implementation

- P.4-99 (65)
- P.4-124 (99)
- P.4-120 (93)
- P.4-113 (82)

> 側邊日期註記：`7/27`

## Multithreading Model

- `(1)` many-to-one $\longrightarrow$ `user thread`
- `(2)` one-to-one $\longrightarrow$ `kernel thread`
- `(3)` many-to-many $\longrightarrow$ `kernel thread`

> 對應規則：`user thread 數 -to- kernel thread 數`（P.4-44）

### I. Many-to-One Model

#### (一) Def

This model maps **many** user thread to **one** kernel Thread.

#### (二) 圖

```mermaid
flowchart TD
    subgraph P["Process (user thread)"]
        UT1["user thread 1"]
        UT2["user thread 2"]
        UT3["user thread 3"]
        UT4["user thread 4"]
        UT5["user thread 5"]
    end
    UT1 --> K["K (kernel thread / 僕人)"]
    UT2 --> K
    UT3 --> K
    UT4 --> K
    UT5 --> K
```

#### (三) 優缺點（同前述的 users Thread）

- **優**：Fast creation and context switching.
- **缺**：
  1. 若 user Thread 發出 Blocking system call，會導致整個 Process Blocked even if there are

---

<!-- PDF Page 89 -->
> 原筆記頁碼：88

     other available user Threads in a process.
  2. Multiprocessor 效能發揮較差

#### (四) 實例

**Thread library 皆屬此類**

### II. One-to-One Model

#### (一) Def

This model maps **each** user Thread to **a** kernel Thread.

#### (二) 圖

```mermaid
flowchart TD
    subgraph P["Process"]
        UT1["user thread 1"]
        UT2["user thread 2"]
        UT3["user thread 3"]
        UT4["user thread 4"]
        UT5["user thread 5"]
    end
    UT1 --> K1["K1 (kernel thread)"]
    UT2 --> K2["K2 (kernel thread)"]
    UT3 --> K3["K3 (kernel thread)"]
    UT4 --> K4["K4 (kernel thread)"]
    UT5 --> K5["K5 (kernel thread)"]
```

#### (三) 優缺點（同前述之 kernel Thread）

- **優點**：
  1. 比起 many-to-one，更加 **concurrency**，不會因有一個 user thread 發出 block sys. call 使整個 process block。
  2. 更能發揮 multiprocessors 架構效益，in parallel。
- **缺點**：
  1. slower (creation) and (context switching)，故 Thread management cost 相對較高。
  2. process 每生出一條 user Thread，kernel 就必須建一條 kernel thread 與之對應，$\therefore$ 若 process 內之 user Thread 數眾多，則 system overhead 很重（因此，通常會限制 user thread 生成數目）。

#### (四) 實例

Windows 系列之 OS、OS/2、Linux

### III. Many-to-Many Model

#### (一) Def

This model maps **many** user Thread to **the smaller or equal number of** kernel Thread.

#### (二) 圖

（圖示接續下頁）

<!-- PDF Page 90 -->

### Many-to-Many Model（續）

```mermaid
flowchart TD
    subgraph Process["Process (User Threads)"]
        U1["User Thread S1"]
        U2["User Thread S2"]
        U3["User Thread S3"]
        U4["User Thread S4"]
        U5["User Thread S5"]
        U6["User Thread S6"]
    end

    K1(("K1"))
    K2(("K2"))
    K3(("K3"))

    U1 & U2 --> K1
    U3 & U4 --> K2
    U5 & U6 --> K3
```

* `the number of kernel threads can be specific to either a particular application or a particular machine`

#### (三) 優點與缺點

1. **優點**：
   * ①②：同前述 Kernel Threads。
   * ③：system overhead 較 one-to-one model 輕。
2. **缺點**：
   * ①：同前述 Kernel Thread。
   * ②：製作比較複雜，concurrency 沒 one-to-one 好。

```mermaid
flowchart TD
    PA["Process PA"] --> CPU1(["CPU1"])
    CPU1 --> KA1(("K")) & KA2(("K")) & KA3(("K"))

    PB["Process PB"] --> CPU2(["CPU2"])
    CPU2 --> KB1(("K")) & KB2(("K")) & KB3(("K")) & KB4(("K")) & KB5(("K"))
```

#### (四) 例：Sun Solaris 2 以上（Two-level Model）

> [!NOTE]
> LWP：Lightweight process（data structure）。User threads 與 LWP 之間為 `m to m`（many-to-many）映射，LWP 與 Kernel thread（`K`）之間為 `1 to 1` 映射。

```mermaid
flowchart TD
    subgraph UserMode["user mode (process)"]
        S1["S1"]
        S2["S2"]
        S3["S3"]
        S4["S4"]
        S5["S5"]
        S6["S6"]
        S7["S7"]
        S8["S8"]
    end

    subgraph KernelMode["kernel mode (Mapping)"]
        LWP1["LWP"]
        LWP2["LWP"]
        LWP3["LWP"]
        LWP4["LWP"]
        K1(("K"))
        K2(("K"))
        K3(("K"))
        K4(("K"))
    end

    S1 & S2 & S3 --> LWP1
    S4 & S5 & S6 & S7 --> LWP2
    S7 --> LWP3
    S8 --> LWP4

    LWP1 --- K1
    LWP2 --- K2
    LWP3 --- K3
    LWP4 --- K4
```

## Multithreading issues（議題）

### [1] `fork()` issue

* **原本（Single-threaded process）**：父行程生出子行程，兩者皆只有單一 thread，故 `no issue`。

```mermaid
flowchart LR
    P["父 (1 thread)"] -- "生出" --> C["子 (1 thread)"]
```

* **Multithreaded process 執行 `fork()`**：當父行程內含多條 threads 且其中一條執行 `fork()` 時，子行程之複製存在兩種方案：

```mermaid
flowchart LR
    subgraph Parent["父"]
        PT["4 threads (執行 fork())"]
    end

    subgraph Opt1["方案一"]
        C1["子 (4 threads)"]
    end

    subgraph Opt2["方案二"]
        C2["子 (1 thread)"]
    end

    Parent --> Opt1
    Parent -->|"或"| Opt2
```

> [!IMPORTANT]
> * **case 1**：子作與父相同之工作（適合方案一，複製所有 threads）。
> * **case 2**：子作與父不同之工作，例如 child 馬上執行 `execlp()`（適合方案二，僅複製呼叫 `fork()` 的那條 thread）。

<!-- PDF Page 91 -->

### [2] "Signal delivery" issue

#### (一) 定義：signal

In Unix sys., the signal is used to **notify（通知）the process** that a particular event has occurred，且 process 要處理。Process 可以自行處理或委託 default signal handler（by kernel）處理。

* 處理方式分為兩類：
  1. `default signal handler`
  2. `user-defined signal handler`

```mermaid
flowchart LR
    IO["I/O Device"] -- "中斷" --> K(["kernel"])
    UP(["user process"]) -- "中斷" --> K
    K -- "signal" --> UP
```

#### (二) Signal 種類

1. **synchronous signal**
   * $\Rightarrow$ 自作自受（重大錯誤）。
   * eg. `divide-by-zero`、`illegal memory access`、特權指令執行，etc。
2. **Asynchronous signal**
   * $\Rightarrow$ 池魚之殃。
   * eg. `ctrl-c`、`Time-out`。

#### (三) 在 multithreading 之下，「signal 傳送」有下列可能性

1. **傳送給引發該 signal 的 thread**：`Deliver the signal to the thread to which the signal applies`（始作俑者）。
   * eg. `Synchronous signal`。

```mermaid
flowchart LR
    Sig1["signal"] --> T4_1["T4 (始作俑者)"]
    subgraph P1["Process"]
        T1_1["T1"]
        T2_1["T2"]
        T3_1["T3"]
        T4_1
    end
```

2. **傳送給所有 threads**：`signal to "All" threads`。
   * eg. `ctrl-c`。

```mermaid
flowchart LR
    Sig2["signal"] --> T1_2["T1"] & T2_2["T2"] & T3_2["T3"] & T4_2["T4"]
    subgraph P2["Process"]
        T1_2
        T2_2
        T3_2
        T4_2
    end
```

<!-- PDF Page 92 -->

3. **傳送給部分 threads**：`signal to "some" threads`，如 `kill`。
   * eg. 某些 Unix sys.。

```mermaid
flowchart LR
    Sig3["signal"] --> T3_3["T3"] & T4_3["T4"]
    subgraph P3["process"]
        T1_3["T1"]
        T2_3["T2"]
        T3_3
        T4_3
    end
```

4. **指派特定 thread 接收**：`assigned a specific thread to receive all signals for the process`（搭配 `default signal handler`）。
   * eg. Solaris 2 以上。

```mermaid
flowchart LR
    Sig4["signal"] --> T4_4["T4"]
    DSH["default signal handler"] --> T4_4
    subgraph P4["Process"]
        T1_4["T1"]
        T2_4["T2"]
        T3_4["T3"]
        T4_4
    end
```

## "Thread pool"

### (一) 緣由

In client-server model 中，當 server 收到 client's request 後，才去建立 thread，服務 client's 請求；此舉對 clients 回應不夠迅速，因為 Thread creation 雖快，但仍需耗費一些時間。

### (二) 解法："Thread pool"

process 可以事先建立一些 threads 置於 "threads pool"，一旦有 client's request 到達，則 server 可自 threads pool 中指派一條 available thread 去服務此請求；完成請求後，thread 再回到 Threads pool 中 standby。若此時 Threads pool 中 No free thread，則 client's request 會等待。如此一來，可縮短對 client 之回應時間。

> [!IMPORTANT]
> **缺點**：若 process 事先生出過多的 Threads in a thread pool，則會消耗 sys. 大量 resources（$\therefore$ 通常會限制 Threads pool 之 size）。

<!-- PDF Page 93 -->

## Threads 之程式（以 Pthreads library 為例）

追蹤課本 P. 4-49。

### 記憶體與執行追蹤

#### 範例 1（P. 4-49）

* `sum` 是共享的 data section，thread 跑 `runner`；改變此值，主程式也改變。

```mermaid
flowchart TB
    subgraph Process["Process"]
        subgraph DataSec["Data sec."]
            Sum["sum = 0 (sum = 1 + ... + upper)"]
        end
        subgraph Threads["Threads"]
            Main["main thread"]
            NewT["建 Thread -> 執行 runner"]
        end
    end
```

#### 範例 2（P. 4-50）

```mermaid
flowchart TB
    subgraph Father["父"]
        FV["value = 0"]
        FT["main thread (Line P -> 0)"]
    end

    subgraph Child["子"]
        CV["value = 5 (由 0 變 5)"]
        CT1["main thread (Line C -> 5)"]
        CT2["thread -> 執行 runner"]
    end
```

### 程式碼（P. 4-49）

```c
#include <pthread.h>
#include <stdio.h>

int sum; // this data is shared by the thread(s)  /* 註：因是 global 變數 */
void * runner(void * param); // the thread

int main(int argc, char *argv[])
{
    pthread_t tid;
    pthread_attr_t attr;
```

<!-- PDF Page 94 -->

```c
    if (argc != 2) {
        fprintf(stderr, "usage: a.out <integer value>\n");
        return -1;
    }
    if (atoi(argv[1]) < 0) {
        fprintf(stderr, "%d must be >= 0\n", atoi(argv[1]));
        return -1;
    }
    /* get the default attributes */
    pthread_attr_init(&attr);
    /* create the thread */
    pthread_create(&tid, &attr, runner, argv[1]); /* 註：thread 建立後執行 runner */
    /* wait for the thread to exit */
    pthread_join(tid, NULL); /* 註：(相當 waiting)，等 runner 執行 pthread_exit(0) 後才可繼續往下 */
    printf("sum = %d\n", sum);
}

/* The thread will begin control in this function */
void *runner(void *param)
{
    int i, upper = atoi(param);
    sum = 0;
    for (i = 1; i <= upper; i++)
        sum += i;
    pthread_exit(0); // thread 的終止
}
```

> [!NOTE]
> 原筆記手寫細節對照：
> 1. `if (argc != 2)` 內原手寫為 `fprint(...)`（應為 `fprintf`）。
> 2. `/* wait for the thread to exit */` 原手寫為 `exist`，`for` 迴圈條件與遞增間原手寫為逗號（`for (i = 1; i <= upper, i++)`）。
> 3. `pthread_attr_init(&attr);`、`pthread_create(&tid, &attr, runner, argv[1]);`、`pthread_join(tid, NULL);` 與 `pthread_exit(0);` 皆以紅筆標註重點，並以箭頭指出 `pthread_exit(0);` 執行完畢後，`pthread_join(tid, NULL);` 才可繼續往下執行 `printf("sum = %d\n", sum);`。

<!-- PDF Page 95 -->

（本頁為空白頁，無額外筆記內容。）

<!-- PDF Page 96 -->

## Which items are shared by threads of a multi-threaded process?

> [!IMPORTANT]
> 考題出處：`<98 交大, 102 中央>`（參考頁碼：P. 82）

### `<sol>`

#### 1. 共享項目（Shared）

1. `Heap memory` = `memory space` = `address space` = `code section` + `data section`。
2. `Global variables`。
3. `static local variables`。
4. `program text / executable binaries`。
5. `OS resources`：`file describer`、`signal handled function`、目錄狀態。

#### 2. 非共享項目（Non-shared）

1. `Register values`。
2. `stack memory` = `local variables` + `return address` + `function parameters`。
3. `Program counter`。

* 可 `re-entrant` 的程式碼通常必須使用「區域變數」，如此每次被執行時，才會擁有各自的資料。

### Ex: (101 交大)

```c
aTestFunction(char *ptr) {
    char *buffer2, *buffer = ptr;
}

int a, b, c;

int function2() {
    static int i, j, k;
    char *ptr2, *ptr = malloc(100);
    aTestFunction(ptr);
}
```

**題目**：何為共享於 multithreaded process 之 variables？

**`<sol>`**：
* **(a) `buffer[0]` in the function `aTestFunction`**（因指向 Heap memory 配置之空間）
* **(b) `i`, `j`, and `k`**（`static` 區域變數）
* **(c) `a`, `b`, and `c`**（Global 變數）

<!-- PDF Page 97 -->

## Thread 執行緒程式

### 1. `pthread_create`

```c
int pthread_create(pthread_t *thread,              // ①
                   pthread_attr_t *attr,           // ②
                   void *(*start_routine)(void *), // ③
                   void *arg);                     // ④
```

* **①**：執行緒辨識子寫入此 pointer 所指變數中，當一個 thread 產生時；此辨識子也可讓我們找到 thread。
* **②**：設定 thread 的屬性。
* **③**：thread 應執行的函式。
* **④**：傳給此函式的參數。

### 2. `pthread_exit`

```c
void pthread_exit(void *retval);
```

* 當一個 thread 停止後，必須呼叫此函式。

### 3. `pthread_join`

```c
int pthread_join(pthread_t th,         // ①
                 void **thread_return); // ②
```

* **①**：要等待的 `th` 執行緒，也就是 `pthread_create` 回傳的執行緒辨識子。
* **②**：指標的指標，指向 thread 的回傳值。

<!-- PDF Page 98 -->

### 課本習題（Exercises p. 175）

> [!NOTE]
> 頁首接續前題題幹片段：`program will then create a separate thread that outputs all the prime numbers less than or equal to the number entered by the user.`

#### Exercise 4.3

Which of the following components of program state are **shared** across threads in a multithreaded process?

* a. Register values
* **b. Heap memory**（紅筆圈選）
* **c. Global variables**（紅筆圈選）
* d. Stack memory

#### Exercise 4.4 `<100 中央, 政大>`

The program shown in Figure 4.14 uses the Pthreads API. What would be the output from the program at `LINE C` and `LINE P`?

```c
#include <pthread.h>
#include <stdio.h>

int value = 0;
void *runner(void *param); /* the thread */

int main(int argc, char *argv[])
{
    int pid;
    pthread_t tid;
    pthread_attr_t attr;

    pid = fork(); // 自此父與子有分開的 data section

    if (pid == 0) { /* child process */
        pthread_attr_init(&attr);
        pthread_create(&tid, &attr, runner, NULL);
        pthread_join(tid, NULL); // 等
        printf("CHILD: value = %d", value); /* LINE C */
    }
    else if (pid > 0) { /* parent process */
        wait(NULL);
        printf("PARENT: value = %d", value); /* LINE P */
    }
}

void *runner(void *param) {
    value = 5;
    pthread_exit(0);
}
```

* **Figure 4.14**：C program for Exercise 4.4.
* **Ans**：
  * `LINE C : 5`（子有變）
  * `LINE P : 0`（父無變）

<!-- PDF Page 99 -->

#### Exercise 4.5 `<101 政大>`

一 multiprocessor system 及一 multithread program written using the **many-to-many** threading model. Let the number of **user-level** threads in the program be more than the number of **processors** in the system. 討論下列狀況之效能。

##### (a) The number of kernel threads allocated to the program is less than the number of processors

* **`<sol>`**：
  * 一些的 processors 可能保持 idle，因 the scheduler 只對應 **kernel threads** 至 processors 而不是 user-level thread 對至 processors。

##### (b) The number of kernel threads allocated to the program is equal to the number of processors

* **`<sol>`**：
  * 有可能所有的 processors 是同步使用的，但 kernel thread 因 page fault 或當 invoking system calls 而 block 時，其對應之 processor 可能為 idle 狀態。

##### (c) The number of kernel threads allocated to the program is greater than the number of processors but less than the number of user-level threads.

* **`<sol>`**：
  * 當一個 kernel thread 被 block，其會被「準備好要執行」之 kernel thread 給 swap，因此會**提升 multiprocessor system 之利用率**。
