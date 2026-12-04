import { useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router';
import { Box, chakra, Flex, Grid, Image, NativeSelect, Switch, Text } from '@chakra-ui/react';
import { ShopButton } from '../../Components/common/ShopButton';
import { TextField } from '../../Components/common/TextField';
import { ShopLayout } from '../../Components/layout/ShopLayout';
import { GENRES } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { useShop } from '../../hooks/useShop';
import type { Genre, Shop } from '../../types';
import { resizeImage } from '../../utils/format';

const MAX_PHOTOS = 3;

type Form = Pick<
  Shop,
  | 'name'
  | 'phone'
  | 'genre'
  | 'photos'
  | 'postalCode'
  | 'address'
  | 'building'
  | 'reservationUrl'
  | 'isPublished'
>;
type Errors = Partial<Record<keyof Form, string>>;

const toForm = (shop: Shop): Form => ({
  name: shop.name,
  phone: shop.phone,
  genre: shop.genre,
  photos: shop.photos,
  postalCode: shop.postalCode,
  address: shop.address,
  building: shop.building,
  reservationUrl: shop.reservationUrl,
  isPublished: shop.isPublished,
});

const validate = (form: Form): Errors => {
  const errors: Errors = {};
  if (!form.name) errors.name = '店舗名を入力してください';
  if (form.phone && !/^0\d{1,4}-?\d{1,4}-?\d{3,4}$/.test(form.phone))
    errors.phone = '電話番号の形式が正しくありません';
  if (form.postalCode && !/^\d{3}-?\d{4}$/.test(form.postalCode)) errors.postalCode = '例：150-0013';
  if (form.reservationUrl && !/^https?:\/\//.test(form.reservationUrl))
    errors.reservationUrl = 'http から始まるURLを入力してください';
  return errors;
};

/** 項目名（TextField のラベルと同じ見た目） */
const labelStyle = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 'bold',
  mb: '6px',
  color: '#333',
} as const;

/** 店舗基本情報登録画面 */
export const BasicPage = () => {
  const { logoutShop } = useAuth();
  const navigate = useNavigate();
  const { shop, save } = useShop();

  if (!shop)
    return (
      <Text p="40px" textAlign="center" color="#6b7380">
        店舗が見つかりません
      </Text>
    );

  return (
    <BasicForm
      // 店舗が変わったらフォームを作り直す
      key={shop.id}
      shop={shop}
      onSave={save}
      onLogout={() => {
        logoutShop();
        navigate('/shop/login');
      }}
    />
  );
};

type FormProps = {
  shop: Shop;
  onSave: (patch: Partial<Shop>) => void;
  onLogout: () => void;
};

const BasicForm = ({ shop, onSave, onLogout }: FormProps) => {
  const [form, setForm] = useState<Form>(() => toForm(shop));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saveError, setSaveError] = useState('');

  const update = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSavedAt(null);
  };

  const handlePhoto = (index: number) => async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // 同じファイルを再選択できるように
    if (!file) return;
    try {
      const dataUrl = await resizeImage(file);
      const photos = [...form.photos];
      photos[index] = dataUrl;
      update('photos', photos.filter(Boolean));
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : '画像を読み込めませんでした');
    }
  };

  const removePhoto = (index: number) =>
    update(
      'photos',
      form.photos.filter((_, i) => i !== index),
    );

  const handleSave = () => {
    const result = validate(form);
    setErrors(result);
    if (Object.keys(result).length > 0) return;

    setSaving(true);
    setSaveError('');
    try {
      onSave(form);
      setSavedAt(new Date().toISOString());
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : '保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ShopLayout
      shopName={shop.name}
      onLogout={onLogout}
      footer={
        <>
          <Flex w="100%" justify="flex-end" align="center" gap="16px" pr="40px" pb="24px">
              <Box minH="20px">
            {saveError && (
              <Text color="#b22222" fontSize="12px">
                {saveError}
              </Text>
            )}
            {savedAt && (
              <Text color="#157a3f" fontSize="13px">
                ✔ 保存しました
              </Text>
            )}
              </Box>

              <Box w="180px" css={{ '& button': { width: '100%' } }}>
                <ShopButton label={saving ? '保存中…' : '保存'} onClick={handleSave} disabled={saving} />
              </Box>
          </Flex>
        </>
      }
      content={
        <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="24px">
          {/* 左カラム */}
          <Box>
            <TextField
              label="店舗名"
              value={form.name}
              onChange={(v) => update('name', v)}
              error={errors.name}
            />

            <Grid templateColumns="1fr 1fr" gap="24px">
              <Box>
                <Text {...labelStyle}>店舗写真</Text>
                <Grid gap="16px">
                  {Array.from({ length: MAX_PHOTOS }).map((_, i) => (
                    <PhotoSlot
                      key={i}
                      src={form.photos[i]}
                      // 前の枠が埋まっていない時は選択不可
                      disabled={i > form.photos.length}
                      onChange={handlePhoto(Math.min(i, form.photos.length))}
                      onRemove={() => removePhoto(i)}
                    />
                  ))}
                </Grid>
              </Box>

              <Box mb="16px">
                <chakra.label htmlFor="genre" {...labelStyle}>
                  店舗ジャンル
                </chakra.label>
                <NativeSelect.Root size="md" bg="white">
                  <NativeSelect.Field
                    id="genre"
                    value={form.genre}
                    onChange={(e) => update('genre', e.target.value as Genre | '')}
                  >
                    <option value="">選択してください</option>
                    {GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Box>
            </Grid>
          </Box>

          {/* 右カラム */}
          <Box>
            <TextField
              label="電話番号"
              type="tel"
              value={form.phone}
              onChange={(v) => update('phone', v)}
              placeholder="03-1234-5678"
              error={errors.phone}
            />
            <Grid templateColumns="160px 1fr" gap="16px">
              <TextField
                label="郵便番号"
                value={form.postalCode}
                onChange={(v) => update('postalCode', v)}
                placeholder="150-0013"
                error={errors.postalCode}
              />
              <TextField
                label="住所"
                value={form.address}
                onChange={(v) => update('address', v)}
                placeholder="東京都渋谷区恵比寿1-2-3"
              />
            </Grid>
            <TextField
              label="建物名・階数"
              value={form.building}
              onChange={(v) => update('building', v)}
              placeholder="恵比寿ビル 2F"
            />
            <TextField
              label="予約リンクURL"
              type="url"
              value={form.reservationUrl}
              onChange={(v) => update('reservationUrl', v)}
              placeholder="https://www.hotpepper.jp/..."
              error={errors.reservationUrl}
            />

            <Box mt="8px">
              <Text fontWeight="bold" mb="12px">
                掲載設定
              </Text>
              {/* ON/OFF スイッチ ※ 後のPRで Toggle に切り出す */}
              <Switch.Root
                checked={form.isPublished}
                onCheckedChange={(e) => update('isPublished', e.checked)}
              >
                <Switch.HiddenInput />
                <Switch.Control _checked={{ bg: '#127c63' }}>
                  <Switch.Thumb />
                </Switch.Control>
                <Switch.Label fontSize="13px">準備が整ったら一般顧客向けマップに掲載する</Switch.Label>
              </Switch.Root>
              {form.isPublished && !shop.location && (
                <Text mt="8px" fontSize="12px" color="#6b7380">
                  ※ 位置情報が未登録のため、「営業情報・マップ」で位置を登録するまで地図に表示されません
                </Text>
              )}
            </Box>
          </Box>
        </Grid>
      }
    />
  );
};

/** 写真枠の「写真を追加」「削除」ボタンの見た目 */
const pillStyle = {
  display: 'inline-block',
  px: '14px',
  py: '4px',
  borderRadius: 'full',
  borderWidth: '1px',
  borderColor: '#e2e6ea',
  bg: 'white',
  fontSize: '11px',
  cursor: 'pointer',
} as const;

/** 写真1枚分の枠 ※ 後のPRで別ファイルに切り出す */
type PhotoSlotProps = {
  src?: string;
  disabled: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
};

const PhotoSlot = ({ src, disabled, onChange, onRemove }: PhotoSlotProps) => (
  <Box
    position="relative"
    h="150px"
    display="grid"
    placeItems="center"
    bg="#eff2f6"
    borderWidth="1px"
    borderColor="#e2e6ea"
    borderRadius="10px"
    overflow="hidden"
    opacity={disabled ? 0.5 : 1}
  >
    {src ? (
      <Image src={src} alt="店舗写真" position="absolute" inset="0" w="100%" h="100%" objectFit="cover" />
    ) : (
      <Text fontSize="32px" opacity={0.4}>
        📷
      </Text>
    )}
    <Flex position="absolute" bottom="8px" gap="6px">
      <chakra.label {...pillStyle} cursor={disabled ? 'not-allowed' : 'pointer'}>
        {src ? '写真を変更' : '写真を追加'}
        <input type="file" accept="image/*" hidden disabled={disabled} onChange={onChange} />
      </chakra.label>
      {src && (
        <chakra.button type="button" {...pillStyle} color="#b42323" onClick={onRemove}>
          削除
        </chakra.button>
      )}
    </Flex>
  </Box>
);