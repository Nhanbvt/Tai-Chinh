import type { AppData, Category, Wallet } from '../types';

/**
 * Bảng màu theo ngũ hành cho mệnh Kim:
 * Kim (trắng, xám, bạc, ghi) + Thổ sinh Kim (vàng, nâu, be).
 * Tránh Hỏa (đỏ, cam, hồng, tím) khắc Kim; hạn chế Thủy (đen, xanh biển).
 */
export const COLORS = [
  '#A07C2E', '#8A6335', '#6F5A3F', '#B28F45', '#7C7770', '#5E6874', '#4A4D55',
  '#8A8050', '#9A8564', '#6F7885', '#7A5A40', '#A2926A', '#3F4248',
];

/** Màu biểu đồ theo thứ hạng: vàng, ghi, đồng, bạc, than... dễ phân biệt, không dùng màu Hỏa */
export const CHART_COLORS = [
  '#A07C2E', '#5E6874', '#8A6335', '#B9A27A', '#4A4D55', '#C9B48A', '#7C7770', '#8A8050', '#6F5A3F', '#9AA1AB',
];

/** Bảng màu cũ (bản trước) → dùng để chuyển dữ liệu đã lưu sang màu mới theo thứ tự */
export const OLD_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#14b8a6',
  '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#64748b',
];

const c = (
  id: string,
  name: string,
  nameEn: string,
  icon: string,
  color: string,
  type: 'expense' | 'income',
  extra: Partial<Category> = {}
): Category => ({ id, name, nameEn, icon, color, type, ...extra });

const FOOD = '#A07C2E';
const MOVE = '#6F7885';
const HOUSE = '#8A6335';

