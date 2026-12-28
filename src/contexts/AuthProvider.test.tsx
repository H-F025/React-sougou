import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { fetchAdminApi, loginAdminApi, logoutAdminApi } from '../api/adminApi';
import { DUMMY_SHOPS } from '../data/dummyShops';
import { fetchMyShopApi, loginShopApi, logoutShopApi } from '../api/myShopApi';
import { useAuth } from '../hooks/useAuth';
import { useShopContext } from '../hooks/useShopContext';
import { AuthProvider } from './AuthProvider';
import { ShopProvider } from './ShopProvider';

vi.mock('../api/adminApi'); // API を偽物にする
vi.mock('../api/myShopApi');

const tanaka = { adminId: '1', name: '田中' };
const taro = DUMMY_SHOPS[0]; // A-001

type WrapperProps = { children: ReactNode };
const wrapper = ({ children }: WrapperProps) => <ShopProvider app={<AuthProvider app={children} />} />;

/** 画面を開いて、ログイン状態の確認が終わるまで待つ */
const openPage = async () => {
  const { result } = renderHook(() => useAuth(), { wrapper });
  await waitFor(() => expect(result.current.authLoading).toBe(false));
  return result;
};

beforeEach(() => {
  vi.mocked(fetchAdminApi).mockRejectedValue(new Error('ログインしてください')); // 最初は未ログイン
  vi.mocked(fetchMyShopApi).mockRejectedValue(new Error('ログインしてください'));
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('管理者のログイン', () => {
  test('画面を開いた直後は確認中になる', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.authLoading).toBe(true);
    await waitFor(() => expect(result.current.authLoading).toBe(false));
  });

  test('未ログイン：確認が終わっても null のまま', async () => {
    const result = await openPage();

    expect(result.current.adminSession).toBeNull();
  });

  test('再読み込み：Cookie が残っていればログイン状態を戻す', async () => {
    vi.mocked(fetchAdminApi).mockResolvedValue(tanaka);

    const result = await openPage();

    expect(result.current.adminSession).toEqual(tanaka);
  });

  test('ログイン成功：管理者の情報が入る', async () => {
    vi.mocked(loginAdminApi).mockResolvedValue(tanaka);
    const result = await openPage();

    await act(() => result.current.loginAdmin('admin@example.com', 'password'));

    expect(loginAdminApi).toHaveBeenCalledWith('admin@example.com', 'password');
    expect(result.current.adminSession).toEqual(tanaka);
  });

  test('ログイン失敗：Error を投げ、未ログインのまま', async () => {
    vi.mocked(loginAdminApi).mockRejectedValue(new Error('パスワードが正しくありません'));
    const result = await openPage();

    await expect(result.current.loginAdmin('admin@example.com', 'wrong')).rejects.toThrow(
      'パスワードが正しくありません',
    );
    expect(result.current.adminSession).toBeNull();
  });

  test('ログアウト：API を呼び、未ログインに戻る', async () => {
    vi.mocked(fetchAdminApi).mockResolvedValue(tanaka);
    vi.mocked(logoutAdminApi).mockResolvedValue(undefined);
    const result = await openPage();

    await act(() => result.current.logoutAdmin());

    expect(logoutAdminApi).toHaveBeenCalled();
    expect(result.current.adminSession).toBeNull();
  });

  test('ログアウトの通信に失敗：画面は未ログインに戻る', async () => {
    vi.mocked(fetchAdminApi).mockResolvedValue(tanaka);
    vi.mocked(logoutAdminApi).mockRejectedValue(new Error('通信に失敗しました'));
    const result = await openPage();

    await act(() => result.current.logoutAdmin());

    expect(result.current.adminSession).toBeNull();
  });
});

describe('店舗のログイン', () => {
  test('ログイン成功：店舗IDが入る', async () => {
    vi.mocked(loginShopApi).mockResolvedValue({ shopId: 'A-001' });
    const result = await openPage();
    vi.mocked(fetchMyShopApi).mockResolvedValue(taro);

    await act(() => result.current.loginShop('yakitori@example.com', 'password123'));

    expect(loginShopApi).toHaveBeenCalledWith('yakitori@example.com', 'password123');
    expect(result.current.shopSession).toEqual({ shopId: 'A-001' });
  });

  test('審査中：Error を投げ、未ログインのまま', async () => {
    vi.mocked(loginShopApi).mockRejectedValue(new Error('現在審査中のため、まだログインできません'));
    const result = await openPage();

    await expect(result.current.loginShop('zirou@example.com', 'password123')).rejects.toThrow('現在審査中');
    expect(result.current.shopSession).toBeNull();
  });
});

describe('店舗のログアウト', () => {
  /** 店舗でログインした状態にする */
  const openAsShop = async () => {
    vi.mocked(loginShopApi).mockResolvedValue({ shopId: 'A-001' });
    const result = await openPage();
    vi.mocked(fetchMyShopApi).mockResolvedValue(taro);
    await act(() => result.current.loginShop('yakitori@example.com', 'password123'));
    return result;
  };

  test('API を呼び、未ログインに戻る', async () => {
    vi.mocked(logoutShopApi).mockResolvedValue(undefined);
    const result = await openAsShop();

    await act(() => result.current.logoutShop());

    expect(logoutShopApi).toHaveBeenCalled();
    expect(result.current.shopSession).toBeNull();
  });

  test('通信に失敗：画面は未ログインに戻る', async () => {
    vi.mocked(logoutShopApi).mockRejectedValue(new Error('通信に失敗しました'));
    const result = await openAsShop();

    await act(() => result.current.logoutShop());

    expect(result.current.shopSession).toBeNull();
  });
});

describe('自店舗の取得', () => {
  /** 店舗のデータも確認できるように、ShopContext も一緒に取り出す */
  const openShopPage = async () => {
    const { result } = renderHook(() => ({auth: useAuth(), shops: useShopContext() }), { wrapper });
    await waitFor(() => expect(result.current.auth.authLoading).toBe(false));
    return result;
  };

  test('ログイン成功：自分の店舗が入る', async () => {
    const result = await openShopPage();
    vi.mocked(loginShopApi).mockResolvedValue({ shopId: 'A-001' });
    vi.mocked(fetchMyShopApi).mockResolvedValue(taro);

    await act(() => result.current.auth.loginShop('yakitori@example.com', 'password123'));

    expect(result.current.shops.getShop('A-001')).toEqual(taro);
  });

  test('再読み込み：ログイン状態と店舗のデータを戻す', async () => {
    vi.mocked(fetchMyShopApi).mockResolvedValue(taro);

    const result = await openShopPage();

    expect(result.current.auth.shopSession).toEqual({ shopId: 'A-001' });
    expect(result.current.shops.getShop('A-001')).toEqual(taro);
    expect(result.current.auth.adminSession).toBeNull(); // 管理者は未ログインのまま
  });
});