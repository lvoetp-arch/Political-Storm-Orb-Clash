# 自動播放入口與背景音樂連續性

2026-11-18 使用者回報：首頁仍需額外按播放，轉珠消除時背景音樂有斷點。

## 修改

- 移除首頁專用播放按鈕與其樣式。保留開頁／進場 resume 嘗試及正常開始／出戰操作解鎖，靜音偏好不變。Chrome 初訪禁止有聲 autoplay 時無法強制繞過；不再多要求按一次專用播放鍵。
- 完全移除音效觸發音樂 duck 的程式與 helper。消除／受傷／技能音效只走音效通道，不停止、重啟或修改 BGM 音量。既有 +15dB／+10dB 增益與兩個滑桿保持。
- 原本 100ms JS 計時器、250ms lookahead 排音符改成 OfflineAudioContext 預先合成完整循環，再用 AudioBufferSourceNode.loop 交給音訊引擎播放。首頁 24 秒與三首對戰曲都採此方式；不增加外部音檔／下載或付費 API。
- 渲染緩存按曲目／取樣率最多四筆；停止會取消待完成的開始請求，避免切頁後舊音樂偷偷播放。暫停記住位置、恢復接續；換場仍按原規則選曲。
- 對戰曲加低音量持續底音，減少旋律休止時聽起來整段消失；未更動主旋律或其他遊戲玩法。

## 驗證

- build 通過。
- 正式建置 music-navigation：允許 autoplay 時首頁無操作即啟動 native loop；模擬禁止 autoplay 時不存在額外播放按鈕，正常開始鍵即解鎖；同一 AudioContext 跨頁，進戰鬥不觸盤也持續播放，返回首頁可接續。
- music-continuity 真實消除三回合：同一 loop source 啟動一次、從未 stop、音量完全不變，消除／敵方音效仍有播放。850ms 忙碌主執行緒時 audio clock 繼續前進且 loop source 不停；observed.json 保存結果。此證明架構不再依賴主執行緒即時排音，並非手機喇叭錄音。
- audio-mix：六種音效的最大增益 PCM 峰值與 +10dB 數值檢查通過，移除已廢止的 duck 測試。
- context-recovery 繼續驗證繪圖狀態恢復與音訊中斷重建。

未部署 Netlify；不承諾繞過 Chrome autoplay，也不宣稱已在使用者手機上確認完全無斷音。
