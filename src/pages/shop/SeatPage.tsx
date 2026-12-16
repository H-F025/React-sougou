import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Box, Flex, Input, Text } from '@chakra-ui/react';
import { ShopButton } from '../../Components/common/ShopButton';
import { ShopLayout } from '../../Components/layout/ShopLayout';
import { useAuth } from '../../hooks/useAuth';
import { useShop } from '../../hooks/useShop';
import type { SeatType, Shop } from '../../types';
import { countTotalSeats } from '../../utils/seat';

/** 店舗の座席タイプ、数を登録する画面 */
export const SeatPage = () => {
  const { logoutShop } = useAuth();
  const navigate = useNavigate();
  const { shop, saveSeatTypes } = useShop();

  if (!shop)
    return (
      <Text p="40px" textAlign="center" color="#6b7380">
        店舗が見つかりません
      </Text>
    );

  return (
    <SeatForm
      key={shop.id}
      shop={shop}
      onSave={saveSeatTypes}
      onLogout={() => {
        logoutShop();
        navigate('/shop/login');
      }}
    />
  );
};

type FormProps = {
  shop: Shop;
  onSave: (seatTypes: SeatType[]) => void;
  onLogout: () => void;
};

/** 名前の「(4人)」から人数を推測する */
const guessCapacity = (name: string): number | null => {
  const match = name.match(/(\d+)\s*人/);
  return match ? Number(match[1]) : null;
};

const clampCount = (n: number) => Math.max(0, Math.min(99, Math.floor(n) || 0));

