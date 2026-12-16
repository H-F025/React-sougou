import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { SeatPage } from './SeatPage';
import { withShopLogin, type ShopLoginParams } from '../../stories/shopDecorator';

// 共通CSS（レイアウト崩れ防止）
import '../../index.css';
import './HomePage.css';

const meta: Meta<typeof SeatPage> = {
  title: 'Pages/ShopSeatPage',
  component: SeatPage,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withShopLogin('/shop/seats')],
};

export default meta;
type Story = StoryObj<typeof SeatPage>;

/** 通常：カウンター・テーブル・個室が登録済み（焼き鳥居酒屋 太郎） */
export const Default: Story = {};

/** 座席が未登録：「下のフォームから追加してください」 */
export const NoSeats: Story = {
  parameters: {
    shopLogin: {
      email: 'yakitori@example.com',
      patch: { seatTypes: [], seatsUpdatedAt: null },
    } satisfies ShopLoginParams,
  },
};

/** 動作確認：新しい座席タイプを追加 → 一覧に増えて「追加しました」 */
export const AddSeatType: Story = {
  parameters: NoSeats.parameters,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByLabelText('座席のタイプ'), 'テーブル(2人)');
    await userEvent.click(canvas.getByRole('button', { name: '追加' }));
    await expect(await canvas.findByText(/「テーブル\(2人\)」を1追加しました/)).toBeInTheDocument();
    await expect(canvas.getByText(/合計座席数：1/)).toBeInTheDocument();
  },
};

/** 動作確認：座席タイプ未入力で追加 → エラー */
export const AddWithoutName: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: '追加' }));
    await expect(await canvas.findByText('座席のタイプを入力してください')).toBeInTheDocument();
  },
};