import {FileMusicLoop} from './fileLoop';
import {STAGE_TRACKS} from './tracks';

/** Stage BGM. Each new encounter picks one file and does not repeat the previous pick. */
export const MUSIC_TRACKS = STAGE_TRACKS;
const LAST_KEY = 'political-storm.last-stage-track';
let previous = Number.NaN;

export function pickMusicTrack(previousIndex: number, random: () => number = Math.random): number {
  const count = MUSIC_TRACKS.length;
  if (count <= 1) return 0;
  const span = previousIndex < 0 || previousIndex >= count ? count : count - 1;
  let index = Math.floor(random() * span);
  if (span !== count && index >= previousIndex) index += 1;
  return index;
}

function storedIndex(): number {
  if (!Number.isNaN(previous)) return previous;
  previous = -1;
  try {
    const index = MUSIC_TRACKS.findIndex(track => track.id === sessionStorage.getItem(LAST_KEY));
    if (index >= 0) previous = index;
  } catch { /* Session storage never blocks playback. */ }
  return previous;
}

export function nextMusicTrack(random: () => number = Math.random): number {
  const index = pickMusicTrack(storedIndex(), random);
  previous = index;
  try { sessionStorage.setItem(LAST_KEY, MUSIC_TRACKS[index]!.id); } catch { /* The in-memory pick still avoids an immediate repeat. */ }
  return index;
}

export type AudioPreferences = {musicVolume: number; effectsVolume: number; musicMuted: boolean};
const KEY = 'political-storm.audio-preferences';
export function readAudioPreferences(): AudioPreferences {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<AudioPreferences>;
    return {musicVolume: volume(p.musicVolume, .35), effectsVolume: volume(p.effectsVolume, .7), musicMuted: p.musicMuted === true};
  } catch { return {musicVolume: .35, effectsVolume: .7, musicMuted: false}; }
}
const volume = (n: unknown, fallback: number) => typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
export function saveAudioPreferences(p: AudioPreferences): void { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* Storage never gates play. */ } }

export class MusicPlayer {
  private loop: FileMusicLoop;
  constructor(ctx: AudioContext, destination: GainNode, readonly track: number) {
    const score = MUSIC_TRACKS[track] ?? MUSIC_TRACKS[0]!;
    this.loop = new FileMusicLoop(ctx, destination, score.url);
  }
  start(): void { this.loop.start(); }
  stop(): void { this.loop.stop(); }
}
