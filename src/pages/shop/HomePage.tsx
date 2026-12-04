import { useNavigate } from 'react-router';
import { ShopLayout } from '../../Components/layout/ShopLayout';
import { useAuth } from '../../hooks/useAuth';
import { useShop } from '../../hooks/useShop';
import './HomePage.css';

export const HomePage = () => {
  const { logoutShop } = useAuth();
  const navigate = useNavigate();
  const { shop } = useShop();

  const handleLogout = () => {
    logoutShop();
    navigate('/shop/login');
  };

  if (!shop) return <p className="page-loading">店舗が見つかりません</p>;

  return <ShopLayout shopName={shop.name} onLogout={handleLogout} content={null} />;
};