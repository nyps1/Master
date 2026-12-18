# 環境依賴清單（DEPENDENCIES）

本文件列出 Discrete Lab 離散數學互動視覺化教學網站所需之系統層級執行環境、前端套件與資料解析工具之精確版本號，確保跨機器環境重現性。

## 1. 系統層級依賴（System Runtime）

| Package Name | Version | Purpose |
| :--- | :--- | :--- |
| Node.js | `20.20.0` | 前端建置與 Vite 開發伺服器執行環境 |
| npm | `10.8.2` | 前端套件依賴管理與指令執行工具 |
| Python | `3.10.11` | 執行 Markdown 離散筆記解析與 Pydantic 結構化驗證腳本 |

## 2. 前端應用程式依賴（Frontend Dependencies）

| Package Name | Version | Purpose |
| :--- | :--- | :--- |
| `vue` | `3.5.47` | Vue 3 Composition API 核心響應式元件框架 |
| `katex` | `0.16.47` | 高效能同步 LaTeX 數學公式排版與渲染引擎 |
| `marked` | `15.0.12` | 將 14 份離散數學 Markdown 筆記解析為語意化 HTML |
| `dompurify` | `3.5.1` | 淨化 Markdown 與 KaTeX 輸出之 HTML，防範 XSS 注入風險 |

## 3. 前端開發與建置工具（Dev Dependencies）

| Package Name | Version | Purpose |
| :--- | :--- | :--- |
| `vite` | `6.4.6` | ESM 模組打包器、HMR 開發伺服器與產線建置工具 |
| `@vitejs/plugin-vue` | `5.2.4` | Vite 官方 Vue 單一檔案元件（SFC）編譯外掛 |

## 4. Python 資料管線依賴（Data Pipeline）

| Package Name | Version | Purpose |
| :--- | :--- | :--- |
| `pydantic` | `2.12.5` | 強制驗證 276 題離散例題、紅字勘誤旗標與章節結構之資料型別 |

## 5. 環境安裝與啟動指令

### 5.1 安裝前端依賴

```bash
git clone https://github.com/nyps1/Master.git
cd Master
npm install
```

### 5.2 重新解析 14 份來源 Markdown 筆記（選用）

專案已內建解析完成之 `src/data/generated_examples.json`。若日後更新 `source_md/` 內之 `.md` 筆記，可重新執行：

```powershell
pip install pydantic==2.12.5
npm run parse
```

### 5.3 啟動本地開發伺服器

```powershell
npm run dev
```

啟動後於瀏覽器開啟 `http://127.0.0.1:5173/` 即可進入三欄式互動學習工作區。

### 5.4 產線建置與預覽

```powershell
npm run build
npm run preview
```
