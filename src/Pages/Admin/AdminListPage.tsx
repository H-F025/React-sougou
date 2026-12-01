import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { AdminLayout } from '../../Components/Layout/AdminLayout';
import { PAGE_SIZE } from '../../Constants';
import './AdminListPage.css'
import { ShopButton } from '../../Components/Common/ShopButton';

// ===== 仮データ =====
// ※ 後のPRで types / api（mockDb・shopApi）に置き換える

type SeatType = {
  id: string;
  name: string;
  capacity: number; // 1単位あたりの人数（カウンター=1, 4人テーブル=4）
  total: number; // 席数（卓数）
  inUse: number; // 利用中の数
};

type Shop = {
  id: string;
  name: string;
  genre: string;
  address: string;
  accountStatus: 'pending' | 'registered'; // 審査中 / 登録済み
  isPublished: boolean; // 一般顧客向けマップに掲載するか
  location: { lat: number; lng: number } | null;
  seatTypes: SeatType[];
};

const seat = (id: string, name: string, capacity: number, total: number, inUse: number): SeatType => ({
  id,
  name,
  capacity,
  total,
  inUse,
});

const DUMMY_SHOPS: Shop[] = [
  {
    id: 'A-001',
    name: '焼き鳥居酒屋 太郎',
    genre: '居酒屋',
    address: '東京都渋谷区恵比寿1-2-3',
    accountStatus: 'registered',
    isPublished: true,
    location: { lat: 35.6478, lng: 139.7112 },
    seatTypes: [
      seat('s1', 'カウンター', 1, 6, 4),
      seat('s2', 'テーブル(4人)', 4, 3, 2),
      seat('s3', '個室(6人)', 6, 2, 2),
    ],
  },
  {
    id: 'A-002',
    name: '洋食屋 二郎',
    genre: '',
    address: '東京都港区芝5-1-1',
    accountStatus: 'pending',
    isPublished: false,
    location: null,
    seatTypes: [],
  },
  {
    id: 'A-003',
    name: 'ラーメン三郎',
    genre: 'ラーメン',
    address: '東京都渋谷区恵比寿西1-4-1',
    accountStatus: 'registered',
    isPublished: true,
    location: { lat: 35.6462, lng: 139.7093 },
    seatTypes: [seat('s1', 'カウンター', 1, 10, 7)],
  },
  {
    id: 'A-004',
    name: 'イタリアン 四郎',
    genre: '',
    address: '東京都目黒区三田1-1-1',
    accountStatus: 'pending',
    isPublished: false,
    location: null,
    seatTypes: [],
  },
  {
    id: 'A-005',
    name: '焼肉五郎',
    genre: '焼肉',
    address: '東京都豊島区南池袋1-1-1',
    accountStatus: 'registered',
    isPublished: true,
    location: { lat: 35.7289, lng: 139.7111 },
    seatTypes: [seat('s1', 'テーブル(4人)', 4, 8, 3)],
  },
  {
    id: 'A-006',
    name: 'カフェ・ROKUROU',
    genre: 'カフェ',
    address: '東京都中央区銀座1-1-1',
    accountStatus: 'registered',
    isPublished: true,
    location: { lat: 35.6745, lng: 139.7695 },
    seatTypes: [seat('s1', 'カウンター', 1, 4, 1), seat('s2', 'テーブル(2人)', 2, 6, 3)],
  },
  {
    id: 'A-007',
    name: '和食処 七郎',
    genre: '和食',
    address: '東京都台東区浅草1-1-1',
    accountStatus: 'registered',
    isPublished: false,
    location: { lat: 35.7118, lng: 139.7967 },
    seatTypes: [seat('s1', 'カウンター', 1, 6, 6)],
  },
  {
    id: 'A-008',
    name: 'Bar eight',
    genre: 'その他',
    address: '東京都渋谷区恵比寿南1-5-5',
    accountStatus: 'registered',
    isPublished: true,
    location: { lat: 35.6457, lng: 139.7107 },
    seatTypes: [seat('s1', 'カウンター', 1, 8, 8)],
  },
  {
    id: 'A-009',
    name: '炉端 九郎',
    genre: '居酒屋',
    address: '東京都渋谷区恵比寿1-8-1',
    accountStatus: 'registered',
    isPublished: true,
    location: { lat: 35.6473, lng: 139.7088 },
    seatTypes: [seat('s1', 'カウンター', 1, 8, 2), seat('s2', 'テーブル(4人)', 4, 4, 1)],
  },
  {
    id: 'A-010',
    name: 'ビストロ 十',
    genre: '洋食',
    address: '東京都渋谷区恵比寿南1-2-10',
    accountStatus: 'registered',
    isPublished: true,
    location: { lat: 35.6454, lng: 139.7096 },
    seatTypes: [seat('s1', 'テーブル(2人)', 2, 5, 5), seat('s2', 'テーブル(4人)', 4, 3, 3)],
  },
  {
    id: 'A-011',
    name: '鮨 十一',
    genre: '',
    address: '東京都渋谷区広尾1-1-1',
    accountStatus: 'registered',
    isPublished: false,
    location: null,
    seatTypes: [],
  },
  {
    id: 'A-012',
    name: 'カフェ 12',
    genre: 'カフェ',
    address: '東京都新宿区新宿3-1-1',
    accountStatus: 'registered',
    isPublished: false,
    location: { lat: 35.6909, lng: 139.7041 },
    seatTypes: [seat('s1', 'テーブル(2人)', 2, 6, 2)],
  },
  {
    id: 'A-013',
    name: '串カツ 十三郎',
    genre: '居酒屋',
    address: '東京都港区新橋2-1-1',
    accountStatus: 'registered',
    isPublished: true,
    location: { lat: 35.6662, lng: 139.7583 },
    seatTypes: [seat('s1', 'カウンター', 1, 12, 5)],
  },
  {
    id: 'A-014',
    name: 'そば処 としろう',
    genre: '和食',
    address: '東京都渋谷区恵比寿4-1-1',
    accountStatus: 'registered',
    isPublished: true,
    location: { lat: 35.6449, lng: 139.7128 },
    seatTypes: [seat('s1', 'テーブル(4人)', 4, 5, 2)],
  },
];

