type Props = {
  label: string;
  value: number;
  /** 数字の色（green=掲載中など / orange=未登録など） */
  tone?: 'green' | 'orange';
};

/** 集計カード */
export const Status = ({ label, value, tone }: Props) => (
  <div className="stat">
    <span className="stat__label">{label}</span>
    <span className={`stat__value ${tone ? `stat__value--${tone}` : ''}`}>{value}</span>
  </div>
);