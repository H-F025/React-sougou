import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import './TextField.css';

type TextFieldProps = {
  label: string;
  type?: 'text' | 'email' | 'password' | 'tel' | 'url';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  /** エラー文（あれば枠線を赤くして表示） */
  error?: string;
  /** md=通常 / sm=小さめ（登録フォームなど） */
  size?: 'md' | 'sm';
};

export const TextField = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  autoComplete,
  error,
  size = 'md',
}: TextFieldProps) => {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const inputClass = [
    'field__input',
    isPassword ? 'field__input--password' : '',
    error ? 'field__input--error' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`field field--${size}`}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__wrap">
        <input
          id={id}
          className={inputClass}
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
        />
        {isPassword && (
          <span className="field__eye-icon" onClick={() => setShowPassword((prev) => !prev)}>
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </span>
        )}
      </div>
      {error && <p className="field__error">{error}</p>}
    </div>
  );
};