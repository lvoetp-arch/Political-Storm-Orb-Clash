import { mountGameApp } from './ui/gameApp';
import { setBootProgress } from './ui/boot';

const host = document.getElementById('game');
if (!host) throw new Error('#game missing');
setBootProgress(22, '讀取程式');
const dispose = mountGameApp(host);
setBootProgress(48, '準備畫面');
if(import.meta.hot)import.meta.hot.dispose(dispose);
