import type { AdminSession } from '../types';
import { request } from './client';

/** A001 管理者ログイン */
export const loginAdminApi = (email: string, password: string) =>
  request<AdminSession>('POST', '/admin/login', { email, password });

/** A002 管理者ログアウト */
export const logoutAdminApi = () => request<void>('POST', '/admin/logout');

/** A003 管理者情報取得（未ログインなら Error） */
export const fetchAdminApi = () => request<AdminSession>('GET', '/admin');