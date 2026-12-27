/**
 * NEU Nirvana Elements × Vince Chan — 網站 v2.0 一鍵設定檔
 * ------------------------------------------------------------
 * Vince：日後想更換照片、填入 Stripe 收款連結、補上 FPS／PayMe 或微信二維碼，
 * 只需要修改下方引號內的文字即可，完全不需動任何其他程式碼。
 */
window.NEU_SITE_CONFIG = {
  // 網站專屬網址（正式上線綁定 life.neu.com.hk）
  siteDomain: "life.neu.com.hk",

  // 官方 WhatsApp 號碼（國際格式，不含加號與空格）
  whatsappNumber: "85263199314",
  whatsappDisplay: "+852 6319 9314",

  // 微信 ID（已填入官方微信號；留空則隱藏複製按鈕）
  wechatId: "cverdi",

  // 微信二維碼圖片路徑（可選，例如 "assets/images/vince-wechat-qr.png"）
  wechatQrPath: "",

  // Vince 形象照選擇：可填 "a"（親切笑容）、"b"（自然明亮）、"c"（穩重正式）
  portraitVariant: "a",

  // 預設語言："zh-HK"（繁體中文）、"zh-CN"（簡體中文）、"en"（English）
  defaultLang: "zh-HK",

  // =========================================================================
  // 雙軌收錢系統設定（Stripe 信用卡連結 ＋ 香港 FPS 轉數快 / PayMe 零手續費）
  // =========================================================================
  payment: {
    // 1) Stripe Payment Links（去 Stripe 後台生成後貼入引號內即可立即開通自動刷卡；留空時系統會自動轉為 WhatsApp 索取即時刷卡連結，絕無死鏈）
    stripeLinks: {
      "trial-7d": "",        // 7 天深度情緒減壓試跑（HK$2,980）
      "single-session": ""   // 單次遠程情緒調頻體驗（HK$1,800）
    },

    // 2) 香港 FPS 轉數快設定（0% 手續費）
    fpsId: "6319 9314",
    fpsAccountName: "NEU Nirvana Elements / Vince Chan",
    // 若日後放入轉數快或 PayMe 收款碼圖片（例如 "assets/images/fps-qr.png"），填寫路徑即可自動顯示
    fpsQrPath: "",

    // 3) PayMe 收款連結（可選，例如 "https://payme.hsbc/xxxx"；留空則不顯示 PayMe 按鈕）
    paymeLink: "",

    // 4) 聯絡電郵（Stripe 商戶合規審核與客戶查詢用）
    supportEmail: "info@neu.com.hk"
  }
};
