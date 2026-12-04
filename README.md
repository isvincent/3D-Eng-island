# 🌿 英語森友島｜115 學測英文 3D 漫遊

和可愛的動物夥伴一起漫遊 **八座 3D 學習島**，閱讀 115 學測英文各大題的中英大意，認識重要單字與片語。
網站支援 **RWD 響應式版面**（手機直式／橫式、平板、桌機）與 **PWA**（可安裝到主畫面、離線閱讀）。

> 共 8 座島、11 個主題、43 則中英大意、104 筆單字片語。

---

## ✨ 功能特色

| 類別 | 內容 |
| --- | --- |
| 3D 群島 | Three.js 打造的八座海島與幾何動物，可拖曳旋轉、滾輪或雙指縮放、點動物開始閱讀 |
| 動物散步 | 小動物會在島上四處走動，會避開房子、樹木與長椅；點牠會停下來轉頭看你。地圖右側 🐾 按鈕可開關 |
| 英文發音 | 每個單字、片語、例句與英文大意旁都有 🔊 按鈕，可切換正常／慢速／超慢三種語速 |
| 學習內容 | 每座島對應一個學測大題：文章大意（中文說明＋英文重點）、單字片語（中文意思＋短搭配） |
| 學習紀錄 | 收藏字詞、單字口袋搜尋、閱讀進度、暫停續讀；資料保存在瀏覽器 `localStorage` |
| RWD | 手機直式、手機橫式、平板、桌機、4K 各有專屬版面；支援瀏海螢幕安全區域 |
| PWA | 可安裝到主畫面、整站離線快取、新版本提示更新、離線狀態提示、捷徑「單字口袋」 |
| 無障礙 | 鍵盤操作（方向鍵、＋／－、Home）、`prefers-reduced-motion` 減少動態、ARIA 標籤 |

## 🆕 v3.2 新功能

**小動物四處走動**（`js/world.js` 的 `createWalker()`、`updateWalkers()`）
- 每隻動物有自己的步態：兔子和小鳥跳著走、烏龜慢慢爬、羊駝悠閒散步。
- 隨機選擇草地上的目的地，並檢查路線上沒有房子、樹、長椅、信箱等障礙物；走到後休息幾秒再出發。
- 影子會跟著動物移動；點選動物時，牠會停下來轉身面向你。
- 系統開啟「減少動態效果」時，動物仍會散步，但速度較慢、不跳躍，而且只有在動物移動時才重繪畫面。按 🐾 可完全停止。

**英文發音**（`js/speech.js`）
- 使用瀏覽器內建的 Web Speech API，不需要伺服器或 API 金鑰。
- 自動在所有標記 `lang="en"` 的英文內容旁加上 🔊 按鈕（閱讀筆記本與單字口袋）。
- 自動挑選較自然的英語語音（如 Google US English、Microsoft Aria），語速設定會記在這台裝置。
- 再按一次可停止；關閉面板或切換到背景時會自動停止。
- 可用的語音取決於作業系統與瀏覽器；部分線上語音（如 Chrome 的 Google 語音）離線時會改用系統內建語音。

## 🚀 v3.1 優化重點

**3D 效能**
- **裝置分級畫質**：依觸控、螢幕大小、CPU 核心數、記憶體與省流量模式，自動選擇低／中／高畫質（像素比、陰影貼圖解析度、抗鋸齒）。
- **動態解析度**：每 90 幀統計平均幀時間，低於 40fps 自動降低解析度，效能充足時再逐步調回。
- **閱讀面板開啟時降頻**：3D 背景從 60fps 降到約 15fps，省電、降溫。
- **減少動態模式只在需要時重繪**：開啟 `prefers-reduced-motion` 時，畫面有變化才重新繪製。
- **島嶼標籤改用 `transform` 定位**並重複使用向量物件，減少版面重排與記憶體回收。
- **ResizeObserver 節流**到每幀一次，並跟隨螢幕 DPR 變化（例如視窗拖到另一台螢幕）。
- **WebGL context lost / restored** 處理，GPU 重置後自動恢復。
- `modulepreload` 預先平行下載 Three.js 與各模組，縮短首次載入時間。

**觸控**
- 新增 **雙指縮放（pinch zoom）**，拖曳與點選不會互相誤觸。

## 📁 專案架構

