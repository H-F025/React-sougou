import { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router';
import { ChakraProvider } from '@chakra-ui/react';
import { HomePage } from './HomePage';
import { AuthProvider } from '../../contexts/AuthProvider';
import { ShopProvider } from '../../contexts/ShopProvider';
import { useAuth } from '../../hooks/useAuth';
import { customTheme } from '../../theme';

// 共通CSS（レイアウト崩れ防止）
import '../../index.css';

/** 実際の AuthProvider を使って初期データ内の店舗アカウントで自動ログインさせるラッパー */
const AutoShopLogin = ({ children }: { children: React.ReactNode }) => {
  const { shopSession, loginShop } = useAuth();

  useEffect(() => {
    if (!shopSession) {
      // ※ ShopProvider（初期データ）に存在する店舗のメールアドレス・パスワードに合わせてください
      loginShop('yakitori@example.com', 'password123').catch(() => {});
    }
  }, [shopSession, loginShop]);

  return <>{children}</>;
};

const meta: Meta<typeof HomePage> = {
  title: 'Pages/ShopHomePage',
  component: HomePage,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <ChakraProvider value={customTheme}>
        <ShopProvider
          app={
            <AuthProvider
              app={
                <MemoryRouter initialEntries={['/shop']}>
                  <AutoShopLogin>
                    <Story />
                  </AutoShopLogin>
                </MemoryRouter>
              }
            />
          }
        />
      </ChakraProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof HomePage>;

// 1. ログイン済みの通常画面（初期データに該当アカウントがある場合）
export const Default: Story = {};
