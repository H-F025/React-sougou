import { NavLink, useNavigate } from 'react-router';
import { APP_NAME } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { useShop } from '../../hooks/useShop';
import './HomePage.css';

const TABS = [
  { to: '/shop', label: '空席管理', end: true },
  { to: '/shop/basic', label: '基本情報', end: false },
  { to: '/shop/map', label: '営業情報・マップ', end: false },
  { to: '/shop/seats', label: '座席情報', end: false },
];

// 店舗ログイン後の画面
export const HomePage = () => {
  const { logoutShop } = useAuth();
  const navigate = useNavigate();
  const { shop } = useShop();

  const handleLogout = () => {
    logoutShop();
    navigate('/shop/login');
  };

  if (!shop) return <p className="page-loading">店舗が見つかりません</p>;

  return (
    <div className="shop-layout">
      {/* ヘッダー */}
      <header className="shop-header">
        <p className="shop-header__title">
          {APP_NAME}
          <span className="shop-header__shop"> ／ {shop.name}</span>
        </p>
        <button type="button" className="logout-btn" onClick={handleLogout}>
          ログアウト
        </button>
      </header>

      {/* タブ */}
      <nav className="shop-tabs">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) => `shop-tabs__item ${isActive ? 'is-active' : ''}`}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      {/* メイン（中身は次以降で追加） */}
      <main className="shop-main"></main>
    </div>
  );
};