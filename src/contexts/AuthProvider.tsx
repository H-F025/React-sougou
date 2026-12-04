import { useState, type ReactNode } from 'react';
import { TEMP_PASSWORD_LENGTH } from '../constants';
import { DUMMY_ADMINS, DUMMY_SHOP_ACCOUNTS } from '../data/dummyAccounts';
import { useShopContext } from '../hooks/useShopContext';
import type { AdminSession, ShopAccount, ShopSession, ShopSignUpInput } from '../types';
import { AuthContext } from './authContext';

type Props = {
  app: ReactNode;
};

/** 仮パスワードを発行 */
const generateTempPassword = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  return Array.from({ length: TEMP_PASSWORD_LENGTH }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

export const AuthProvider = ({ app }: Props) => {
  const { getShop, createShop } = useShopContext();

  const [shopAccounts, setShopAccounts] = useState<ShopAccount[]>(DUMMY_SHOP_ACCOUNTS);
  const [shopSession, setShopSession] = useState<ShopSession | null>(null);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);

  /** ログイン情報を追加（同じメールアドレスの古い情報は消す） */
  const addAccount = (account: ShopAccount) => {
    setShopAccounts((prev) => [...prev.filter((a) => a.email !== account.email), account]);
  };

  const loginShop = async (email: string, password: string) => {
    const account = shopAccounts.find((a) => a.email === email && a.password === password);
    if (!account) throw new Error('メールアドレスまたはパスワードが正しくありません');
    const shop = getShop(account.shopId);
    if (!shop) throw new Error('店舗が見つかりません');
    if (shop.accountStatus === 'pending') {
      throw new Error('現在審査中のため、まだログインできません。審査完了後にお知らせします');
    }
    setShopSession({ shopId: account.shopId });
  };

  const loginAdmin = async (email: string, password: string) => {
    const admin = DUMMY_ADMINS.find((a) => a.email === email && a.password === password);
    if (!admin) throw new Error('メールアドレスまたはパスワードが正しくありません');
    setAdminSession({ adminId: admin.id, name: admin.name });
  };

  const signUpShop = async (input: ShopSignUpInput) => {
    const { password, ...profile } = input;
    // 店舗を「審査中」で追加（メールアドレスの重複は createShop がチェック）
    const shop = createShop({ ...profile, phone: '', address: '' }, 'pending');
    addAccount({ shopId: shop.id, email: shop.email, password });
  };

  const issueShopAccount = (shopId: string, email: string): string => {
    const password = generateTempPassword();
    addAccount({ shopId, email, password });
    return password;
  };

  const logoutShop = () => setShopSession(null);
  const logoutAdmin = () => setAdminSession(null);

  return (
    <AuthContext.Provider
      value={{
        shopSession,
        adminSession,
        loginShop,
        loginAdmin,
        signUpShop,
        issueShopAccount,
        logoutShop,
        logoutAdmin,
      }}
    >
      {app}
    </AuthContext.Provider>
  );
};
