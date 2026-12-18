/**
 * 10-Chapter Operating System Formula, Complexity & Exam-Trap Cheatsheets.
 * Complemented at runtime by the 7 extracted comparison/architecture appendices
 * from source_md/operating_system/.
 */

export const OS_CHEATSHEETS = [
  {
    chapterId: 'os-ch00',
    title: '00 · OS 導論與全書架構',
    formulas: [
      { name: 'OS 雙重角色定位', tex: '\\text{OS} = \\text{Resource Allocator（資源分配者）} + \\text{Control Program（控制程式）}' },
      { name: '系統核心四層堆疊', tex: '\\text{User / App} \\longrightarrow \\text{System Calls} \\longrightarrow \\text{OS Kernel} \\longrightarrow \\text{Hardware}' },
      { name: '四大管理主軸', tex: '\\text{Process / Sync (Ch4–6)} \\;\\vert\\; \\text{Memory / VM (Ch7–8)} \\;\\vert\\; \\text{I/O \\& Storage (Ch2, 9)}' },
    ],
  },
  {
    chapterId: 'os-ch01',
    title: '01 · 基本論述與系統類型',
    formulas: [
      { name: '系統最佳化目標對照', tex: '\\text{Multiprogram: } \\max(\\text{CPU Util}) \\quad ; \\quad \\text{Time-Sharing: } \\min(\\text{Response Time})' },
      { name: 'Hard Real-Time 禁令', tex: '\\text{Hard Real-Time 嚴守 Deadline} \\implies \\textbf{禁止 Virtual Memory（延遲不可預測）}' },
      { name: '耦合與高可用性', tex: '\\text{SMP: 共享 RAM/Bus} \\quad ; \\quad \\text{Distributed: 網路 IPC} \\quad ; \\quad \\text{Cluster: 共享 SAN + HA}' },
    ],
  },
  {
    chapterId: 'os-ch02',
    title: '02 · I/O 運作與硬體保護',
    formulas: [
      { name: 'I/O 演進與 CPU 介入度', tex: '\\text{Polling（忙等輪詢）} \\to \\text{Interrupted I/O（IRQ+ISR）} \\to \\text{DMA（Cycle Stealing, 1 IRQ/Block）}' },
      { name: '記憶體硬體邊界檢核', tex: '\\text{Base} \\le \\text{Physical Addr} < \\text{Base} + \\text{Limit} \\quad (\\text{越界立即 Trap})' },
      { name: 'Dual-Mode 與特權指令', tex: '\\text{Mode Bit} = \\begin{cases} 0 & \\text{Kernel Mode（可執行特權指令）} \\\\ 1 & \\text{User Mode（I/O、設 Timer 皆禁止）} \\end{cases}' },
    ],
  },
  {
    chapterId: 'os-ch03',
    title: '03 · OS 服務、元件與微核心',
    formulas: [
      { name: 'System Call 參數傳遞三法', tex: '\\text{Register（快、有上限）} \\;\\vert\\; \\text{Memory Block（傳起址、無上限）} \\;\\vert\\; \\text{Stack（無上限）}' },
      { name: '設計黃金原則', tex: '\\text{Policy（做什麼）} \\;\\perp\\; \\text{Mechanism（怎麼做）} \\implies \\text{最大系統彈性}' },
      { name: 'Microkernel 權衡', tex: '\\text{服務移至 User Space} \\implies \\text{擴充/安全/容錯 } \\uparrow \\; , \\; \\text{IPC 效能開銷 } \\uparrow' },
    ],
  },
  {
    chapterId: 'os-ch04',
    title: '04 · Process、排班與 Thread',
    formulas: [
      { name: '指數平均預估下一次 CPU Burst', tex: '\\tau_{n+1} = \\alpha t_n + (1 - \\alpha)\\tau_n \\quad (0 \\le \\alpha \\le 1)' },
      { name: 'HRRN 回應比與 UNIX fork() 數量', tex: '\\text{RR} = \\frac{W + S}{S} \\quad ; \\quad \\text{連續 } n \\text{ 次 } \\texttt{fork()} \\implies 2^n \\text{ 總行程（新 } 2^n - 1 \\text{）}' },
      { name: '即時排班可排程條件（RM vs EDF）', tex: '\\text{RM: } \\sum \\frac{t_i}{P_i} \\le N(2^{1/N}-1) \\xrightarrow{N\\to\\infty} \\ln 2 \\approx 69.3\\% \\quad ; \\quad \\text{EDF: } \\sum \\frac{t_i}{P_i} \\le 1' },
    ],
  },
  {
    chapterId: 'os-ch05',
    title: '05 · Deadlock 與 Banker 演算法',
    formulas: [
      { name: '死結成立四必要條件（缺一即無死結）', tex: '\\text{Mutual Exclusion} \\land \\text{Hold \\& Wait} \\land \\text{No Preemption} \\land \\text{Circular Wait}' },
      { name: 'Deadlock-Free 最小資源定理', tex: 'm \\ge \\sum_{i=1}^{n} (\\text{Max}_i - 1) + 1 \\; ; \\; \\text{若皆需 } k \\text{ 個：} m \\ge n(k-1) + 1' },
      { name: "Banker's Algorithm 與 RAG 結論", tex: '\\text{Need} = \\text{Max} - \\text{Alloc} \\; ; \\; \\text{Safety: } O(m n^2) \\; ; \\; \\text{單實例 RAG: Cycle} \\iff \\text{Deadlock}' },
    ],
  },
  {
    chapterId: 'os-ch06',
    title: '06 · Process 同步、號誌與 Monitor',
    formulas: [
      { name: 'Critical Section 三大正確性準則', tex: '\\text{Mutual Exclusion（互斥）} \\land \\text{Progress（進行）} \\land \\text{Bounded Waiting（有限等待）}' },
      { name: 'Non-Busy Semaphore 負數意義', tex: 'S.\\text{value} = -k \\; (k > 0) \\iff \\text{恰好有 } k \\text{ 個行程在 } S.\\text{list 佇列等待}' },
      { name: 'Monitor 語意與 Rendezvous', tex: '\\text{Hoare: 喚醒即交棒 (}\\texttt{if}\\text{)} \\; ; \\; \\text{Mesa: 喚醒者續跑 (}\\texttt{while}\\text{)} \\; ; \\; \\text{Rendezvous: 0 緩衝雙阻塞}' },
    ],
  },
  {
    chapterId: 'os-ch07',
    title: '07 · Memory 管理、Paging 與 TLB',
    formulas: [
      { name: 'TLB 有效存取時間（Hit Ratio = $h$）', tex: '\\text{EAT} = h(t + m) + (1 - h)(t + 2m) = t + (2 - h)m' },
      { name: '邏輯位址與分頁表大小', tex: '\\text{Logical} = (p, d) \\; , \\; |d| = \\log_2(\\text{Page Size}) \\; , \\; \\text{PT Entries} = \\frac{\\text{Logical Space}}{\\text{Page Size}}' },
      { name: '反轉分頁表 vs 分段', tex: '\\text{Inverted PT Entries} = \\frac{\\text{Physical RAM}}{\\text{Frame Size}} \\; ; \\; \\text{Paging: 內碎裂} \\; ; \\; \\text{Segment: 外碎裂}' },
    ],
  },
  {
    chapterId: 'os-ch08',
    title: '08 · Virtual Memory 與 Thrashing',
    formulas: [
      { name: 'VM 有效記憶體存取時間（PF Ratio = $p$）', tex: '\\text{EAT} = (1 - p) \\cdot m + p \\cdot (\\text{PF Service Time} + m)' },
      { name: 'Working Set 與 Thrashing 判據', tex: 'D = \\sum_{i} \\text{WSS}_i > m \\; (\\text{總可用 Frames}) \\implies \\text{Thrashing（須 Swap Out）}' },
      { name: 'Stack Property 與 TLB Reach', tex: '\\text{OPT / LRU 無 Belady Anomaly（FIFO 會）} \\; ; \\; \\text{TLB Reach} = |\\text{TLB}| \\times \\text{Page Size}' },
    ],
  },
  {
    chapterId: 'os-ch09',
    title: '09 · Disk 排班、File 與 RAID',
    formulas: [
      { name: '磁碟存取時間組成', tex: 'T_{\\text{access}} = T_{\\text{seek}} + T_{\\text{rot}} + T_{\\text{transfer}} \\quad , \\quad \\bar{T}_{\\text{rot}} = \\frac{1}{2} \\cdot \\frac{60}{\\text{RPM}}' },
      { name: 'UNIX i-node 最大可定址塊數', tex: 'N_{\\max} = N_{\\text{direct}} + P + P^2 + P^3 \\quad , \\quad P = \\left\\lfloor \\frac{\\text{Block Size}}{\\text{Ptr Size}} \\right\\rfloor' },
      { name: 'RAID 可用容量與容錯（$N$ 顆同容量碟）', tex: '\\text{RAID 0: } N\\,(0) \\; ; \\; \\text{RAID 1: } \\tfrac{N}{2} \\; ; \\; \\text{RAID 5: } N-1\\,(1) \\; ; \\; \\text{RAID 6: } N-2\\,(2)' },
    ],
  },
];
