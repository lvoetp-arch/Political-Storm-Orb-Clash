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

## 單一角色封裝包（原圖＋重製＋遊戲圖）

完整交接包會帶共用規格與程式快照，本地資料夾看起來會很雜。若只要把**一個人物**的來源與重製收成一包：

```bat
npm.cmd run package:character-kit -- --character=cai
explorer downloads\character-kits
```

目前支援 `--character=cai`。ZIP 內五層：你提供的原圖、遊戲實際載入的 PNG、重製紀錄、規格、實機畫面。先開 `00_從這裡開始.md`。倉庫內對照見 `art/README.md` 與該角色 `KIT.md`。不搬其他角色既有資料夾。新角色空殼：`npm run scaffold:character-kit`。


## 2026-11-19 C004 問世間任務授權（north-star v1.8）

使用者明確要求「把這些參考資料重新編製成可讓遊戲使用的素材檔，並讓遊戲第四個角色可以玩」。此任務取代先前「停止人物製作／僅命名登錄」對問世間的限制，准許 C004／wen／wen-shijian 的素材加工、試玩整合與測試分支交付；其餘人物與未授權擴充維持原範圍。四位對手、六種造型任選三人；不新增相剋、抽卡或解鎖。以本輪文字技能規格優先於參考圖內文字。

五招為議場直球、願賭服輸、禮到，問題也到、行李箱・打包走人、Over My Dead Body!!（蓄勢／強攻屬同一招）。送禮加可拆障礙；行李箱收走部分攻擊珠再替換；達成承諾 Combo 則主動撤盾。詳 [C004 規格與素材](bosses/C004-wen-shijian.md)／[ADR-009](decisions/ADR-009-wen-playable.md)。所有數值為本地試玩值。

新生成輸出留在 public/draft/wen-shijian，以 bundle.json 記錄來源、SHA256、圖集座標與分層限制；本任務明確授權引用試玩素材，但不代表人工正式美術核准或 P6 發行通過。不覆寫前三人批准母版。僅推 GitHub 測試分支；不合併 main、不部署或重啟 Netlify 自動發布。禮物是明示虛構的通用遊戲道具，引述候選仍待查核，不宣稱真實歷史事件。


## 2026-11-19 C006 辣台妹任務授權（north-star v1.9）

使用者確認問世間已以設定圖編成可玩關卡與招式特效，並要求「開個分支試試看辣台妹這個新人物」。此任務准許 C006／cai／cai-yingwen 的素材加工、試玩整合與測試分支交付；C005 魯彥彥仍僅命名。五位對手、七種造型任選三人；不新增相剋、抽卡或解鎖。以本輪文字技能規格優先於參考圖內文字。玩家可見名稱為辣台妹；內部原型僅作取材。

五招為冷靜論述、爬山大絕梗、貓奴召喚、社群海巡・吃粉圓冰、台灣隊長・四重戰略（蓄勢／強攻屬同一招）。爬山為減傷＋下一次普攻強化；貓奴為敵方回復不加永久護盾；粉圓冰把部分攻擊珠改為心珠。詳 [C006 規格與素材](bosses/C006-cai-yingwen.md)／[ADR-010](decisions/ADR-010-cai-playable.md)。所有數值為本地試玩值。

新生成輸出留在 public/draft/cai-yingwen，以 bundle.json 記錄來源、SHA256、圖集座標與分層限制；本任務明確授權引用試玩素材，但不代表人工正式美術核准或 P6 發行通過。不覆寫前四人批准母版。僅推 GitHub 測試分支；不合併 main、不部署或重啟 Netlify 自動發布。粉圓冰與貓奴為明示虛構遊戲機制，引述候選仍待查核，不宣稱真實歷史事件。不使用現實政黨徽記或國旗作為正式識別。

## 2026-11-20 人物素材調閱與封裝（north-star v1.10）

產品範圍不變：五位可玩預覽、C005 魯彥彥仍僅命名、非正式發行。使用者要求一次訂好人物資料夾，避免後續 agent 找不到檔或搬亂舊角色。

調閱入口：`art/README.md`、`art/registry.json`，再讀該角色 `art/working/bosses/<slug>/KIT.md`。四層為 `art/references/bosses/<slug>/`（你給的原圖，遊戲不載入）→ `art/working/bosses/<slug>/`（KIT／Prompt／bundle）→ `public/draft/<slug>/`（預覽 PNG／圖集）→ `public/assets/bosses/<slug>/`＋asset-manifest（released）。禁止搬移 C001–C003 歷史拆件，禁止另建平行根目錄。C006 五張使用者原圖已入 `art/references/bosses/cai-yingwen/`。人物包：`npm run package:character-kit -- --character=cai`。新角色未授權不得開夾；已授權用 `npm run scaffold:character-kit`。可玩預覽為去 UI 圖集＋程式特效；未交付 PSD、肩肘骨架或每招分件 PNG，KIT 不得宣稱這些已存在。

## 2026-11-21 C007 喵雅雅任務授權（north-star v1.14）

使用者要求「以王世堅的製作方式製作喵雅雅」。准許 C007／miao／miao-yaya 依問世間的四層素材與可玩預覽加工，並交付測試分支。玩家可見名稱為喵雅雅。同關兩階段為議會質詢與深夜直播。六位對手、九種造型任選三人。C005 魯彥彥仍僅命名。選擇頁與戰鬥場景改為無文字議場，質詢與直播人像已去背。非正式美術簽核，不合併 main，不部署。詳 [C007](bosses/C007-miao-yaya.md) 與 [ADR-013](decisions/ADR-013-miao-playable.md)。

使用者要求「以王世堅的製作方式製作韓小魚」。准許 C008／han／han-xiaoyu 依問世間與喵雅雅的四層素材與可玩預覽加工，並交付測試分支。玩家可見名稱為韓小魚。同關兩階段為庶民造勢與國會殿堂。七位對手、十一種造型任選三人。C005 魯彥彥仍僅命名。選擇頁與兩階段戰鬥共用無文字夜間廣場，兩張人像已去背；第二階段加上金色濾鏡，本輪沒有獨立議場內景。非正式美術簽核，不合併 main，不部署。詳 [C008](bosses/C008-han-xiaoyu.md) 與 [ADR-014](decisions/ADR-014-han-playable.md)。
