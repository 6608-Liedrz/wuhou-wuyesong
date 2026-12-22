# 午後的五葉松｜一天的光

純靜態網頁，不需要後端，也沒有任何 API 金鑰。直接用瀏覽器打開 `index.html` 就能預覽。

- `index.html`：全文與 13 張圖，文字和〈午後的五葉松〉定稿逐字相同
- `style.css`：版面、底色、動態。改某一段的底色，改 `:root` 裡的 `--day-xx`
- `script.js`：文字逐行浮現、太陽軌道、「讓畫面靜止」按鈕
- `art/`：去掉紙底的 WebP 圖（共約 1.6 MB），底色才能透過來。原圖仍在倉庫的 `images/`

第 12 頁的「886」位置在 `style.css` 的 `.badge`。手機系統開啟「減少動態」時，動畫會自動停用。

## 部署
推送到 `main` 後，GitHub Pages 會自動更新 https://6608-liedrz.github.io/wuhou-wuyesong/ 。
網頁是公開的，不要把原始照片、雲端連結或含人臉的圖放進倉庫。
