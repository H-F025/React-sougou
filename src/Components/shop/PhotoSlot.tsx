import type { ChangeEvent } from 'react';
import { Box, Button, Group, Image, Input } from '@chakra-ui/react';
import noImage from '../../Components/images/NoImage.png';

type Props = {
  /** 写真（DataURL）。なければデフォルト画像 */
  src?: string;
  disabled: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
};

/** 写真1枚分の枠（写真の追加・変更・削除） */
export const PhotoSlot = ({ src, disabled, onChange, onRemove }: Props) => (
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
    <Image
      src={src || noImage}
      alt={src ? '店舗写真' : '写真未設定'}
      position="absolute"
      inset="0"
      w="100%"
      h="100%"
      objectFit={src ? 'cover' : 'contain'}
    />

    <Group attached position="absolute" bottom="8px">
      <Button
        asChild
        size="xs"
        bg="bg.subtle"
        variant="outline"
        cursor={disabled ? 'not-allowed' : 'pointer'}
        aria-disabled={disabled}
        pointerEvents={disabled ? 'none' : 'auto'}
      >
        <label>
          {src ? '写真を変更' : '写真を追加'}
          <Input type="file" accept="image/*" display="none" disabled={disabled} onChange={onChange} />
        </label>
      </Button>

      {src && (
        <Button type="button" size="xs" bg="bg.subtle" variant="outline" color="red.600" disabled={disabled} onClick={onRemove}>
          削除
        </Button>
      )}
    </Group>
  </Box>
);
