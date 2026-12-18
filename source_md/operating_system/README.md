# 作業系統（Operating System）筆記：wjungle 完整 Markdown 版

本專案將 Google Drive 上之 `作業系統_wjungle.pdf`（共 243 頁彩色手寫掃描筆記）完整轉換為結構化 Markdown 檔案。每個大章節獨立成檔，檔內依原筆記脈絡以 `##` / `###` 小章節分層，並將手繪架構圖、狀態轉換圖與流程圖以 Mermaid 語法重繪，數學公式與計算推導以 LaTeX 呈現。

## 1. 章節總覽

| 檔案 | 大章節標題 | PDF 頁碼範圍 | 小章節數 | Mermaid 圖表數 | 行數 |
| :--- | :--- | :---: | :---: | :---: | :---: |
| [00_導論與課程架構.md](./00_導論與課程架構.md) | Operating System 作業系統筆記 | p.1 – p.3 | 1 | 4 | 163 |
| [01_Ch1_基本論述.md](./01_Ch1_基本論述.md) | Ch1：基本論述 | p.4 – p.15 | 5 | 9 | 531 |
| [02_Ch2_IO運作方式與硬體資源保護.md](./02_Ch2_IO運作方式與硬體資源保護.md) | Ch2: I/O 運作方式與 HW resources protection | p.16 – p.26 | 3 | 9 | 436 |
| [03_Ch3_OS服務元件與系統開發.md](./03_Ch3_OS服務元件與系統開發.md) | Ch3：OS 應提供之 services、元件與 system development | p.26 – p.34 | 10 | 9 | 415 |
| [04_Ch4_Process與Thread管理.md](./04_Ch4_Process與Thread管理.md) | Ch4 Process Mgt. 與 Thread Mgt. | p.35 – p.99 | 44 | 41 | 3,023 |
| [05_Ch5_Deadlock與處理方式.md](./05_Ch5_Deadlock與處理方式.md) | Ch5：Deadlock 及處理方式 | p.100 – p.119 | 14 | 19 | 927 |
| [06_Ch6_Process同步.md](./06_Ch6_Process同步.md) | Ch6. Process Synchronization (同步) | p.120 – p.175 | 35 | 27 | 2,701 |
| [07_Ch7_Memory管理.md](./07_Ch7_Memory管理.md) | Ch7. Memory Management | p.176 – p.197 | 21 | 21 | 1,236 |
| [08_Ch8_Virtual_Memory.md](./08_Ch8_Virtual_Memory.md) | Ch8 Virtual Memory | p.198 – p.221 | 26 | 16 | 1,160 |
| [09_Ch9_Disk與File管理.md](./09_Ch9_Disk與File管理.md) | Ch9 Disk mgt. 與 File mgt. | p.222 – p.243 | 28 | 30 | 1,228 |
| **總計** | **10 個大章節** | **p.1 – p.243（100% 覆蓋）** | **187** | **185** | **11,820** |

## 2. 各章節小節詳細目錄

### [Operating System 作業系統筆記](./00_導論與課程架構.md)（PDF p.1 – p.3）

1. 作業系統 (Operating System, O.S.)

### [Ch1：基本論述](./01_Ch1_基本論述.md)（PDF p.4 – p.15）

1. 本章架構總覽
2. OS 架構
3. OS 之目的
4. System Types
5. 比較 system

### [Ch2: I/O 運作方式與 HW resources protection](./02_Ch2_IO運作方式與硬體資源保護.md)（PDF p.16 – p.26）

1. I/O 運作方式
2. Interrupt 機制討論
3. HW Resources Protection

### [Ch3：OS 應提供之 services、元件與 system development](./03_Ch3_OS服務元件與系統開發.md)（PDF p.26 – p.34）

1. 本章大綱
2. OS 應提供之 services
3. OS 之重要元件（component）
4. System calls
5. System call 參數傳遞方式
6. Virtual machine（虛擬機器）
7. Java Virtual Machine（JVM）
8. Design Principle
9. Microkernel（微核心）
10. OS system structure〔(新) 恐〕

### [Ch4 Process Mgt. 與 Thread Mgt.](./04_Ch4_Process與Thread管理.md)（PDF p.35 – p.99）

