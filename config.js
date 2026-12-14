/*
 * 心願有聲 網站設定檔
 * ------------------------------------------------------------
 * 價格、帳號、QR 圖、LINE 連結都集中在這裡，改這個檔就好，
 * 不需要動其他程式。
 *
 * ⚠ 注意：這個網站放上 GitHub Pages 後是「公開」的，
 *   這裡填的銀行帳號、戶名、QR 圖任何人都看得到（GitHub 原始碼也看得到）。
 *   絕對不要在這裡放任何密碼、綠界 HashKey／HashIV、LINE Channel secret 等密鑰。
 */
window.SITE_CONFIG = {
  // 網站名稱
  siteName: "心願有聲",

  // 是否顯示頁首的「網站測試中」提示列；不影響 orderEndpoint 的訂單測試模式。
  placeholderMode: false,

  // 貨幣顯示
  currency: "NT$",

  // 完整祈福文（含開頭與結尾）的字數與超字費；每筆訂單計收一次。
  wishMaxLength: 1000,
  textPricing: {
    includedChars: 150,
    blockChars: 50,
    blockPrice: 10,
    label: "祈福文超字費",
  },

  // ---------------------------------------------------------
  // 價格（新台幣，整數）
  // ---------------------------------------------------------
  periods: {
    single: { label: "單次", desc: "朗讀 1 次", price: 30 },
    week: { label: "週方案（5 次）", desc: "共朗讀 5 次", price: 120 },
    month: { label: "月方案（22 次）", desc: "每月朗讀 22 次", price: 700 },
  },

  // 錄影依方案提供；加購後改為每次祈福皆錄影，加價每筆訂單計收一次。
  video: {
    label: "錄影配套",
    addonLabel: "加購錄影",
    plans: {
      single: {
        includedCount: 0,
        fullCount: 1,
        addonPrice: 120,
        includedLabel: "不提供錄影",
        addonLabel: "提供 1 次錄影",
      },
      week: {
        includedCount: 1,
        fullCount: 5,
        addonPrice: 360,
        includedLabel: "內含 1 次錄影",
        addonLabel: "5 次祈福皆錄影",
      },
      month: {
        includedCount: 4,
        fullCount: 22,
        addonPrice: 1000,
        includedLabel: "內含 4 次錄影",
        addonLabel: "22 次祈福皆錄影",
      },
    },
    note: "錄影次數依方案與加購配套提供；加購費每筆訂單收取一次，有錄影時以 Email 提供影片連結。",
  },

  // 加購焚燒祈禱文的費用（依方案），所有信仰都可以選擇加購。
  // 週、月方案的祈福文紙本每次念完妥善保存，在方案最後一天一起焚燒。
  burnAddon: {
    single: 50,
    week: 100,
    month: 200,
  },

  // ---------------------------------------------------------
  // 信仰不影響基本方案價格；實體廟宇祈禱的加購資格另行設定。
  // disabled: true 的信仰在下拉選單顯示為無法點選，並加上 disabledNote；
  // 找到配合的寺廟／教會後，刪掉 disabled 這一項即可開放。defaultFaith 不可設為停用的信仰。
  // ---------------------------------------------------------
  faiths: {
    taoist: { label: "道教／民間信仰" },
    buddhist: { label: "佛教", disabled: true },
    christian: { label: "基督教／天主教", disabled: true },
    none: { label: "無特定信仰／心靈祝福" },
  },
  defaultFaith: "none",
  faithDisabledNote: "（尚在建置中）",

  // 實體廟宇祈禱：每筆訂單加收一次，已含焚燒祈禱文、不重複收費，預設不加購。
  templePrayer: {
    enabled: true,
    faith: "taoist",
    label: "實體廟宇祈禱",
    // 客人可選擇的廟宇，第一個為預設；key 會存進訂單，名稱寫入 Sheet 的「祈福地點」。
    temples: [
      { key: "cihu", name: "桃園慈護宮", desc: "主祀天上聖母（媽祖）" },
      { key: "jingfu", name: "桃園景福宮", desc: "主祀開漳聖王，俗稱大廟" },
    ],
    price: 150,
    includesBurn: true,
    includedBurnLabel: "已含焚燒祈禱文",
    includedBurnNote: "實體廟宇祈禱已包含焚燒祈禱文的費用，不需另外加購。",
    chooseLabel: "選擇祈福廟宇",
    note: "目前僅開放道教／民間信仰，可選擇要到哪一間廟宇祈福；每筆訂單加收一次，已包含焚燒祈禱文的費用；改選其他信仰會取消此加購。",
    method: "由一般信眾本人前往廟宇代為朗讀心願，並依方案安排焚燒祈禱文；錄影依所選配套提供。",
  },

  // 「寺廟介紹」頁（temples.html）的內容。資料整理自公開資訊，參拜時間以各廟公告為準。
  // 每個信仰一組；comingSoon: true 時只顯示「建置中」說明。
  templeGuide: {
    intro:
      "認識我們祈福時會提到的在地廟宇。本站由一般信眾代為誦念，並非廟方人員，也不代表任何寺廟或教會。",
    sourceNote: "以上介紹整理自公開資料，開放時間與活動請以各廟宇公告為準。",
    groups: [
      {
        faith: "taoist",
        title: "道教／民間信仰",
        temples: [
          {
            name: "桃園慈護宮",
            badge: "可選擇的祈福廟宇",
            image: "images/temples/cihu.jpg",
            imageAlt: "桃園慈護宮正面外觀",
            credit: "照片：Outlookxp／Wikimedia Commons（CC BY-SA 4.0）",
            creditUrl: "https://commons.wikimedia.org/wiki/File:%E6%A1%83%E5%9C%92%E6%85%88%E8%AD%B7%E5%AE%AE%E6%AD%A3%E9%9D%A2%E7%85%A7.jpg",
            deity: "天上聖母（媽祖）",
            address: "桃園市桃園區復興路 275 號",
            paragraphs: [
              "慈護宮是桃園區香火鼎盛的媽祖廟，現址新廟於民國 61 年動工，民國 64 年以宮殿式建築落成安座。",
              "廟內的屋脊剪黏、三川殿石雕與正殿彩繪都很值得細看。加購「實體廟宇祈禱」並選擇慈護宮時，由服務者本人到這裡代為朗讀您的心願。",
            ],
          },
          {
            name: "桃園景福宮（大廟）",
            badge: "可選擇的祈福廟宇",
            image: "images/temples/jingfu.jpg",
            imageAlt: "桃園景福宮正面外觀",
            credit: "照片：Mnb／Wikimedia Commons（CC BY-SA 3.0）",
            creditUrl: "https://commons.wikimedia.org/wiki/File:Taoyuan_JingFu_kung.jpg",
            deity: "開漳聖王",
            address: "桃園市桃園區中正路、中山路與博愛路交會口",
            paragraphs: [
              "景福宮是桃園老城區的信仰中心，當地人習慣稱它「大廟」，也是規模很大的開漳聖王廟。",
              "前殿屋頂採歇山重簷的設計，讓廟宇看起來格外高大；廟前保留寬闊的廟埕，每年元月都有熱鬧的進香活動。加購「實體廟宇祈禱」並選擇景福宮時，由服務者本人到這裡代為朗讀您的心願。",
            ],
          },
        ],
      },
      {
        faith: "buddhist",
        title: "佛教",
        comingSoon: true,
        note: "正在尋找實體配合的寺院，建置完成後會在這裡介紹。",
      },
      {
        faith: "christian",
        title: "基督教／天主教",
        comingSoon: true,
        note: "正在尋找實體配合的教會，建置完成後會在這裡介紹。",
      },
    ],
  },

  // 服務者的實際祈福方式，並非各宗教的通行儀軌。
  ritual: {
    homeLocation: "家中自設佛堂／禮拜室",
    homeSummary:
      "未加購實體廟宇祈禱時，由一般信眾本人在家中自設的佛堂、禮拜室代為朗讀心願，並非神職人員主持；錄影依所選配套提供。",
    methods: {
      taoist: "以媽祖畫像與三炷香進行祈福。",
      buddhist: "以觀音或佛陀畫像與一串佛珠進行祈福。",
      christian: "以十字架進行祈福。",
      none: "靜心朗讀心願，送上祝福。",
    },
  },

  // ---------------------------------------------------------
  // 祈禱文範本（開頭、結尾），與「範本.md」內容相同。
  // 「祈福人」指祈願內容裡寫的當事人；〔日期〕在祈福當天換成實際日期。
  // 客人在問卷裡可以自由修改，這裡只是預設文字。
  // ---------------------------------------------------------
  templates: {
    taoist: {
      opening: "信眾今日〔日期〕，代祈福人敬呈心願，恭請諸天神明垂鑒。",
      closing: "以上心願，伏祈神明慈悲護佑，令祈福人所願順遂、平安吉祥。誠心叩謝。",
    },
    buddhist: {
      opening: "南無本師釋迦牟尼佛（三稱）。今日〔日期〕，謹代祈福人於佛前誠心稟白心願。",
      closing: "願以此功德，迴向祈福人，障礙消除，福慧增長，所願皆得圓滿。南無觀世音菩薩（三稱）。",
    },
    christian: {
      opening: "天上的父，感謝祢的慈愛。今天〔日期〕，我們把祈福人的心願帶到祢面前，求祢垂聽。",
      closing: "主啊，願祢的旨意成就，賜祈福人平安、力量與盼望。以上禱告，是奉主耶穌基督的名，阿們。",
    },
    none: {
      opening: "此刻〔日期〕，我為祈福人靜心朗讀這份心願，願它被溫柔地聽見。",
      closing: "願這份心意化為力量，陪伴祈福人走向想去的地方。願一切平安順心。",
    },
  },

  // ---------------------------------------------------------
  // 祈福文範本：問卷裡點一下就帶入「祈願內容」，客人再把 OOO 改成當事人資料。
  // 第一行是當事人基本資料，依習俗讓神明知道是為誰祈福。
  // ---------------------------------------------------------
  wishExamples: [
    {
      label: "愛情",
      text: "祈福人 OOO，農曆 OO 年 O 月 O 日 O 時生，現居 OO 縣市。\n祈求早日遇到真心相待、彼此珍惜的有緣人，感情順利甜蜜，圓滿幸福。",
    },
    {
      label: "婚姻",
      text: "祈福人 OOO，農曆 OO 年 O 月 O 日 O 時生，現居 OO 縣市。\n祈求夫妻同心、互相體諒，婚姻和睦美滿，家庭幸福長長久久。",
    },
    {
      label: "子女",
      text: "祈福人 OOO，農曆 OO 年 O 月 O 日 O 時生，現居 OO 縣市。\n祈求子女平安健康、快樂長大，學習順利，懂事孝順。",
    },
    {
      label: "學業",
      text: "祈福人 OOO，農曆 OO 年 O 月 O 日 O 時生，現居 OO 縣市。\n祈求讀書專心、思緒清楚，考試順利，金榜題名。",
    },
    {
      label: "職場",
      text: "祈福人 OOO，農曆 OO 年 O 月 O 日 O 時生，現居 OO 縣市。\n祈求工作順利、貴人相助，年年升官發財，財源廣進。",
    },
    {
      label: "健康",
      text: "祈福人 OOO，農曆 OO 年 O 月 O 日 O 時生，現居 OO 縣市。\n祈求身體健康、無病無痛，睡得好、吃得下，每天都有精神。",
    },
  ],

  // 開頭、結尾各最多幾個字
  templateMaxLength: 200,

  // ---------------------------------------------------------
  // 付款方式：收款資料與 QR 圖會公開顯示在網站上。
  // ---------------------------------------------------------
  payment: {
    bank: {
      enabled: true,
      bankName: "國泰世華銀行",
      bankCode: "013",
      branch: "", // 未提供時不顯示
      accountNumber: "699503695034",
      accountName: "", // 未提供時不顯示
      qrImage: "images/bank-transfer-qr.jpg",
      qrNote: "可使用支援此 QR 碼的銀行 App 掃碼轉帳，金額請依上方總額輸入；點圖片可查看大圖。",
    },
    jkoPay: {
      enabled: true,
      label: "街口好友轉帳",
      code: "396",
      accountNumber: "900480747",
      // QR 圖放在 images 資料夾，換圖後改這裡的檔名
      qrImage: "images/jkopay-transfer.png",
      note: "請使用街口支付掃碼或依帳號進行好友轉帳，金額請輸入上方總額；點圖片可查看大圖。",
    },
    // 之後申請好綠界收款連結，可以把連結填在這裡（每個方案一個），留空就不顯示。
    // 鍵的格式：方案_是否焚燒祈禱文，例如 "single_burn"、"single_noburn"、"week_burn"
    // 加購廟宇時鍵後接 _temple；有超字費再接 _text金額；加購錄影再接 _video金額。
    // 例如 month_burn_temple_text20_video1000，只使用完整符合訂單加購的連結。
    // 只有完整符合加購與超字費的連結才會顯示，避免付到較低金額。
    ecpayLinks: {},
  },

  // ---------------------------------------------------------
  // 訂單寫入 Google Sheet：貼上 Apps Script 部署後的「網頁應用程式網址」
  // （格式像 https://script.google.com/macros/s/xxxxxxxx/exec）
  // 留空時是測試模式：訂單不會送出，也不會寄確認信。設定方式見 apps-script/部署說明.md
  // ---------------------------------------------------------
  orderEndpoint: "https://script.google.com/macros/s/AKfycbxERR7UW2cr-8DQ9b6tiJQF7EckKlbbJ31gYZwqh7OyX1PQLg8vVYkqj2hBk03QG35j/exec",

  // 公開客服信箱，顯示於「聯繫我們」；管理者付款通知信箱另設於 Apps Script。
  contactEmail: "smomo3cat@gmail.com",

  // 付款提醒寄件人：須由此帳號部署 Apps Script，或已在部署帳號完成寄件別名驗證。
  // 修改寄件人或付款帳號後，執行 scripts/sync-payment-config.cjs 同步 Apps Script。
  paymentReminder: {
    senderEmail: "smomo3cat@gmail.com",
  },

  // ---------------------------------------------------------
  // LINE 官方帳號（選填的通知與客服管道）
  // ---------------------------------------------------------
  line: {
    officialId: "@046dojkm",
    addFriendUrl: "https://lin.ee/OUMrw3z5", // 使用官方後台產生的加好友連結
    addFriendButtonImage: "https://scdn.line-apps.com/n/line_add_friends/btn/zh-Hant.png",
    // 加好友 QR 圖，放在 images 資料夾，換圖後改這裡的檔名
    qrImage: "images/linefriend_GW/L_gainfriends_2dbarcodes_GW.png",
    // 客服時間（留空就不顯示）
    serviceHours: "",
  },

  // ---------------------------------------------------------
  // 流量分析（Google 代碼，含 GA4）：只在 hosts 列出的正式網域載入，本機測試不送資料。
  // tagId 留空就完全不載入。之後 Google Ads 轉換可在 Google 代碼後台加，不必改程式。
  // ---------------------------------------------------------
  analytics: {
    tagId: "G-MVYCPBFVSH", // GA4 評估 ID（資源：心願有聲）
    hosts: ["3mofstudy.app"],
  },

  // ---------------------------------------------------------
  // 首頁的介紹影片（點了才播放；換影片只改這裡，src 留空就不顯示）
  introVideo: {
    src: "videos/wish-voice-intro.mp4",
    poster: "videos/wish-voice-intro-poster.jpg",
  },

  // ---------------------------------------------------------
  // 免責聲明（來源：祈福心願儀式文文件，請勿自行改寫意思）
  // ---------------------------------------------------------
  disclaimer:
    "本服務為祈福儀式，由一般信眾代為誦念，並非道士、法師或神職人員，也不代表任何寺廟或教會。我們不保證任何結果。心願內容只用於儀式，完成後即刪除，不會公開。含有詛咒、傷害他人或違法內容的心願，恕不受理，並全額退款。",
};
