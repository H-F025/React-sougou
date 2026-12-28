import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { fetchShopApi } from '../../api/shopsApi';
import { DUMMY_SHOPS } from '../../data/dummyShops';
import { renderPage } from '../../test/renderPage';
import { DetailPage } from './DetailPage';

vi.mock('../../api/shopsApi');
vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({ adminSession: { adminId: '1', name: '田中' } }),
}));

const taro = DUMMY_SHOPS[0]; // A-001（登録済み）

const openPage = (id: string) =>
  renderPage({ page: <DetailPage />, path: '/admin/shops/:id', url: `/admin/shops/${id}` });

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('店舗詳細の読み込み', () => {
  test('URL の店舗IDで API を呼び、店舗を表示する', async () => {
    vi.mocked(fetchShopApi).mockResolvedValue(taro);
    openPage('A-001');

    expect(await screen.findByText('焼き鳥居酒屋 太郎')).toBeTruthy();
    expect(fetchShopApi).toHaveBeenCalledWith('A-001');
  });

  test('店舗がない：API のエラー文が出る', async () => {
    vi.mocked(fetchShopApi).mockRejectedValue(new Error('店舗が見つかりません'));
    openPage('A-999');

    expect(await screen.findByText('店舗が見つかりません')).toBeTruthy();
  });
});