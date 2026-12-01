import { DAY_INDEX_TO_KEY, IMAGE_MAX_SIZE, IMAGE_QUALITY } from '../constants';
import type { BusinessHour, Shop } from '../types';

/** 住所から区を取り出す（管理者一覧の「所在地」「エリア」絞り込み用） */
export const extractArea = (address: string): string => {
  const match = address.match(/(?:東京都)?([^都道府県\s]+?[区市町村])/);
  return match ? match[1] : '';
};

/** 今日の営業情報 */
export const getTodayHours = (hours: BusinessHour[], date = new Date()): BusinessHour | undefined =>
  hours.find((h) => h.day === DAY_INDEX_TO_KEY[date.getDay()]);

export const isClosedToday = (shop: Shop, date = new Date()): boolean =>
  getTodayHours(shop.businessHours, date)?.isHoliday ?? false;

/** 月・日・時・分の桁数（"05" のように0埋めする） */
const DATE_PART_DIGITS = 2;

/** "2026/11/25 10:30" */
export const formatDateTime = (iso: string): string => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(DATE_PART_DIGITS, '0');
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** 店舗情報の登録が完了しているか（ジャンル・住所・位置・座席が揃っている） */
export const isShopInfoCompleted = (shop: Shop): boolean =>
  Boolean(shop.genre && shop.address && shop.location && shop.seatTypes.length > 0);

/** 画像を縮小して DataURL にする */
export const resizeImage = (file: File, maxSize = IMAGE_MAX_SIZE, quality = IMAGE_QUALITY): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });