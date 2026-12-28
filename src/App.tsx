import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import './index.css';
import { useAuth } from './hooks/useAuth';
import { ListPage } from './pages/adminPage/AdminListPage';
import { RegistrationPage } from './pages/shop/RegistrationPage';
import { AdminRegistrationPage } from './pages/adminPage/AdminRegistrationPage';
import { AdminLoginPage } from './pages/adminPage/AdminLoginPage';
import { NotFoundPage } from './pages/adminPage/NotFoundPage';
import { BasicPage } from './pages/shop/BasicPage';
import { HomePage } from './pages/shop/HomePage';
import { LoginPage } from './pages/shop/LoginPage';
import { MapPage } from './pages/shop/MapPage';
import { SeatPage } from './pages/shop/SeatPage';
import type { Role } from './types';
import { customTheme } from './theme';
import { ChakraProvider } from '@chakra-ui/react';
import { DetailPage } from './pages/adminPage/DetailPage';

/** ログインしていない / 権限が違う場合はログイン画面へ */
const RequireRole = ({ role, page }: { role: Role; page: ReactNode }) => {
  const { shopSession, adminSession, authLoading } = useAuth();
  if (authLoading) return <p className="page-loading">読み込み中…</p>;
  const loggedIn = role === 'shop' ? shopSession : adminSession;
  if (!loggedIn) {
    return <Navigate to={role === 'shop' ? '/shop/login' : '/admin/login'} replace />;
  }
  return page;
};

export const App = () => (
  <ChakraProvider value={customTheme}>
    <BrowserRouter>
      <Routes>
        {/* 店舗（タブレット） */}
        <Route path="/shop/login" element={<LoginPage />} />
        <Route path="/shop/register" element={<RegistrationPage />} />
        <Route path="/shop" element={<RequireRole role="shop" page={<HomePage />} />} />
        <Route path="/shop/basic" element={<RequireRole role="shop" page={<BasicPage />} />} />
        <Route path="/shop/map" element={<RequireRole role="shop" page={<MapPage />} />} />
        <Route path="/shop/seats" element={<RequireRole role="shop" page={<SeatPage />} />} />

        {/* 管理者 */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/list" element={<RequireRole role="admin" page={<ListPage />} />} />
        <Route
          path="/admin/shops/new"
          element={<RequireRole role="admin" page={<AdminRegistrationPage key="new" />} />}
        />
        <Route path="/admin/shops/:id" element={<RequireRole role="admin" page={<DetailPage />} />} />
        <Route
          path="/admin/shops/:id/edit"
          element={<RequireRole role="admin" page={<AdminRegistrationPage key="edit" />} />}
        />

        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  </ChakraProvider>
);

export default App;
