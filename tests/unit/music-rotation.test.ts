import {describe, expect, it} from 'vitest';
import {MUSIC_TRACKS, pickMusicTrack} from '../../src/audio/music';
import {HOME_TRACK} from '../../src/audio/tracks';

describe('bgm file rotation', () => {
  it('plays funny 01 on the home screen and funny 02-04 in stages', () => {
    expect(HOME_TRACK.id).toBe('bgm_funny_01');
    expect(MUSIC_TRACKS.map(track => track.id)).toEqual(['bgm_funny_02', 'bgm_funny_03', 'bgm_funny_04']);
  });

  it('picks any stage track first, then never repeats the previous one', () => {
    const rolls = [0, 0.99, 0.99, 0, 0.5];
    const first = pickMusicTrack(-1, () => 0.9);
    expect(first).toBe(2);
    let previous = first;
    const picked = [first];
    for (const roll of rolls) {
      const next = pickMusicTrack(previous, () => roll);
      expect(next).not.toBe(previous);
      picked.push(next);
      previous = next;
    }
    expect(picked).toEqual([2, 0, 2, 1, 0, 2]);
  });
});
