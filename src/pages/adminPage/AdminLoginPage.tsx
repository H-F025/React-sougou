import { Link, Navigate, useNavigate } from 'react-router';
import { LoginForm } from '../../Components/auth/LoginForm';
import { APP_NAME } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import './AdminLoginPage.css';

/** 管理者ログイン画面 */
export const AdminLoginPage = () => {
  const { adminSession, loginAdmin } = useAuth();
  const navigate = useNavigate();

  // ログイン済みなら一覧へ
  if (adminSession) return <Navigate to="/admin/list" replace />;

  const handleAdminLogin = async (email: string, password: string) => {
    // 失敗時は loginAdmin が Error を throw → LoginForm がエラー表示
    await loginAdmin(email, password);
    navigate('/admin/list');
  };

  return (
    <div className="admin-login">
      <div className="admin-login__brand">{APP_NAME}</div>
      <div className="admin-login__form">
        <LoginForm
          title="管理者ログイン"
          subtitle="システム管理者専用のログイン画面です"
                    onLogin={handleAdminLogin}
          footer={
            <Link to="/shop/login" className="muted-link">
              店舗スタッフの方は店舗用ログイン画面をご利用ください
            </Link>
          }
        />
      </div>
    </div>
  );
};