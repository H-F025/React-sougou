import { Switch } from '@chakra-ui/react';

type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
};

/** ON/OFF スイッチ（掲載設定など） */
export const Toggle = ({ checked, onChange, label }: Props) => (
  <Switch.Root checked={checked} onCheckedChange={(e) => onChange(e.checked)}>
    <Switch.HiddenInput />
    <Switch.Control _checked={{ bg: '#127c63' }}>
      <Switch.Thumb />
    </Switch.Control>
    {label && <Switch.Label fontSize="13px">{label}</Switch.Label>}
  </Switch.Root>
);