1. Process（程序；處理程序）
2. Process Control Block (PCB) 內容
3. Process 之 STD (State Transition Diagram 狀態轉換圖)
4. Scheduler 之種類介紹
5. Process control operations (sys. calls)
6. UNIX 的相關 system calls
7. 程式撰寫與追蹤
8. Context Switching
9. Dispatcher（分派器）
10. 評估 Scheduling Performance 之 5 個 Criteria
11. CPU Scheduling 法則介紹
12. FIFO（First-In, First-Out / FCFS）
13. Starvation（飢餓現象）
14. Non-preemptive 與 preemptive 排班法則 [白話文版]
15. SJF (Shortest Job First)
16. 如何預估 process 之 Next cpu burst time
17. SJRF (or SRTF or SRTN)
18. Priority (優先權) scheduling Algo.
19. RR (Round-Robin 輪迴) 法則
20. Multilevel Queues（多層佇列）
21. Multilevel Feedback Queues
22. [補充][Stalling 版] HRRN (Highest Response-Ratio Next) 法則
23. Summary
24. CPU utilization 計算
25. Multiprocessors system 之排班設計考量
26. Processor Affinity（喜好）
27. Real-time system 之排班設計考量
28. Schedulable 公式
29. Rate-Monotonic 排班法則
30. EDF (Earliest-Deadline-First) 法則
31. 測試是否可用 Rate-monotonic 排班
32. Soft real-time system 之 CPU scheduling 設計考量
33. real-time system 下的 Dispatch latency 示意圖 (P.4-34)
34. Thread Management（執行緒）
35. Thread（or Multithreading）
36. Process v.s. Thread
37. User(-level) thread 與 Kernel(-level) thread
38. Thread library 之 Implementation
39. Multithreading Model
40. Multithreading issues（議題）
41. "Thread pool"
42. Threads 之程式（以 Pthreads library 為例）
43. Which items are shared by threads of a multi-threaded process?
44. Thread 執行緒程式

### [Ch5：Deadlock 及處理方式](./05_Ch5_Deadlock與處理方式.md)（PDF p.100 – p.119）

1. 本章架構總覽
2. Deadlock（死結）
3. Resources Allocation Graph（資源分配圖）RAG
4. 死結之處理
5. Deadlock prevention
6. Deadlock Avoidance（避免）
7. Banker's Algo.
8. Safety algo.
9. Safe State
10. Banker's Algorithm 之 Time Complexity 分析
11. Single-Instance 資源的 Deadlock Avoidance（R.A.G. 搭配 Claim Edge）
12. 單一種類資源系統之 Deadlock-Free 定理
13. Deadlock Detection and Recovery
14. Single-Instance 資源的 Deadlock Detection（Wait-For Graph）

### [Ch6. Process Synchronization (同步)](./06_Ch6_Process同步.md)（PDF p.120 – p.175）

1. Process Communication 兩大方式
2. Race Condition Problem (競爭狀況)
3. 解決 Race Condition Problem 之兩大策略
4. C.S. Design 之基本認知
5. C.S. Design 之正確性必須滿足 3 個 Criteria
6. C.S. Design 之 Solution 架構圖
7. Software Solutions
8. Busy-waiting 之技巧
9. $n$ 個 Processes 之 C.S. Design
10. Hw instructions support (by CPU)
11. Test-and-set
12. SWAP 指令（兩值互換）
13. Semaphore（號誌）
14. 簡單的 Synchronization Problem 之解決（同步問題）
15. 著名的同步問題之解決（Using Semaphore）
16. Producer-Consumer Problem（生產者－消費者問題）
17. Reader-Writer Problem（讀取者－寫入者問題）
18. The Sleeping Barber Problem（理髮師睡覺問題）
19. The Dining Philosophers Problem（哲學家晚餐問題）
20. Semaphore 的種類
21. Binary semaphore 與 Counting semaphore
22. Spinlock semaphore 與 Non-Busy waiting semaphore
23. 製作 semaphore
24. Busy-waiting 有可能 avoid altogether 嗎？（完全避免）
25. Monitor
26. 「Condition 型態」變數 in a Monitor definition
27. Conditional Monitor
28. Monitor 的種類
29. Monitor 的製作 using semaphore
30. "Message Passing" 溝通方式
31. 用 message passing 技巧解 producer-consumer problem
32. 在 message-passing 之下如何呈現「Synchronization」之意義
33. Link capacity
34. 指令
35. Exception handling

### [Ch7. Memory Management](./07_Ch7_Memory管理.md)（PDF p.176 – p.197）

