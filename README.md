# 心願有聲 網站

> 本專案由 Codex 與 Claude Code 共同開發。AI 修改前請先讀 `CLAUDE.md`／`AGENTS.md` 與 `CHANGELOG.md`。

靜態網站（HTML／CSS／JS），預計放在 GitHub Pages。

## 頁面
| 檔案 | 內容 |
| --- | --- |
| `index.html` | 首頁 |
| `faq.html` | 常見問題 |
| `quote.html` | 填寫祈福文（信仰、焚化、方案、祈福文範本與字數） |
| `result.html` | 報價計算與付款方式（銀行轉帳、街口好友轉帳） |

## 要改的值都在 `config.js`
- `periods.*.price`：單次 30、週方案（5 次）120、月方案（每月 22 次）700
- 價目表三欄依序為「方案／基本費用」「錄影加購」「焚化加購」；朗讀次數與原有錄影次數合併在第一欄
- `video.plans`：單次不含錄影（+20 提供 1 次）、週方案含 1 次（+80 改為 5 次）、月方案含 4 次（+300 改為 22 次）；加價每筆訂單一次，預設不加購
- `burnAddon`：加購焚化，單次 +50、週方案 +100、月方案 +200
- `payment.bank`：銀行、帳號、選填的分行與戶名；未提供的欄位不顯示
- `payment.bank.qrImage`：銀行轉帳 QR 圖，點擊可查看原始大圖；請勿與街口好友轉帳 QR 混用
- `payment.jkoPay`：街口好友轉帳的名稱、代碼與帳號；`qrImage` 指向移除姓名後的網站用 QR 圖，可點擊查看大圖
- 街口轉帳完成後，客人提供付款人的街口暱稱或帳號，存入 Sheet 第 21 欄「街口付款人資訊」，並列入付款回報通知；聯絡用 LINE ID 不變
- `line.officialId`、`line.addFriendUrl`：LINE 官方帳號 ID 與加好友連結
- `line.addFriendButtonImage`：LINE 官方提供的加入好友按鈕圖，僅在「聯繫我們」頁面顯示
- 「聯繫我們」提供 LINE 訊息、官方 QR 圖與 Email；加好友按鈕和 QR 僅顯示於此頁。公開客服信箱由 `contactEmail` 設定，與 Apps Script 的管理者通知信箱分開；訂單確認與完成通知以 Email 寄送，有錄影時才附上影片連結
- `line.qrImage`：真實加好友 QR 圖的路徑，留空時隱藏 QR 圖並顯示按鈕加入說明
- `paymentReminder.senderEmail`：付款提醒寄件人；客人在付款頁按「確定」後顯示付款方式，同時由 Apps Script 在背景自動寄信，收件人與金額讀取已送出的待付款訂單，每筆訂單成功寄送後不重寄
- 修改付款帳號、客服信箱或提醒寄件人後，執行 `rtk proxy node scripts/sync-payment-config.cjs`，再依 `apps-script/部署說明.md` 更新程式、授權及部署版本；不能只改畫面寄件人文字
- 全部換好後，把 `placeholderMode` 改成 `false`，頂端的「測試中」提示就會消失

> 注意：網站與 GitHub 上的檔案是公開的，帳號號碼與 QR 圖任何人都看得到。不要放任何密碼或金流密鑰。

## 本機預覽
直接用瀏覽器開 `index.html` 即可。
