import home from '../../Audio/BGM/bgm_funny_01.mp3';
import stage2 from '../../Audio/BGM/bgm_funny_02.mp3';
import stage3 from '../../Audio/BGM/bgm_funny_03.mp3';
import stage4 from '../../Audio/BGM/bgm_funny_04.mp3';

export const HOME_TRACK = {id: 'bgm_funny_01', name: '首頁', url: home} as const;
export const STAGE_TRACKS = [
  {id: 'bgm_funny_02', name: '關卡 02', url: stage2},
  {id: 'bgm_funny_03', name: '關卡 03', url: stage3},
  {id: 'bgm_funny_04', name: '關卡 04', url: stage4},
] as const;