```
english-islands-115/
├── index.html                  # 首頁（入口）
├── manifest.webmanifest        # PWA 設定：名稱、圖示、主題色、捷徑
├── sw.js                       # Service Worker：離線快取與版本更新
├── css/
│   ├── style.css               # 主要版面與元件樣式
│   ├── world-ui.css            # 3D 地圖上的介面元件
│   ├── study.css               # 閱讀筆記本（大意、單字）樣式
│   └── responsive.css          # RWD 補強（橫式手機、平板、安全區域）與 PWA 元件
├── js/
│   ├── app.js                  # 介面邏輯、閱讀紀錄、暫停續讀
│   ├── world.js                # Three.js 3D 場景、動物、相機與效能調整
│   ├── content.js              # 八座島的基本資料
│   ├── study-data.js           # 文章大意與單字片語
│   ├── pwa.js                  # PWA：註冊 SW、安裝按鈕、更新提示、離線提示
│   └── speech.js               # 英文發音（Web Speech API）與語速切換
├── vendor/
│   └── three.module.js         # Three.js 0.170.0（MIT）
├── icons/                      # App 圖示（favicon、192、512、maskable、Apple）
├── .github/workflows/
│   └── deploy.yml              # 推送到 main 後自動部署 GitHub Pages
├── server.mjs                  # 本機開發用的小型靜態伺服器（不需安裝套件）
├── package.json
├── .nojekyll                   # 讓 GitHub Pages 原樣提供所有檔案
├── .gitignore
├── THIRD_PARTY_NOTICES.txt     # 第三方授權（Three.js MIT）
└── README.md
```

## 💻 本機執行

需要 [Node.js](https://nodejs.org/) 18 以上（不需要 `npm install`）。

```bash
npm start
# 或 node server.mjs
```

開啟 <http://127.0.0.1:4173>。

> ⚠️ 請用伺服器開啟，不要直接雙擊 `index.html`：ES 模組與 Service Worker 在 `file://` 下無法運作。

語法檢查：

```bash
npm run check
```

## 🌐 上傳到 GitHub 並發佈

```bash
cd english-islands-115
git init
git add .
git commit -m "英語森友島 v3.2.0：3D 優化、RWD、PWA、動物散步、英文發音"
git branch -M main
git remote add origin https://github.com/<你的帳號>/english-islands-115.git
git push -u origin main
```

接著擇一啟用 GitHub Pages：

- **方式 A（建議，已附自動部署）**：Repo → **Settings → Pages → Build and deployment → Source** 選 **GitHub Actions**。之後每次推送到 `main` 都會自動檢查語法並部署。
- **方式 B（最簡單）**：Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾 `/ (root)`。

完成後網址為 `https://<你的帳號>.github.io/english-islands-115/`。
所有路徑都是相對路徑，放在子目錄也能正常運作；GitHub Pages 為 HTTPS，PWA 安裝與離線功能會自動啟用。

## 📲 安裝成 App（PWA）

| 裝置 | 安裝方式 |
| --- | --- |
| Android／Chrome、Edge（桌機） | 點右上角的「安裝」按鈕，或網址列的安裝圖示 |
| iPhone／iPad（Safari） | 分享 → 「加入主畫面」（首次開啟會提示） |

第一次開啟後整個網站（含 3D 引擎）都會被快取，之後**沒有網路也能使用**。

### 更新網站內容時

修改任何檔案後，請把 `sw.js` 最上方的 `VERSION` 加一（例如 `v3.2.1` → `v3.2.2`）。
使用者下次開啟時會看到「小島有新版本了！」提示，點「立即更新」即可。
新增檔案時，也請把路徑加進 `sw.js` 的 `PRECACHE` 清單。

## 🛠️ 修改內容

- 島嶼名稱、位置、動物：`js/content.js`
- 文章大意、單字片語：`js/study-data.js`
- 3D 畫質分級門檻：`js/world.js` 的 `detectQuality()`

## 📝 說明與授權

- 試題素材來自 115 學年度學科能力測驗英文考科；文章大意、例句與字詞整理為本站編寫，供學習使用。
- 海島與幾何動物為原創模型。
- [Three.js](https://threejs.org/) 0.170.0 採 MIT 授權，全文見 `THIRD_PARTY_NOTICES.txt`。
- 學習紀錄只保存在目前瀏覽器，不會上傳，也沒有跨裝置同步。
