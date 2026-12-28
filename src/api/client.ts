const API_URL = 'http://localhost:8080/api';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** API を呼ぶ共通の関数。失敗したら API の message で Error を throw する */
export const request = async <T>(method: Method, path: string, body?: unknown): Promise<T> => {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include', // ログインの Cookie を送る
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new Error('サーバーに接続できません。時間をおいてもう一度お試しください');
  });

  if (!res.ok) {
    const error = await res.json().catch(() => null);
    throw new Error(error?.message ?? '通信に失敗しました');
  }

  // ログアウトや削除は中身が空で返る
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
};