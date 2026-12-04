import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router';
import { ChakraProvider } from '@chakra-ui/react';
import { RegistrationPage } from './RegistrationPage';
import { AuthProvider } from '../../contexts/AuthProvider';
import { ShopProvider } from '../../contexts/ShopProvider';
import { customTheme } from '../../theme';


const meta: Meta<typeof RegistrationPage> = {
  title: 'Pages/ShopRegistrationPage',
  component: RegistrationPage,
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
                <MemoryRouter initialEntries={['/shop/registration']}>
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
type Story = StoryObj<typeof RegistrationPage>;

export const Default: Story = {};
