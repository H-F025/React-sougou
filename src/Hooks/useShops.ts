import { useContext } from 'react';
import { ShopContext } from '../Context/ShopContext';

export const useShops = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShops は ShopProvider の中で使ってください');
  return context;
};