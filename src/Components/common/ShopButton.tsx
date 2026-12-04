import type { ReactNode } from 'react';
import { Button, type ButtonProps } from '@chakra-ui/react';

type ButtonVariant = 'save' | 'add' | 'logout' | 'primary' | 'secondary';

type Props = {
  label: ReactNode;
  onClick?: () => void;
  /** save=緑 / add=緑 / delete=赤 / primary=グレー(ログイン等) / secondary=白枠 */
  variant?: ButtonVariant;
  type?: 'button' | 'submit';
  /** 送信中などクリックさせたくない時（多重送信防止） */
  disabled?: boolean;
  fullWidth?: boolean;
  minW?: string;
};

/** 店舗画面用のボタン（保存・追加・削除・ログインなど） */
export const ShopButton = ({
  label,
  onClick,
  variant = 'save',
  type = 'button',
  disabled = false,
  fullWidth = false,
  minW,
}: Props) => {
  return (
    <Button
      type={type}
      variant={variant as ButtonProps['variant']}
      onClick={onClick}
      disabled={disabled}
      w={fullWidth ? 'full' : undefined}
      minW={minW}
    >
      {label}
    </Button>
  );
};
