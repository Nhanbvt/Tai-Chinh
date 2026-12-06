import type { AppData, Category, Wallet } from '../types';

export const COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#14b8a6',
  '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#64748b',
];

export const EMOJIS = [
  '🍜', '🍚', '🥖', '🍱', '🍲', '🍡', '☕', '🧋', '🍺', '🍕', '🍔', '🥗', '🍰', '🛒', '🛵', '🍽️',
  '🚗', '⛽', '🚌', '🚕', '✈️', '🏍️', '🅿️', '💡', '💧', '📶', '📱', '🏠', '🔑', '🛍️', '👕', '👟',
  '💻', '🎬', '🎮', '🎤', '🏖️', '🏋️', '⚽', '💊', '🏥', '🦷', '📚', '🎓', '👨‍👩‍👧', '🍼', '🎁', '🧧',
  '💇', '💅', '🐶', '🐱', '🌱', '🔧', '📦', '💰', '💵', '🏦', '💳', '📈', '💼', '🎉', '🏷️', '🐷',
  '🤝', '🎯', '🚀', '🏆', '❤️', '⭐', '🔒', '🧾',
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

export const DEFAULT_CATEGORIES: Category[] = [
  // ── Chi tiêu ──
  c('c_food', 'Ăn uống', 'Food & Drink', '🍜', '#f97316', 'expense', { isFood: true }),
  c('c_breakfast', 'Ăn sáng', 'Breakfast', '🥖', '#f97316', 'expense', { parentId: 'c_food' }),
  c('c_lunch', 'Ăn trưa', 'Lunch', '🍱', '#f97316', 'expense', { parentId: 'c_food' }),
  c('c_dinner', 'Ăn tối', 'Dinner', '🍲', '#f97316', 'expense', { parentId: 'c_food' }),
  c('c_snack', 'Ăn vặt', 'Snacks', '🍡', '#f97316', 'expense', { parentId: 'c_food' }),
  c('c_coffee', 'Cà phê & trà sữa', 'Coffee & Tea', '☕', '#f97316', 'expense', { parentId: 'c_food' }),
  c('c_grocery', 'Đi chợ / Siêu thị', 'Groceries', '🛒', '#f97316', 'expense', { parentId: 'c_food' }),
  c('c_dineout', 'Nhà hàng / Ăn ngoài', 'Dining out', '🍽️', '#f97316', 'expense', { parentId: 'c_food' }),
  c('c_delivery', 'Giao đồ ăn', 'Food delivery', '🛵', '#f97316', 'expense', { parentId: 'c_food' }),
  c('c_alcohol', 'Bia rượu', 'Drinks & alcohol', '🍺', '#f97316', 'expense', { parentId: 'c_food' }),

  c('c_transport', 'Di chuyển', 'Transport', '🚗', '#3b82f6', 'expense'),
  c('c_fuel', 'Xăng xe', 'Fuel', '⛽', '#3b82f6', 'expense', { parentId: 'c_transport' }),
  c('c_ride', 'Taxi / Grab', 'Taxi / Ride-hailing', '🚕', '#3b82f6', 'expense', { parentId: 'c_transport' }),
  c('c_parking', 'Gửi xe / Phí cầu đường', 'Parking & tolls', '🅿️', '#3b82f6', 'expense', { parentId: 'c_transport' }),
  c('c_bus', 'Xe buýt / Tàu', 'Public transport', '🚌', '#3b82f6', 'expense', { parentId: 'c_transport' }),
  c('c_repair', 'Sửa chữa / Bảo dưỡng', 'Maintenance', '🔧', '#3b82f6', 'expense', { parentId: 'c_transport' }),

  c('c_bills', 'Hóa đơn & nhà cửa', 'Bills & housing', '💡', '#eab308', 'expense'),
  c('c_rent', 'Tiền nhà', 'Rent', '🏠', '#eab308', 'expense', { parentId: 'c_bills' }),
  c('c_electric', 'Điện', 'Electricity', '💡', '#eab308', 'expense', { parentId: 'c_bills' }),
  c('c_water', 'Nước', 'Water', '💧', '#eab308', 'expense', { parentId: 'c_bills' }),
  c('c_internet', 'Internet & điện thoại', 'Internet & phone', '📶', '#eab308', 'expense', { parentId: 'c_bills' }),

  c('c_shopping', 'Mua sắm', 'Shopping', '🛍️', '#ec4899', 'expense'),
  c('c_clothes', 'Quần áo, giày dép', 'Clothes & shoes', '👕', '#ec4899', 'expense', { parentId: 'c_shopping' }),
  c('c_home', 'Đồ gia dụng', 'Home goods', '🏠', '#ec4899', 'expense', { parentId: 'c_shopping' }),
  c('c_tech', 'Điện tử', 'Electronics', '💻', '#ec4899', 'expense', { parentId: 'c_shopping' }),

  c('c_fun', 'Giải trí', 'Entertainment', '🎬', '#8b5cf6', 'expense'),
  c('c_movie', 'Phim, game, nhạc', 'Movies, games, music', '🎮', '#8b5cf6', 'expense', { parentId: 'c_fun' }),
  c('c_travel', 'Du lịch', 'Travel', '✈️', '#8b5cf6', 'expense', { parentId: 'c_fun' }),
  c('c_sport', 'Thể thao', 'Sports & gym', '🏋️', '#8b5cf6', 'expense', { parentId: 'c_fun' }),

  c('c_health', 'Sức khỏe', 'Health', '💊', '#ef4444', 'expense'),
  c('c_edu', 'Giáo dục', 'Education', '📚', '#06b6d4', 'expense'),
  c('c_family', 'Gia đình & con cái', 'Family & kids', '👨‍👩‍👧', '#14b8a6', 'expense'),
  c('c_gift', 'Quà tặng & từ thiện', 'Gifts & charity', '🎁', '#d946ef', 'expense'),
  c('c_beauty', 'Làm đẹp', 'Beauty', '💇', '#f472b6', 'expense'),
  c('c_pet', 'Thú cưng', 'Pets', '🐶', '#84cc16', 'expense'),
  c('c_other', 'Khác', 'Other', '📦', '#64748b', 'expense'),
  c('c_saving', 'Gửi tiết kiệm', 'Savings deposit', '🐷', '#10b981', 'expense', { excluded: true }),
  c('c_debt_out', 'Cho vay / Trả nợ', 'Lend / Repay', '🤝', '#64748b', 'expense', { excluded: true }),

  // ── Thu nhập ──
  c('c_salary', 'Lương', 'Salary', '💰', '#10b981', 'income'),
  c('c_bonus', 'Thưởng', 'Bonus', '🎉', '#f59e0b', 'income'),
  c('c_side', 'Làm thêm', 'Side income', '💼', '#3b82f6', 'income'),
  c('c_invest', 'Đầu tư', 'Investments', '📈', '#8b5cf6', 'income'),
  c('c_gift_in', 'Được tặng / Lì xì', 'Gifts received', '🧧', '#ef4444', 'income'),
  c('c_sell', 'Bán đồ', 'Sales', '🏷️', '#14b8a6', 'income'),
  c('c_other_in', 'Thu nhập khác', 'Other income', '✨', '#64748b', 'income'),
  c('c_saving_in', 'Rút tiết kiệm', 'Savings withdrawal', '🐷', '#10b981', 'income', { excluded: true }),
  c('c_debt_in', 'Đi vay / Thu nợ', 'Borrow / Collect', '🤝', '#64748b', 'income', { excluded: true }),
];

export const DEFAULT_WALLETS: Wallet[] = [
  { id: 'w_cash', name: 'Tiền mặt', icon: '💵', color: '#10b981', currency: 'VND', initial: 0 },
  { id: 'w_bank', name: 'Tài khoản ngân hàng', icon: '🏦', color: '#3b82f6', currency: 'VND', initial: 0 },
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
