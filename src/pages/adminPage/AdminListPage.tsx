import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Status } from '../../Components/admin/Status';
import { AdminButton } from '../../Components/common/AdminButton';
import { AdminLayout } from '../../Components/layout/AdminLayout';
import { PAGE_SIZE } from '../../constants';
import { useShops } from '../../hooks/useShops';
import { extractArea, isShopInfoCompleted } from '../../utils/format';
import { countVacantSeats } from '../../utils/seat';
import './AdminListPage.css';

type RegFilter = 'all' | 'registered' | 'pending';
type PubFilter = 'all' | 'published' | 'unpublished';

/** 提携店舗一覧表示画面 */
export const ListPage = () => {
  const { shops } = useShops();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [area, setArea] = useState('all');
  const [reg, setReg] = useState<RegFilter>('all');
  const [pub, setPub] = useState<PubFilter>('all');
  const [page, setPage] = useState(1);

  const areas = useMemo(
    () => [...new Set(shops.map((s) => extractArea(s.address)).filter(Boolean))].sort(),
    [shops],
  );

  const filtered = useMemo(
    () =>
      shops.filter((s) => {
        if (keyword && !s.name.includes(keyword)) return false;
        if (area !== 'all' && extractArea(s.address) !== area) return false;
        if (reg !== 'all' && s.accountStatus !== reg) return false;
        if (pub === 'published' && !s.isPublished) return false;
        if (pub === 'unpublished' && s.isPublished) return false;
        return true;
      }),
    [shops, keyword, area, reg, pub],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // 絞り込み条件を変えたら1ページ目に戻す
  const withReset =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v);
      setPage(1);
    };

  // ※ ログアウト処理・管理者名は useAuth を入れるPRで実装する
  const handleLogout = () => navigate('/admin/login');

    const status = {
      total: shops.length,
      published: shops.filter((s) => s.isPublished).length,
      unpublished: shops.filter((s) => !s.isPublished).length,
      incomplete: shops.filter((s) => !isShopInfoCompleted(s)).length,
    };

  // ===== 空席状況は、後のPRで VacancyCell に切り出す =====
  return (
    <AdminLayout
      title={<h1>リスト</h1>}
      adminName="田中"
      onLogout={handleLogout}
      content={
        <>

          {/* 集計カード */}
          <div className="status-row">
            <Status label="提携店舗数" value={status.total} />
            <Status label="マップ掲載中の店舗数" value={status.published} tone="green" />
            <Status label="非掲載店舗数" value={status.unpublished} />
            <Status label="店舗情報未登録の店舗数" value={status.incomplete} tone="orange" />
          </div>

          {/* 絞り込み */}
          <div className="filters">
            <input
              className="filters__input filters__search"
              placeholder="🔍 店舗名で検索"
              value={keyword}
              onChange={(e) => withReset(setKeyword)(e.target.value)}
            />
            <select
              className="filters__input"
              value={area}
              onChange={(e) => withReset(setArea)(e.target.value)}
            >
              <option value="all">エリア：全て</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <select
              className="filters__input"
              value={reg}
              onChange={(e) => withReset(setReg)(e.target.value as RegFilter)}
            >
              <option value="all">登録状況：全て</option>
              <option value="registered">登録済み</option>
              <option value="pending">審査中</option>
            </select>
            <select
              className="filters__input"
              value={pub}
              onChange={(e) => withReset(setPub)(e.target.value as PubFilter)}
            >
              <option value="all">掲載状況：全て</option>
              <option value="published">掲載中</option>
              <option value="unpublished">非掲載</option>
            </select>
            <div className="filters__spacer" />
              <Link to="/admin/shops/new" style={{ textDecoration: 'none' }}>
                <AdminButton label="＋ 新規店舗登録" />
              </Link>
          </div>

          {/* 一覧表 */}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>店舗ID</th>
                  <th>店舗名</th>
                  <th>ジャンル</th>
                  <th>所在地</th>
                  <th>登録状況</th>
                  <th>掲載状況</th>
                  <th>空席状況</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty">
                      該当する店舗はありません
                    </td>
                  </tr>
                )}

                {pageItems.map((shop) => {
                  const vacant = countVacantSeats(shop.seatTypes);
                  return (
                    <tr
                      key={shop.id}
                      className="table__row"
                      onClick={() => navigate(`/admin/shops/${shop.id}`)}
                    >
                      <td>{shop.id}</td>
                      <td>{shop.name}</td>
                      <td>{shop.genre || '—'}</td>
                      <td>{extractArea(shop.address) || '—'}</td>
                      <td>
                        {shop.accountStatus === 'registered' ? (
                          <span className="badge badge--vacant">登録済み</span>
                        ) : (
                          <span className="badge badge--pending">審査中</span>
                        )}
                      </td>
                      <td>
                        {shop.isPublished ? (
                          <span className="badge badge--vacant">掲載中</span>
                        ) : (
                          <span className="badge badge--gray">非掲載</span>
                        )}
                      </td>
                      <td>
                        {shop.seatTypes.length === 0 ? (
                          <span className="badge badge--gray">—</span>
                        ) : vacant > 0 ? (
                          <span className="badge badge--vacant">空席{vacant}</span>
                        ) : (
                          <span className="badge badge--full">満席</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ページ切り替え */}
          <div className="pagination">
            <span className="hint">
              {filtered.length}件中 {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, filtered.length)}件を表示
            </span>
            <div className="pagination__pages">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`page-btn ${n === currentPage ? 'is-active' : ''}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className="page-btn"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                ›
              </button>
              <button
                type="button"
                className="page-btn"
                disabled={currentPage === totalPages}
                onClick={() => setPage(totalPages)}
              >
              </button>
            </div>
          </div>
        </>
      }
    />
  );
};