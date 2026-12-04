import { useContext } from 'react';
import { ShopContext } from '../contexts/ShopContext';

export const useShopContext = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShopContext は ShopProvider の中で使ってください');
  return context;
};