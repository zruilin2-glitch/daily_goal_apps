# 每日目標怪獸

右滑完成目標，養大自己的怪獸。手機優先的網頁 App，`public/config.js` 填好 Supabase 就是正式模式；留空是示範模式，資料存在瀏覽器，好友是示範資料。

| 檔案 | 用途 |
|---|---|
| `public/app.js` | 所有畫面和操作 |
| `public/model.js` | 目標、紀錄、經驗值、金幣的規則 |
| `public/cloud.js` | 登入、同步到 Supabase、好友 |
| `public/config.js` | 唯一要手動改的設定 |
| `supabase/schema.sql` | 資料庫，可重複執行；獎勵和商店價格要和 `model.js`、`monster.js` 一致 |
| `public/monster.js` | 怪獸繪圖（沿用「今天粗甚麼」v19，加上目標類型的變化） |
| `public/styles.css` | 「今天粗甚麼」v19 的貼紙樣式 |
| `public/goals.css` | 這個 App 新增的樣式 |

本機執行：`npx serve public`

Netlify 讀 `main` 分支，發佈 `public` 資料夾，不需要 build 指令。每次更新 `main` 會用掉一次正式部署，所以平常在其他分支改，累積好再合併。
