import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { AdminButton } from '../../Components/common/AdminButton';
import { AdminLayout } from '../../Components/layout/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import { useShops } from '../../hooks/useShops';
import { formatDateTime, isShopInfoCompleted } from '../../utils/format';
import { countTotalSeats, countVacantSeats } from '../../utils/seat';
import './DetailPage.css';

/**
 * 提携店舗詳細表示画面
 * ※ 項目名 + 値（dt/dd）の部分は、後のPRで Info に切り出す
 */
export const DetailPage = () => {
  const { id = '' } = useParams();
  const { adminSession, logoutAdmin } = useAuth();
  const { getShop, approveShop, deleteShop } = useShops();
  const navigate = useNavigate();

  const [error, setError] = useState('');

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
      header={
        <div className="header-back">
          <Link to="/admin/list">‹ 一覧へ戻る</Link>
          <h1>店舗詳細・{id}</h1>
        </div>
      }
      adminName={adminSession?.name ?? ''}
      onLogout={() => {
        logoutAdmin();
        navigate('/admin/login');
      }}
      content={
        <>
          {error && <p className="form-error">{error}</p>}
          {!shop && <p className="page-loading">店舗が見つかりません</p>}

          {shop && (
            <div className="detail-grid">
              <section className="card">
                <h2 className="card__title">店舗基本情報</h2>
                <dl className="info-grid">
                  <div>
                    <dt>店舗ID</dt>
                    <dd>{shop.id || '—'}</dd>
                  </div>
                  <div>
                    <dt>店舗名</dt>
                    <dd className="is-strong">{shop.name || '—'}</dd>
                  </div>
                  <div>
                    <dt>ジャンル</dt>
                    <dd>{shop.genre || '—'}</dd>
                  </div>
                  <div>
                    <dt>電話番号</dt>
                    <dd>{shop.phone || '—'}</dd>
                  </div>
                  <div className="info-grid__wide">
                    <dt>住所</dt>
                    <dd>{`${shop.address} ${shop.building}`.trim() || '—'}</dd>
                  </div>
                  <div className="info-grid__wide">
                    <dt>予約サイトURL</dt>
                    <dd>{shop.reservationUrl || '—'}</dd>
                  </div>
                </dl>

                <h2 className="card__title card__title--border">店舗担当者情報</h2>
                <dl className="info-grid">
                  <div>
                    <dt>担当者名</dt>
                    <dd>{shop.managerName || '—'}</dd>
                  </div>
                  <div>
                    <dt>メールアドレス</dt>
                    <dd>{shop.email || '—'}</dd>
                  </div>
                </dl>

                <div className="card__actions">
                  <AdminButton
                    label="編集する"
                    to={`/admin/shops/${shop.id}/edit`}
                    variant="create"
                    w="120px"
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