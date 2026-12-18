# 楊梅高中新聞時光膠囊

以 Three.js 製作的互動新聞檔案室。點選桌上的年份膠囊，搜尋當年剪報，再點標題開啟 Google Drive 原檔。首頁位於根目錄的 `index.html`，已附可直接部署的檔案。

![楊梅高中新聞檔案室桌機版](docs/desktop.png)

[手機版畫面](docs/mobile.png) · [新聞剪輯原始資料夾](https://drive.google.com/drive/folders/13BCUSDr706Oahv922mA8EaUQfSoAPxsb)

交付時已收錄 2009 至 2026 年共 18 個資料夾、340 份 PDF 和 1 張 PNG。2015 年資料夾目前為空。另預留 2027 至 2036 年的膠囊。日後依當年與最後一個年度資料夾中較晚的年份，自動往後保留十年。

## 上傳 GitHub Pages

1. 解壓縮 `YMHS-News-GitHub.zip`。在 GitHub 建立儲存庫，例如 `ymhs-news`。
2. 選擇 **Add file → Upload files**，上傳解壓縮後的全部檔案與資料夾，保留目錄結構。確認 `index.html` 和 `README.md` 直接位於 `main` 分支的根目錄。請勿只上傳 ZIP 或多包一層資料夾。
3. 在 **Settings → Pages** 的 **Build and deployment** 選擇 **Deploy from a branch**，設定 **main** 和 **/(root)**，按 **Save**。若網頁上傳時略過隱藏檔，可在 GitHub 根目錄建立空白 `.nojekyll`。
4. 等待 Pages 部署成功，開啟 Settings → Pages 顯示的網址。一般專案網址格式為 `https://帳號.github.io/ymhs-news/`。所有資源都用相對路徑，儲存庫可改名。
5. 開啟「年份總覽」，點選一個有剪報的年份，再點標題驗證原檔。開啟「操作說明」可找到 PWA 安裝入口。

這條部署路徑不需要執行 npm 指令。GitHub Pages 會公開網站、剪報標題及檔案 ID。上傳前請確認公開範圍與素材使用權。原始 PDF、PNG 剪報仍留在 Drive，網站不變更其分享權限。詳見 [GitHub Pages 發布來源說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 操作與安裝

| 功能 | 使用方式 |
| --- | --- |
| 選擇年份 | 點膠囊或年份總覽。時間軸可滑動，點年份移至該年，再點中央年份開啟。 |
| 搜尋與閱讀 | 在當年清單輸入標題或日期，例如 `12.23`。點標題讀取原檔，預覽受限時可選「另開視窗」。 |
| 移動鏡頭 | 滑鼠拖曳旋轉、滾輪縮放。觸控裝置用單指旋轉、雙指縮放。回轉箭頭可回到全景。 |
| 鍵盤 | ← → 選年份、Enter 開啟、Esc 返回。 |
| 檔案室 | 點對話圖示找檔案員與機器人，旋轉校舍模型。點「典藏統計」查看年度數量與可暫停的儀表。音效預設關閉。 |

手機直向以中央膠囊為主。平板與桌機依寬高比調整膠囊排列、時間軸刻度與控制項位置。支援 WebGL 2 的瀏覽器可顯示 3D 場景，其他裝置可使用年份按鈕和總覽。

- **Chrome、Edge 及 Android** 可點右上角「？」→「安裝到裝置」。若瀏覽器未提供安裝提示，請查看瀏覽器選單。詳見 [MDN 的安裝說明](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)。
- **iPhone 或 iPad** 請在 Safari 使用「分享」→「加入主畫面」。如有「以 Web App 打開」選項，請開啟再按「加入」。參閱 [Apple 操作說明](https://support.apple.com/zh-tw/guide/iphone/iphea86e5236/ios)。
- **離線使用** 首次請連網開啟 HTTPS 網站，等待 Service Worker 快取完成。之後可離線載入場景、年份、標題搜尋與統計。PDF 和圖片原檔需要網路及 Drive 閱讀權限。瀏覽器清除網站資料後，需再次連線載入。

## 更新新聞

在原始 Drive 資料夾下新增 `2027年` 或 `2027` 等年度資料夾。將 `2027.03.01_主題.pdf` 直接置於該年度下。也支援日期不補零、省略底線、YYYYMMDD、PNG 及 JPG。歸屬年度依資料夾判定。未辨識日期的檔案仍會列出名稱。

### 手動更新靜態網站

在已安裝 Node.js 22 以上版本的專案根目錄執行以下指令。

```sh
npm run sync
```

確認筆數後，把更新的 `public/catalog.js` 提交至 GitHub。首頁重新載入時優先取得最新索引。只改動剪報索引時無須重新打包。

### 選用每日自動同步

預設的分支部署只會發布已提交的檔案。若希望網站定期從 Drive 抓取最新標題，可改用隨附的 [GitHub Actions 範例](examples/pages.yml.example)。

1. 在 **Settings → Pages** 將來源改成 **GitHub Actions**。
2. 如需完整分頁，將已啟用 Google Drive API 的金鑰存入 **Settings → Secrets and variables → Actions**，命名為 `DRIVE_API_KEY`。請勿把金鑰寫入程式庫。
3. 將 `examples/pages.yml.example` 的內容另存為 `.github/workflows/pages.yml`，提交至 `main`。可在 Actions 手動執行，並查看執行記錄。
4. 範例會在推送至 main 或每日 UTC 20:17（臺灣次日 04:17）嘗試更新，並部署當次生成的網站。它不會回寫儲存庫。同步失敗時不會取代上次成功的部署。範例尚未啟用。詳見 [GitHub Pages 自訂工作流程](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

**同步限制** 未設金鑰時，程式讀取 Drive 公開資料夾網頁，依 ID 新增與更新可見檔案。這個方式會受 Google 網頁格式和分頁限制，也會保留舊索引中已刪除的項目。建議正式維護時設定 `DRIVE_API_KEY` 逐頁重建索引，尤其在資料量增加或有移動、刪除檔案時。金鑰只用於伺服器端讀取公開資料，不能取得私人檔案權限。

## 本機預覽及開發

直接開啟 `index.html` 可以預覽內附清單。PWA 功能請透過 HTTPS 或本機伺服器測試。

```sh
npm start
```

開啟 [本機預覽](http://127.0.0.1:4180/)。伺服器使用 Node.js 內建模組，啟動時與每小時同步索引一次。重新整理後可看到更新。按 Ctrl+C 停止。可透過環境變數 `PORT` 指定連接埠，或設 `NO_SYNC=1` 停用本機同步。

| 指令 | 用途 |
| --- | --- |
| `npm ci` | 安裝鎖定版本的開發套件。 |
| `npm run build` | 編譯 src、匯出字型、更新 precache.js。變動 HTML、CSS、PWA 程式或場景後請重新執行，並提交更新的輸出檔。 |
| `node precache.mjs` | 只重新產生快取清單與版本。新增靜態素材時請先更新清單來源。 |
| `npm run icons` | 以 public/校徽.jpg 匯出四款安裝圖示，需安裝 Chrome。 |
| `npm run test:pwa` | 透過臨時子目錄預覽檢查安裝條件、圖示、八種畫面尺寸、伺服器關閉後的離線搜尋與重新連線。 |
| `npm test` | 執行 PWA 與 3D、剪報及觸控流程測試。使用本機 Chrome，測試範例依交付時的 2026 年清單撰寫。 |

## 專案結構

```text
.
├── index.html                  首頁
├── README.md                   本說明
├── .nojekyll                   靜態網站設定
├── .gitignore                  排除本機套件與測試產物
├── manifest.webmanifest        安裝名稱、啟動頁、範圍及圖示
├── pwa.js                      安裝入口、連線狀態和註冊
├── sw.js                       離線快取及索引更新策略
├── precache.js                 產生的靜態資源清單和版本
├── public/
│   ├── app.js                  編譯完成的 Three.js 應用程式
│   ├── catalog.js              年度、檔名及 Drive ID
│   ├── style.css               響應式版面和元件樣式
│   ├── room.png                報社背景
│   ├── 校徽.jpg                原始校徽
│   ├── icons/                  180、192、512 及遮罩圖示
│   ├── fonts.css               字型設定
│   ├── fonts/                  繁體中文字型與授權
│   └── THREE-LICENSE.txt       Three.js 授權
├── src/
│   ├── app.js                  年份、搜尋、閱讀器與音效
│   ├── scene.js                場景、光源、鏡頭及觸控操作
│   ├── capsule.js              膠囊及材質
│   ├── desk.js                 木桌模型
│   ├── guide.js                檔案員模型
│   └── museum.js               校舍、機器人及儀表
├── docs/                       桌機與手機預覽圖
├── examples/pages.yml.example  選用的自動同步部署範例
├── server.mjs                  本機預覽
├── sync.mjs                    雲端硬碟索引同步
├── build.mjs                   前端打包
├── icons.mjs                   圖示輸出
├── precache.mjs                快取清單生成
├── pwa-test.mjs                安裝、離線和版面測試
├── test.mjs                    互動流程測試
├── package.json                套件和指令
└── package-lock.json           套件版本鎖定
```

復古報社背景為生成圖像，校舍和角色為創作模型。新聞內容以 Google Drive 原始剪報為準。字型與 Three.js 授權隨檔附上。
