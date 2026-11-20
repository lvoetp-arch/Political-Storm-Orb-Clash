# 全遊戲素材管理與交付

上位：north-star v1.7、asset-pipeline。此次管理建置不批准新人物、不生圖、不改既有素材、不發布。問世間停止人物製作，聊天候選不自動加入遊戲。

角色素材四層與 agent 調閱見 `art/README.md`、`art/registry.json`。單一角色封裝：`npm run package:character-kit -- --character=cai`。新角色空殼：`npm run scaffold:character-kit`。

## 一個入口，保留現有檔案位置

- `art-production/catalog/gallery.html`：直接用瀏覽器打開，搜尋人物 ID、分類、檔名與現用狀態。
- `inventory.json`：實際檔案索引、SHA256、尺寸、使用位置；自動掃描 art/public，另追蹤程式內圖片引用與現行轉珠清單。
- `characters.json`：三人五造型的需求及缺口。
- `composition.json`：現行畫面如何由原圖、裁切、覆字和特效合成。姓名以程式內容為準，不能從舊原圖推斷。
- `docs/acceptance/handoff-current/`：目前遊戲第一階段合成截圖；未冒稱已涵蓋每個階段／狀態。
- `art-production/07_asset_registry/asset-manifest.json`：正式發行核准清單，與工作總索引分開；目前仍無已登錄發行資產。

## 新內容固定流程

1. 複製 templates 中對應 JSON（character / scene / effect / orb / ui / audio），填唯一 ID、人物／造型、來源與用途。
2. 逐項列必要素材。狀態只能據實填 missing、candidate、review、approved、exported、released、historical；需要沿用或程式替代，填 alternative 與來源，不把缺圖寫完成。
3. 原圖、候選、審核與匯出保持各自位置。母圖不覆寫；每張保存 Prompt、來源、版本及審核。人物表情需核准後再擴展；未核准不發行。
4. 台詞與姓名獨立，記錄原圖是否已有文字及遊戲如何覆蓋。縮圖／隊伍／選隊／主戰鬥各自保存取樣，不能互相改壞。
5. 每招列前兆→發動→命中／盤面→收尾，列圖片、程式 VFX、字幕、音效與時機；五招不擅自合併。未查核的禮物／台詞標待查核。
6. 場景列前中遠景、群眾、安全區；轉珠列 SVG／PNG／Canvas 備援與展示圖；音樂列來源／授權／循環與混音，原創合成則記原始譜面程式。
7. 執行 `npm run assets:index`，審查索引變更，再 `npm run validate:assets`。驗證失敗不能直接再生索引當作修好，須先確認變更來源及用途。
8. 以遊戲實機畫面檢查，再更新交接包。交接須同時有現行畫面、原圖、合成說明、缺稿表，不能只交歷史圖片。

## 驗證與交付命令

```bat
npm.cmd run assets:index
npm.cmd run validate:assets
npm.cmd run assets:capture
npm.cmd run package:art
explorer art-production\catalog\gallery.html
```

`assets:index` 與驗證只需 Node。截圖需安裝專案依賴與 Playwright Chromium；可用 PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH 指定既有 Chrome／Chromium。打包沿目前 checkout，不能冒稱遠端網站版本相同。

一般驗證檢查空清單、引用失效、漏登、雜湊與使用位置漂移。`npm run validate:release-assets` 另外要求正式核准清單非空；未核准仍應阻擋，不可為讓檢查通過捏造批准。

## 現況限制

掃描涵蓋 src 的字面圖片引用、已知動態六珠及 art/public 圖檔；不保證自動理解任意未來模板 URL。新增動態載入須同步登錄掃描規則與 composition。原圖內文字不做 OCR 假判定，bakedText 未檢查者維持 not-audited。低畫質動作拆件、全套高解析差分、可編輯分層原稿及授權缺口仍需逐項補齊。管理系統不會自動把舊圖改成新圖。
