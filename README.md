# 心願有聲 網站

> 本專案由 Codex 與 Claude Code 共同開發。AI 修改前請先讀 `CLAUDE.md`／`AGENTS.md` 與 `CHANGELOG.md`。

靜態網站（HTML／CSS／JS），放在 GitHub Pages：https://3mofstudy.github.io/wish-voice/ 。訂單由 Google Apps Script 寫入 Google Sheet（後端程式不放在這個 repo）。

## 頁面
| 檔案 | 內容 |
| --- | --- |
| `index.html` | 首頁：介紹影片、網站用意、祈福流程、價目表 |
| `temples.html` | 寺廟介紹（道教：慈護宮、景福宮；佛教、基督教／天主教建置中） |
| `faq.html` | 常見問題 |
| `quote.html` | 填寫祈福文（信仰、焚燒祈禱文、方案、祈福文範本與字數） |
| `preview.html` | 預覽整體祈禱文、同意免責聲明 |
| `result.html` | 報價、填寫聯絡方式、送出訂單與付款方式（銀行轉帳、街口好友轉帳） |
| `report.html` | 付款回報（付款提醒信內附連結，自動帶入訂單編號） |
| `contact.html` | 聯繫我們（LINE、Email） |

## 要改的值都在 `config.js`
- `periods.*.price`：單次 30、週方案（5 次）120、月方案（每月 22 次）700
- 價目表三欄依序為「方案／基本費用」「錄影加購」「焚燒祈禱文加購」；朗讀次數與原有錄影次數合併在第一欄
- `video.plans`：單次不含錄影（+120 提供 1 次）、週方案含 1 次（+360 改為 5 次）、月方案含 4 次（+1000 改為 22 次）；加價每筆訂單一次，預設不加購
- `burnAddon`：加購焚燒祈禱文，單次 +50、週方案 +100、月方案 +200
- `payment.bank`：銀行、帳號、選填的分行與戶名；未提供的欄位不顯示
- `payment.bank.qrImage`：銀行轉帳 QR 圖，點擊可查看原始大圖；請勿與街口好友轉帳 QR 混用
- `payment.jkoPay`：街口好友轉帳的名稱、代碼與帳號；`qrImage` 指向移除姓名後的網站用 QR 圖，可點擊查看大圖
- 街口轉帳完成後，客人提供付款人的街口暱稱或帳號，存入 Sheet 的「街口付款人資訊」欄；聯絡用 LINE ID 不變
- `line.officialId`、`line.addFriendUrl`：LINE 官方帳號 ID 與加好友連結
- `line.addFriendButtonImage`：LINE 官方提供的加入好友按鈕圖，僅在「聯繫我們」頁面顯示
- 「聯繫我們」提供 LINE 訊息、官方 QR 圖與 Email；加好友按鈕和 QR 僅顯示於此頁。公開客服信箱由 `contactEmail` 設定；客人回報付款時通知信寄到 Apps Script 的 `OWNER_EMAIL`；訂單確認與完成通知以 Email 寄送，有錄影時才附上影片連結
- `line.qrImage`：真實加好友 QR 圖的路徑，留空時隱藏 QR 圖並顯示按鈕加入說明
- `paymentReminder.senderEmail`：付款提醒寄件人；客人在付款頁按「確定」後顯示付款方式，同時由 Apps Script 在背景自動寄信，收件人與金額讀取已送出的待付款訂單，每筆訂單成功寄送後不重寄
- 修改付款帳號、客服信箱、提醒寄件人，或**任何價格**（方案、焚燒祈禱文、廟宇加購、錄影加購、超字費、字數上限、信仰開放與否）後，執行 `rtk proxy node scripts/sync-payment-config.cjs`，再依 `apps-script/部署說明.md` 更新程式、授權及部署版本；不能只改畫面寄件人文字。後端會依同步過去的價目表重新計算金額，只改網站不重新部署 Apps Script，所有訂單都會因金額不一致被拒絕
- 全部換好後，把 `placeholderMode` 改成 `false`，頂端的「測試中」提示就會消失

> 注意：網站與 GitHub 上的檔案是公開的，帳號號碼與 QR 圖任何人都看得到。不要放任何密碼或金流密鑰。

## 安全與防濫用（由 Apps Script 處理）
- 訂單金額由後端依價目表重新計算，網頁送來的金額對不上就拒單
- 訂單編號含 6 位隨機數字；同一筆訂單第一次回報的付款資料不會被之後的回報覆蓋
- 同一 Email 待付款訂單上限、每日訂單總量上限、黑名單、隱藏蜜罐欄位
- 同一收件信箱每天最多收 2 封付款提醒；信件附註「沒有下過訂單請忽略此信」

## 本機預覽
直接用瀏覽器開 `index.html` 即可。
