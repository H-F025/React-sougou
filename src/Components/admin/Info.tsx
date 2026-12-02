type Props = {
  label: string;
  value: string;
  /** 値を太字にする */
  strong?: boolean;
  /** 2列分の幅で表示する */
  wide?: boolean;
};

/** 「店舗ID：A-001」のような項目名 + 値（値が空なら「—」） */
export const Info = ({ label, value, strong, wide }: Props) => (
  <div className={wide ? 'info-grid__wide' : ''}>
    <dt>{label}</dt>
    <dd className={strong ? 'is-strong' : ''}>{value || '—'}</dd>
  </div>
);