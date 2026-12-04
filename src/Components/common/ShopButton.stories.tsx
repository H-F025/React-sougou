import preview from '../../../.storybook/preview';
import { fn } from 'storybook/test';
import { ChakraProvider } from '@chakra-ui/react';
import { ShopButton } from './ShopButton';
import { system } from '../../theme';

/** 店舗画面で使っている ShopButton */
const meta = preview.meta({
  title: 'Atoms/ShopButton',
  component: ShopButton,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['save', 'add', 'logout', 'primary', 'secondary'],
    },
  },
  args: {
    onClick: fn(),
  },
  decorators: [
    (Story) => (
      <ChakraProvider value={system}>
        <Story />
      </ChakraProvider>
    ),
  ],
});

/** ログイン画面の「ログイン」ボタン（通常） */
export const Login = meta.story({
  args: {
    label: 'ログイン',
    variant: 'primary',
    type: 'submit',
    fullWidth: true,
  },
  decorators: [
    (Story) => (
      <div style={{ width: 300 }}>
        <Story />
      </div>
    ),
  ],
});

/** ログイン画面の「ログイン中…」ボタン（送信中・無効） */
export const LoginSubmitting = meta.story({
  args: {
    label: 'ログイン中…',
    variant: 'primary',
    type: 'submit',
    fullWidth: true,
    disabled: true,
  },
  decorators: [
    (Story) => (
      <div style={{ width: 300 }}>
        <Story />
      </div>
    ),
  ],
});
