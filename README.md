# 午後的五葉松

**[開啟網頁：https://6608-liedrz.github.io/wuhou-wuyesong/](https://6608-liedrz.github.io/wuhou-wuyesong/)**

台中谷關兩天一夜。一張往左展開的長卷繪本。純靜態網頁，沒有建置步驟。

- `index.html`：全文與場景。每個 `<section>` 是一景，`data-paper` 是那一景的紙色，`data-sun` 是太陽的透明度與位置。
- `style.css`：所有插圖共用一條地平線（`--ground`）和一個比例（`--k`）；圖上的 `--g` 是圖中地平線離底邊的距離，`--s` 是該圖的縮放。
- `script.js`：捲動推動長卷、紙色與太陽、吊橋進度。沒有它時，頁面仍可橫向捲動閱讀。
- `art/`：去背後的插圖，以 Gemini 依文字描述生成。
- `font/`：標題用的芫荽 Iansui 子集（SIL OFL 1.1），只含頁面用到的字。改了文字若有新字，要重新產生子集。內文與結尾說明用 Noto Serif TC 子集（同為 OFL 1.1），標題與最後兩句用芫荽。

改了 `style.css` 或 `script.js` 之後，把 `index.html` 裡的 `?v=` 加一，讀者的瀏覽器才不會沿用舊檔。
