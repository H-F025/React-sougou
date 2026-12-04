import type { Shop } from '../types';
import { useAuth } from './useAuth';
import { useShopContext } from './useShopContext';

/**
 * ログイン中の店舗データの取得・保存
 * 店舗側の各ページ（HomePage / BasicPage / MapPage / SeatPage）で使う
 * データは Context（useShops）から取り出すので、他の画面で変更してもすぐ反映される
 */
export const useShop = () => {
  const { shopSession } = useAuth();
  const { getShop, updateShop } = useShopContext();
  const shopId = shopSession?.shopId ?? '';

  // Context の最新データから取り出す（見つからなければ null）
  const shop = getShop(shopId) ?? null;

  /** 店舗情報の一部を保存して、更新後の店舗を返す */
  const save = (patch: Partial<Shop>): void => {
    if (!shopId) throw new Error('ログインしていません');
    updateShop(shopId, patch);
  };

  /** 空席 ⇄ 利用中 の切り替え（0 〜 席数 の範囲に収める） */
  const changeSeatUsage = (seatTypeId: string, delta: 1 | -1) => {
    if (!shop) return;
    const seatTypes = shop.seatTypes.map((s) =>
      s.id === seatTypeId ? { ...s, inUse: Math.min(s.total, Math.max(0, s.inUse + delta)) } : s,
    );
    save({ seatTypes, seatsUpdatedAt: new Date().toISOString() });
  };

  /** 座席構成の保存 */
  const saveSeatTypes = (seatTypes: Shop['seatTypes']) => {
    save({ seatTypes, seatsUpdatedAt: new Date().toISOString() });
  };

  return { shop, save, changeSeatUsage, saveSeatTypes };
};