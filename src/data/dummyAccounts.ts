/**
 * ログイン情報の初期データ（仮データ）
 * ※ 仮データのため、パスワードを平文で持っています。
 */
import type { ShopAccount } from '../types';

export const DUMMY_SHOP_ACCOUNTS: ShopAccount[] = [
  { shopId: 'A-001', email: 'yakitori@example.com', password: 'password123' },
  { shopId: 'A-003', email: 'fujin@example.com', password: 'password123' },
  { shopId: 'A-008', email: 'nocturne@example.com', password: 'password123' },
  // 審査中（承認されるまでログインできない）
  { shopId: 'A-002', email: 'minato@example.com', password: 'password123' },
  { shopId: 'A-004', email: 'bella@example.com', password: 'password123' },
];