// src/theme.ts
import { createSystem, defaultConfig, defineConfig, defineRecipe } from '@chakra-ui/react';

// ボタンの共通デザイン定義
const buttonRecipe = defineRecipe({
  variants: {
    variant: {
      save: {
        bg: '#2e8b57', // アプリ共通の緑
        color: 'white',
        _hover: { bg: '#3cb371' },
        _active: { bg: '#144718' },
      },
      add: {
        bg: '#2e8b57',
        color: 'white',
        _hover: { bg: '#3cb371' },
        _active: { bg: '#144718' },
      },
      logout: {
        bg: '#dc143c', // アプリ共通の赤
        color: 'white',
        _hover: { bg: '#b71c1c' },
      },
      primary: {
        bg: '#797979', // アプリ共通のグレー
        color: 'white',
        _hover: { bg: '#a9a9a9' },
      },
      secondary: {
        bg: 'white',
        color: '#424242',
        borderWidth: '1px',
        borderColor: '#bdbdbd',
        _hover: { bg: '#f5f5f5' },
      },
    },
  },
});

const config = defineConfig({
  theme: {
    recipes: {
      button: buttonRecipe,
    },
  },
});

export const system = createSystem(defaultConfig, config);
