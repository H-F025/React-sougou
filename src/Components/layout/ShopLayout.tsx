import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { APP_NAME } from '../../constants';

type Props = {
  /** 各ページのメイン画面 */
  content: ReactNode;
  shopName: string;
  onLogout: () => void;
  /** 画面下部に固定するフッター（保存ボタンなど） */
  footer?: ReactNode;
};

const TABS = [
  { to: '/shop', label: '空席管理', end: true },
  { to: '/shop/basic', label: '基本情報', end: false },
  { to: '/shop/map', label: '営業情報・マップ', end: false },
  { to: '/shop/seats', label: '座席情報', end: false },
];

/** 店舗画面（タブレット想定）の共通レイアウト：ヘッダー + タブ */
export const ShopLayout = ({ content, shopName, onLogout, footer }: Props) => (
  <div className="shop-layout">
    <header className="shop-header">
      <p className="shop-header__title">
        {APP_NAME}
        <span className="shop-header__shop"> ／ {shopName}</span>
      </p>
      <button type="button" className="logout-btn" onClick={onLogout}>
        ログアウト
      </button>
    </header>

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

    <main className="shop-main">{content}</main>

    {footer && <footer className="shop-footer">{footer}</footer>}
  </div>
);