// src/theme.ts
import { createSystem, defaultConfig, defineConfig, defineRecipe } from '@chakra-ui/react';

// ボタンの共通デザイン定義
const buttonRecipe = defineRecipe({
  base: {
    minW: '110px',
    px: '22px',
    py: '10px',
    h: 'auto',
    borderRadius: '8px',
    borderWidth: '1px',
    borderColor: 'transparent',
    fontWeight: 'bold',
    transition: 'opacity 0.15s',
    _hover: {
      opacity: 0.85,
    },
    _disabled: {
      opacity: 0.45,
      cursor: 'not-allowed',
      _hover: { opacity: 0.45 },
    },
  },
  variants: {
    variant: {
      // 緑（#127c63 に統一）
      save: {
        bg: '#127c63',
        color: '#fff',
      },
      add: {
        bg: '#127c63',
        color: '#fff',
      },
      // グレー（#808080 に統一）
      primary: {
        bg: '#808080',
        color: '#111',
      },
      // 白枠（#333 に統一）
      secondary: {
        bg: '#fff',
        color: '#333',
        borderColor: '#333',
      },
      // 赤枠（#b42323 / #e05454 に統一）
      logout: {
        bg: '#fff',
        color: '#b42323',
        borderColor: '#e05454',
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
