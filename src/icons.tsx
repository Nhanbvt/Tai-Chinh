import { memo } from 'react';

/**
 * Bộ icon riêng cho app (lưới 24px, nét 1.6, đầu nét tròn).
 * Mỗi icon gồm nét viền + một mảng "tint" nhạt tạo chiều sâu (class="t").
 */
const I: Record<string, string> = {
  // ── Ăn uống ──
  food: `<path class="t" d="M3.8 11.8h16.4c0 4.4-3.6 8-8.2 8s-8.2-3.6-8.2-8z"/><path d="M3.8 11.8h16.4c0 4.4-3.6 8-8.2 8s-8.2-3.6-8.2-8z"/><path d="M15.2 3.6 11.4 10.4M18.4 5.2l-3 5.2M8.8 21h6.4"/>`,
  sunrise: `<path class="t" d="M7.6 16.5a4.4 4.4 0 0 1 8.8 0z"/><path d="M7.6 16.5a4.4 4.4 0 0 1 8.8 0M3.5 16.5h17M7.5 20h9M12 7.2v2M5.6 10.3l1.3 1.3M18.4 10.3l-1.3 1.3"/>`,
  bento: `<path class="t" d="M6.5 6.5H12v12H6.5a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z"/><rect x="3.5" y="6.5" width="17" height="12" rx="3"/><path d="M12 6.5v12M12 12.5h8.5"/>`,
  moon: `<path class="t" d="M19.2 14.6A7.6 7.6 0 0 1 9.4 4.8a7.6 7.6 0 1 0 9.8 9.8z"/><path d="M19.2 14.6A7.6 7.6 0 0 1 9.4 4.8a7.6 7.6 0 1 0 9.8 9.8z"/><path d="M17 3.5v3M15.5 5h3"/>`,
  cookie: `<circle class="t" cx="12" cy="12" r="8.6"/><path d="M20.4 12.6a8.6 8.6 0 1 1-9-9 3.2 3.2 0 0 0 4 4 2.6 2.6 0 0 0 3.2 3.2 2 2 0 0 0 1.8 1.8z"/><path d="M8.6 10h.01M10 15.2h.01M14.4 14.6h.01M12.4 11.8h.01"/>`,
  coffee: `<path class="t" d="M5 9.2h11v4.6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M5 9.2h11v4.6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.2h1.4a2.4 2.4 0 0 1 0 4.8H15.6M8.4 3.6c-.9 1 .9 1.9 0 3.2M12 3.6c-.9 1 .9 1.9 0 3.2"/>`,
  basket: `<path class="t" d="M3.5 10h17l-1.8 8.2a2 2 0 0 1-2 1.6H7.3a2 2 0 0 1-2-1.6z"/><path d="M3.5 10h17l-1.8 8.2a2 2 0 0 1-2 1.6H7.3a2 2 0 0 1-2-1.6zM8 10l3-5.6M16 10l-3-5.6M9.5 13.6v3M14.5 13.6v3"/>`,
  cutlery: `<path class="t" d="M16 3.6c-2 1.5-3 4-3 7h3z"/><path d="M6.4 3.6v5a2.6 2.6 0 0 0 5.2 0v-5M9 11v9.4M16 20.4V3.6c-2 1.5-3 4-3 7h3"/>`,
  scooter: `<rect class="t" x="3.4" y="7.6" width="7.2" height="5.2" rx="1.3"/><rect x="3.4" y="7.6" width="7.2" height="5.2" rx="1.3"/><circle cx="6.4" cy="17.2" r="2.4"/><circle cx="18" cy="17.2" r="2.4"/><path d="M8.8 17.2h6.8l-2.2-6.4H17M14.6 6.6H18"/>`,
  beer: `<path class="t" d="M5.6 8h9.6v10.6a1.6 1.6 0 0 1-1.6 1.6H7.2a1.6 1.6 0 0 1-1.6-1.6z"/><path d="M5.6 8h9.6v10.6a1.6 1.6 0 0 1-1.6 1.6H7.2a1.6 1.6 0 0 1-1.6-1.6zM15.2 10.4h2.2a2 2 0 0 1 2 2v2.4a2 2 0 0 1-2 2h-2.2M5.2 8a2.5 2.5 0 0 1 2.4-3.2 3 3 0 0 1 5.4-.4 2.5 2.5 0 0 1 2.4 3.6"/>`,

  // ── Di chuyển ──
  car: `<rect class="t" x="3.5" y="12.4" width="17" height="5.2" rx="1.6"/><path d="M5.4 12.4l1.8-4.6h9.6l1.8 4.6"/><rect x="3.5" y="12.4" width="17" height="5.2" rx="1.6"/><path d="M7.5 17.6v1.6M16.5 17.6v1.6M7 15h.01M17 15h.01"/>`,
  fuel: `<rect class="t" x="5" y="4" width="9" height="16" rx="1.8"/><rect x="5" y="4" width="9" height="16" rx="1.8"/><path d="M7.6 7.6h3.8v3.2H7.6zM3.5 20h12M14 9.2h2.2a1.8 1.8 0 0 1 1.8 1.8v5a1.5 1.5 0 0 0 3 0V9L18.4 6.6"/>`,
  pin: `<path class="t" d="M12 21s6.2-5.4 6.2-10.6a6.2 6.2 0 0 0-12.4 0C5.8 15.6 12 21 12 21z"/><path d="M12 21s6.2-5.4 6.2-10.6a6.2 6.2 0 0 0-12.4 0C5.8 15.6 12 21 12 21z"/><circle cx="12" cy="10.4" r="2.3"/>`,
  parking: `<rect class="t" x="4" y="4" width="16" height="16" rx="4"/><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 16.6V7.4h3.1a2.6 2.6 0 0 1 0 5.2H10"/>`,
  bus: `<path class="t" d="M4.5 11V7.2a3.2 3.2 0 0 1 3.2-3.2h8.6a3.2 3.2 0 0 1 3.2 3.2V11z"/><rect x="4.5" y="4" width="15" height="14" rx="3.2"/><path d="M4.5 11h15M8 20.5v-2.5M16 20.5v-2.5M8 14.6h.01M16 14.6h.01"/>`,
  wrench: `<path class="t" d="M14.8 4.4a4.6 4.6 0 0 0-4.2 6.2L4.4 16.8a2 2 0 0 0 2.8 2.8l6.2-6.2a4.6 4.6 0 0 0 6.2-4.2l-2.9 2.8-2.8-.7-.7-2.8z"/><path d="M14.8 4.4a4.6 4.6 0 0 0-4.2 6.2L4.4 16.8a2 2 0 0 0 2.8 2.8l6.2-6.2a4.6 4.6 0 0 0 6.2-4.2l-2.9 2.8-2.8-.7-.7-2.8z"/>`,

  // ── Nhà & hóa đơn ──
  receipt: `<path class="t" d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4zM9 8.5h6M9 12h6M9 15.5h3.5"/>`,
  home: `<path class="t" d="M5.5 9.6 12 4.4l6.5 5.2V20h-13z"/><path d="M3.5 11 12 4l8.5 7M5.5 9.6V20h13V9.6M10 20v-5h4v5"/>`,
  bolt: `<path class="t" d="M13.4 3.5 6 13.2h5.2l-.8 7.3 7.6-9.9h-5.2z"/><path d="M13.4 3.5 6 13.2h5.2l-.8 7.3 7.6-9.9h-5.2z"/>`,
  drop: `<path class="t" d="M12 3.6c3.6 4.2 6 7.2 6 10.2a6 6 0 0 1-12 0c0-3 2.4-6 6-10.2z"/><path d="M12 3.6c3.6 4.2 6 7.2 6 10.2a6 6 0 0 1-12 0c0-3 2.4-6 6-10.2zM9.4 14.6a2.8 2.8 0 0 0 2.3 2.4"/>`,
  wifi: `<circle class="t" cx="12" cy="19.4" r="1.7"/><path d="M3.4 9.6a12.2 12.2 0 0 1 17.2 0M6.4 12.8a8 8 0 0 1 11.2 0M9.3 16a4 4 0 0 1 5.4 0M12 19.4h.01"/>`,

  // ── Mua sắm & giải trí ──
  bag: `<path class="t" d="M5.5 8h13l1 12h-15z"/><path d="M5.5 8h13l1 12h-15zM9 10.6V7a3 3 0 0 1 6 0v3.6"/>`,
  shirt: `<path class="t" d="M8.6 4 4 6.6l2 4 2-1V20h8V9.6l2 1 2-4L15.4 4a3.4 3.4 0 0 1-6.8 0z"/><path d="M8.6 4 4 6.6l2 4 2-1V20h8V9.6l2 1 2-4L15.4 4a3.4 3.4 0 0 1-6.8 0z"/>`,
  sofa: `<rect class="t" x="3.5" y="11" width="17" height="6" rx="2"/><path d="M5 11V8.6A2.6 2.6 0 0 1 7.6 6h8.8A2.6 2.6 0 0 1 19 8.6V11"/><rect x="3.5" y="11" width="17" height="6" rx="2"/><path d="M6.6 17v2.2M17.4 17v2.2"/>`,
  laptop: `<rect class="t" x="5" y="5.5" width="14" height="10" rx="1.8"/><rect x="5" y="5.5" width="14" height="10" rx="1.8"/><path d="M3 18.6h18"/>`,
  ticket: `<path class="t" d="M3.5 8a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M3.5 8a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4zM14.5 7v1.6M14.5 11.2v1.6M14.5 15.4V17"/>`,
  game: `<rect class="t" x="3" y="7.4" width="18" height="9.4" rx="4.7"/><rect x="3" y="7.4" width="18" height="9.4" rx="4.7"/><path d="M8 10.6v3.2M6.4 12.2h3.2M15.6 11.2h.01M17.6 13.2h.01"/>`,
  plane: `<path class="t" d="M20.5 3.8 3.6 11l6.3 2.3 2.2 6.6z"/><path d="M20.5 3.8 3.6 11l6.3 2.3 2.2 6.6zM9.9 13.3l10.6-9.5"/>`,
  dumbbell: `<rect class="t" x="5" y="8" width="3" height="8" rx="1"/><rect class="t" x="16" y="8" width="3" height="8" rx="1"/><path d="M8 12h8M5 8h3v8H5zM16 8h3v8h-3zM3 10.4v3.2M21 10.4v3.2"/>`,

  // ── Cuộc sống ──
  heart: `<path class="t" d="M12 20.2S4.6 15.8 4.6 10a4.2 4.2 0 0 1 7.4-2.7A4.2 4.2 0 0 1 19.4 10c0 5.8-7.4 10.2-7.4 10.2z"/><path d="M12 20.2S4.6 15.8 4.6 10a4.2 4.2 0 0 1 7.4-2.7A4.2 4.2 0 0 1 19.4 10c0 5.8-7.4 10.2-7.4 10.2z"/>`,
  pulse: `<path class="t" d="M12 20.2S4.6 15.8 4.6 10a4.2 4.2 0 0 1 7.4-2.7A4.2 4.2 0 0 1 19.4 10c0 5.8-7.4 10.2-7.4 10.2z"/><path d="M12 20.2S4.6 15.8 4.6 10a4.2 4.2 0 0 1 7.4-2.7A4.2 4.2 0 0 1 19.4 10c0 5.8-7.4 10.2-7.4 10.2zM7.6 12.2h2.2l1.3-2.4 2.1 4.4 1.3-2H16.4"/>`,
  cap: `<path class="t" d="M12 5 2.6 9.4 12 13.8l9.4-4.4z"/><path d="M12 5 2.6 9.4 12 13.8l9.4-4.4zM6.6 11.7V16c0 1.5 2.5 3 5.4 3s5.4-1.5 5.4-3v-4.3M21.4 9.4V15"/>`,
  family: `<path class="t" d="M4 19.6v-1.4a4.6 4.6 0 0 1 4.6-4.6h1a4.6 4.6 0 0 1 4.6 4.6v1.4z"/><circle cx="9" cy="7.6" r="2.9"/><path d="M4 19.6v-1.4a4.6 4.6 0 0 1 4.6-4.6h1a4.6 4.6 0 0 1 4.6 4.6v1.4M15.8 19.6v-.8a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3v.8"/><circle cx="18" cy="11" r="2"/>`,
  gift: `<rect class="t" x="4.2" y="9.4" width="15.6" height="10.6" rx="1.8"/><rect x="4.2" y="9.4" width="15.6" height="10.6" rx="1.8"/><rect x="3" y="6.4" width="18" height="3.4" rx="1"/><path d="M12 6.4V20M12 6.4C10.6 3.4 7 3.4 7 5.2c0 1.2 2 1.2 5 1.2zm0 0c1.4-3 5-3 5-1.2 0 1.2-2 1.2-5 1.2z"/>`,
  mirror: `<circle class="t" cx="12" cy="9.6" r="5.6"/><circle cx="12" cy="9.6" r="5.6"/><path d="M12 15.2v6M9.4 21.2h5.2M9.6 8a2.8 2.8 0 0 1 2-1.6"/>`,
  paw: `<path class="t" d="M12 20.4c-3 0-5-1.6-5-3.6 0-2.4 2.5-4.4 5-4.4s5 2 5 4.4c0 2-2 3.6-5 3.6z"/><path d="M12 20.4c-3 0-5-1.6-5-3.6 0-2.4 2.5-4.4 5-4.4s5 2 5 4.4c0 2-2 3.6-5 3.6z"/><circle cx="5.8" cy="10.2" r="1.6"/><circle cx="9.6" cy="6.4" r="1.6"/><circle cx="14.4" cy="6.4" r="1.6"/><circle cx="18.2" cy="10.2" r="1.6"/>`,
  box: `<path class="t" d="M4 8l8 4.5L20 8l-8-4.5z"/><path d="M4 8l8-4.5L20 8v8.5L12 21l-8-4.5zM4 8l8 4.5L20 8M12 12.5V21"/>`,
  piggy: `<path class="t" d="M5.4 12.4c0-2.8 2.6-5 5.8-5h3c2.4 0 4.4 1.3 5.2 3.2l1.4.6v3l-1.6.7c-.5 1.2-1.4 2.1-2.5 2.7V20h-3v-1.4h-4V20h-3v-2.3c-1.4-1.1-2.3-3-2.3-5.3z"/><path d="M5.4 12.4c0-2.8 2.6-5 5.8-5h3c2.4 0 4.4 1.3 5.2 3.2l1.4.6v3l-1.6.7c-.5 1.2-1.4 2.1-2.5 2.7V20h-3v-1.4h-4V20h-3v-2.3c-1.4-1.1-2.3-3-2.3-5.3zM15.8 11.4h.01M10.6 7.4V5.6"/>`,
  ledger: `<rect class="t" x="5" y="3.5" width="14" height="17" rx="2"/><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.6 8h6.8M8.6 11.6h6.8M8.6 15.2h4"/>`,

  // ── Thu nhập ──
  wallet: `<path d="M4.2 8V6.6A2.4 2.4 0 0 1 6.6 4.2H17.6v3.6"/><rect class="t" x="3.6" y="7.6" width="16.8" height="12.2" rx="2.6"/><rect x="3.6" y="7.6" width="16.8" height="12.2" rx="2.6"/><path d="M16.3 13.7h.01"/>`,
  medal: `<circle class="t" cx="12" cy="9.4" r="5.2"/><circle cx="12" cy="9.4" r="5.2"/><path d="M8.8 13.8 7.4 20.6 12 18.2l4.6 2.4-1.4-6.8M12 7.2v4.4"/>`,
  briefcase: `<rect class="t" x="3.5" y="7.6" width="17" height="12" rx="2.2"/><rect x="3.5" y="7.6" width="17" height="12" rx="2.2"/><path d="M9 7.6V6a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 6v1.6M3.5 12.8h17M12 12.8v1.6"/>`,
  growth: `<path class="t" d="M5.4 15.6l4-4 3 3L19 7.6V19.6H5.4z"/><path d="M4 19.6h16M5.4 15.6l4-4 3 3L19 7.6M14.6 7.6H19V12"/>`,
  envelope: `<rect class="t" x="4" y="6" width="16" height="12" rx="2.2"/><rect x="4" y="6" width="16" height="12" rx="2.2"/><path d="M4.6 7.6 12 13l7.4-5.4"/>`,
  tag: `<path class="t" d="M3.6 12.2V5.6a2 2 0 0 1 2-2h6.6l8.2 8.2a2 2 0 0 1 0 2.8l-5.8 5.8a2 2 0 0 1-2.8 0z"/><path d="M3.6 12.2V5.6a2 2 0 0 1 2-2h6.6l8.2 8.2a2 2 0 0 1 0 2.8l-5.8 5.8a2 2 0 0 1-2.8 0zM8.4 8.4h.01"/>`,
  sparkle: `<path class="t" d="M12 3.5c.6 4.6 2.4 6.4 8 8.5-5.6 2.1-7.4 3.9-8 8.5-.6-4.6-2.4-6.4-8-8.5 5.6-2.1 7.4-3.9 8-8.5z"/><path d="M12 3.5c.6 4.6 2.4 6.4 8 8.5-5.6 2.1-7.4 3.9-8 8.5-.6-4.6-2.4-6.4-8-8.5 5.6-2.1 7.4-3.9 8-8.5z"/>`,
  gem: `<path class="t" d="M6.6 4h10.8l3.1 5H3.5z"/><path d="M6.6 4h10.8l3.1 5L12 20.4 3.5 9zM3.5 9h17M9.6 4 8.2 9 12 20.4 15.8 9 14.4 4"/>`,

  // ── Ví ──
  cash: `<rect class="t" x="3" y="6.4" width="18" height="11.2" rx="2.2"/><rect x="3" y="6.4" width="18" height="11.2" rx="2.2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.4 12h.01M17.6 12h.01"/>`,
  bank: `<path class="t" d="M3.6 9.6 12 4l8.4 5.6z"/><path d="M3.6 9.6 12 4l8.4 5.6zM5.6 9.6h12.8M7 12.4v4.8M12 12.4v4.8M17 12.4v4.8M4 20h16"/>`,
  card: `<rect class="t" x="3" y="5.6" width="18" height="13" rx="2.4"/><rect x="3" y="5.6" width="18" height="13" rx="2.4"/><path d="M3 10.2h18M6.6 15h3.2"/>`,
  phone: `<rect class="t" x="7" y="3" width="10" height="18" rx="2.6"/><rect x="7" y="3" width="10" height="18" rx="2.6"/><path d="M10.6 17.6h2.8"/>`,
  coins: `<path class="t" d="M4 8.6c0-1.7 2.7-3 6-3s6 1.3 6 3-2.7 3-6 3-6-1.3-6-3z"/><path d="M4 8.6c0-1.7 2.7-3 6-3s6 1.3 6 3-2.7 3-6 3-6-1.3-6-3zM4 8.6v3.5c0 1.7 2.7 3 6 3M4 12.1v3.5c0 1.7 2.7 3 6 3M16 10.6c2.3.3 4 1.2 4 2.5v3.5c0 1.5-2.1 2.6-4.8 2.9"/>`,

  // ── Điều hướng & thao tác ──
  dashboard: `<rect class="t" x="4" y="4" width="7" height="7" rx="2"/><rect class="t" x="13" y="13" width="7" height="7" rx="2"/><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>`,
  list: `<path d="M9.4 6.6H20M9.4 12H20M9.4 17.4H20M4.6 6.6h.01M4.6 12h.01M4.6 17.4h.01"/>`,
  chart: `<rect class="t" x="10.3" y="6" width="3.6" height="14" rx="1"/><rect x="4" y="12" width="3.6" height="8" rx="1"/><rect x="10.3" y="6" width="3.6" height="14" rx="1"/><rect x="16.6" y="9" width="3.6" height="11" rx="1"/>`,
  target: `<circle class="t" cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r=".9"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  close: `<path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6"/>`,
  back: `<path d="M14.4 5.6 8 12l6.4 6.4"/>`,
  next: `<path d="M9.6 5.6 16 12l-6.4 6.4"/>`,
  down: `<path d="M5.6 9.6 12 16l6.4-6.4"/>`,
  sliders: `<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle class="t" cx="15" cy="7" r="2.4"/><circle cx="15" cy="7" r="2.4"/><circle class="t" cx="9" cy="17" r="2.4"/><circle cx="9" cy="17" r="2.4"/>`,
  eye: `<path class="t" d="M3 12s3.4-6.2 9-6.2S21 12 21 12s-3.4 6.2-9 6.2S3 12 3 12z"/><path d="M3 12s3.4-6.2 9-6.2S21 12 21 12s-3.4 6.2-9 6.2S3 12 3 12z"/><circle cx="12" cy="12" r="2.6"/>`,
  eyeoff: `<path d="M9.8 6.2A9 9 0 0 1 12 5.8c5.6 0 9 6.2 9 6.2a15 15 0 0 1-2.6 3.4M6.4 8.1C4.2 9.8 3 12 3 12s3.4 6.2 9 6.2c1.6 0 3-.5 4.2-1.2M4 4l16 16M10.2 10.3a2.6 2.6 0 0 0 3.5 3.5"/>`,
  lock: `<rect class="t" x="5" y="10.6" width="14" height="9.6" rx="2.4"/><rect x="5" y="10.6" width="14" height="9.6" rx="2.4"/><path d="M8.4 10.6V8.2a3.6 3.6 0 0 1 7.2 0v2.4M12 14.4v2"/>`,
  search: `<circle class="t" cx="10.8" cy="10.8" r="6.2"/><circle cx="10.8" cy="10.8" r="6.2"/><path d="M15.4 15.4 20 20"/>`,
  bell: `<path class="t" d="M6 16.6V11a6 6 0 0 1 12 0v5.6l1.6 2H4.4z"/><path d="M6 16.6V11a6 6 0 0 1 12 0v5.6l1.6 2H4.4zM10 21.2a2.1 2.1 0 0 0 4 0"/>`,
  repeat: `<path d="M4.6 11V9.6a3 3 0 0 1 3-3h10.8M15.6 3.6l3 3-3 3M19.4 13v1.4a3 3 0 0 1-3 3H5.6M8.4 20.4l-3-3 3-3"/>`,
  calendar: `<path class="t" d="M4 10h16V8.2A2.4 2.4 0 0 0 17.6 5.8H6.4A2.4 2.4 0 0 0 4 8.2z"/><rect x="4" y="5.6" width="16" height="14.6" rx="2.4"/><path d="M4 10h16M8.4 3.4v4M15.6 3.4v4"/>`,
  swap: `<path d="M5 8h13.4l-3.2-3.2M19 16H5.6l3.2 3.2"/>`,
  check: `<path d="M5 12.6l4.5 4.5L19 7.6"/>`,
  trash: `<path class="t" d="M7 7l.8 12.6h8.4L17 7z"/><path d="M5 7h14M9.6 7V4.6h4.8V7M7 7l.8 12.6h8.4L17 7M10.2 11v5M13.8 11v5"/>`,
  edit: `<path class="t" d="M4.2 19.8 5 16 16.4 4.6a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19z"/><path d="M4.2 19.8 5 16 16.4 4.6a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19z"/>`,
  download: `<path d="M12 4v11M7.4 11l4.6 4.6 4.6-4.6M5 19.6h14"/>`,
  upload: `<path d="M12 15.6V4.4M7.4 9 12 4.4 16.6 9M5 19.6h14"/>`,
  flask: `<path class="t" d="M7.4 14.4 5.5 17.8a1.8 1.8 0 0 0 1.6 2.7h9.8a1.8 1.8 0 0 0 1.6-2.7l-1.9-3.4z"/><path d="M9.4 3.6h5.2M10.4 3.6v5.8L5.5 17.8a1.8 1.8 0 0 0 1.6 2.7h9.8a1.8 1.8 0 0 0 1.6-2.7L13.6 9.4V3.6M7.4 14.4h9.2"/>`,
  bulb: `<path class="t" d="M12 3.6a6 6 0 0 0-3.4 10.9c.6.5.9 1.1.9 1.8V17h5v-.7c0-.7.3-1.3.9-1.8A6 6 0 0 0 12 3.6z"/><path d="M12 3.6a6 6 0 0 0-3.4 10.9c.6.5.9 1.1.9 1.8V17h5v-.7c0-.7.3-1.3.9-1.8A6 6 0 0 0 12 3.6zM9.8 20.4h4.4"/>`,
  alert: `<path class="t" d="M12 4 3.2 19.4h17.6z"/><path d="M12 4 3.2 19.4h17.6zM12 10v4.4M12 17h.01"/>`,
  shield: `<path class="t" d="M12 3.6 5 6.4v5.4c0 4.3 2.8 7.3 7 8.7 4.2-1.4 7-4.4 7-8.7V6.4z"/><path d="M12 3.6 5 6.4v5.4c0 4.3 2.8 7.3 7 8.7 4.2-1.4 7-4.4 7-8.7V6.4zM9 12l2.2 2.2L15.2 10"/>`,
  archive: `<rect class="t" x="3.6" y="4" width="16.8" height="4.6" rx="1.4"/><rect x="3.6" y="4" width="16.8" height="4.6" rx="1.4"/><path d="M5 8.6V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8.6M10 12.6h4"/>`,
  arrowin: `<path d="M7 7l10 10M17 9v8H9"/>`,
  arrowout: `<path d="M17 17 7 7M9 7h8v8"/>`,
  globe: `<circle class="t" cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c2.4 2.4 3.4 5.4 3.4 8.6s-1 6.2-3.4 8.6c-2.4-2.4-3.4-5.4-3.4-8.6s1-6.2 3.4-8.6z"/>`,
};

