import L from 'leaflet';
import type { VacancyStatus } from './seat';

const PIN_COLORS: Record<VacancyStatus | 'current' | 'edit', string> = {
  vacant: '#22a35a', // 空席 = 緑
  full: '#e0393e', // 満席 = 赤
  closed: '#94a3b8', // 定休・利用停止 = グレー
  none: '#94a3b8',
  current: '#2563eb', // 現在地 = 青
  edit: '#e0393e', // 店舗側の位置調整用
};

/** しずく型のピン（SVG）を作る */
const pinSvg = (color: string, selected: boolean) => {
  const size = selected ? 44 : 34;
  return `
  <svg width="${size}" height="${size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C7.6 2 4 5.6 4 10c0 5.6 8 12 8 12s8-6.4 8-12c0-4.4-3.6-8-8-8z"
      fill="${color}" stroke="#fff" stroke-width="1.5"/>
    <circle cx="12" cy="10" r="3.2" fill="#fff"/>
  </svg>`;
};

/** 店舗ピン */
export const createShopPin = (status: VacancyStatus, selected = false): L.DivIcon => {
  const size = selected ? 44 : 34;
  return L.divIcon({
    className: '', // Leaflet 既定の白い四角を出さない
    html: pinSvg(PIN_COLORS[status], selected),
    iconSize: [size, size],
    iconAnchor: [size / 2, size], // ピンの先端を座標に合わせる
  });
};

/** 店舗側で位置調整するピン */
export const createEditPin = (): L.DivIcon =>
  L.divIcon({
    className: '',
    html: pinSvg(PIN_COLORS.edit, true),
    iconSize: [44, 44],
    iconAnchor: [22, 44],
  });

/** 現在地ピン（青い丸） */
export const createCurrentPin = (): L.DivIcon =>
  L.divIcon({
    className: '',
    html: `<span style="display:block;width:20px;height:20px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 6px rgba(37,99,235,0.25);background:${PIN_COLORS.current}"></span>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });