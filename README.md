# 午後的五葉松｜谷關繪本網頁

純靜態網頁（HTML／CSS／少量 JS），不需要後端，也沒有任何 API 金鑰。

## 檔案
- `index.html`：13 頁圖文，文字逐字取自〈午後的五葉松〉定稿
- `style.css`：紙感版面、手機排版
- `script.js`：圖片載入與佔位框、捲動淡入、頂端進度條
- `images/`：13 張繪本圖 `谷關繪本-01.png` … `谷關繪本-13.png`

## 本機預覽
直接用瀏覽器打開 `index.html`。還沒放圖的頁面會顯示虛線佔位框。

## 第 12 頁的「886」
數字是網頁文字疊在圖上。放圖後若位置不對，在 `style.css` 最後加一行調整，例如：
`#p12 .badge{--badge-x:58%; --badge-y:70%}`

## 部署到 GitHub Pages
1. 在 GitHub 建一個倉庫，把這個資料夾裡的所有檔案（含 `.nojekyll`、`images/`）放到倉庫根目錄。
2. 倉庫 Settings → Pages → Source 選 `Deploy from a branch`，分支 `main`、資料夾 `/ (root)`。
3. 一兩分鐘後網址會是 `https://<帳號>.github.io/<倉庫名>/`。

注意：免費帳號的 GitHub Pages 只能從公開倉庫發布，網頁本身任何人有網址都看得到。
`index.html` 已加 `noindex`，請搜尋引擎不要收錄。
不要把原始照片、雲端連結或含人臉的圖放進倉庫。
