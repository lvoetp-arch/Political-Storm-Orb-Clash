# 三人美術交接包

用途：把倉庫現有圖片、造型、表情、動作、特效、台詞、製作 Prompt、來源與審核紀錄交給獨立美術 session；不修改遊戲、不生成新圖、不部署。

## Windows 本地產生 ZIP

在專案根目錄執行（Node 已安裝即可，不必 npm ci）：

```bat
npm.cmd run package:art
explorer downloads\art-handoff
```

輸出三包，皆含獨立檔案與新 session 指令：

- `C001_小心心_art-handoff.zip`：議場造型、全身來源、三張表情母圖、早期動作／表情／特效拆件、台詞及底片修正紀錄。
- `C002_小灣灣_art-handoff.zip`：西裝／皇冠兩套、神秘幕僚、動作／表情／特效及兩階段設定。
- `C003_小洋洋_art-handoff.zip`：立院西裝／群眾便服兩套、現行專業半身來源、群眾洋流、動作／表情／特效與選隊取樣限制。

每包先開 `00_START_HERE.md`，將 ZIP 上傳新 session，再貼 `01_NEW_SESSION.md`。`02_CHARACTER.md` 是人物／招式／台詞摘要，`03_GAPS_AND_VERSIONS.md` 說明缺稿與版本限制。圖片可由 `ASSET_INDEX.md` 連結直接開啟；`manifest.json` 保存原路徑、SHA256、大小、PNG 像素與狀態。相同位元組只保存一份，原路徑列為 aliases（sources）。原規格相對連結可能指向已去重位置，請用索引找該原路徑。

當前遊戲預覽與歷史參考分別標示；`approved` 目錄不等於已正式發行。小心心「修正版」參考圖仍可能有「許小心」舊名，現行玩家姓名必須用「小心心」；舊台詞／紅圈照片／舊符石不得直接復用。三倍放大拆件也不代表高畫質精修原稿。沒有找到完整 PSD、三視圖或每招逐幀母版，不宣稱具備。

完整概念圖不是分層圖；部分現行特效由程式繪製，所以也收錄必要程式快照。共用規格及原創六珠一併提供作相容依據，不能把舊 AI 大圖的符石當重繪底稿。技能可擴充是已核准方向，不代表現行程式已支援隨機技能配置。

## 產物與驗證

輸出目錄已忽略，不把重複的大型 ZIP 推到 GitHub。腳本只用 Node 內建模組，支援 UTF-8 中文檔名，附每包 SHA256 及 `PACKAGES.json`。每次執行以目前 checkout 打包，記錄 commit 與工作樹是否有變更；如需乾淨基線，先確認 `git status --short` 無未提交修改。

腳本只讀選定圖片／規格／程式，寫入 `downloads/art-handoff/`；不收 `.env`、`.git`、node_modules 或其他私人硬碟目錄。不進行 Netlify 操作。
