import { act, cleanup, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { fetchShopApi, fetchShopsApi } from '../api/shopsApi';
import { DUMMY_SHOPS } from '../data/dummyShops';
import { useShopContext } from '../hooks/useShopContext';
import { ShopProvider } from './ShopProvider';

vi.mock('../api/shopsApi'); // API を偽物にする

const [taro, jiro] = DUMMY_SHOPS; // A-001（登録済み）と A-002（審査中）

type WrapperProps = { children: ReactNode };
const wrapper = ({ children }: WrapperProps) => <ShopProvider app={children} />;

/** 店舗一覧を読み込んだ状態にする */
const openWithShops = async () => {
  vi.mocked(fetchShopsApi).mockResolvedValue([taro, jiro]);
  const { result } = renderHook(() => useShopContext(), { wrapper });
  await act(() => result.current.loadShops());
  return result;
};

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('店舗の読み込み', () => {
  test('一覧：API が返した店舗だけになる', async () => {
    const result = await openWithShops();

    expect(result.current.shops).toEqual([taro, jiro]);
  });

  test('一覧の読み込みに失敗：Error を投げる', async () => {
    const { result } = renderHook(() => useShopContext(), { wrapper });
    vi.mocked(fetchShopsApi).mockRejectedValue(new Error('ログインしてください'));

    await expect(result.current.loadShops()).rejects.toThrow('ログインしてください');
  });

  test('詳細：すでにある店舗は、新しい内容に入れ替える', async () => {
    const result = await openWithShops();
    vi.mocked(fetchShopApi).mockResolvedValue({ ...taro, name: '新しい店名' });

    await act(() => result.current.loadShop('A-001'));

    expect(fetchShopApi).toHaveBeenCalledWith('A-001');
    expect(result.current.shops).toHaveLength(2);
    expect(result.current.getShop('A-001')?.name).toBe('新しい店名');
  });

  test('詳細：まだない店舗は追加する', async () => {
    const result = await openWithShops();
    vi.mocked(fetchShopApi).mockResolvedValue({ ...taro, id: 'A-010' });

    await act(() => result.current.loadShop('A-010'));

    expect(result.current.shops.map((s) => s.id)).toEqual(['A-001', 'A-002', 'A-010']);
  });
});