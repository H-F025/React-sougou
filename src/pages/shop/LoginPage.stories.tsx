import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router';
import { ChakraProvider } from '@chakra-ui/react';
import { LoginPage } from './LoginPage';
import { AuthProvider } from '../../contexts/AuthProvider';
import { ShopProvider } from '../../contexts/ShopProvider';
import { customTheme } from '../../theme';

const meta: Meta<typeof LoginPage> = {
  title: 'Pages/ShopLoginPage',
  component: LoginPage,
  tags: ['autodocs'],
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
                <MemoryRouter initialEntries={['/shop/login']}>
                  <Story />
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
type Story = StoryObj<typeof LoginPage>;

export const Default: Story = {};
