import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ChakraProvider } from '@chakra-ui/react';
import { Counter } from './Counter';
import { customTheme } from '../../theme';

/** 座席情報ページで使う数値入力（−/＋ ボタン付き） */
const meta = preview.meta({
  title: 'Molecules/Counter',
  component: Counter,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <ChakraProvider value={customTheme}>
        <Story />
      </ChakraProvider>
    ),
  ],
});

/** 通常 */
export const Default = meta.story({
  args: {
    value: 6,
  },
});

/** 0（これ以上減らない） */
export const Zero = meta.story({
  args: {
    value: 0,
  },
});

/** 上限 99（これ以上増えない） */
export const Max = meta.story({
  args: {
    value: 99,
  },
});

/** 動作確認用：値を自分で持つ Counter（hooks を使うのでコンポーネントにする） */
const InteractiveCounter = ({ value: initial, onChange }: { value: number; onChange: (n: number) => void }) => {
  const [value, setValue] = useState(initial);
  return (
    <Counter
      value={value}
      onChange={(n) => {
        setValue(n);
        onChange(n);
      }}
    />
  );
};

/** 動作確認：＋で1増え、−で1減る */
export const Interactive = meta.story({
  args: {
    value: 3,
  },
  render: (args) => <InteractiveCounter {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '＋' }));
    await expect(canvas.getByRole('spinbutton')).toHaveValue(4);
    await userEvent.click(canvas.getByRole('button', { name: '−' }));
    await userEvent.click(canvas.getByRole('button', { name: '−' }));
    await expect(canvas.getByRole('spinbutton')).toHaveValue(2);
    await expect(args.onChange).toHaveBeenLastCalledWith(2);
  },
});