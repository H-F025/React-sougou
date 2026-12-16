import type { BusinessHour, Genre, LatLng, WeekdayKey } from '../types';

export const APP_NAME = '飲食店リアルタイム空席確認アプリ';

/** 管理者一覧の1ページあたり件数 */
export const PAGE_SIZE = 8;

export const GENRES: Genre[] = ['居酒屋', '和食', '洋食', 'イタリアン', 'ラーメン', '焼肉', 'カフェ', 'その他'];

export const WEEKDAYS: { key: WeekdayKey; label: string }[] = [
  { key: 'mon', label: '月曜日' },
  { key: 'tue', label: '火曜日' },
  { key: 'wed', label: '水曜日' },
  { key: 'thu', label: '木曜日' },
  { key: 'fri', label: '金曜日' },
  { key: 'sat', label: '土曜日' },
  { key: 'sun', label: '日曜日' },
];

/** Date#getDay() (0=日) → WeekdayKey */
export const DAY_INDEX_TO_KEY: WeekdayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export const DEFAULT_BUSINESS_HOURS: BusinessHour[] = WEEKDAYS.map(({ key }) => ({
  day: key,
  hours: '17:00~23:00',
  isHoliday: false,
}));
/** 時間の単位換算 */
export const MS_PER_SECOND = 1000;
export const SECONDS_PER_MINUTE = 60;
export const MINUTES_PER_HOUR = 60;
export const HOURS_PER_DAY = 24;
export const MS_PER_MINUTE = MS_PER_SECOND * SECONDS_PER_MINUTE;
export const MINUTES_PER_DAY = MINUTES_PER_HOUR * HOURS_PER_DAY;

/** 店舗IDの数字部分の桁数（A-001） */
export const SHOP_ID_DIGITS = 3;

/** 仮パスワードの文字数 */
export const TEMP_PASSWORD_LENGTH = 10;

/** 画像の縮小設定（長辺の最大px / JPEG画質） */
export const IMAGE_MAX_SIZE = 800;
export const IMAGE_QUALITY = 0.7;

/** 地図の初期位置（恵比寿駅） */
export const DEFAULT_LOCATION: LatLng = { lat: 35.6467, lng: 139.7101 };
export const DEFAULT_ZOOM = 17;

/** 地図タイル（OpenStreetMap） */
export const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** 緯度の最大値（北極・南極） */
export const MAX_LATITUDE = 90;
/** 経度の最大値（日付変更線） */
export const MAX_LONGITUDE = 180;
/** 座標を丸める小数点以下の桁数（6桁 ≒ 約10cm） */
export const COORD_DECIMAL_PLACES = 6;