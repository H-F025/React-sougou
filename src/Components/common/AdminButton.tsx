// AdminButton.tsx
import { Button, type ButtonProps } from '@chakra-ui/react';
import type { ReactNode } from 'react';

type AdminVariant = 'create' | 'submit' | 'cancel' | 'danger';

type Props = {
  label: ReactNode;
  onClick?: () => void;
  /** create=緑(新規登録・編集) / submit=グレー(登録確定) / cancel=白枠 / danger=赤枠(削除) */
  variant?: AdminVariant;
  type?: 'button' | 'submit';
  disabled?: boolean;
  fullWidth?: boolean;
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
  variant = 'create',
  type = 'button',
  disabled = false,
  fullWidth = false,
}: Props) => (
  <Button
    type={type}
    variant={VARIANT_MAP[variant] as ButtonProps['variant']}
    w={fullWidth ? 'full' : undefined}
    onClick={onClick}
    disabled={disabled}
  >
    {label}
  </Button>
);
