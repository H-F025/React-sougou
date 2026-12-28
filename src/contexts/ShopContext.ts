import { createContext } from 'react';
import type { AdminShopInput, SeatType, Shop } from '../types';

export type ShopContextValue = {
  /** 全店舗 */
  shops: Shop[];
  /** 1店舗を取得（見つからなければ undefined） */
  getShop: (id: string) => Shop | undefined;
  /** API から返った店舗を入れ替える（なければ追加する） */
  storeShop: (shop: Shop) => void;
  /** A004全店舗を読み込む */
  loadShops: () => Promise<void>;
  /** A005 1店舗を読み込んで返す */
  loadShop: (id: string) => Promise<Shop>;
  /** 管理者が提携店舗を直接登録（登録済みにする） */
  createShop: (input: AdminShopInput, accountStatus?: Shop['accountStatus']) => Shop;
  /** 店舗情報を更新（基本情報・営業情報・座席など共通） */
  updateShop: (id: string, patch: Partial<Shop>) => void;
  /** A016 座席をまとめて保存し、保存後の店舗を返す */
  saveSeatTypes: (seatTypes: SeatType[]) => Promise<Shop>;
  /** 店舗を削除 */
  deleteShop: (id: string) => void;
  /** 審査を承認（審査中 → 登録済み） */
  approveShop: (id: string) => void;
};

export const ShopContext = createContext<ShopContextValue | null>(null);