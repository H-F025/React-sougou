import { useState, type ComponentProps } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ChakraProvider } from '@chakra-ui/react';
import { Toggle } from './Toggle';
import { customTheme } from '../../theme';

/** ON/OFF スイッチ（基本情報ページの掲載設定） */
const meta = preview.meta({
  title: 'Atoms/Toggle',
  component: Toggle,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    label: '準備が整ったら一般顧客向けマップに掲載する',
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

/** OFF */
export const Off = meta.story({
  args: {
    checked: false,
  },
});

/** ON */
export const On = meta.story({
  args: {
    checked: true,
  },
});

/** ラベルなし */
export const NoLabel = meta.story({
  args: {
    checked: true,
    label: undefined,
  },
});