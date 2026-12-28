import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Status } from '../../Components/admin/Status';
import { VacancyCell } from '../../Components/admin/VacancyCell';
import { AdminButton } from '../../Components/common/AdminButton';
import { AdminLayout } from '../../Components/layout/AdminLayout';
import { PAGE_SIZE } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { useShopContext } from '../../hooks/useShopContext';
import { extractArea, isShopInfoCompleted } from '../../utils/format';
import './AdminListPage.css';

type RegFilter = 'all' | 'registered' | 'pending';
type PubFilter = 'all' | 'published' | 'unpublished';

/** 一覧表の見出し（列数は COLUMNS.length で数える） */
const COLUMNS = ['店舗ID', '店舗名', 'ジャンル', '所在地', '登録状況', '掲載状況', '空席状況'];

/** 提携店舗一覧表示画面 */
export const ListPage = () => {
  const { adminSession, logoutAdmin } = useAuth();
  const { shops, loadShops } = useShopContext();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    loadShops()
      .catch((e) => setLoadError(e instanceof Error ? e.message : '読み込みに失敗しました'))
      .finally(() => setLoading(false));
  }, [loadShops]);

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

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login');
  };

  const status = {
    total: shops.length,
    published: shops.filter((s) => s.isPublished).length,
    unpublished: shops.filter((s) => !s.isPublished).length,
    incomplete: shops.filter((s) => !isShopInfoCompleted(s)).length,
  };
    if (loading || loadError) {
    return (
      <AdminLayout
        title="リスト"
        adminName={adminSession?.name ?? '管理者'}
        onLogout={handleLogout}
        content={
          loadError ? <p className="form-error">{loadError}</p> : <p className="page-loading">読み込み中…</p>
        }
      />
    );
  }

  return (
    <AdminLayout
      title="リスト"
      adminName={adminSession?.name ?? '管理者'}
      onLogout={handleLogout}
      content={
        <>
          <div className="status-row">
            <Status label="提携店舗数" value={status.total} />
            <Status label="マップ掲載中の店舗数" value={status.published} tone="green" />
            <Status label="非掲載店舗数" value={status.unpublished} />
            <Status label="店舗情報未登録の店舗数" value={status.incomplete} tone="orange" />
          </div>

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
            <AdminButton label="＋ 新規店舗登録" to="/admin/shops/new" />
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  {COLUMNS.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNS.length} className="empty">
                      該当する店舗はありません
                    </td>
                  </tr>
                )}
                {pageItems.map((shop) => (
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
                      <VacancyCell shop={shop} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <span className="hint">
              {filtered.length}件中 {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, filtered.length)}件を表示
            </span>
            <div className="pagination__pages">
              <button
                type="button"
                className="page-btn"
                disabled={currentPage === 1}
                onClick={() => setPage(1)}
              >
                «
              </button>
              <button
                type="button"
                className="page-btn"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                ‹
              </button>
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
                »
              </button>
            </div>
          </div>
        </>
      }
    />
  );
};