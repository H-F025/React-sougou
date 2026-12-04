import type { ChangeEvent } from 'react';
import { Box, chakra, Flex, Image } from '@chakra-ui/react';
import noImage from '../../Components/images/NoImage.png';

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
    {src ? (
      <Image src={src} alt="店舗写真" position="absolute" inset="0" w="100%" h="100%" objectFit="cover" />
    ) : (
      <Image src={noImage} alt="店舗写真" objectFit="contain" w="150px" h="150px" />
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