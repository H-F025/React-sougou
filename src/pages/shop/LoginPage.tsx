import { APP_NAME } from '../../constants';
import './LoginPage.css';

/**
 * 店舗ログイン画面（タブレット想定）
 * ※ 今はカードの枠とアプリ名だけ。ログインフォームは次で追加する
 */
export const LoginPage = () => (
  <div className="center-page">
    <div className="auth-card">
      <p className="auth-card__brand">{APP_NAME}</p>
    </div>
  </div>
);