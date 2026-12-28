import type { SeatType, Shop, ShopSession } from '../types';
import { request } from './client';

/** A011 店舗ログイン */
export const loginShopApi = (email: string, password: string) =>
  request<ShopSession>('POST', '/shop/login', { email, password });

/** A012 店舗ログアウト */
export const logoutShopApi = () => request<void>('POST', '/shop/logout');

/** A013 自店舗情報取得（未ログインなら Error） */
export const fetchMyShopApi = () => request<Shop>('GET', '/shop');

/** A016 座席情報保存 */
export const saveSeatTypesApi = (seatTypes: SeatType[]) => request<Shop>('PUT', '/shop/seat', { seatTypes });