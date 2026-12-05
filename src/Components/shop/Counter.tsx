import { Input, Button, Flex } from '@chakra-ui/react';

type Props = {
  value: number;
  onChange: (n: number) => void;
};

/** 0〜99 の整数に丸める */
const clampCount = (n: number) => Math.max(0, Math.min(99, Math.floor(n) || 0));

/** −/＋ ボタンの見た目 */
const buttonStyle = {
  w: '36px',
  h: '36px',
  color: "#333",
  borderWidth: '1px',
  borderColor: '#333',
  bg: 'white',
  fontSize: '20px',
  fontWeight: 'bold',
  cursor: 'pointer',
} as const;

/** 数値入力 + −/＋ ボタン（値は 0〜99 に丸めて親に渡す） */
export const Counter = ({ value, onChange }: Props) => (
  <Flex align="center">
    <Input
      type="number"
      min={0}
      value={value}
      onChange={(e) => onChange(clampCount(Number(e.target.value)))}
      w="90px"
      px="10px"
      py="6px"
      mr="18px"
      borderWidth="1px"
      borderColor="#333"
      bg="white"
      fontSize="18px"
      fontWeight="bold"
      textAlign="right"
    />
    <Button type="button" {...buttonStyle} onClick={() => onChange(clampCount(value - 1))}>
      −
    </Button>
    <Button type="button" {...buttonStyle} onClick={() => onChange(clampCount(value + 1))}>
      ＋
    </Button>
  </Flex>
);