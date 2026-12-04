import { ChakraProvider } from '@chakra-ui/react';
import type { Decorator } from '@storybook/react';
import { useEffect, useState, type ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { AuthProvider } from '../contexts/AuthProvider';
import { ShopProvider } from '../contexts/ShopProvider';
import { useAuth } from '../hooks/useAuth';
import { useShopContext } from '../hooks/useShopContext';
import { customTheme } from '../theme';
import type { Shop } from '../types';

export type ShopLoginParams = {
  email: string;
  patch?: Partial<Shop>;
};

const DEMO_PASSWORD = 'password123';

type AutoShopLoginProps = ShopLoginParams & { page: ReactNode };

const AutoShopLogin = ({ email, patch, page }: AutoShopLoginProps) => {
  const { shopSession, loginShop } = useAuth();
  const { updateShop } = useShopContext();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!shopSession) {
      loginShop(email, DEMO_PASSWORD).catch(() => {});
      return;
    }
    if (ready) return;
    if (patch) updateShop(shopSession.shopId, patch);
    setReady(true);
  }, [shopSession, loginShop, updateShop, email, patch, ready]);

  return ready ? <>{page}</> : null;
};

export const withShopLogin =
  (path: string): Decorator =>
  (Story, { parameters }) => {
    const { email, patch } = (parameters.shopLogin ?? { email: 'yakitori@example.com' }) as ShopLoginParams;
    return (
      <ChakraProvider value={customTheme}>
        <ShopProvider
          app={
            <AuthProvider
              app={
                <MemoryRouter initialEntries={[path]}>
                  <AutoShopLogin email={email} patch={patch} page={<Story />} />
                </MemoryRouter>
              }
            />
          }
        />
      </ChakraProvider>
    );
  };