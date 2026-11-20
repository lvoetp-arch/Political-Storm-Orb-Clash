import {BufferedMusicLoop} from './bufferedLoop';

const bytes = new Map<string, Promise<ArrayBuffer>>();
const decoded = new Map<string, Promise<AudioBuffer>>();

export function loadMusicBytes(url: string): Promise<ArrayBuffer> {
  let job = bytes.get(url);
  if (!job) {
    job = fetch(url).then(response => {
      if (!response.ok) throw new Error(`無法載入音樂 (${response.status})`);
      return response.arrayBuffer();
    });
    bytes.set(url, job);
    void job.catch(() => { if (bytes.get(url) === job) bytes.delete(url); });
  }
  return job;
}

export function decodeMusicFile(ctx: BaseAudioContext, url: string): Promise<AudioBuffer> {
  const key = `${url}:${ctx.sampleRate}`;
  let job = decoded.get(key);
  if (!job) {
    job = loadMusicBytes(url).then(data => ctx.decodeAudioData(data.slice(0)));
    decoded.set(key, job);
    void job.catch(() => { if (decoded.get(key) === job) decoded.delete(key); });
    while (decoded.size > 1) {
      const oldest = decoded.keys().next().value;
      if (oldest === undefined || oldest === key) break;
      decoded.delete(oldest);
    }
  }
  return job;
}

/** Native buffer loop for one decoded BGM file. */
export class FileMusicLoop {
  private loop: BufferedMusicLoop;
  constructor(ctx: AudioContext, destination: AudioNode, url: string) {
    this.loop = new BufferedMusicLoop(ctx, destination, () => decodeMusicFile(ctx, url));
  }
  start(): void { this.loop.start(); }
  stop(): void { this.loop.stop(); }
}
