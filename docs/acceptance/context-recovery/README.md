# 手機畫布與音訊恢復

使用者回報：0604d5c 音量更新後無聲，操作中畫面縮至左上角，人物／隊友圖消失，DOM 技能鍵仍原尺寸。

## 已重現的程式缺陷

正式 build、393×740、DPR 2.75：重設 canvas backing store 而不改 CSS，舊版下一幀 transform 保持 identity，畫面繼續以 390×844 實體像素畫在高密度 canvas 左上。新增測試在修正前確實失敗。這證明有相符的恢復缺陷，不等於已知道該手機觸發 context reset 的硬體／記憶體原因。

## 修正

- 每一幀按實際 backing 尺寸還原 transform、alpha、合成與 filter，不只在 ResizeObserver 改尺寸時設定。
- contextlost 時取消預設、暫停戰鬥與聲音，避免狀態遺失期間照常吃招；contextrestored 時清空舞台／HUD／底欄／結算及角色／頭像／備援珠快取，重繪並保留戰鬥，觸碰可繼續。
- AudioContext 暫時建立失敗不再永久標成 unsupported；下次互動可重試。已關閉的 context 可重新建立，先清掉舊 music timer／音訊連接。
- 保留使用者原有音量、靜音偏好、+15dB／+10dB 指示及既有玩法；沒有把音訊失敗等同永久關音。回報截圖顯示「靜音」即既有音效 muted 狀態，不據此擅自更改使用者設定。

## 驗證

- build、131 項單測通過。
- 正式建置 context-recovery：高 DPR 下 backing reset、所有已知 cached canvas 清空、contextlost/restored、人物圖重建、畫面縮放、觸碰恢復、旋轉畫面；雙音量最大連續五次拖珠，途中主動關閉 AudioContext，下一次互動重建且音訊節點繼續產生，無 pageerror。此為可控模擬，不冒稱重現 HTC 的真實 GPU crash。
- audio-settings：模擬第一次建立 AudioContext 丟錯，第二次可成功；獨立偏好／無自動播放／曲目輪替／PCM 測試通過。
- 既有戰鬥觸控與正式建置九種對手／難度進出流程通過。

未替使用者部署 Netlify；手機實機仍須試玩驗證，不能稱已確認線上 crash 根因或完全修復所有情況。
