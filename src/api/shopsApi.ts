import type { Shop } from '../types';
import { request } from './client';

/** A004 店舗一覧取得 */
export const fetchShopsApi = () => request<Shop[]>('GET', '/shops');

/** A005 店舗詳細取得 */
export const fetchShopApi = (id: string) => request<Shop>('GET', `/shops/${id}`);