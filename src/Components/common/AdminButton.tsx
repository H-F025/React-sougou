import { Button, type ButtonProps } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

type AdminVariant = 'create' | 'submit' | 'cancel' | 'danger';

type Props = {
  label: ReactNode;
  onClick?: () => void;
  to?: string;
  /** create=緑(新規登録・編集) / submit=グレー(登録確定) / cancel=白枠 / danger=赤枠(削除) */
  variant?: AdminVariant;
  w?: ButtonProps['w'];
  type?: 'button' | 'submit';
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
};

const VARIANT_MAP = {
  create: 'add',
  submit: 'primary',
  cancel: 'secondary',
  danger: 'logout',
} as const;

/** 管理者画面用のボタン（新規店舗登録・編集・削除など） */
export const AdminButton = ({
  label,
  onClick,
  to,
  variant = 'create',
  w,
  type = 'button',
  disabled = false,
  fullWidth = false,
  className,
}: Props) => {
  const common = {
    variant: VARIANT_MAP[variant] as ButtonProps['variant'],
    ...(fullWidth ? { w: 'full' } : {}),
    className,
    _hover:
      variant === 'danger'
        ? {
            bg: 'red.500',
            color: 'white',
            borderColor: 'red.500',
          }
        : undefined,
  };

  // リンクとして表示
  if (to) {
    return (
      <Button asChild {...common}>
        <Link to={to}>{label}</Link>
      </Button>
    );
  }

  return (
    <Button type={type} onClick={onClick} disabled={disabled} {...common}>
      {label}
    </Button>
  );
}
