import { Link, useNavigate } from 'react-router';
import { ShopLayout } from '../../Components/layout/ShopLayout';
import { useAuth } from '../../hooks/useAuth';
import { useShop } from '../../hooks/useShop';
import {
  countInUseSeats,
  countTotalSeats,
  countVacantSeats,
  formatUpdatedAgo,
  vacantOf,
} from '../../utils/seat';
import './HomePage.css';

export const HomePage = () => {
  const { logoutShop } = useAuth();
  const navigate = useNavigate();
  const { shop, changeSeatUsage } = useShop();

  const handleLogout = () => {
    logoutShop();
    navigate('/shop/login');
  };

  if (!shop) return <p className="page-loading">店舗が見つかりません</p>;

  const seats = shop.seatTypes;

  return (
    <ShopLayout
      shopName={shop.name}
      onLogout={handleLogout}
      content={
        <>
          <div className="status-row">
            <div className="status">
              <span className="status__label">総座席数</span>
              <span className="status__value">{countTotalSeats(seats)}</span>
            </div>
            <div className="status status--vacant">
              <span className="status__label">空席数</span>
              <span className="status__value">{countVacantSeats(seats)}</span>
            </div>
            <div className="status status--inuse">
              <span className="status__label">利用中</span>
              <span className="status__value">{countInUseSeats(seats)}</span>
            </div>
            <p className="status-row__updated">最終更新：{formatUpdatedAgo(shop.seatsUpdatedAt)}</p>
          </div>

          <section className="panel">
            {seats.length === 0 ? (
              <p className="empty">
                座席が登録されていません。<Link to="/shop/seats">座席情報</Link>から登録してください。
              </p>
            ) : (
              <div className="seat-list">
                {seats.map((seat) => {
                  const vacant = vacantOf(seat);
                  return (
                    <div key={seat.id} className="seat-card">
                      <p className="seat-card__name">{seat.name}</p>
                      {/* 空席をタップ → 利用中にする */}
                      <button
                        type="button"
                        className="seat-card__btn seat-card__btn--vacant"
                        onClick={() => changeSeatUsage(seat.id, 1)}
                        disabled={vacant === 0}
                      >
                        <span className="seat-card__label">空席</span>
                        <span className="seat-card__count">{vacant}席</span>
                      </button>
                      {/* 利用中をタップ → 空席に戻す */}
                      <button
                        type="button"
                        className="seat-card__btn seat-card__btn--inuse"
                        onClick={() => changeSeatUsage(seat.id, -1)}
                        disabled={seat.inUse === 0}
                      >
                        <span className="seat-card__label">利用中</span>
                        <span className="seat-card__count">{seat.inUse}席</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="panel__foot">
              <p className="hint">
                座席をタップして「空席」⇄「利用中」を即時切り替え（確認不要・再タップで取消可）
              </p>
              <div className="legend">
                <span>
                  <i className="dot dot--vacant" />
                  空席
                </span>
                <span>
                  <i className="dot dot--full" />
                  利用中
                </span>
                <span>
                  <i className="dot dot--closed" />
                  利用停止
                </span>
              </div>
            </div>
            {!shop.isPublished && (
              <p className="notice">
                現在、一般顧客向けマップには<strong>非掲載</strong>です。
                <Link to="/shop/basic">基本情報</Link>から掲載設定できます。
              </p>
            )}
          </section>
        </>
      }
    />
  );
};