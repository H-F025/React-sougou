import { HOURS_PER_DAY, MINUTES_PER_HOUR, MS_PER_MINUTE } from '../constants';
import type { SeatType, Shop } from '../types';

/** 総座席数（席数・卓数の合計） */
export const countTotalSeats = (seatTypes: SeatType[]): number =>
  seatTypes.reduce((sum, s) => sum + s.total, 0);

/** 利用中の数 */
export const countInUseSeats = (seatTypes: SeatType[]): number =>
  seatTypes.reduce((sum, s) => sum + s.inUse, 0);

/** 空席数 */
export const countVacantSeats = (seatTypes: SeatType[]): number =>
  countTotalSeats(seatTypes) - countInUseSeats(seatTypes);

/** 1タイプの空席数 */
export const vacantOf = (seat: SeatType): number => seat.total - seat.inUse;

/** 何名分の空席があるか（空席数 × 1単位の人数） */
export const countVacantCapacity = (seatTypes: SeatType[]): number =>
  seatTypes.reduce((sum, s) => sum + vacantOf(s) * s.capacity, 0);

/** 空席状況の表示用ステータス */
export type VacancyStatus = 'vacant' | 'full' | 'closed' | 'none';

export const getVacancyStatus = (shop: Shop, isClosedToday: boolean): VacancyStatus => {
  if (isClosedToday) return 'closed';
  if (shop.seatTypes.length === 0) return 'none';
  return countVacantSeats(shop.seatTypes) > 0 ? 'vacant' : 'full';
};

/** 「2分前に更新」のような相対時間 */
export const formatUpdatedAgo = (iso: string | null, now = Date.now()): string => {
  if (!iso) return '未更新';
  const diffMin = Math.floor((now - new Date(iso).getTime()) / MS_PER_MINUTE);
  if (diffMin < 1) return 'たった今更新';
  if (diffMin < MINUTES_PER_HOUR) return `${diffMin}分前に更新`;
  const diffHour = Math.floor(diffMin / MINUTES_PER_HOUR);
  if (diffHour < HOURS_PER_DAY) return `${diffHour}時間前に更新`;
  return `${Math.floor(diffHour / HOURS_PER_DAY)}日前に更新`;
};