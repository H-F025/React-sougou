import { useContext } from 'react';
import { AuthContext } from '../contexts/authContext';

/** ログイン状態の管理 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth は AuthProvider の中で使ってください');
  return context;
};