export const ICON_NAMES = Object.keys(I);
export const hasIcon = (n?: string): n is string => !!n && n in I;

/** Nhóm icon hiển thị trong bộ chọn */
export const ICON_GROUPS: { key: string; names: string[] }[] = [
  { key: 'icon_g_food', names: ['food', 'sunrise', 'bento', 'moon', 'cookie', 'coffee', 'basket', 'cutlery', 'scooter', 'beer'] },
  { key: 'icon_g_move', names: ['car', 'fuel', 'pin', 'parking', 'bus', 'wrench', 'plane'] },
  { key: 'icon_g_home', names: ['home', 'receipt', 'bolt', 'drop', 'wifi', 'sofa', 'laptop', 'phone'] },
  { key: 'icon_g_life', names: ['bag', 'shirt', 'ticket', 'game', 'dumbbell', 'pulse', 'cap', 'family', 'gift', 'mirror', 'paw', 'heart', 'gem', 'box'] },
  { key: 'icon_g_money', names: ['wallet', 'cash', 'bank', 'card', 'coins', 'piggy', 'ledger', 'medal', 'briefcase', 'growth', 'envelope', 'tag', 'sparkle', 'target'] },
];

/** Chuyển emoji cũ (dữ liệu bản trước) sang icon mới */
export const EMOJI_MAP: Record<string, string> = {
  '🍜': 'food', '🍚': 'food', '🥖': 'sunrise', '🍱': 'bento', '🍲': 'moon', '🍡': 'cookie', '☕': 'coffee', '🧋': 'coffee',
  '🍺': 'beer', '🍕': 'food', '🍔': 'food', '🥗': 'food', '🍰': 'cookie', '🛒': 'basket', '🛵': 'scooter', '🍽️': 'cutlery',
  '🚗': 'car', '⛽': 'fuel', '🚌': 'bus', '🚕': 'pin', '✈️': 'plane', '🏍️': 'scooter', '🅿️': 'parking', '💡': 'bolt',
  '💧': 'drop', '📶': 'wifi', '📱': 'phone', '🏠': 'home', '🔑': 'home', '🛍️': 'bag', '👕': 'shirt', '👟': 'shirt',
  '💻': 'laptop', '🎬': 'ticket', '🎮': 'game', '🎤': 'ticket', '🏖️': 'plane', '🏋️': 'dumbbell', '⚽': 'dumbbell',
  '💊': 'pulse', '🏥': 'pulse', '🦷': 'pulse', '📚': 'cap', '🎓': 'cap', '👨‍👩‍👧': 'family', '🍼': 'family', '🎁': 'gift',
  '🧧': 'envelope', '💇': 'mirror', '💅': 'mirror', '🐶': 'paw', '🐱': 'paw', '🌱': 'box', '🔧': 'wrench', '📦': 'box',
  '💰': 'wallet', '💵': 'cash', '🏦': 'bank', '💳': 'card', '📈': 'growth', '💼': 'briefcase', '🎉': 'medal', '🏷️': 'tag',
  '🐷': 'piggy', '🤝': 'ledger', '🎯': 'target', '🚀': 'target', '🏆': 'medal', '❤️': 'heart', '⭐': 'sparkle',
  '🔒': 'lock', '🧾': 'receipt', '✨': 'sparkle',
};

export const Icon = memo(function Icon({
  name,
  size = 22,
  className,
  title,
}: {
  name: string;
  size?: number;
  className?: string;
  title?: string;
}) {
  if (!hasIcon(name)) {
    // dữ liệu cũ (emoji) hoặc giá trị lạ: hiển thị chữ để không mất thông tin
    return (
      <span className={className} style={{ fontSize: size * 0.85, lineHeight: 1 }} aria-hidden={title ? undefined : true}>
        {name}
      </span>
    );
  }
  return (
    <svg
      className={'ic' + (className ? ' ' + className : '')}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      dangerouslySetInnerHTML={{ __html: I[name] }}
    />
  );
});

/** Logo: đồng tiền cổ (lỗ vuông) */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E6CB8B" />
          <stop offset="1" stopColor="#A9812F" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="14" fill="url(#lg-gold)" />
      <circle cx="16" cy="16" r="11.2" fill="none" stroke="#2B2D33" strokeOpacity=".28" strokeWidth="1" />
      <rect x="11.6" y="11.6" width="8.8" height="8.8" rx="1.4" fill="#26282D" />
    </svg>
  );
}
