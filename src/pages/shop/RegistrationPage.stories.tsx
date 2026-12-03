import type { Meta, StoryObj } from '@storybook/react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { ShopButton } from '../../Components/common/ShopButton';
import { TextField } from '../../Components/common/TextField';
import { useAuth } from '../../hooks/useAuth';
import type { ShopSignUpInput } from '../../types';
import './RegistrationPage.css';

const meta: Meta<typeof RegistrationPage> = {
  title: 'Pages/ShopRegistrationPage',
  component: RegistrationPage,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <ChakraProvider value={system}>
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
type Story = StoryObj<typeof RegistrationPage>;

export const Default: Story = {};
