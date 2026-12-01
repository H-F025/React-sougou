import type { Shop } from '../../types';
import { countVacantSeats } from '../../utils/seat';

type Props = {
  shop: Shop;
};

/** 一覧表の空席状況バッジ（座席未登録なら「—」、空席0なら「満席」） */
export const VacancyCell = ({ shop }: Props) => {
  if (shop.seatTypes.length === 0) return <span className="badge badge--gray">—</span>;
  const vacant = countVacantSeats(shop.seatTypes);
  return vacant > 0 ? (
    <span className="badge badge--vacant">空席{vacant}</span>
  ) : (
    <span className="badge badge--full">満席</span>
  );
};