# Discrete Lab · OS Lab｜離散數學與作業系統互動視覺化教材

> **線上網站（Google Cloud Run）**：https://master.cloud.run （備用預設網址：https://discrete-lab-484217967848.us-east1.run.app）  
> **設計參考**：本網站係參考 [byte-sized-algorithms.vercel.app](https://byte-sized-algorithms.vercel.app) 之溫暖紙張美學、三欄式步進工作區與等角 3D SVG 圖解風格所製作。

整合**離散數學（Discrete Lab）**與**作業系統（OS Lab）**的雙科互動教學網站。點擊左上角品牌按鈕（`Discrete Lab ⇄ OS`／`OS Lab ⇄ Discrete`）即可一鍵切換科目、專屬主題色系（珊瑚紅／深青綠）與獨立學習進度：

- **Discrete Lab（離散數學）**：全 13 章（`p. 1–257`）、**26 堂互動視覺化單元（60 步驟）**、**276 題例題詳解**（含 138 題紅字勘誤與 22 題補充解法）、13 張公式速查卡、5 份觀念附錄與 81 張 Mermaid 圖表。
- **OS Lab（作業系統）**：全 10 章（wjungle 筆記 `p. 1–243`）、**20 堂互動視覺化單元**、**191 節完整核心講義**、**185 張即時渲染 Mermaid 架構／狀態圖**、10 張必考公式速查卡與 7 份章節比較總表附錄。

---

## 核心功能

- **左上角一鍵雙科切換（`Discrete Lab` ↔ `OS Lab`）**
  - 離散數學採 `#/<lesson>/<step>` 路由與珊瑚紅強調色；作業系統採 `#/os/<lesson>/<step>` 路由與深青綠強調色，各科進度與最後瀏覽位置獨立持久化於 `localStorage`。
- **互動課程（三欄式步進工作區）**
  - **左欄章節目錄**：樹狀展開各章單元、即時完成勾選與總進度條（行動版支援抽屜收合）。
  - **中央等角 3D SVG 舞台**：內建 8 種等角投影視覺化引擎（`tree`、`blocks`、`venn`、`mapping`、`matrix`、`graph`、`poset`、`automata`），並直接連結對應原筆記詳解。
  - **底部水平步進器與右欄三卡同步推導**：支援鍵盤 `←` / `→` 逐步推進，同步高亮形式化演算法／定理與即時狀態追蹤。
- **例題題庫（離散 276 題）／核心講義（OS 191 節）**
  - 採用 `marked` + `KaTeX` + `DOMPurify` + `mermaid/slim`（靜態註冊 `flowchart` 與 `state` 外掛）即時渲染數學公式、表格、`[!IMPORTANT]` / `[!NOTE]` 重點提示框與全冊 266 張 Mermaid 向量圖表。
  - 支援章節篩選、全文與頁碼檢索、高頻考點／勘誤／Mermaid 圖表篩選、自我測驗／回想遮蔽模式與研讀完成標記。
- **公式速查與學習進度（`Ctrl + K` 全域搜尋）**
  - 彙整各章必考定理公式卡與原筆記大型比較表附錄，並提供跨單元與講義的即時指令面板搜尋與淺色紙張／深色墨水雙主題切換。

---

## Discrete Lab｜離散數學 13 章總覽

| 章節 | 主題 | 頁碼範圍 | 例題數 | 互動視覺化單元（共 26 堂） |
| :---: | :--- | :---: | :---: | :--- |
| `01` | 邏輯 | p. 1–31 | 23 | 真值逆推與永真式判別 ／ 論證有效性與量詞紅字訂正 |
| `02` | 集合 | p. 32–48 | 21 | 巢狀集合與冪集合奇偶計數 ／ 排容原理與車多項式 |
| `03` | 函數 | p. 49–79 | 41 | 1-1、Onto 與雙射計數 ／ 鴿籠原理與漸近界定 |
| `04` | 數論與歸納法 | p. 80–108 | 26 | 數學歸納法、強歸納與謬誤剖析 ／ 輾轉相除與模乘法反元素 |
| `05` | 排列組合 | p. 109–137 | 41 | 相鄰交錯排列與禁用子字串 ／ Stirling 數與物件分配模型 |
| `06` | 生成函數 | p. 138–154 | 13 | 一般生成函數 OGF 與負二項展開 ／ 指數生成函數 EGF 與排列字串計數 |
| `07` | 遞迴 | p. 155–186 | 39 | 線性遞迴與特徵方程式解法 ／ 非齊次特解、轉換法與費氏恆等式 |
| `08` | 圖論 I | p. 187–203 | 14 | 握手定理、補圖與 Havel-Hakimi ／ 鄰接矩陣 Walk、平面圖與二分圖 |
| `09` | 圖論 II | p. 204–219 | 17 | Euler 迴路與 Hamiltonian 循環判別 ／ 著色多項式與最大流最小切集 |
| `10` | 樹 | p. 220–227 | 11 | 樹的葉節點定理與 Kruskal / Prim MST ／ 滿 m 元樹參數與前中後序轉換 |
| `11` | 關係 | p. 228–242 | 12 | 關係合成、布林矩陣與等價類 ／ 偏序 Hasse 圖與布林正規型 |
| `12` | 代數 | p. 243–247 | 2 | 二元運算交換結合與單位元素計數 ／ 群、子群、Lagrange 定理與同態 |
| `13` | 有限機 | p. 248–257 | 16 | Moore 與 Mealy 有限狀態機設計 ／ Chomsky 文法階層與 NFA 轉 DFA |
| **總計** | **全 13 章** | **p. 1–257** | **276** | **26 堂互動單元（60 步驟）＋ 5 份原筆記附錄** |

---

## OS Lab｜作業系統 10 章總覽

| 章節 | 主題 | 頁碼範圍 | 講義節數 | Mermaid 圖數 | 互動視覺化單元（共 20 堂） |
| :---: | :--- | :---: | :---: | :---: | :--- |
| `00` | 導論與課程架構 | p. 1–3 | 1 | 4 | OS 核心角色與全書四大管理主軸 |
| `01` | 基本論述與系統類型 | p. 4–15 | 5 | 9 | Multiprogramming、Time-Sharing 與即時系統 ／ OS 介面、重要服務與 Spooling 運作 |
| `02` | I/O 運作與硬體保護 | p. 16–26 | 4 | 9 | Polling、Interrupted I/O 與 DMA 演進 ／ Dual-Mode、特權指令與三大硬體保護 |
| `03` | OS 服務、元件與架構 | p. 26–34 | 10 | 9 | System Call 參數傳遞與 Microkernel 架構 |
| `04` | Process 與 Thread 管理 | p. 35–99 | 45 | 41 | Process STD、PCB 與 Context Switch ／ CPU 排班（FCFS/SJF/SRTF/RR） ／ 即時排班（RM/EDF）與多執行緒模型 |
| `05` | Deadlock 與處理方式 | p. 100–119 | 14 | 19 | 死結四條件、RAG 與 Deadlock-Free 定理 ／ Banker's Algorithm 與 Safe State 推演 |
| `06` | Process 同步與通訊 | p. 120–175 | 36 | 27 | Race Condition、CS 與 Peterson/硬體鎖 ／ Semaphore 與經典同步問題 ／ Monitor（Hoare/Mesa）與 Message Passing |
| `07` | Memory 管理 | p. 176–197 | 21 | 21 | 位址繫結、動態載入與連續配置碎裂 ／ 分頁（Paging）、TLB 計算與多層／反轉分頁表 |
| `08` | Virtual Memory 虛擬記憶體 | p. 198–221 | 27 | 16 | Demand Paging、Page Fault 與頁面替換 ／ Thrashing、Working Set 與 Copy-on-Write |
| `09` | Disk 與 File 管理 | p. 222–243 | 28 | 30 | 檔案配置策略與 Unix i-node ／ 磁碟排班演算法（SSTF/SCAN/C-LOOK）與 RAID |
| **總計** | **全 10 章** | **p. 1–243** | **191** | **185** | **20 堂互動單元 ＋ 7 份比較附錄** |

---

## 技術棧與目錄結構

- **前端框架與建置**：Vue 3（Composition API）、Vite 6、`@vitejs/plugin-vue`
- **數學、筆記與圖表渲染**：KaTeX、Marked、DOMPurify、`mermaid/slim`（靜態註冊 `@mermaid-js/diagram-flowchart` 與 `@mermaid-js/diagram-state`）
- **視覺化引擎**：純函式資料驅動等角 3D SVG 繪圖原語與策略註冊表（`src/visualizers/`）

```text
.
├── index.html                        # 應用程式進入點、SVG 圖示與字型載入
├── vite.config.js                    # Vite 開發伺服器與產線分塊建置設定
├── package.json                      # 專案指令與前端依賴宣告
├── server.js                         # 零依賴 Node.js 靜態伺服器入口（Cloud Run 監聽 $PORT 提供 dist/）
├── .gcloudignore                     # Cloud Run --no-build 上傳忽略清單
├── DEPENDENCIES.md                   # 完整環境與套件版本清單
├── scripts/
│   └── build_os_curriculum.py        # 將 source_md/operating_system/ 解析為 OS JSON 資料集
├── source_md/
│   ├── 00_index.md ~ 13_automata.md  # 15 份離散數學原始 Markdown 筆記（p. 1–257）
│   └── operating_system/             # 10 章作業系統（wjungle）原始 Markdown 筆記（p. 1–243）
└── src/
    ├── main.js                       # Vue 應用程式掛載點與 KaTeX／樣式匯入
    ├── App.vue                       # 主版面殼層、參考來源橫幅與雙科分頁切換
    ├── components/                   # TopBar（含左上角雙科切換）、CourseSidebar、IsometricStage、
    │                                 # LessonStepper、RightRail、PracticeView、CheatsheetsView、
    │                                 # ProgressView、SearchModal
    ├── composables/
    │   ├── useCourseNavigation.js    # 雙科 Hash 路由（#/ 與 #/os/）、快捷鍵、主題與獨立進度管理
    │   └── useMermaidRenderer.js     # 主題感知 Mermaid SVG 渲染器（flowchart / state）
    ├── data/
    │   ├── curriculumRepository.js   # Discrete Lab 與 OS Lab 統一資料倉儲介面
    │   ├── lessonsPart1.js / Part2   # 離散數學 26 堂互動單元
    │   ├── cheatsheets.js            # 離散數學 13 章公式速查卡
    │   ├── generated_examples.json   # 離散數學 276 題例題與 5 份附錄資料集
    │   ├── osLessonsPart1.js / Part2 # 作業系統 20 堂互動單元
    │   ├── osCheatsheets.js          # 作業系統 10 章公式速查卡
    │   └── os_generated_sections.json# 作業系統 191 節講義與 7 份比較附錄資料集
    ├── visualizers/
    │   ├── isoPrimitives.js          # 30° 等角立方體、斜線網底、箭頭與標籤膠囊原語
    │   └── sceneRegistry.js          # 8 種等角視覺化場景策略註冊表
    ├── utils/
    │   └── mathMarkdown.js           # Markdown + KaTeX + Alert 提示框安全渲染管線
    └── styles/
        ├── tokens.css                # 雙科（珊瑚紅／深青綠）× 雙主題（淺紙張／深墨水）設計權杖
        └── layout.css                # 三欄式工作區、Mermaid 容器、講義閱讀器與響應式版面
```

---

## 快速開始

### 環境需求

- Node.js `20+`
- npm `10+`
- Python `3.10+`（僅重新解析 `source_md/operating_system/` 時需要，內建已含解析完成 JSON）

### 安裝與執行

```bash
# 1. 下載專案
git clone https://github.com/nyps1/Master.git
cd Master

# 2. 安裝前端依賴
npm install

# 3. 啟動本機開發伺服器（預設埠號 5173）
npm run dev
```

### 更新作業系統講義資料集（選用）

```bash
python3 scripts/build_os_curriculum.py
```

### 產線建置與伺服器啟動（Cloud Run）

```bash
npm run build
npm start        # 啟動 server.js 監聽 $PORT（預設 8080）提供 dist/ 靜態檔
```

---

## 快捷鍵

| 快捷鍵 | 功能 |
| :--- | :--- |
| `←` / `→` | 於互動課程頁面切換上一步／下一步 |
| `Ctrl + K` / `⌘ + K` | 開啟或關閉目前科目的全域搜尋指令面板 |
| `Esc` | 關閉搜尋視窗或行動版側邊欄 |
