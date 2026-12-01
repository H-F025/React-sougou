type Props = {
  label: string;
  value: number;
  /** 数字の色（green=掲載中など / orange=未登録など） */
  tone?: 'green' | 'orange';
};

/** 集計カード（「提携店舗数 14」など） */
export const Status = ({ label, value, tone }: Props) => (
  <div className="status">
    <span className="status__label">{label}</span>
    <span className={`status__value ${tone ? `status__value--${tone}` : ''}`}>{value}</span>
  </div>
);