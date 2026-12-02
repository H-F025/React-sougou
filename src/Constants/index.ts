import type { BusinessHour, Genre, WeekdayKey } from '../Types';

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