// ===== 計算用の関数 =====
// ※ 後のPRで utils（format・seat）に移す

/** 住所から区を取り出す（「所在地」「エリア」絞り込み用） */
const extractArea = (address: string): string => {
  const match = address.match(/(?:東京都)?([^都道府県\s]+?[区市町村])/);
  return match ? match[1] : '';
};

/** 店舗情報の登録が完了しているか（ジャンル・住所・位置・座席が揃っている） */
const isShopInfoCompleted = (shop: Shop): boolean =>
  Boolean(shop.genre && shop.address && shop.location && shop.seatTypes.length > 0);

/** 空席数 */
const countVacantSeats = (seatTypes: SeatType[]): number =>
  seatTypes.reduce((sum, s) => sum + s.total - s.inUse, 0);

type RegFilter = 'all' | 'registered' | 'pending';
type PubFilter = 'all' | 'published' | 'unpublished';

/** 提携店舗一覧表示画面 */
export const ListPage = () => {
  const navigate = useNavigate();

  const shops = DUMMY_SHOPS;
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

  const stats = [
    { label: '提携店舗数', value: shops.length, tone: '' },
    { label: 'マップ掲載中の店舗数', value: shops.filter((s) => s.isPublished).length, tone: 'green' },
    { label: '非掲載店舗数', value: shops.filter((s) => !s.isPublished).length, tone: '' },
    {
      label: '店舗情報未登録の店舗数',
      value: shops.filter((s) => !isShopInfoCompleted(s)).length,
      tone: 'orange',
    },
  ];

  // ※ ログアウト処理は useAuth を入れるPRで実装する
  const handleLogout = () => navigate('/admin/login');

  // ===== ボタン・集計カード・空席状況は、後のPRでコンポーネントに切り出す =====
  // ボタン → AdminButton / 集計カード → Stat / 空席状況 → VacancyCell
  return (
    <AdminLayout
      title={<h1>リスト</h1>}
      adminName="田中"
      onLogout={handleLogout}
      content={
        <>
          {/* 集計カード */}
          <div className="stat-row">
            {stats.map((stat) => (
              <div key={stat.label} className="stat">
                <span className="stat__label">{stat.label}</span>
                <span className={`stat__value ${stat.tone ? `stat__value--${stat.tone}` : ''}`}>
                  {stat.value}
                </span>
              </div>
            ))}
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
            <ShopButton
              label='＋ 新規店舗登録'
              variant='add'
              onClick={() => navigate('/admin/shops/new')}
            />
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
                末尾
              </button>
            </div>
          </div>
        </>
      }
    />
  );
};