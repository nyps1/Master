# Discrete Lab · 離散數學互動視覺化教材

> **線上網站（Google Cloud Run）**：https://master.cloud.run （備用預設網址：https://discrete-lab-484217967848.us-east1.run.app）  
> **設計參考**：本網站參考 [byte-sized-algorithms.vercel.app](https://byte-sized-algorithms.vercel.app) 之溫暖紙張美學、三欄式步進工作區與等角 3D SVG 圖解風格所製作。

以溫暖紙張美學、三欄式步進工作區與等角 3D SVG 圖解打造的**離散數學互動教學網站**。完整收錄 15 份離散數學 Markdown 筆記（第 1–257 頁、全 13 章），將 **26 堂互動視覺化單元（60 個推導步驟）**、**276 題例題詳解**、**138 題紅字手寫勘誤**、**22 題空題與團隊補充參考解法**與 **5 份觀念附錄總表**整合為單頁式互動學習平台。

---

## 核心功能

- **互動課程（`#/<lesson-slug>/<step>`）**
  - **左欄章節目錄**：13 章樹狀目錄、即時章節完成數與總進度條（行動版支援抽屜收合）。
  - **中央等角 3D SVG 舞台**：內建 8 種等角投影視覺化引擎（`tree`、`blocks`、`venn`、`mapping`、`matrix`、`graph`、`poset`、`automata`），並直接連結對應筆記例題。
  - **底部水平步進器**：可點選任一步驟或使用鍵盤 `←` / `→` 逐步推進。
  - **右欄三卡同步推導**：教學解說與紅字提醒卡、深色形式化推導／演算法高亮卡、即時變數狀態卡。
- **例題題庫（`#/practice`）**
  - 完整收錄全冊 **276 題**例題詳解，使用 `marked` + `KaTeX` + `DOMPurify` 安全渲染數學公式與表格。
  - 支援**章節篩選**、**關鍵字／頁碼搜尋**、**僅看含紅字勘誤（138 題）**、**僅看空題與補充詳解（22 題）**。
  - 內建**自我測驗模式**（預設遮蔽推導與答案，作答後可手動展開詳解）與**已練習標記**。
- **公式速查（`#/cheatsheets`）**
  - 彙整全 13 章高頻定理與計數公式卡，可直接跳轉至對應視覺化課程。
  - 收錄原筆記 **5 份核心附錄與觀念總表**（函數觀念圖、第 12 章代數結構總表、第 13 章 Chomsky 文法階層等）。
- **學習進度（`#/progress`）與全域搜尋（`Ctrl + K`）**
  - 追蹤各章課程完成率與題庫練習覆蓋率，進度與**淺色紙張／深色墨水主題**自動儲存於瀏覽器 `localStorage`。
  - 跨 26 堂互動課與 276 題例題的即時指令面板搜尋，支援鍵盤上下選擇與跳轉。

---

## 全冊 13 章課程與題庫總覽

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

## 技術棧與目錄結構

- **前端框架與建置**：Vue 3（Composition API）、Vite 6、`@vitejs/plugin-vue`
- **數學與筆記渲染**：KaTeX、Marked、DOMPurify（於 `src/utils/mathMarkdown.js` 先行保護 `$$...$$` 與 `$...$` 區塊，避免 Markdown 語法破壞 LaTeX 公式）
- **視覺化引擎**：純函式資料驅動等角 3D SVG 繪圖原語與策略註冊表（`src/visualizers/`）

```text
.
├── index.html                        # 應用程式進入點與字型載入
├── vite.config.js                    # Vite 開發伺服器與產線分塊建置設定
├── package.json                      # 專案指令與前端依賴宣告
├── server.js                         # 零依賴 Node.js 靜態伺服器入口（Cloud Run 監聽 $PORT 提供 dist/）
├── .gcloudignore                     # Cloud Run --no-build 上傳忽略清單
├── DEPENDENCIES.md                   # 完整環境與套件版本清單
├── source_md/                        # 15 份離散數學原始 Markdown 筆記與總索引（p. 1–257）
└── src/
    ├── main.js                       # Vue 應用程式掛載點與 KaTeX／樣式匯入
    ├── App.vue                       # 主版面殼層與分頁切換
    ├── components/                   # TopBar、CourseSidebar、IsometricStage、LessonStepper、
    │                                 # RightRail、PracticeView、CheatsheetsView、ProgressView、SearchModal
    ├── composables/
    │   └── useCourseNavigation.js    # Hash 路由同步、快捷鍵、主題與 localStorage 進度管理
    ├── data/
    │   ├── curriculumRepository.js   # 課程、題庫、附錄與搜尋統一資料存取層
    │   ├── lessonsPart1.js           # 第 01–06 章互動視覺化單元資料
    │   ├── lessonsPart2.js           # 第 07–13 章互動視覺化單元資料
    │   ├── cheatsheets.js            # 全 13 章公式速查卡資料
    │   └── generated_examples.json   # 預先解析完成之 276 題例題與 5 份附錄資料集
    ├── visualizers/
    │   ├── isoPrimitives.js          # 30° 等角立方體、斜線網底、箭頭與標籤膠囊原語
    │   └── sceneRegistry.js          # 8 種等角視覺化場景策略註冊表
    ├── utils/
    │   └── mathMarkdown.js           # Markdown + KaTeX 安全混合渲染管線
    └── styles/
        ├── tokens.css                # 淺色紙張／深色墨水設計權杖與無障礙焦點樣式
        └── layout.css                # 三欄式工作區、題庫閱讀器與響應式版面樣式
```

---

## 快速開始

### 環境需求

- Node.js `20+`
- npm `10+`

完整套件版本請參閱 [DEPENDENCIES.md](./DEPENDENCIES.md)。專案已內建解析完成的 `src/data/generated_examples.json`，可直接安裝依賴後啟動，無須額外前置建置步驟。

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
| `Ctrl + K` / `⌘ + K` | 開啟或關閉全域搜尋指令面板 |
| `Esc` | 關閉搜尋視窗或行動版側邊欄 |
