import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { AdminButton } from '../../Components/common/AdminButton';
import { TextField } from '../../Components/common/TextField';
import { AdminLayout } from '../../Components/layout/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import { useShopContext } from '../../hooks/useShopContext';
import type { AdminShopInput, Shop } from '../../types';
import './AdminRegistrationPage.css';

type Errors = Partial<Record<keyof AdminShopInput, string>>;

/** 登録表示画面に表示する内容 */
type Created = {
  shop: Shop;
  tempPassword: string;
};

const emptyForm: AdminShopInput = { name: '', managerName: '', email: '', phone: '', address: '' };

const toForm = (shop: Shop): AdminShopInput => ({
  name: shop.name,
  managerName: shop.managerName,
  email: shop.email,
  phone: shop.phone,
  address: shop.address,
});

const validate = (form: AdminShopInput): Errors => {
  const errors: Errors = {};
  if (!form.name) errors.name = '店舗名を入力してください';
  if (!form.managerName) errors.managerName = '担当者名を入力してください';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'メールアドレスの形式が正しくありません';
  if (!/^0\d{1,4}-?\d{1,4}-?\d{3,4}$/.test(form.phone)) errors.phone = '例：03-0000-0000';
  if (!form.address) errors.address = '店舗住所を入力してください';
  return errors;
};

/** 提携店舗情報登録画面（/admin/shops/new = 新規、/admin/shops/:id/edit = 編集） */
export const AdminRegistrationPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { adminSession, logoutAdmin, issueShopAccount } = useAuth();
  const { loadShop, createShop, updateShop } = useShopContext();
  const navigate = useNavigate();

  // 編集時は既存データを初期値にする
  const [form, setForm] = useState<AdminShopInput>(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState('');
  const [created, setCreated] = useState<Created | null>(null);

  // 編集時は、読み込んだ店舗をフォームに入れる
  useEffect(() => {
    if (!id) return;
    loadShop(id)
      .then((shop) => setForm(toForm(shop)))
      .catch((e) => setLoadError(e instanceof Error ? e.message : '読み込みに失敗しました'))
      .finally(() => setLoading(false));
  }, [id, loadShop]);

  const update = (key: keyof AdminShopInput) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validate(form);
    setErrors(result);
    if (Object.keys(result).length > 0) return;

    setSubmitError('');
    try {
      if (id) {
        updateShop(id, form);
        navigate(`/admin/shops/${id}`);
      } else {
        const shop = createShop(form); // 管理者が登録した店舗は「登録済み」
        const tempPassword = issueShopAccount(shop.id, shop.email);
        setCreated({ shop, tempPassword });
        setForm(emptyForm);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : '登録に失敗しました');
    }
  };

  return (
    <AdminLayout
      title={isEdit ? `提携店舗 編集・${id}` : '提携店舗 新規登録'}
      adminName={adminSession?.name ?? ''}
      onLogout={async () => {
        await logoutAdmin();
        navigate('/admin/login');
      }}
      content={
        <>
          {loading ? (
            <p className="page-loading">読み込み中…</p>
          ) : loadError ? (
            <p className="form-error">{loadError}</p>
          ) : created ? (
            <div className="card card--narrow">
              <h2 className="card__title">✔ 提携店舗を登録しました</h2>
              <dl className="issued">
                <dt>店舗ID</dt>
                <dd>{created.shop.id}</dd>
                <dt>ログインID</dt>
                <dd>{created.shop.email}</dd>
                <dt>仮パスワード</dt>
                <dd className="issued__code">{created.tempPassword}</dd>
              </dl>
              <p className="hint">
                担当者にログインIDと仮パスワードを伝えてください。審査は不要で、すぐにログインできます。
              </p>
              <div className="form-actions">
                <AdminButton label="続けて登録" variant="cancel" onClick={() => setCreated(null)} />
                <AdminButton label="店舗詳細へ" onClick={() => navigate(`/admin/shops/${created.shop.id}`)} />
              </div>
            </div>
          ) : (
            <form className="card card--narrow" onSubmit={handleSubmit} noValidate>
              <h2 className="card__title card__title--center">提携店舗情報の入力</h2>
              {!isEdit && (
                <p className="hint center">登録すると審査済みとなり、仮パスワードを発行します</p>
              )}

              <div className="grid-2">
                <TextField
                  label="店舗名"
                  value={form.name}
                  onChange={update('name')}
                  placeholder="例：焼き鳥居酒屋"
                  error={errors.name}
                  size="sm"
                />
                <TextField
                  label="店舗担当者名"
                  value={form.managerName}
                  onChange={update('managerName')}
                  placeholder="例：山田 太郎"
                  error={errors.managerName}
                  size="sm"
                />
              </div>
              <TextField
                label="担当者メールアドレス"
                type="email"
                value={form.email}
                onChange={update('email')}
                placeholder="yakitori@example.com"
                error={errors.email}
                size="sm"
              />
              <TextField
                label="電話番号"
                type="tel"
                value={form.phone}
                onChange={update('phone')}
                placeholder="03-0000-0000"
                error={errors.phone}
                size="sm"
              />
              <TextField
                label="店舗住所"
                value={form.address}
                onChange={update('address')}
                placeholder="例：東京都渋谷区恵比寿1-2-3"
                error={errors.address}
                size="sm"
              />

              {submitError && <p className="form-error">{submitError}</p>}

              <div className="form-actions">
                <Link to={isEdit ? `/admin/shops/${id}` : '/admin/list'} className="btn btn--admin-cancel">
                  キャンセル
                </Link>
                <AdminButton
                  type="submit"
                  variant="submit"
                  label={isEdit ? '変更を保存する' : '提携店舗を登録する'}
                />
              </div>
            </form>
          )}
        </>
      }
    />
  );
};