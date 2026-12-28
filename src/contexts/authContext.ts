import { createContext } from 'react';
import type { AdminSession, ShopSession, ShopSignUpInput } from '../types';


export type AuthContextValue = {
  /** ログイン中の店舗（未ログインなら null） */
  shopSession: ShopSession | null;
  /** ログイン中の管理者（未ログインなら null） */
  adminSession: AdminSession | null;
  /** ログイン状態を確認している間は true */
  authLoading: boolean;
  /** 失敗したら Error を throw（LoginForm がエラー表示する） */
  loginShop: (email: string, password: string) => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  /** 店舗の新規会員登録（審査中になるのでログインはしない） */
  signUpShop: (input: ShopSignUpInput) => Promise<void>;
  /** 管理者が登録したログイン情報を発行し、仮パスワードを返す */
  issueShopAccount: (shopId: string, email: string) => string;
  logoutShop: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);