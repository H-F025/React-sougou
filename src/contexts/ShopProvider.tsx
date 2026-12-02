import { useState, type ReactNode } from 'react';
import { DEFAULT_BUSINESS_HOURS, SHOP_ID_DIGITS } from '../constants';
import { DUMMY_SHOPS } from '../data/dummyShops';
import type { AdminShopInput, Shop } from '../types';
import { ShopContext } from './ShopContext.ts';

type Props = {
  app: ReactNode;
};

const now = () => new Date().toISOString();

/** 店舗IDを採番 */
const nextShopId = (shops: Shop[]): string => {
  const max = shops.reduce((m, s) => Math.max(m, Number(s.id.replace('A-', '')) || 0), 0);
  return `A-${String(max + 1).padStart(SHOP_ID_DIGITS, '0')}`;
};

export const ShopProvider = ({ app }: Props) => {
  const [shops, setShops] = useState<Shop[]>(DUMMY_SHOPS);

  const getShop = (id: string) => shops.find((s) => s.id === id);

    const createShop = (
    input: AdminShopInput,
    accountStatus: Shop['accountStatus'] = 'registered',
  ): Shop => {
    if (shops.some((s) => s.email === input.email)) {
      throw new Error('このメールアドレスはすでに登録されています');
    }
    const createdAt = now();
    const shop: Shop = {
      id: nextShopId(shops),
      ...input,
      genre: '',
      photos: [],
      postalCode: '',
      building: '',
      reservationUrl: '',
      isPublished: false,
      businessHours: DEFAULT_BUSINESS_HOURS,
      mapUrl: '',
      location: null,
      seatTypes: [],
      seatsUpdatedAt: null,
      accountStatus,
      approvedAt: accountStatus === 'registered' ? createdAt : null,
      createdAt,
      updatedAt: createdAt,
    };
    setShops((prev) => [...prev, shop]);
    return shop;
  };


  const updateShop = (id: string, patch: Partial<Shop>) => {
    setShops((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch, id, updatedAt: now() } : s)),
    );
  };

  const deleteShop = (id: string) => {
    setShops((prev) => prev.filter((s) => s.id !== id));
  };

  const approveShop = (id: string) => {
    updateShop(id, { accountStatus: 'registered', approvedAt: now() });
  };

  return (
    <ShopContext.Provider value={{ shops, getShop, createShop, updateShop, deleteShop, approveShop }}>
      {app}
    </ShopContext.Provider>
  );
};