const SeatForm = ({ shop, onSave, onLogout }: FormProps) => {
  const [draft, setDraft] = useState<SeatType[]>(shop.seatTypes);
  const [newName, setNewName] = useState('');
  const [newCapacity, setNewCapacity] = useState(1);
  const [newCount, setNewCount] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const setTotal = (id: string, total: number) =>
    setDraft((list) => list.map((s) => (s.id === id ? { ...s, total: clampCount(total) } : s)));

  /** 保存の共通処理 */
  const persist = (seatTypes: SeatType[], doneMessage: string) => {
    setSaving(true);
    setError('');
    try {
      // 0席になったタイプは削除する
      const cleaned = seatTypes.filter((s) => s.total > 0);
      onSave(cleaned);
      setDraft(cleaned);
      setMessage(doneMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  /** 新しい席タイプを追加（同名があれば数を足す） */
  const handleAdd = () => {
    const name = newName.trim();
    if (!name) return setError('座席のタイプを入力してください');
    if (newCount < 1) return setError('追加する数を1以上にしてください');
    const exists = draft.find((s) => s.name === name);
    const next = exists
      ? draft.map((s) => (s.id === exists.id ? { ...s, total: s.total + newCount } : s))
      : [
          ...draft,
          { id: crypto.randomUUID(), name, capacity: Math.max(1, newCapacity), total: newCount, inUse: 0 },
        ];
    setNewName('');
    setNewCount(1);
    setNewCapacity(1);
    persist(next, `「${name}」を${newCount}追加しました`);
  };

  /** 既存の席タイプを指定数だけ削除（0になったらタイプごと削除） */
  const handleDelete = () => {
    const name = newName.trim();
    const target = draft.find((s) => s.name === name);
    if (!target) return setError(`「${name || '（未入力）'}」という座席タイプはありません`);
    if (!window.confirm(`「${name}」を${newCount}削除しますか？`)) return;
    const next = draft.map((s) => (s.id === target.id ? { ...s, total: s.total - newCount } : s));
    setNewName('');
    setNewCount(1);
    persist(next, `「${name}」を${newCount}削除しました`);
  };

  const counterTotal = draft.filter((s) => s.capacity === 1).reduce((n, s) => n + s.total, 0);
  const tableTotal = draft.filter((s) => s.capacity > 1).reduce((n, s) => n + s.total, 0);

  return (
    <ShopLayout
      shopName={shop.name}
      onLogout={onLogout}
      footer={
        <Text fontSize="12px" color="#6b7380">
          合計座席数：{countTotalSeats(draft)}（カウンター{counterTotal}席／テーブル・個室{tableTotal}卓）
        </Text>
      }
      content={
        <>
          <Box as="section" p="24px" bg="white" borderWidth="1px" borderColor="#333" borderRadius="12px">
            {draft.length === 0 && (
              <Text p="24px" textAlign="center" color="#6b7380">
                座席が登録されていません。下のフォームから追加してください。
              </Text>
            )}
            {draft.map((seat) => (
              <Flex
                key={seat.id}
                justify="space-between"
                align="center"
                w="min(430px, 100%)"
                p="4px"
                pl="14px"
                mb="18px"
                borderWidth="1px"
                borderColor="#333"
              >
                <Text fontSize="18px" fontWeight="bold">
                  {seat.name}
                  <Text as="span" fontSize="11px" fontWeight="normal" color="#6b7380">
                    （{seat.capacity}人/{seat.capacity === 1 ? '席' : '卓'}）
                  </Text>
                </Text>
                <Counter value={seat.total} onChange={(n) => setTotal(seat.id, n)} />
              </Flex>
            ))}
            {draft.length > 0 && (
              <Flex justify="flex-end">
                <ShopButton
                  label="登録"
                  minW="120px"
                  onClick={() => persist(draft, '座席数を登録しました')}
                  disabled={saving}
                />
              </Flex>
            )}
          </Box>

          <Box as="section" mt="48px">
            <Flex wrap="wrap" gap="14px" align="center" mt="12px">
              <Input
                aria-label="座席のタイプ"
                w="260px"
                bg="white"
                value={newName}
                placeholder="座席のタイプを入力（例：テーブル(4人)）"
                list="seat-type-names"
                onChange={(e) => {
                  setNewName(e.target.value);
                  setError('');
                  const guessed = guessCapacity(e.target.value);
                  if (guessed) setNewCapacity(guessed);
                }}
              />
              <datalist id="seat-type-names">
                {draft.map((s) => (
                  <option key={s.id} value={s.name} />
                ))}
              </datalist>
              <Box display="flex" alignItems="center" gap="6px" fontSize="13px">
                定員
                <Input
                  type="number"
                  min={1}
                  w="64px"
                  bg="white"
                  value={newCapacity}
                  onChange={(e) => setNewCapacity(Math.max(1, Number(e.target.value) || 1))}
                />
                人
              </Box>
              <Counter value={newCount} onChange={(n) => setNewCount(Math.max(1, n))} />
              <ShopButton label="追加" variant="add" minW="120px" onClick={handleAdd} disabled={saving} />
              <ShopButton label="削除" variant="logout" minW="120px" onClick={handleDelete} disabled={saving} />
            </Flex>
            {error && (
              <Text mt="8px" color="#b22222" fontSize="12px">
                {error}
              </Text>
            )}
            {message && (
              <Text mt="8px" color="#157a3f" fontSize="13px">
                ✔ {message}
              </Text>
            )}
          </Box>
        </>
      }
    />
  );
};

/** −/＋ ボタンの見た目 */
const counterButtonStyle = {
  w: '36px',
  h: '36px',
  color: "#333",
  borderWidth: '1px',
  borderColor: '#333',
  bg: 'white',
  fontSize: '20px',
  fontWeight: 'bold',
  cursor: 'pointer',
} as const;

/** 数値入力 + −/＋ ボタン ※ 後のPRで別ファイルに切り出す */
const Counter = ({ value, onChange }: { value: number; onChange: (n: number) => void }) => (
  <Flex align="center">
    <Input
      type="number"
      min={0}
      value={value}
      onChange={(e) => onChange(clampCount(Number(e.target.value)))}
      w="90px"
      px="10px"
      py="6px"
      mr="18px"
      borderWidth="1px"
      borderColor="#333"
      bg="white"
      fontSize="18px"
      fontWeight="bold"
      textAlign="right"
    />
    <Button type="button" {...counterButtonStyle} onClick={() => onChange(clampCount(value - 1))}>
      −
    </Button>
    <Button type="button" {...counterButtonStyle} onClick={() => onChange(clampCount(value + 1))}>
      ＋
    </Button>
  </Flex>
);