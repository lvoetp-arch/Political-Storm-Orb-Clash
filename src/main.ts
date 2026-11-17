import { mountGameApp } from './ui/gameApp';

const host = document.getElementById('game');
if (!host) throw new Error('#game missing');
const dispose = mountGameApp(host);
if(import.meta.hot)import.meta.hot.dispose(dispose);
