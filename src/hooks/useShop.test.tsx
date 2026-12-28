import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fetchAdminApi } from '../api/adminApi';
import { fetchMyShopApi, saveSeatTypesApi } from '../api/myShopApi';
import { AuthProvider } from '../contexts/AuthProvider';
import { ShopProvider } from '../contexts/ShopProvider';
import { DUMMY_SHOPS } from '../data/dummyShops';
import { useShop } from './useShop';

vi.mock('../api/adminApi');
vi.mock('../api/myShopApi');

const taro = DUMMY_SHOPS[0]; // s1: 6席中4席が利用中、s3: 2卓とも利用中

type WrapperProps = { children: ReactNode };
const wrapper = ({children}: WrapperProps) => <ShopProvider app={<AuthProvider app={children}/>}/>;

/** 店舗でログインした状態にする */
const openPage = async () => {
  const { result } = renderHook(() => useShop(), { wrapper });
  await waitFor(() => expect(result.current.shop).toEqual(taro));
  return result;
};

beforeEach(() => {
  vi.mocked(fetchAdminApi).mockRejectedValue(new Error('ログインしてください'));
  vi.mocked(fetchMyShopApi).mockResolvedValue(taro);
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const newSeat = { id: 'temp', name: 'テーブル(2人)', capacity: 2, total: 3, inUse: 0 };

test('座席の保存：DB が付けた ID の座席に入れ替える', async () => {
  const saved = { ...taro, seatTypes: [{ ...newSeat, id: '10' }] };
  vi.mocked(saveSeatTypesApi).mockResolvedValue(saved);
  const result = await openPage();

  const returned = await act(() => result.current.saveSeatTypes([newSeat]));

  expect(saveSeatTypesApi).toHaveBeenCalledWith([newSeat]);
  expect(returned).toEqual(saved);
  expect(result.current.shop?.seatTypes[0].id).toBe('10');
});

test('座席の保存に失敗：Error を投げ、座席は変わらない', async () => {
  vi.mocked(saveSeatTypesApi).mockRejectedValue(new Error('通信に失敗しました'));
  const result = await openPage();

  await expect(result.current.saveSeatTypes([newSeat])).rejects.toThrow('通信に失敗しました');
  expect(result.current.shop?.seatTypes).toEqual(taro.seatTypes);
});