export const DEFAULT_CATEGORIES: Category[] = [
  // ── Chi tiêu ──
  c('c_food', 'Ăn uống', 'Food & Drink', 'food', FOOD, 'expense', { isFood: true }),
  c('c_breakfast', 'Ăn sáng', 'Breakfast', 'sunrise', FOOD, 'expense', { parentId: 'c_food' }),
  c('c_lunch', 'Ăn trưa', 'Lunch', 'bento', FOOD, 'expense', { parentId: 'c_food' }),
  c('c_dinner', 'Ăn tối', 'Dinner', 'moon', FOOD, 'expense', { parentId: 'c_food' }),
  c('c_snack', 'Ăn vặt', 'Snacks', 'cookie', FOOD, 'expense', { parentId: 'c_food' }),
  c('c_coffee', 'Cà phê & trà sữa', 'Coffee & Tea', 'coffee', FOOD, 'expense', { parentId: 'c_food' }),
  c('c_grocery', 'Đi chợ / Siêu thị', 'Groceries', 'basket', FOOD, 'expense', { parentId: 'c_food' }),
  c('c_dineout', 'Nhà hàng / Ăn ngoài', 'Dining out', 'cutlery', FOOD, 'expense', { parentId: 'c_food' }),
  c('c_delivery', 'Giao đồ ăn', 'Food delivery', 'scooter', FOOD, 'expense', { parentId: 'c_food' }),
  c('c_alcohol', 'Bia rượu', 'Drinks & alcohol', 'beer', FOOD, 'expense', { parentId: 'c_food' }),

  c('c_transport', 'Di chuyển', 'Transport', 'car', MOVE, 'expense'),
  c('c_fuel', 'Xăng xe', 'Fuel', 'fuel', MOVE, 'expense', { parentId: 'c_transport' }),
  c('c_ride', 'Taxi / Grab', 'Taxi / Ride-hailing', 'pin', MOVE, 'expense', { parentId: 'c_transport' }),
  c('c_parking', 'Gửi xe / Phí cầu đường', 'Parking & tolls', 'parking', MOVE, 'expense', { parentId: 'c_transport' }),
  c('c_bus', 'Xe buýt / Tàu', 'Public transport', 'bus', MOVE, 'expense', { parentId: 'c_transport' }),
  c('c_repair', 'Sửa chữa / Bảo dưỡng', 'Maintenance', 'wrench', MOVE, 'expense', { parentId: 'c_transport' }),

  c('c_bills', 'Hóa đơn & nhà cửa', 'Bills & housing', 'receipt', HOUSE, 'expense'),
  c('c_rent', 'Tiền nhà', 'Rent', 'home', HOUSE, 'expense', { parentId: 'c_bills' }),
  c('c_electric', 'Điện', 'Electricity', 'bolt', HOUSE, 'expense', { parentId: 'c_bills' }),
  c('c_water', 'Nước', 'Water', 'drop', HOUSE, 'expense', { parentId: 'c_bills' }),
  c('c_internet', 'Internet & điện thoại', 'Internet & phone', 'wifi', HOUSE, 'expense', { parentId: 'c_bills' }),

  c('c_shopping', 'Mua sắm', 'Shopping', 'bag', '#7C7770', 'expense'),
  c('c_clothes', 'Quần áo, giày dép', 'Clothes & shoes', 'shirt', '#7C7770', 'expense', { parentId: 'c_shopping' }),
  c('c_home', 'Đồ gia dụng', 'Home goods', 'sofa', '#7C7770', 'expense', { parentId: 'c_shopping' }),
  c('c_tech', 'Điện tử', 'Electronics', 'laptop', '#7C7770', 'expense', { parentId: 'c_shopping' }),

  c('c_fun', 'Giải trí', 'Entertainment', 'ticket', '#5E6874', 'expense'),
  c('c_movie', 'Phim, game, nhạc', 'Movies, games, music', 'game', '#5E6874', 'expense', { parentId: 'c_fun' }),
  c('c_travel', 'Du lịch', 'Travel', 'plane', '#5E6874', 'expense', { parentId: 'c_fun' }),
  c('c_sport', 'Thể thao', 'Sports & gym', 'dumbbell', '#5E6874', 'expense', { parentId: 'c_fun' }),

  c('c_health', 'Sức khỏe', 'Health', 'pulse', '#8A8050', 'expense'),
  c('c_edu', 'Giáo dục', 'Education', 'cap', '#7A5A40', 'expense'),
  c('c_family', 'Gia đình & con cái', 'Family & kids', 'family', '#9A8564', 'expense'),
  c('c_gift', 'Quà tặng & từ thiện', 'Gifts & charity', 'gift', '#B28F45', 'expense'),
  c('c_beauty', 'Làm đẹp', 'Beauty', 'mirror', '#A2926A', 'expense'),
  c('c_pet', 'Thú cưng', 'Pets', 'paw', '#6F5A3F', 'expense'),
  c('c_other', 'Khác', 'Other', 'box', '#7C7770', 'expense'),
  c('c_saving', 'Gửi tiết kiệm', 'Savings deposit', 'piggy', '#8F6B1D', 'expense', { excluded: true }),
  c('c_debt_out', 'Cho vay / Trả nợ', 'Lend / Repay', 'ledger', '#4A4D55', 'expense', { excluded: true }),

  // ── Thu nhập ──
  c('c_salary', 'Lương', 'Salary', 'wallet', '#8F6B1D', 'income'),
  c('c_bonus', 'Thưởng', 'Bonus', 'medal', '#B28F45', 'income'),
  c('c_side', 'Làm thêm', 'Side income', 'briefcase', '#6F7885', 'income'),
  c('c_invest', 'Đầu tư', 'Investments', 'growth', '#8A8050', 'income'),
  c('c_gift_in', 'Được tặng / Lì xì', 'Gifts received', 'envelope', '#9A8564', 'income'),
  c('c_sell', 'Bán đồ', 'Sales', 'tag', '#7A5A40', 'income'),
  c('c_other_in', 'Thu nhập khác', 'Other income', 'sparkle', '#7C7770', 'income'),
  c('c_saving_in', 'Rút tiết kiệm', 'Savings withdrawal', 'piggy', '#8F6B1D', 'income', { excluded: true }),
  c('c_debt_in', 'Đi vay / Thu nợ', 'Borrow / Collect', 'ledger', '#4A4D55', 'income', { excluded: true }),
  c('c_inv_out', 'Rót vào đầu tư', 'Invest (money in)', 'growth', '#8A8050', 'expense', { excluded: true }),
  c('c_inv_in', 'Thu về từ đầu tư', 'Investment payout', 'growth', '#8A8050', 'income', { excluded: true }),
];

export const DEFAULT_WALLETS: Wallet[] = [
  { id: 'w_cash', name: 'Tiền mặt', icon: 'cash', color: '#8F6B1D', currency: 'VND', initial: 0 },
  { id: 'w_bank', name: 'Tài khoản ngân hàng', icon: 'bank', color: '#5E6874', currency: 'VND', initial: 0 },
];

export function defaultData(): AppData {
  return {
    version: 1,
    wallets: DEFAULT_WALLETS.map((w) => ({ ...w })),
    categories: DEFAULT_CATEGORIES.map((x) => ({ ...x })),
    txs: [],
    budgets: [],
    goals: [],
    recurrings: [],
    debts: [],
    investments: [],
    settings: {
      lang: 'vi',
      theme: 'auto',
      currency: 'VND',
      rates: {},
      monthStartDay: 1,
      weekStart: 1,
      notify: false,
      hideBalance: false,
    },
  };
}

export const CURRENCIES = ['VND', 'USD', 'EUR', 'GBP', 'JPY', 'KRW', 'CNY', 'THB', 'SGD', 'AUD', 'CAD'];
