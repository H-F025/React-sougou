import type { ShopSession } from '../types';
import { request } from './client';

/** A011 店舗ログイン */
export const loginShopApi = (email: string, password: string) =>
  request<ShopSession>('POST', '/shop/login', { email, password });