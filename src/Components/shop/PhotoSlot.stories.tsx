import preview from '../../../.storybook/preview';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ChakraProvider } from '@chakra-ui/react';
import { PhotoSlot } from './PhotoSlot';
import { customTheme } from '../../theme';

/** ストーリー用のサンプル写真（グレーの四角） */
const SAMPLE_PHOTO = './src/Components/images/sample.jpg';

/** 基本情報ページで使う写真1枚分の枠 */
const meta = preview.meta({
  title: 'Molecules/PhotoSlot',
  component: PhotoSlot,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    disabled: false,
    onChange: fn(),
    onRemove: fn(),
  },
  decorators: [
    (Story) => (
      <ChakraProvider value={customTheme}>
        <div style={{ width: 260 }}>
          <Story />
        </div>
      </ChakraProvider>
    ),
  ],
});

/** 写真なし：「写真を追加」 */
export const Empty = meta.story({});

/** 写真あり：「写真を変更」「削除」 */
export const WithPhoto = meta.story({
  args: {
    src: SAMPLE_PHOTO,
  },
});

/** 前の枠が空いている時：選択できない */
export const Disabled = meta.story({
  args: {
    disabled: true,
  },
});

/** 動作確認：削除をタップ → onRemove が呼ばれる */
export const TapRemove = meta.story({
  args: {
    src: SAMPLE_PHOTO,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '削除' }));
    await expect(args.onRemove).toHaveBeenCalled();
  },
});