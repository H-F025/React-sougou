import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Info } from '../../Components/admin/Info';
import { AdminButton } from '../../Components/common/AdminButton';
import { AdminLayout } from '../../Components/layout/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import { useShopContext } from '../../hooks/useShopContext';
import { formatDateTime, isShopInfoCompleted } from '../../utils/format';
import { countTotalSeats, countVacantSeats } from '../../utils/seat';
import './DetailPage.css';

// 提携店舗詳細表示画面
export const DetailPage = () => {
  const { id = '' } = useParams();
  const { adminSession, logoutAdmin } = useAuth();
  const { getShop, loadShop, approveShop, deleteShop } = useShopContext();
  const navigate = useNavigate();

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadShop(id)
      .catch((e) => setError(e instanceof Error ? e.message : '読み込みに失敗しました'))
      .finally(() => setLoading(false));
  }, [id, loadShop]);

  // Context の最新データから取り出す（承認するとすぐ表示が変わる）
  const shop = getShop(id);

  const handleApprove = () => {
    if (!shop || !window.confirm(`「${shop.name}」の審査を承認しますか？`)) return;
    try {
      approveShop(shop.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : '承認に失敗しました');
    }
  };

  const handleDelete = () => {
    if (!shop || !window.confirm(`「${shop.name}」を削除しますか？\nこの操作は取り消せません。`)) return;
    deleteShop(shop.id);
    navigate('/admin/list');
  };

  return (
    <AdminLayout
      title={`店舗詳細・${id}`}
      backTo="/admin/list"
      adminName={adminSession?.name ?? ''}
      onLogout={async () => {
        await logoutAdmin();
        navigate('/admin/login');
      }}
      content={
        <>
          {error && <p className="form-error">{error}</p>}
          {loading && <p className="page-loading">読み込み中…</p>}
          {!loading && !shop && !error && <p className="page-loading">店舗が見つかりません</p>}

          {!loading && shop && (
            <div className="detail-grid">
              <section className="card">
                <h2 className="card__title">店舗基本情報</h2>
                  <dl className="info-grid">
                    <Info label="店舗ID" value={shop.id} />
                    <Info label="店舗名" value={shop.name} strong />
                    <Info label="ジャンル" value={shop.genre} />
                    <Info label="電話番号" value={shop.phone} />
                    <Info label="住所" value={`${shop.address} ${shop.building}`.trim()} wide />
                    <Info label="予約サイトURL" value={shop.reservationUrl} wide />
                  </dl>

                <h2 className="card__title card__title--border">店舗担当者情報</h2>
                  <dl className="info-grid">
                    <Info label="担当者名" value={shop.managerName} />
                    <Info label="メールアドレス" value={shop.email} />
                  </dl>

                <div className="card__actions">
                  <AdminButton
                    label="編集する"
                    to={`/admin/shops/${shop.id}/edit`}
                    variant="create"
                    className="detail-edit-btn"
                  />
                </div>

              </section>

              <section className="card">
                <h2 className="card__title">ステータス情報</h2>
                <dl className="status-list">
                  <dt>アカウント登録状況</dt>
                  <dd>
                    {shop.accountStatus === 'registered' ? (
                      <>
                        <span className="badge badge--vacant">登録済み</span>
                        {shop.approvedAt && <p className="hint">承認日：{formatDateTime(shop.approvedAt)}</p>}
                      </>
                    ) : (
                      <div className="review">
                        <span className="badge badge--pending">審査中</span>
                        <p className="hint">申請日：{formatDateTime(shop.createdAt)}</p>
                        <AdminButton label="審査を承認する" onClick={handleApprove} fullWidth />
                        <p className="hint">承認すると、店舗がログインできるようになります</p>
                      </div>
                    )}
                  </dd>
                  <dt>店舗情報登録状況</dt>
                  <dd>
                    {isShopInfoCompleted(shop) ? (
                      <span className="badge badge--vacant">完了</span>
                    ) : (
                      <span className="badge badge--orange">未登録あり</span>
                    )}
                  </dd>
                  <dt>登録済み座席数</dt>
                  <dd className="big-num">
                    {countTotalSeats(shop.seatTypes)}
                    <small>席</small>
                  </dd>
                  <dt>現在の空席数</dt>
                  <dd className="big-num big-num--green">
                    {countVacantSeats(shop.seatTypes)}
                    <small>席</small>
                  </dd>
                  <dt>掲載状況</dt>
                  <dd>
                    {shop.isPublished ? (
                      <span className="badge badge--vacant">● 掲載中</span>
                    ) : (
                      <span className="badge badge--gray">● 非掲載</span>
                    )}
                  </dd>
                </dl>
                <AdminButton label="この店舗を削除する" variant="danger" onClick={handleDelete} fullWidth />
              </section>
            </div>
          )}
        </>
      }
    />
  );
};