import type { ChangeEvent } from 'react';
import { Box, Button, Flex, Image, Input } from '@chakra-ui/react';
import noImage from '../../Components/images/NoImage.png';

type Props = {
  src?: string;
  disabled: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
};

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
    {src ? (
      <Image src={src} alt="店舗写真" position="absolute" inset="0" w="100%" h="100%" objectFit="cover" />
    ) : (
      <Image src={noImage} alt="写真未設定" objectFit="contain" w="150px" h="150px" mb="20px" />
    )}

    <Flex position="absolute" bottom="8px" gap="6px">
      <Button
        asChild
        size="xs"
        bg="white"
        color="black"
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
        <Button type="button" size="xs" colorPalette="red" disabled={disabled} onClick={onRemove}>
          削除
        </Button>
      )}
    </Flex>
  </Box>
);
