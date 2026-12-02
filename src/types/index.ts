// ===== 共通 =====
export type LatLng = {
  lat: number;
  lng: number;
};

// ===== 店舗 =====
export type Genre = '居酒屋' | '和食' | '洋食' | 'イタリアン' | 'ラーメン' | '焼肉' | 'カフェ' | 'その他';

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

/** 曜日ごとの営業時間 */
export type BusinessHour = {
  day: WeekdayKey;
  hours: string; // 例: "17:00~23:00"
  isHoliday: boolean; // 定休日
};

/** 座席タイプ（カウンター / テーブル(4人) など） */
export type SeatType = {
  id: string;
  name: string; // 表示名
  capacity: number; // 1単位あたりの人数（カウンター=1, 4人テーブル=4）
  total: number; // 席数（卓数）
  inUse: number; // 利用中の数
};

/** アカウント登録状況: pending=審査中（ログイン不可） / registered=登録済み（承認済み・ログイン可） */
export type AccountStatus = 'pending' | 'registered';

export type Shop = {
  id: string; // A-001
  name: string;
  managerName: string;
  email: string;
  phone: string;
  genre: Genre | '';
  photos: string[]; // 最大3枚（DataURL）
  postalCode: string;
  address: string;
  building: string;
  reservationUrl: string;
  isPublished: boolean; // 一般顧客向けマップに掲載するか
  businessHours: BusinessHour[];
  mapUrl: string; // GoogleマップURL
  location: LatLng | null; // URLから取得 → ピンで微調整した座標
  seatTypes: SeatType[];
  seatsUpdatedAt: string | null; // 空席状況の最終更新日時(ISO)
  accountStatus: AccountStatus;
  approvedAt: string | null; // 審査に合格した日時
  createdAt: string;
  updatedAt: string;
};

// ===== 入力値 =====
/** 管理者が登録する提携店舗の情報 */
export type AdminShopInput = {
  name: string;
  managerName: string;
  email: string;
  phone: string;
  address: string;
};

/** 店舗アカウント新規登録の入力値 */
export type ShopSignUpInput = {
  name: string;
  email: string;
  managerName: string;
  password: string;
};


// ===== ログイン =====
/** 店舗のログイン情報（仮データ） */
export type ShopAccount = {
  shopId: string;
  email: string;
  password: string;
};

export type AdminAccount = {
  id: string;
  name: string;
  email: string;
  password: string;
};

/** ログイン状態（店舗用と管理者用を別々に持つので、同じブラウザで両方にログインできる） */
export type ShopSession = { shopId: string };
export type AdminSession = { adminId: string; name: string };
export type Role = 'shop' | 'admin';