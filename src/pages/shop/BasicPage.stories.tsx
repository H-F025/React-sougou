import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { BasicPage } from './BasicPage';
import { withShopLogin, type ShopLoginParams } from '../../stories/shopDecorator';

// 共通CSS（レイアウト崩れ防止）
import '../../index.css';
import './HomePage.css';

const meta: Meta<typeof BasicPage> = {
  title: 'Pages/ShopBasicPage',
  component: BasicPage,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withShopLogin('/shop/basic')],
};

export default meta;
type Story = StoryObj<typeof BasicPage>;

/** 通常：登録済みの基本情報が入っている状態（焼き鳥居酒屋 太郎） */
export const Default: Story = {};

/** 未入力が多い店舗：写真なし・ジャンル未選択・非掲載 */
export const Blank: Story = {
  parameters: {
    shopLogin: {
      email: 'yakitori@example.com',
      patch: {
        phone: '',
        genre: '',
        photos: [],
        postalCode: '',
        address: '',
        building: '',
        reservationUrl: '',
        isPublished: false,
      },
    } satisfies ShopLoginParams,
  },
};

/** 掲載ON だが位置情報が未登録：「地図に表示されません」の注意を表示 */
export const NoLocation: Story = {
  parameters: {
    shopLogin: {
      email: 'yakitori@example.com',
      patch: { isPublished: true, location: null },
    } satisfies ShopLoginParams,
  },
};

/** 動作確認：保存 → 「保存しました」が表示される */
export const SaveSuccess: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: '保存' }));
    await expect(await canvas.findByText(/保存しました/)).toBeInTheDocument();
  },
};

/** 動作確認：店舗名を空にして保存 → エラーが表示される */
export const ValidationError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.clear(await canvas.findByLabelText('店舗名'));
    await userEvent.click(canvas.getByRole('button', { name: '保存' }));
    await expect(await canvas.findByText('店舗名を入力してください')).toBeInTheDocument();
  },
};