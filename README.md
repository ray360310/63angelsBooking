# 63 Angels Booking Guide

繁體中文靜態網頁，整理 ROKUSAN ANGEL 與 SUPER SPARK TOKYO 的公開資訊。支援本月與下月行事曆、人物介紹與個人班表、官方座位圖、示意 3D 視角、票價比較及預約試算。

## 本機啟動

需要 Node.js 22 以上、npm 與 curl。

~~~sh
npm ci
npm run dev
~~~

開啟 http://localhost:3000。正式靜態輸出使用 npm run build，結果位於 out/。可用任意靜態主機提供服務。

~~~sh
npm test
npm run typecheck
npm run build
npm run sync
~~~

## 資料更新

同步程式讀取兩店的公開人物、價格及預約頁。各店更新失敗時保留先前資料。圖片直接連向官方來源。SUPER SPARK 首頁中有明確姓名、日期與場次的活動公告會列為活動公告場次。此類資訊僅涵蓋可辨識的活動，完整個人出勤需另外確認。

ROKUSAN 與其他社群圖片班表可人工整理成 JSON，再執行匯入。每筆資料必須附公開來源網址。匯入後同人同日的人工資料優先。

~~~json
[
  {
    "venue": "rokusan",
    "performer": "Ichigo",
    "date": "2027-01-03",
    "sessions": [1, 2],
    "source": "https://example.com/announcement"
  }
]
~~~

上方僅為格式範例，請以實際公告取代。名稱應與官方個人頁一致。

~~~sh
npm run ocr -- /path/to/schedule.png
npm run import:schedule -- reviewed.json
~~~

OCR 需另外安裝 Tesseract 與 jpn、eng 語言資料。辨識結果需人工核對後轉成上述 JSON。匯入會更新 data/schedules.json，提交後隨網站重新建置。

## GitHub Actions 與 Pages

工作流程每天日本時間 06:00 嘗試同步資料，提交更新並建置。也可在 Actions 手動執行。GitHub 排程可能延遲，來源改版或網路限制可能造成更新失敗，請查看工作紀錄。資料超過 48 小時會顯示過期提醒。

預設只產生建置產物。需要公開網站時，在 Settings → Pages 將來源設為 GitHub Actions，並在 Settings → Secrets and variables → Actions → Variables 新增 PAGES_ENABLED，值設為 true。確認 Pages 的存取範圍與圖片使用權後再啟用。工作流程需要 contents 寫入權限以提交快照。

GitHub Pages 通常可由公眾存取，私人儲存庫也可能發布公開網站。若需要限制朋友存取，請使用具備驗證功能的靜態主機。GitHub Pages 本身不提供此 App 的登入功能。

## 使用限制

- 預約試算不會送出訂單或付款。空位、活動價格及最終預約條件以官網為準。
- 座位圖引用官方圖片。3D 場景為方向與距離的示意，並非實際場內照片或精確測量。
- 來源沒有公布的班表維持未知。社群圖片需人工確認。
- 圖片與內容使用須遵守來源網站條款及相關授權。

## 專案結構

src/app 為頁面與樣式，src/components 為介面，src/lib 為資料與座位邏輯，scripts 為同步與匯入工具，data 為公開快照與人工班表，tests 為測試。規格與開發順序位於 docs/。

### 月班表同步

`npm run sync` 會查詢 @azarashipuni2 公開貼文索引，尋找月班表 Google 試算表，並讀取本月與下月工作表。索引由第三方服務提供，可能延遲或無法使用。無法發現新表時會嘗試上次的試算表。來源失敗或格式不符時保留已成功取得的資料。

GitHub Actions 已設定每日約日本時間 06:00 執行，也可從 Actions 手動執行。GitHub 排程可能延遲，須在預設分支啟用工作流程。靜態網頁需重新建置部署才會顯示更新。

彙整表屬第三方資料，僅辨識已對應的人物與明確場館標記。沒有場次標示時顯示未知。Instagram 精選目前需人工登入查核，尚未自動擷取。個人公告可透過 reviewed JSON 匯入。
