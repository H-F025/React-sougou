import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { ShopButton } from '../../Components/common/ShopButton';
import { TextField } from '../../Components/common/TextField';
import { useAuth } from '../../hooks/useAuth';
import type { ShopSignUpInput } from '../../types';
import './RegistrationPage.css';

type Form = ShopSignUpInput & { passwordConfirm: string };
type Errors = Partial<Record<keyof Form | 'agree', string>>;

const initialForm: Form = {
  name: '',
  email: '',
  managerName: '',
  password: '',
  passwordConfirm: '',
};

const validate = (form: Form, agreed: boolean): Errors => {
  const errors: Errors = {};
  if (!form.name) errors.name = '店舗名を入力してください';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'メールアドレスの形式が正しくありません';
  if (!form.managerName) errors.managerName = '店舗担当者名を入力してください';
  if (form.password.length < 8) errors.password = 'パスワードは8文字以上で入力してください';
  if (form.password !== form.passwordConfirm) errors.passwordConfirm = 'パスワードが一致しません';
  if (!agreed) errors.agree = '利用規約およびプライバシーポリシーへの同意が必要です';
  return errors;
};

/** 店舗アカウント新規登録画面 */
export const RegistrationPage = () => {
  const { signUpShop } = useAuth();

  const [form, setForm] = useState<Form>(initialForm);
  const [errors, setErrors] = useState<Errors>({});
  const [agreed, setAgreed] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedEmail, setCompletedEmail] = useState(''); // 登録完了後に表示

  const update = (key: keyof Form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const result = validate(form, agreed);
    setErrors(result);
    if (Object.keys(result).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const { passwordConfirm: _, ...input } = form;
      await signUpShop(input);
      setCompletedEmail(input.email); // 審査中になるので、ログインせずに完了画面を出す
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : '登録に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  if (completedEmail) {
    return (
      <div className="center-page">
        <div className="auth-card auth-card--wide center">
          <h1 className="auth-card__title">登録申請を受け付けました</h1>
          <p className="complete-text">
            現在、運営事務局で審査中です。
            <br />
            審査が完了しましたら <strong>{completedEmail}</strong> 宛に
            <br />
            ログイン画面のURLをお送りします。
          </p>
          <p className="hint">※ 審査中はログインできません</p>
          <p className="login-form__footer">
            <Link to="/shop/login">ログイン画面へ戻る</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="center-page">
      <form className="auth-card auth-card--wide" onSubmit={handleSubmit} noValidate>
        <h1 className="auth-card__title">店舗アカウント新規登録</h1>
        <p className="auth-card__sub">ご登録後、運営事務局の審査が完了するとログインできるようになります</p>

        <div className="grid-2">
          <div>
            <TextField
              label="店舗名"
              value={form.name}
              onChange={update('name')}
              placeholder="例：焼き鳥居酒屋"
              error={errors.name}
              size="sm"
            />
            <TextField
              label="メールアドレス"
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="yakitori@example.com"
              error={errors.email}
              autoComplete="email"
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
          <div>
            <TextField
              label="パスワード"
              type="password"
              value={form.password}
              onChange={update('password')}
              placeholder="8文字以上"
              error={errors.password}
              autoComplete="new-password"
              size="sm"
            />
            <TextField
              label="パスワード確認"
              type="password"
              value={form.passwordConfirm}
              onChange={update('passwordConfirm')}
              error={errors.passwordConfirm}
              autoComplete="new-password"
              size="sm"
            />
          </div>
        </div>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          利用規約およびプライバシーポリシーに同意する
        </label>
        {errors.agree && <p className="field__error">{errors.agree}</p>}
        {submitError && <p className="form-error">{submitError}</p>}

        <ShopButton
          type="submit"
          variant="primary"
          label={submitting ? '送信中…' : 'アカウント登録'}
          disabled={submitting}
          fullWidth
        />

        <p className="login-form__footer">
          すでに店舗アカウントをお持ちの方は <Link to="/shop/login">ログイン</Link>
        </p>
      </form>
    </div>
  );
};
