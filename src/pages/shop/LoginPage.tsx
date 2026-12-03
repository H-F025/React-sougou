import { Link, Navigate, useNavigate } from 'react-router';
import { LoginForm } from '../../Components/auth/LoginForm';
import { APP_NAME } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import './LoginPage.css';
import '../../Components/auth/LoginForm.css';

/** 店舗ログイン画面（タブレット想定） */
export const LoginPage = () => {
  const { shopSession, loginShop } = useAuth();
  const navigate = useNavigate();

  // ログイン済みならホームへ
  if (shopSession) return <Navigate to="/shop" replace />;

  return (
    <div className="center-page">
      <div className="auth-card">
        <p className="auth-card__brand">{APP_NAME}</p>
        <LoginForm
          title="店舗管理システム ログイン"
          onLogin={async (email, password) => {
            await loginShop(email, password);
            navigate('/shop');
          }}
          footer={
            <>
              店舗アカウントをお持ちでない方は <Link to="/shop/register">新規会員登録</Link>
            </>
          }
        />
        <p className="demo-note">
          デモ: yakitori@example.com / password123（審査中: minato@example.com）
          <br />
          {/* データは state で持っているので、画面の移動はリンクで行う（URL直接入力はリロードになる） */}
          <Link to="/admin/login">管理者ログインへ</Link>
        </p>
      </div>
    </div>
  );
};