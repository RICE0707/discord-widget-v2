# discord-widget

一個讓你能同步自己 Discord 個人檔案 widget（widgets v2）資料的小工具，
根據[這篇教學](https://chloecinders.com/blog/discord-widgets)實作。截至
2026 年 6 月，Discord 已限制 widget 只能給 Application 擁有者自己使用，
所以這個專案只做「自己用」的部分，沒有給別人用的 Bot/OAuth 服務。

> 下面是完整的操作教學，照著一步一步做就可以了，每一步都寫得很細，不用怕漏東西。

---

## 完整操作教學

### Step 0：你需要準備的東西

- 一個 Discord 帳號
- 電腦上裝好 Node.js（v20 以上，本專案用 v24 測試過）
- 這個專案的資料夾（也就是你現在打開的這個）

### Step 1：建立 Discord Application

1. 打開瀏覽器前往 [Discord Developer Portal](https://discord.com/developers/home)
2. 右上角點 **New Application**
3. 隨便取個名字，按 **Create**

建好之後你會進到這個 Application 的管理頁面，網址列會有一串數字，那個就是
之後要用到的 **Application ID**（首頁 General Information 也能直接複製）。

### Step 2：申請 Social SDK

1. 在左側選單找到 **Games**，點下去
2. 點 **Social SDK**
3. 把表單填一填（不需要真的有遊戲，隨便填都可以），按送出
4. 送出後馬上就會拿到權限，不用等審核

### Step 3：解鎖隱藏的 Widget 編輯器

Discord 的 Widget 編輯器預設是關閉的，要用瀏覽器 console 手動打開一個實驗開關。

1. 留在 Developer Portal 這個分頁，按 **F12**（或右鍵 → 檢查）打開開發者工具
2. 切到 **Console** 分頁
3. 如果它跳出「貼上會被擋」的警告，先打 `allow pasting` 按 Enter
4. 貼上下面這整段程式碼，按 Enter 執行：

   ```js
   let _mods = webpackChunkdiscord_developers.push([[Symbol()],{},r=>r.c]);
   webpackChunkdiscord_developers.pop();

   let findByProps = (...props) => {
       for (let m of Object.values(_mods)) {
           try {
               if (!m.exports || m.exports === window) continue;
               if (props.every((x) => m.exports?.[x])) return m.exports;
               for (let ex in m.exports) {
                   if (props.every((x) => m.exports?.[ex]?.[x]) && m.exports[ex][Symbol.toStringTag] !== 'IntlMessagesProxy') return m.exports[ex];
               }
           } catch {}
       }
   }

   findByProps("getAll").getAll().find(e=>e.getName() === "ApexExperimentStore").createOverride("2026-03-widget-config-editor", 1)
   ```

5. 執行完**不要按重新整理（F5）**，改成點瀏覽器左上角的「上一頁」返回，
   再重新點進你的 Application
6. 這時左側 **Games** 底下應該會多出一個 **Widget** 選項，代表解鎖成功

> 這個開關是暫存在記憶體裡的，只要重新整理頁面就會消失，消失了就回到第 4 步重做一次即可，不用怕搞壞東西。

### Step 4：設計你的 Widget

1. 點左側新出現的 **Widget**，再點 **Create widget**
2. 你會看到三個要設定的區塊：**Widget Top**、**Widget Bottom**、**Add Widget Preview**，每個都要填完
3. 每個欄位可以選型別：
   - **Custom String / Application Asset**：固定內容，所有人看到的都一樣（例如標題永遠寫死「我的遊戲」）
   - **User Data**：會依照你之後同步進去的資料改變顯示內容
   - **Number** 這個型別永遠是 User Data，不能選成固定的
4. 每一個選成 **User Data** 的欄位，都要填一個 **Data Field** 的名字。
   這個名字非常重要，**請把它抄下來**，例如你把角色名稱那格的 Data Field 取名叫
   `full_name`，之後同步資料時就是靠這個名字對應。
5. 每個 User Data 欄位下面還要設 **Fallback**（還沒有資料時要顯示的預設文字）
6. 全部填完、樣式也調整好看之後，先不要按 Publish，繼續下一步

### Step 5：產生範例資料 JSON

1. 點視窗下方的 **Sample Data** 分頁（或者點某個 User Data 欄位旁邊的鉛筆圖示）
2. 把你剛剛設定的每一個 Data Field 都填上一個測試用的假資料，預覽一下畫面長怎樣
3. 確認畫面沒問題之後，點右上角 **Generate Json**
4. 跳出來的那一整串 JSON，**整個複製起來，先存到一個地方**（等一下會用到）

### Step 6：正式發布 Widget

1. 關閉剛剛的 JSON 視窗
2. 點右上角 **Save Changes**
3. 再點右上角 **Publish**

**這兩個按鈕都要按，只按 Save Changes 不會生效**。

### Step 7：設定 OAuth2（讓你的 Application 有權限改你的個人檔案）

1. 回到你的 Application 頁面，左側點 **OAuth2**
2. 找到 **Redirects**，點 **Add Redirect**，網址可以隨便填一個你自己的網站，
   或直接填 `https://discord.com`（最簡單，本專案預設也是用這個）
3. 按 **Save Changes**
4. 往下捲，找到 **OAuth2 URL Generator**
5. 在 **Scopes** 勾選這兩個：
   - `openid`
   - `sdk.social_layer`
6. 下面 **Redirects** 選你剛剛加的那個網址
7. 這一步先不用複製網址，等一下我們會用專案指令自動幫你生成

### Step 8：拿 Bot Token

1. 左側點 **Bot**
2. 點 **Reset Token**（如果是第一次會直接顯示）
3. 複製這串 token，**存好、不要外流**（等一下要放進 `.env`，這個檔案不會被上傳到任何地方）

### Step 9：設定專案的 `.env`

1. 在專案資料夾裡，把 `.env.example` 複製一份，改名叫 `.env`
   （在終端機打：`cp .env.example .env`）
2. 打開 `.env`，照下面填：

   ```
   DISCORD_APP_ID=你的 Application ID（Step 1 拿到的）
   DISCORD_USER_ID=你自己的 Discord 使用者 ID
   DISCORD_BOT_TOKEN=你的 Bot Token（Step 8 拿到的）
   DISCORD_REDIRECT_URI=https://discord.com
   ```

   > 怎麼拿自己的使用者 ID：Discord 設定 → 進階 → 打開「開發者模式」，
   > 然後在自己的頭像上按右鍵 → **複製使用者 ID**

3. 存檔

### Step 10：安裝套件

在專案資料夾底下，終端機打：

```bash
npm install
```

只需要做這一次。

### Step 11：完成一次性授權

```bash
npm run authorize
```

會印出一個網址，**把它複製到瀏覽器打開一次**，Discord 會問你要不要授權，
按同意（會列出一堆權限，這是正常的，SDK 需要這些權限才能運作）。
跳轉後網址列沒有錯誤訊息，就代表這步完成了，**之後不用再做**。

### Step 12：檢查身分權限（自己用一定要做這步）

因為你是自己用（不是給別人的服務），這一步不做的話 widget 會卡在
「Your game stats are still syncing」永遠不會顯示：

1. 打開 Discord 用戶端，進 **設定 → 授權的應用程式**
2. 找到你剛剛授權的 Application，點進去確認有這些權限：
   發送私訊、管理好友清單、存取伺服器/頻道成員資料、
   存取好友清單與線上狀態、更新你的動態狀態、收發訊息、存取個人檔案資訊
3. 如果沒有全部列出來，代表 Step 11 的授權可能沒成功，回去重做一次

### Step 13：把真實資料寫進去、同步

1. 打開 `data/profile.example.json`
2. 把 Step 5 存下來的那份 **Generate Json** 內容貼進來取代，
   只改每個欄位的 `value` 成你真正想顯示的內容，`name` 和 `type` 不要動
   （這樣才能跟 Step 4 設定的 Data Field 對得上）
3. 存檔後，回到終端機執行：

   ```bash
   npm run sync -- data/profile.example.json
   ```

4. 看到 `Widget profile synced.` 就代表資料已經送進 Discord 了

### Step 14：把 Widget 加到你的個人檔案上

Discord 目前沒有官方按鈕可以加 widget，一樣要用瀏覽器 console 腳本。

1. 打開 Discord（網頁版 `discord.com/app` 或桌面版都可以）
2. `F12` 打開開發者工具，切到 **Console**
3. 如果被擋貼上，先打 `allow pasting`
4. **先貼這一段**，打開 widget v2 的渲染實驗（跟 Step 3 手法一樣，只是這次是對 App 本體）：

   ```js
   let _mods=webpackChunkdiscord_app.push([[Symbol()],{},e=>e.c]);webpackChunkdiscord_app.pop();
   let findByProps=(...e)=>{for(let t of Object.values(_mods))try{if(!t.exports||t.exports===window)continue;if(e.every(e=>t.exports?.[e]))return t.exports;for(let r in t.exports)if(e.every(e=>t.exports?.[r]?.[e])&&"IntlMessagesProxy"!==t.exports[r][Symbol.toStringTag])return t.exports[r]}catch{}};

   findByProps("getAll").getAll().find(e=>e.getName() === "ApexExperimentStore").createOverride("2026-03-application-widget-v2-renderer", 1);
   ```

5. **接著貼這一段**（自動把 widget 加到你個人檔案，不用手動點按鈕）：

   ```js
   let _mods=webpackChunkdiscord_app.push([[Symbol()],{},e=>e.c]);webpackChunkdiscord_app.pop();
   let findByProps=(...e)=>{for(let t of Object.values(_mods))try{if(!t.exports||t.exports===window)continue;if(e.every(e=>t.exports?.[e]))return t.exports;for(let r in t.exports)if(e.every(e=>t.exports?.[r]?.[e])&&"IntlMessagesProxy"!==t.exports[r][Symbol.toStringTag])return t.exports[r]}catch{}};

   api = findByProps("Bo", "Cu").Bo
   async function addWidget(appId) {
       id = findByProps("getCurrentUser").getCurrentUser().id;
       current_widgets = (await api.get("/users/" + id + "/profile")).body.widgets
       if (current_widgets.map(x=>x.data?.application_id).includes(appId)) {return console.log("Already in your widgets — remove it via Discord client to re-add")}
       current_widgets.unshift({"data": {"type": "application","application_id": appId}})
       await api.put({url: "/users/@me/widgets",body:{widgets: current_widgets}})
   }
   ```

6. 最後打這一行，把 `你的APPLICATION_ID` 換成 `.env` 裡的 `DISCORD_APP_ID`：

   ```js
   addWidget("你的APPLICATION_ID")
   ```

7. 打開你自己的個人檔案卡片（點自己的頭像），應該就能看到 widget 了

> ⚠️ 第 4 步的 override 只存在這次瀏覽器 session，**中途不要按重新整理**，
> 不然要從第 4 步重做。如果你之後重開 Discord 想再看一次，也要重新貼一次第 4 步。

### Step 15：之後想改內容或改版面，要怎麼重新套用？

**只改顯示的資料**（欄位名稱、版面都沒變）：

```bash
# 編輯 data/profile.example.json 的 value
npm run sync -- data/profile.example.json
```

改完直接重整 Discord 個人檔案頁面就會看到新資料，不用重做前面任何步驟。

**改了 Widget 版面**（在 Developer Portal 新增/刪除/改名欄位）：

1. Developer Portal 改完 → **Save Changes** → **Publish**（回到 Step 6）
2. 如果欄位名稱有變 → 回 **Sample Data** 分頁重新 **Generate Json**（回到 Step 5），
   更新 `data/profile.example.json`
3. `npm run sync -- data/profile.example.json`（回到 Step 13）
4. 回 Discord 重新整理，**重新貼一次 Step 14 的兩段 console 腳本**
   （渲染器 override 是暫存的，重整就沒了）

---

## 常見問題：畫面顯示的內容跟我 JSON 裡寫的對不上

八成是這幾個原因，照順序檢查：

1. `data/profile.example.json` 裡的 `name` 是不是跟 Widget 編輯器裡設定的
   **Data Field 名稱**一模一樣？（大小寫、底線都要一致）
2. 那個欄位在編輯器裡是不是設成 **Custom String / Application Asset**？
   如果是，代表它是固定內容，不管你送什麼資料都不會變。
3. Widget 編輯器那邊是不是忘記按 **Publish** 了？
4. `npm run sync` 有沒有真的成功（有沒有印出 `Widget profile synced.`）？
5. Step 14 的渲染器 override 是不是因為重新整理過而消失了？

---

## Scripts

- `npm run authorize` — 印出一次性 OAuth 授權網址
- `npm run sync -- <profile.json>` — 把資料同步到 Discord
- `npm test` — 跑單元測試
- `npm run typecheck` — 用 `tsc` 做型別檢查

## Extending

`src/widget.ts` 提供了 `textField`/`numberField`/`imageField` 這幾個建構函式，
和 `syncProfile()` 函式，讓你可以在自己的程式裡用真實資料來源（例如某個遊戲的
API）組出 payload，不用手寫 JSON — 範例在 `examples/sync-example.ts`。
