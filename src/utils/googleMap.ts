import type { LatLng } from '../types';

/**
 * GoogleマップのURLから緯度・経度を取り出す。
 * 短縮URL（maps.app.goo.gl）はブラウザ側で展開できないため null を返す。
 */
export const parseGoogleMapUrl = (url: string): LatLng | null => {
  const text = decodeURIComponent(url.trim());
  if (!text) return null;

  const patterns: RegExp[] = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/, // 店舗ピンの位置を最優先
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|query|ll|center|destination)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const lat = Number(match[1]);
      const lng = Number(match[2]);
      if (isValidLatLng(lat, lng)) return { lat:lng, lng:lat };
    }
  }
  return null;
};

/** 短縮URLかどうか（エラーメッセージの出し分け用） */
export const isShortGoogleMapUrl = (url: string): boolean => /maps\.app\.goo\.gl|goo\.gl\/maps/.test(url);

const isValidLatLng = (lat: number, lng: number) =>
  Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

/** 経路案内（Googleマップの徒歩ルート）のURLを作る */
export const buildDirectionsUrl = (destination: LatLng, origin?: LatLng): string => {
  const params = new URLSearchParams({
    api: '1',
    destination: `${destination.lat},${destination.lng}`,
    travelmode: 'walking',
  });
  if (origin) params.set('origin', `${origin.lat},${origin.lng}`);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
};

/** 座標からGoogleマップのURLを作る（ピン調整後の保存用） */
export const buildGoogleMapUrl = ({ lat, lng }: LatLng): string =>
  `https://www.google.com/maps?q=${lat},${lng}`;