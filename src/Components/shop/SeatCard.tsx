import { chakra, Grid, Text } from '@chakra-ui/react';
import type { SeatType } from '../../types';
import { vacantOf } from '../../utils/seat';

type Props = {
  seat: SeatType;
  /** 空席をタップ → 利用中にする */
  onUse: (seatTypeId: string) => void;
  /** 利用中をタップ → 空席に戻す */
  onRelease: (seatTypeId: string) => void;
};

/** 座席タイプ1行分のカード */
export const SeatCard = ({ seat, onUse, onRelease }: Props) => {
  const vacant = vacantOf(seat);

  return (
    <Grid
      templateColumns={{ base: '1fr', md: '1.3fr 1fr 1fr' }}
      gap={{ base: '8px', md: '24px' }}
      alignItems="center"
      px="28px"
      py="14px"
      bg="#bdbdbd"
      borderRadius="4px"
    >
      <Text fontSize="20px" fontWeight="bold">
        {seat.name}
      </Text>

      <SeatButton
        label="空席"
        count={vacant}
        tone="vacant"
        onClick={() => onUse(seat.id)}
        disabled={vacant === 0}
      />

      <SeatButton
        label="利用中"
        count={seat.inUse}
        tone="inuse"
        onClick={() => onRelease(seat.id)}
        disabled={seat.inUse === 0}
      />
    </Grid>
  );
};

/** 空席=緑 / 利用中=赤 の色 */
const TONES = {
  vacant: { bg: '#c3dec9', color: '#157a3f' },
  inuse: { bg: '#dcd0d0', color: '#b42323' },
} as const;

type SeatButtonProps = {
  label: string;
  count: number;
  tone: keyof typeof TONES;
  onClick: () => void;
  disabled: boolean;
};

const SeatButton = ({ label, count, tone, onClick, disabled }: SeatButtonProps) => (
  <chakra.button
    type="button"
    onClick={onClick}
    disabled={disabled}
    display="flex"
    justifyContent="space-between"
    alignItems="center"
    px="20px"
    py="10px"
    borderRadius="4px"
    fontWeight="bold"
    bg={TONES[tone].bg}
    color={TONES[tone].color}
    cursor="pointer"
    transition="transform 0.08s"
    _active={{ transform: 'scale(0.97)' }}
    _disabled={{ opacity: 0.55, cursor: 'not-allowed', transform: 'none' }}
  >
    <Text as="span" fontSize="20px">
      {label}
    </Text>
    <Text as="span" fontSize="16px" color="#222">
      {count}席
    </Text>
  </chakra.button>
);