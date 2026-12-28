# SR 樂園 · 重拾歡笑

本專案是 5DAY 的 Nuxt 網站，遊戲在 /park/，保留原站其他頁面。第一章開放 G01–G05。入口開幕後依序開放 G06–G12 與 21 座主題遊具，共 104 關。

## 啟動與部署

建議 Node 22，執行 npm ci、npm run dev 後開啟 http://localhost:3005/park/ 。
npm run typecheck 檢查型別，npm test 跑規則測試。npm run generate 產出 .output/public。可用 python3 -m http.server 3005 --bind 127.0.0.1 --directory .output/public 在本機測試靜態版本。啟動後執行 npm run test:browser，需安裝 Chrome。使用 HTTPS 或本機回環網址以啟用瀏覽器分頁鎖。原有 GitHub Pages 工作流程在 main 推送時部署整站。

## 玩法與設定

拖曳或依次點擊相同工具合成，交付後點右下地圖進入樂園修復。左右滑動訂單，點需求圖找素材。一階起一般生成器每次成功產出扣一點體力，沒有次數或冷卻限制，產物隨機飛到任一已解鎖空格，長按約半秒只選取。拖曳物品至背包收納，點擊格內物品取回。背包從八格開始，每增一格花費 10、20、30 顆寶石依序遞增，每四張一般訂單可在地圖自選一台生成器。售票亭每八小時達到累積上限，須主動領取。音效由瀏覽器即時合成，無背景音樂。

## 資料與美術

data/chains.json 依專案提供的《星糖樂園》企劃建立。utils/star.ts 定義棋盤、資源與設施修復規則。start(now, seed) 和 settle(game, time) 接受毫秒時間；正式版使用本地時間。新章節需要增加對應素材、任務、地圖與可玩範圍後再開放。

新版以 SVG 呈現紙景。執行 node scripts/paper.mjs 可重新產生 public/paper 內的白邊物件。Gxx_Ixx 是合成物，Gxx_Pxx 是合成器。face0–3 為角色。ride-0 至 ride-25 各有四種修復狀態。地形由 PaperTerrain.vue 呈現，建築位置、章節、樹木與裝飾配置於 data/paper.ts，地圖依世界座標深度排序。hills.svg 與 grass.svg 為手繪背景。舊版圖集僅保留作歷史參考。星糖存檔升級至 v4，讀取或匯入時移除舊 energy、tick、left、end 欄位。

大地圖以固定比例拖曳。人氣沿用舊有積分，每次修復新增 5 分，現階段不設人氣門檻。售票亭時薪和實領金額均四捨五入，未領取時保留累積進度。七個未推出區域顯示雲霧與章節提示。使用 @panzoom/panzoom 和 lucide-vue-next，授權文字見 public/starpark/third-party-notices.txt。

## 存檔

utils/starSave.ts 使用 IndexedDB starpark:v1 與 localStorage 雙快照，依 rev 讀取最新有效 JSON。v=4，含 63 個 cells、背包 bag、體力與恢復進度、訂單頭像與獎勵、訂單、時間與園區狀態。舊農場 park:farm:v2 不讀不改。不同來源、裝置和瀏覽器無法自動同步，請從設定定期匯出，匯入會取代進度。清除網站資料會移除遊戲紀錄。

## 驗收範圍

自動測試包含首次合成、跨背包訂單、模擬時間推進、第一章開園、舊檔體力轉換、滿盤與營收。Chrome 測試檢查首筆交付、首次修復、重整恢復、斷點尺寸與分頁鎖。尚需 iOS Safari、Android 真機、Firefox、Edge、真人節奏及效能驗收。開場與劇情使用簡短對話，花圃以三種配色切換，各合成器以系列基底搭配不同紙片配件。


## 永久棋盤

7 × 9 棋盤跨設施保留。舊版 56 格整體下移一列，已修復設施沿用，當前設施從首個固定任務開始。第一章依序完成 3、4、4、4、5 張主線訂單。每次切換設施追加三件埋藏物，空間不足時延後。每種啟用合成器獨立抽取普通素材 I01–15 或稀有素材 R01–05，再抽取產物階級。生成器本身 P01–09，四階開始可產出二階道具，七階開始可產出三階道具。

地圖修復後給 1 EXP，主線每張給金幣、寶箱及電池，每座設施最後一關獎勵升為二階。一般訂單除金幣外有 10% 機率附寶箱、5% 附電池。兩種獎勵生成器免體力，拖曳合成，點擊產出，資源球及金幣點擊領取。初始體力 100，每次升級加 2，每 60 秒回復一點，每十級快一秒，最低 30 秒。開發版設定可補滿體力。

## 主題園區與寶石

data/rides.json 依通關順序列出主題名稱、遊具和主色。每三座新設施解鎖一組產出器。遊具為原創 SVG，名稱參考 [STAYREAL 商品專區](https://tw.istayreal.com/v2/official/SalePageCategory/526838) 與 [家族介紹](https://www.tmtpost.com/7834034.html)，設施配對為遊戲自訂。

每張固定主線給 2 寶石，設施最後一關改給 5。圖鑑每個已發現編號可領 1，合成產物按同系列、種類和階級記錄，達 1、50、100 次各可領 1、5、10。交付 5、10、25、50、100、200、500、1000 次各領 5。一般訂單不直接給寶石。20 顆回復 100 體力，3 顆加速售票亭 1 小時。舊檔保留圖鑑與訂單進度，個別合成次數自 v4 起算。

## 設施圖檔

將透明背景 PNG、WebP 或 JPG 放入 assets/facility，依遊戲設施順序編號。01 為迎賓大門，02 為售票亭，03 為發電站，04 為噴泉廣場，05 為星光拱門，06 起依 data/rides.json 排序。第 06 和 07 號尚未加入時先沿用同主題的 01、02。重新建置即可更新招牌及任務卡。大門和售票亭從第一關開始使用主題圖片。舊存檔按已完成設施數沿用進度，原第二座設施對應新版售票亭。

## SR 樂園平衡設定

編輯 `data/game-config.json`，各區的 `_comment` 說明欄位順序與單位。使用標準 JSON 語法。開發模式儲存後由 Vite 更新，正式版請重新執行 `npm run generate`。已經抽好的寶箱保留原有掉落清單，測試新參數時請使用新取得的寶箱。

- `leveling.tiers` 設定各級 EXP 門檻及寶石獎勵。修復前四座各升一級，之後每兩座升一級，直到下一個門檻。升級自動補 50 雞腿，可超過上限。升級寶石與雞腿同步自動入帳。
- `generators.odds` 每列第一個值是稀有率，後三項合計須為 100。前五座同系列最遲第九次出稀有物，之後第十二次保底。
- `multipliers.modes` 第五座修好後開放 ×2。一般生成器共用倍率，×4 和 ×8 預設關閉。寶箱和電池不扣雞腿，也不套用倍率。
- `chests` 和 `batteries` 的 ranges 控制整箱總值，weights 控制拆分面額的相對權重。第一項權重須大於零，以便補足尾數。
- `npm run test:balance` 用固定種子模擬兩萬次前五座主線，另抽樣各階生成器與獎勵。模型按素材等值單位計算，不模擬格位整理、一般訂單、自然回復、電池及寶石兌換。

## 樂園音樂

背景音樂採用 Blue Lava 的 [Melodic Autumn](https://blue-lava.itch.io/melodic-autumn-free-music-pack) 中 2.2 Falling Leaf Path_Autumnly Town – Loop1，作者以 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 公開。原始循環 WAV 轉為 AAC 128 kbps。施工聲由 Web Audio 即時合成。
