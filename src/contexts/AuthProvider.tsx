import { useEffect, useState, type ReactNode } from 'react';
import { fetchAdminApi, loginAdminApi, logoutAdminApi } from '../api/adminApi';
import { TEMP_PASSWORD_LENGTH } from '../constants';
import { loginShopApi, logoutShopApi } from '../api/myShopApi';
import { useShopContext } from '../hooks/useShopContext';
import type { AdminSession, ShopSession, ShopSignUpInput } from '../types';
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
  const { createShop } = useShopContext();

  const [shopSession, setShopSession] = useState<ShopSession | null>(null);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // 再読み込みした時に、Cookie が残っていればログイン状態を戻す
  useEffect(() => {
    fetchAdminApi()
      .then(setAdminSession)
      .catch(() => {}) // 未ログインなら何もしない
      .finally(() => setAuthLoading(false));
  }, []);

  const loginShop = async (email: string, password: string) => {
    setShopSession(await loginShopApi(email, password));
  };

  const loginAdmin = async (email: string, password: string) => {
    setAdminSession(await loginAdminApi(email, password));
  };

  const signUpShop = async (input: ShopSignUpInput) => {
    const { name, managerName, email } = input;
    // 店舗を「審査中」で追加（メールアドレスの重複は createShop がチェック）
    createShop({ name, managerName, email, phone: '', address: '' }, 'pending');
  };

  const issueShopAccount = () => generateTempPassword();

  const logoutShop = async () => {
    await logoutShopApi().catch(() => {}); // 失敗しても画面はログアウトする
    setShopSession(null);
  };
  const logoutAdmin = async () => {
    await logoutAdminApi().catch(() => {}); // 失敗しても画面はログアウトする
    setAdminSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        shopSession,
        adminSession,
        authLoading,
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
