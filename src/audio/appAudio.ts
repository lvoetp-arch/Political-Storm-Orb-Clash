import {loadMusicBytes} from './fileLoop';
import {musicBusGain} from './mix';
import {readAudioPreferences} from './music';
import {HOME_TRACK, STAGE_TRACKS} from './tracks';

/** One audio context survives home → selection → team → battle. Home music starts with the page. */
export class AppAudio {
  private ctx: AudioContext | null = null;
  private element: HTMLAudioElement | null = null;
  private screen = 'home';
  private disposed = false;
  private preloadStarted = false;
  private listeners = new AbortController();
  constructor() {
    const unlock = () => this.unlock();
    const signal = this.listeners.signal;
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'] as const) {
      document.addEventListener(type, unlock, {capture: true, signal});
    }
    window.addEventListener('game:audio-preferences', unlock, {signal});
    window.addEventListener('game:orientation-blocked', unlock, {signal});
    window.addEventListener('pageshow', unlock, {signal});
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.element?.pause();
      else this.unlock();
    }, {signal});
  }
  context = (): AudioContext | null => {
    if (this.disposed || typeof AudioContext === 'undefined') return null;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioContext();
        this.ctx.addEventListener('statechange', () => { if (!this.disposed) this.syncHome(); });
      }
      return this.ctx;
    } catch { return null; }
  };
  setScreen(screen: string): void {
    this.screen = screen;
    if (screen === 'battle') this.element?.pause();
    this.preloadStages();
    this.unlock();
  }
  /** Resume on entry. Phone browsers that block sound until contact start on the first touch. */
  unlock = (): void => {
    if (this.disposed) return;
    if (document.hidden || document.documentElement.dataset.portraitBlocked === 'true') {
      this.element?.pause();
      return;
    }
    this.syncHome();
    const ctx = this.context();
    if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => {});
  };
  private syncHome(): void {
    const prefs = readAudioPreferences();
    const menu = this.screen !== 'battle' && !prefs.musicMuted && prefs.musicVolume > 0;
    if (!menu) { this.element?.pause(); return; }
    const audio = this.ensureElement();
    audio.volume = musicBusGain(prefs.musicVolume);
    audio.autoplay = true;
    void audio.play().catch(() => {});
  }
  private ensureElement(): HTMLAudioElement {
    if (this.element) return this.element;
    const audio = document.createElement('audio');
    audio.id = 'home-bgm';
    audio.dataset.homeBgm = HOME_TRACK.id;
    audio.loop = true;
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.setAttribute('webkit-playsinline', '');
    audio.src = HOME_TRACK.url;
    document.body.append(audio);
    return this.element = audio;
  }
  private preloadStages(): void {
    if (this.preloadStarted) return;
    this.preloadStarted = true;
    const run = () => { for (const track of STAGE_TRACKS) void loadMusicBytes(track.url); };
    const idle = window.requestIdleCallback;
    if (idle) idle(run, {timeout: 1500});
    else window.setTimeout(run, 400);
  }
  dispose(): void {
    this.disposed = true;
    this.listeners.abort();
    this.element?.pause();
    this.element?.remove();
    this.element = null;
    if (this.ctx && this.ctx.state !== 'closed') void this.ctx.close().catch(() => {});
    this.ctx = null;
  }
}
