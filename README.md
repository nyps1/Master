# Master｜研究所考古題檢討與備考紀錄

本倉庫用於管理 116 學年度研究所考試（清大資應、成大工科、政大資工、中山電機及歷屆練筆校系）之考古題檢討、錯題根因分析與二刷進度追蹤。

## 檔案導覽

- [考古檢討.md](./考古檢討.md)：刷題分數追蹤總表、失分根因代碼（`E1` 至 `E6`）、六大核心考科弱點檢核清單、可複製之單份考卷檢討範本與格式示範。

## 日常更新流程

```bash
# 1. 更新考古檢討.md 後檢視異動
git status

# 2. 提交本次檢討紀錄
git add 考古檢討.md
git commit -m "review(school): add YYYY subject exam review"

# 3. 推送至 GitHub（若 Windows Schannel 出現憑證錯誤，可加上 -c http.sslBackend=openssl）
git push origin main
```
