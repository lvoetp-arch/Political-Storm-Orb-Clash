export const HOME_NOTICE_STORAGE_KEY = 'political-storm:home-notice-seen:v1';

export const HOME_NOTICE = {
  kicker: '政治轉圈圈',
  title: '遊戲聲明與版權公告',
  sections: [
    {
      heading: '關於遊戲',
      paragraphs: [
        '這款遊戲是我一個人透過 AI（Vibe Coding）獨立開發的。沒有團隊，也沒有太多預算，如果大家太熱情把網站玩到爆站，還請多多包涵！',
      ],
    },
    {
      heading: '創作初衷',
      paragraphs: [
        '我認為政治應該是讓人民參與、讓大家生活更幸福的事，而不是製造仇恨與對立。',
        '這款遊戲沒有任何政黨立場，只想透過幽默、惡搞的方式，讓大家輕鬆看待政治。',
        '遊戲裡可以打得你死我活，遊戲外還是希望大家好好相處。',
      ],
    },
    {
      heading: '角色聲明',
      paragraphs: [
        '遊戲人物取材自政治人物的公開言行與可查證事件，經過漫畫化與趣味改編。遊戲台詞、技能及劇情均有虛構成分，無意誹謗或傷害任何人，也不代表真實人物的立場。',
        '若有當事人感到不妥，或不願出現在遊戲中，深感抱歉。請來信通知，我會第一時間將相關角色下架處理。',
      ],
    },
    {
      heading: '素材與版權',
      paragraphs: [
        '遊戲美術由 AI 輔助創作，部分音樂與音效取自 Pixabay，感謝 AlexGrohl、geoffharvey、andriih、AtlasAudio 等創作者。相關素材權利歸原權利人所有。',
      ],
    },
  ],
  contactHeading: '聯絡方式',
  email: 'akashicnavi@gmail.com',
  closing: ['感謝大家支持，希望你們玩得開心！', '政治可以認真，生活還是要快樂！'],
} as const;
