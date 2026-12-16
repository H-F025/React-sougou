import { MAX_LATITUDE, MAX_LONGITUDE } from '../constants';
import type { LatLng } from '../types';

/**
 * GoogleマップのURLから緯度・経度を取り出す。
 * 対応する形式の例:
 *  - https://www.google.com/maps/place/.../@35.6467,139.7101,17z/...   (@緯度,経度)
 *  - https://www.google.com/maps/place/...!3d35.6467!4d139.7101...     (!3d緯度!4d経度 ← 店舗ピンの正確な位置)
 *  - https://www.google.com/maps?q=35.6467,139.7101                     (q= / query= / ll= / center=)
 * 短縮URL（maps.app.goo.gl）はブラウザ側で展開できないため null を返す。
 */
export const parseGoogleMapUrl = (url: string): LatLng | null => {
  const text = safeDecode(url.trim());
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
      if (isValidLatLng(lat, lng)) return { lat, lng };
    }
  }
  return null;
};

/** 短縮URLかどうか（エラーメッセージの出し分け用） */
export const isShortGoogleMapUrl = (url: string): boolean => /maps\.app\.goo\.gl|goo\.gl\/maps/.test(url);

/** 座標からGoogleマップのURLを作る（ピン調整後の保存用） */
export const buildGoogleMapUrl = ({ lat, lng }: LatLng): string =>
  `https://www.google.com/maps?q=${lat},${lng}`;

/** 地球上にあり得る緯度・経度かどうか */
const isValidLatLng = (lat: number, lng: number) =>
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  Math.abs(lat) <= MAX_LATITUDE &&
  Math.abs(lng) <= MAX_LONGITUDE;

/** %E3 のような記号を元の文字に戻す（壊れたURLでもエラーにしない） */
const safeDecode = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};