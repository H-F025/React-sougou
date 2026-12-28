import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { request } from './client';

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock); // 本物の通信はしない
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('request', () => {
  test('GET：バックエンドのURLに Cookie 付きで送り、返ってきたデータを渡す', async () => {
    fetchMock.mockResolvedValue(Response.json({ adminId: '1', name: '田中' }));

    const result = await request('GET', '/admin');

    expect(result).toEqual({ adminId: '1', name: '田中' });
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/api/admin', {
      method: 'GET',
      credentials: 'include',
      headers: undefined,
      body: undefined,
    });
  });

  test('POST：データを JSON にして送る', async () => {
    fetchMock.mockResolvedValue(Response.json({}));

    await request('POST', '/admin/login', { email: 'a@example.com' });

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/admin/login',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"email":"a@example.com"}',
      }),
    );
  });

  test('中身が空の返事：undefined を返す（ログアウトなど）', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }));

    expect(await request('POST', '/admin/logout')).toBeUndefined();
  });

  test('失敗：API の message で Error を投げる', async () => {
    fetchMock.mockResolvedValue(Response.json({ message: 'ログインしてください' }, { status: 401 }));

    await expect(request('GET', '/admin')).rejects.toThrow('ログインしてください');
  });

  test('失敗して JSON も返らない：「通信に失敗しました」にする', async () => {
    fetchMock.mockResolvedValue(new Response('Bad Gateway', { status: 502 }));

    await expect(request('GET', '/admin')).rejects.toThrow('通信に失敗しました');
  });
});