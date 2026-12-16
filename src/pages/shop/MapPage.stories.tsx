import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { MapPage } from './MapPage';
import { withShopLogin, type ShopLoginParams } from '../../stories/shopDecorator';

// 共通CSS（レイアウト崩れ防止）
import '../../index.css';
import './HomePage.css';

const meta: Meta<typeof MapPage> = {
  title: 'Pages/ShopMapPage',
  component: MapPage,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [withShopLogin('/shop/map')],
};

export default meta;
type Story = StoryObj<typeof MapPage>;

/** 通常：営業時間（月曜定休）と位置が登録済み（焼き鳥居酒屋 太郎） */
export const Default: Story = {};

/** 位置が未登録：ピンなし・「位置が未登録です」 */
export const NoLocation: Story = {
  parameters: {
    shopLogin: {
      email: 'yakitori@example.com',
      patch: { mapUrl: '', location: null },
    } satisfies ShopLoginParams,
  },
};

/** 動作確認：GoogleマップのURLから位置を取得 → 緯度・経度が表示される */
export const UrlToLocation: Story = {
  parameters: NoLocation.parameters,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      await canvas.findByLabelText('GoogleマップのURL'),
      'https://www.google.com/maps?q=35.6581,139.7017',
    );
    await userEvent.click(canvas.getByRole('button', { name: 'URLから位置を取得' }));
    await expect(await canvas.findByText('緯度 35.6581 ／ 経度 139.7017')).toBeInTheDocument();
  },
};

/** 動作確認：短縮URLはエラーになる */
export const ShortUrlError: Story = {
  parameters: NoLocation.parameters,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByLabelText('GoogleマップのURL'), 'https://maps.app.goo.gl/abc');
    await userEvent.click(canvas.getByRole('button', { name: 'URLから位置を取得' }));
    await expect(await canvas.findByText(/短縮URL/)).toBeInTheDocument();
  },
};

/** 動作確認：営業日の営業時間を空にして保存 → エラー */
export const EmptyHoursError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.clear(await canvas.findByLabelText('火曜日の営業時間'));
    await userEvent.click(canvas.getByRole('button', { name: '保存' }));
    await expect(await canvas.findByText('営業日の営業時間を入力してください')).toBeInTheDocument();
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