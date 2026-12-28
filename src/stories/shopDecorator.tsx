import { ChakraProvider } from '@chakra-ui/react';
import type { Decorator } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { AuthContext } from '../contexts/authContext';
import { ShopContext } from '../contexts/ShopContext';
import { DUMMY_SHOPS } from '../data/dummyShops';
import { customTheme } from '../theme';
import type { Shop } from '../types';

export type ShopLoginParams = {
  email: string;
  patch?: Partial<Shop>;
};

/** 店舗画面のストーリーでは使わない関数 */
const notUsed = (): never => {
  throw new Error('ストーリーでは使えません');
};

type StoryProvidersProps = ShopLoginParams & { page: ReactNode };

/** API の代わりに、ダミーデータの店舗でログインした状態にする */
const StoryProviders = ({ email, patch, page }: StoryProvidersProps) => {
  const [shop, setShop] = useState<Shop>(() => ({
    ...(DUMMY_SHOPS.find((s) => s.email === email) ?? DUMMY_SHOPS[0]),
    ...patch,
  }));

  return (
    <ShopContext.Provider
      value={{
        shops: [shop],
        getShop: (id) => (id === shop.id ? shop : undefined),
        storeShop: setShop,
        updateShop: (_id, next) => setShop((prev) => ({ ...prev, ...next })),
        saveSeatTypes: async (seatTypes) => {
          const next = { ...shop, seatTypes, seatsUpdatedAt: new Date().toISOString() };
          setShop(next);
          return next;
        },
        loadShops: notUsed,
        loadShop: notUsed,
        createShop: notUsed,
        deleteShop: notUsed,
        approveShop: notUsed,
      }}
    >
      <AuthContext.Provider
        value={{
          shopSession: { shopId: shop.id },
          adminSession: null,
          authLoading: false,
          loginShop: notUsed,
          loginAdmin: notUsed,
          signUpShop: notUsed,
          issueShopAccount: notUsed,
          logoutShop: async () => {},
          logoutAdmin: async () => {},
        }}
      >
        {page}
      </AuthContext.Provider>
    </ShopContext.Provider>
  );
};

export const withShopLogin =
  (path: string): Decorator =>
  (Story, { parameters }) => {
    const { email, patch } = (parameters.shopLogin ?? { email: 'yakitori@example.com' }) as ShopLoginParams;
    return (
      <ChakraProvider value={customTheme}>
        <MemoryRouter initialEntries={[path]}>
          <StoryProviders email={email} patch={patch} page={<Story />} />
        </MemoryRouter>
      </ChakraProvider>
    );
  };