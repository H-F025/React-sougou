import preview from '../../.storybook/preview';

import { fn } from 'storybook/test';

import { AdminButton } from '../Components/common/AdminButton';
import { ChakraProvider } from '@chakra-ui/react';
import { system } from '../theme';

/** 店舗詳細ページで使っている AdminButton */
const meta = preview.meta({
  title: 'Atoms/AdminButton',
  component: AdminButton,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['create', 'submit', 'cancel', 'danger'],
    },
  },
  // クリックすると Actions パネルに表示される
  args: { onClick: fn() },
  decorators: [
    (Story) => (
      <ChakraProvider value={system}>
        <Story />
      </ChakraProvider>
    ),
  ],
});

/** 店舗基本情報カードの「編集する」 */
export const Edit = meta.story({
  args: {
    label: '編集する',
  },
});

/** 審査中のときに出る「審査を承認する」 */
export const Approve = meta.story({
  args: {
    label: '審査を承認する',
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

/** ステータス情報カード下の「この店舗を削除する」 */
export const Delete = meta.story({
  args: {
    label: 'この店舗を削除する',
    variant: 'danger',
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