1. 本章主題大綱
2. Binding 及時機點
3. Dynamic Binding
4. Dynamic loading
5. Dynamic Linking
6. Contiguous Memory Management（連續性配置）
7. First / Best / Worst-Fit 等 Contiguous allocation 方法所面臨的共通問題
8. Internal Fragmentation（內部碎裂）
9. 解決 External Fragmentation Problem
10. Compaction 技術
11. `[★★★]` Page Memory Management
12. Page Table 之製作（registers, Memory or TLB）
13. Paging 之相關計算題型（很多）
14. Page Table Size 太大之解決方案
15. Hierarchical Paging
16. Hashing Page Table（雜湊分頁表）
17. Inverted Page Table（反轉分頁表）
18. Segment Memory Management（分段記憶體管理）
19. 比較表：Page Memory Management vs. Segment Memory Management
20. Paged Segment Memory Management（分頁式的分段）
21. Summary

### [Ch8 Virtual Memory](./08_Ch8_Virtual_Memory.md)（PDF p.198 – p.221）

1. Virtual memory（虛擬記憶體）
2. 實現 virtual memory 的技術之一：「Demand Paging」技術（需求分頁）
3. Page fault 之處理
4. Effective Memory Access Time 求算 in V.M.
5. 影響 page fault ratio 之因素
6. Page replacement（頁面替換）
7. Page replacement algo.
8. FIFO 法則
9. Stack property
10. OPT (optimal)（最佳的）法則
11. LRU (Least Recently Used)
12. LRU 的製作方式
13. LRU 近似法則
14. Additional Ref. Bits usage
15. Second chance（二次機會）
16. Enhanced Second chance（加強型二次機會）
17. LFU 與 MFU
18. Page Buffering Algo.（機制）
19. Frame 數分配多寡之影響
20. Thrashing 現象
21. Thrashing 之解決／預防方法
22. Working set Model 技術
23. Page size 之影響
24. Program structure 之影響
25. 「Copy-on-Write」技術
26. TLB reach

### [Ch9 Disk mgt. 與 File mgt.](./09_Ch9_Disk與File管理.md)（PDF p.222 – p.243）

1. 本章架構總覽
2. Disk system 組成與 size 計算
3. Disk Access Time
4. Disk Free space mgt.
5. File Allocation Methods
6. Contiguous Allocation
7. Linked Allocation
8. FAT method (File Allocation Table)
9. Index Allocation
10. 如何解決單一一個 index Block 不夠容納所有 Data Blocks no. 問題？
11. Disk scheduling algo.
12. FCFS (First-Come-First-Service)
13. SSTF (shortest seek-time track first)
14. SCAN 法則 [恐龍自創] elevator algorithm
15. C-SCAN (C: circular)
16. Look
17. C-Look
18. 其它名詞介紹
19. Disk 可靠度 (Reliability) 之提升技術
20. RAID 介紹 (Redundant Array of Independent Disk)
21. Formatting (格式化) (P. 9-18)
22. Raw-I/O (P. 9-19)
23. Bootstrap Loader
24. Bad Sectors 之處理
25. SWAP Space Mgt
26. File Open 與 File Close 動作
27. 一致性語意 (Consistency Semantics) (P. 10-9)
28. File Protection

## 3. 目錄結構

```text
os-notes-wjungle/
├── README.md                              # 本總目錄與章節索引
├── DEPENDENCIES.md                        # 轉換環境與套件依賴說明
├── source/
│   └── 作業系統_wjungle.pdf                # 原始掃描筆記 PDF（243 頁）
└── notes/
    ├── 00_導論與課程架構.md
    ├── 01_Ch1_基本論述.md
    ├── 02_Ch2_IO運作方式與硬體資源保護.md
    ├── 03_Ch3_OS服務元件與系統開發.md
    ├── 04_Ch4_Process與Thread管理.md
    ├── 05_Ch5_Deadlock與處理方式.md
    ├── 06_Ch6_Process同步.md
    ├── 07_Ch7_Memory管理.md
    ├── 08_Ch8_Virtual_Memory.md
    └── 09_Ch9_Disk與File管理.md
```

## 4. 使用說明

1. 建議使用支援 Mermaid 與 KaTeX / MathJax 的 Markdown 閱讀器（如 Obsidian、VS Code 搭配 Markdown Preview Enhanced、或 GitHub）開啟，以完整渲染所有架構圖與數學公式。
2. 每個章節檔案中皆保留 `<!-- PDF Page N -->` HTML 註解標記，可隨時精確對照原始 PDF 頁碼。


