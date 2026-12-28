import { ChakraProvider } from '@chakra-ui/react';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ShopProvider } from '../contexts/ShopProvider';
import { customTheme } from '../theme';

type Props = {
  page: ReactNode;
  /** App.tsx に書いたパス（例：/admin/shops/:id） */
  path: string;
  /** 実際に開くURL（例：/admin/shops/A-001） */
  url: string;
};

/** テスト用に1つの画面だけを表示する。ほかの画面へ移動したら「移動しました」と出す */
export const renderPage = ({ page, path, url }: Props) =>
  render(
    <ChakraProvider value={customTheme}>
      <ShopProvider
        app={
          <MemoryRouter initialEntries={[url]}>
            <Routes>
              <Route path={path} element={page} />
              <Route path="*" element={<p>移動しました</p>} />
            </Routes>
          </MemoryRouter>
        }
      />
    </ChakraProvider>,
  );