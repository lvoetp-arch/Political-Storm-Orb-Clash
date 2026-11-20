import type { EnemyForecast } from '../core/battle/forecast';

export const BANNER_COPY_LEFT = 104;
export const BANNER_COPY_RIGHT = 373;

export type BannerLine = {
  text: string;
  x: number;
  y: number;
  size: number;
  align: CanvasTextAlign;
  color: string;
  gold?: boolean;
};

const mid = (BANNER_COPY_LEFT + BANNER_COPY_RIGHT) / 2;
const width = BANNER_COPY_RIGHT - BANNER_COPY_LEFT;

function spread(items: readonly string[], y: number, size: number, color: string): BannerLine[] {
  return items.map((text, i) => ({
    text,
    x: BANNER_COPY_LEFT + width * (i + 0.5) / items.length,
    y,
    size,
    align: 'center',
    color,
  }));
}

/** Live banner copy slots. Portrait stays left; skill facts use the remaining width evenly. */
export function battleBannerCopy(forecast: EnemyForecast, receipt: string): {
  label: BannerLine;
  timing: BannerLine;
  name: BannerLine;
  details: BannerLine[];
  status: BannerLine | null;
} {
  const statusText = forecast.warnings.length ? forecast.warnings.join('・') : receipt;
  const details = forecast.details.filter(Boolean);
  return {
    label: {
      text: forecast.danger ? '危險預告' : '敵人預告',
      x: BANNER_COPY_LEFT,
      y: 752,
      size: 11,
      align: 'left',
      color: forecast.danger ? '#ffb48e' : '#dfc48a',
    },
    timing: {
      text: forecast.timing,
      x: BANNER_COPY_RIGHT,
      y: 752,
      size: 10,
      align: 'right',
      color: '#ddd1e5',
    },
    name: {
      text: forecast.name,
      x: mid,
      y: 776,
      size: Math.min(21, (width - 8) / Math.max(1, forecast.name.length)),
      align: 'center',
      color: forecast.danger ? '#ffdf9b' : '#fff0b9',
      gold: true,
    },
    details: spread(details, 800, 12, '#fff6e9').map((line, i) => (
      i === 1 ? {...line, size: 11.5, color: '#ddd5e5'} : line
    )),
    status: statusText ? {
      text: statusText,
      x: mid,
      y: 824,
      size: statusText.length > 26 ? 9.5 : 10.5,
      align: 'center',
      color: forecast.warnings.length ? '#8ee6ff' : '#e6cba1',
    } : null,
  };
}
