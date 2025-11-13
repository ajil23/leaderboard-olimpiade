// import fs from 'fs/promises';
// import path from 'path';
// import dayjs from 'dayjs';
// import { DataFetcher } from '~/helpers/data-fetcher';
// import type { PositionData } from '~/helpers/data-fetcher';

// interface SummaryData {
//   name: string;
//   placement: number;
//   gain: number;
//   drawdown: number;
//   drawdownFloating: number;
//   profit: number;           // NET profit
//   winRate: string | null;
//   fileName: string;
//   // new fields for over-lot checks:
//   maxSingleLot: number;     // lot terbesar dari satu posisi
//   maxLayerVolume: number;   // akumulasi lot layering dalam window waktu
// }

// const isCryptoSymbol = (symbol: string): boolean => {
//   const cryptoList = ['BTC', 'ETH', 'DOGE', 'XRP', 'SOL', 'ADA', 'USDT', 'LTC', 'BCH'];
//   return cryptoList.some(c => (symbol ?? '').toUpperCase().includes(c));
// };

// // ------- Helpers angka & net profit -------
// const toNum = (v: any): number => {
//   if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
//   if (v == null) return 0;
//   const s = String(v).replace(/[^\d.-]/g, '');
//   const n = parseFloat(s);
//   return Number.isFinite(n) ? n : 0;
// };

// // net per trade (profit + commission + swap)
// const netOf = (t: any): number =>
//   toNum(t?.profit ?? 0) + toNum(t?.commission ?? 0) + toNum(t?.swap ?? 0);

// const sumNetProfit = (items: PositionData[]): number =>
//   items.reduce((s, t) => s + netOf(t), 0);

// // ------- Time parsing for layering -------
// const getMs = (t: any): number => {
//   if (typeof t?.time === 'number' && Number.isFinite(t.time)) {
//     return t.time > 1e12 ? t.time : t.time * 1000;
//   }
//   if (t?.time_formatted) {
//     const d = dayjs(t.time_formatted, 'DD/MM/YYYY HH:mm:ss');
//     if (d.isValid()) return d.valueOf();
//   }
//   return 0;
// };

// // ------- Lot metrics (single & layering window) -------
// function calcLotMetrics(history: PositionData[]) {
//   let maxSingleLot = 0;
//   let maxLayerVolume = 0;

//   const items = (history || [])
//     .map(h => ({
//       symbol: (h as any)?.symbol ?? '',
//       type: (h as any)?.type ?? '',
//       volume: toNum((h as any)?.volume ?? (h as any)?.lots ?? 0),
//       ts: getMs(h),
//     }))
//     .filter(x => x.volume > 0)
//     .sort((a, b) => a.ts - b.ts);

//   for (const x of items) {
//     if (x.volume > maxSingleLot) maxSingleLot = x.volume;
//   }

//   // Group layering: same symbol+type, consecutive within 60s
//   const WINDOW_MS = 60 * 1000;
//   let i = 0;
//   while (i < items.length) {
//     const start = items[i];
//     let sum = start.volume;
//     let j = i + 1;
//     while (
//       j < items.length &&
//       items[j].symbol === start.symbol &&
//       items[j].type === start.type &&
//       items[j].ts - items[j - 1].ts <= WINDOW_MS
//     ) {
//       sum += items[j].volume;
//       j++;
//     }
//     if (sum > maxLayerVolume) maxLayerVolume = sum;
//     i = j;
//   }

//   return { maxSingleLot, maxLayerVolume };
// }

// // ------- Drawdown (pakai net profit) -------
// function calculateMaxDrawdown(history: PositionData[], startingBalance: number): number {
//   let balance = startingBalance;
//   let peak = startingBalance;
//   let maxDrawdown = 0;

//   for (const h of history) {
//     balance += netOf(h);
//     if (balance > peak) peak = balance;
//     const dd = peak - balance;
//     if (dd > maxDrawdown) maxDrawdown = dd;
//   }
//   return peak > 0 ? Number(((maxDrawdown / peak) * 100).toFixed(2)) : 0;
// }

// function calculateDrawdownFloating(balance: number, equity: number): number {
//   if (balance <= 0) return 0;
//   const dd = ((balance - equity) / balance) * 100;
//   return Math.max(0, Number(dd.toFixed(2)));
// }

// export default defineEventHandler(async (event): Promise<SummaryData[]> => {
//   const query = getQuery(event);
//   const folder = query?.batch ? `history/${query.batch}` : 'database';
//   const batch = (query?.batch as string | null) || null;
//   const skipFilterCrypto = batch === '05_2025' || batch === '06_2025';
//   const databaseDir = path.join(process.cwd(), folder);

//   try {
//     const allFiles = await fs.readdir(databaseDir);

//     const datas = await Promise.all(
//       allFiles.map(async (file) => {
//         const filePath = path.join(folder, file);
//         const fileNameWoExtension = path.basename(file, path.extname(file));
//         const dataFetcher = new DataFetcher(filePath);

//         const name: string = dataFetcher.fetchByPropertyName('Name:') || '-';
//         const history: PositionData[] = dataFetcher.fetchDataPosition() || [];
//         const hasCrypto = !skipFilterCrypto && history.some(h => isCryptoSymbol((h as any)?.symbol ?? ''));

//         // ----- deposit/withdraw NET -----
//         const totalDeposit =
//           toNum((dataFetcher as any).getTotalDeposit?.() ?? (dataFetcher as any).getDeposit?.() ?? dataFetcher.getDeposit?.() ?? 0);
//         const totalWithdraw =
//           toNum((dataFetcher as any).getTotalWithdraw?.() ?? (dataFetcher as any).getWithdraw?.() ?? 0);
//         let netDeposit = Math.max(0, totalDeposit - totalWithdraw);

//         // fallback MT4: jika deposit tidak tersedia, hitung dari Balance - total net profit
//         if (netDeposit <= 0) {
//           const balanceStr = String(dataFetcher.fetchByPropertyName('Balance:') || '0');
//           const balanceNum = toNum(balanceStr);
//           const totalNetProfitFallback = sumNetProfit(history);
//           netDeposit = Math.max(0, balanceNum - totalNetProfitFallback);
//         }

//         const equity =
//           typeof (dataFetcher as any).getEquity === 'function'
//             ? toNum((dataFetcher as any).getEquity())
//             : netDeposit;

//         // ----- lot metrics -----
//         const { maxSingleLot, maxLayerVolume } = calcLotMetrics(history);

//         // ----- output vars -----
//         let gain = 0;
//         let drawdown = 0;
//         let drawdownFloating = 0;
//         let profit = 0; // NET profit
//         let winRate: string | null = null;

//         if (hasCrypto) {
//           const filtered = history.filter((h: any) => !isCryptoSymbol(h?.symbol ?? ''));

//           if (filtered.length === 0 || netDeposit <= 0) {
//             gain = 0;
//             drawdown = 0;
//             drawdownFloating = 0;
//             profit = 0;
//             winRate = null;
//           } else {
//             // NET profit
//             profit = sumNetProfit(filtered);

//             // Gain dengan NET deposit
//             gain = Number(((profit / netDeposit) * 100).toFixed(2));

//             // DD (net)
//             drawdown = calculateMaxDrawdown(filtered, netDeposit);

//             const balance = netDeposit + profit;
//             drawdownFloating = calculateDrawdownFloating(balance, equity);

//             const won = filtered.filter(t => (t as any).type && toNum((t as any).profit ?? 0) > 0).length;
//             const lost = filtered.filter(t => (t as any).type && toNum((t as any).profit ?? 0) < 0).length;
//             const total = won + lost;
//             winRate = total > 0 ? `${((won / total) * 100).toFixed(1)} %` : null;
//           }
//         } else {
//           // Non-crypto
//           // NET profit prioritas dari (gross + totalSwap + totalCommission), fallback per-trade net
//           const grossProfitMaybe = (dataFetcher as any).getTotalProfit?.();
//           const totalSwapMaybe = (dataFetcher as any).getTotalSwap?.();
//           const totalCommissionMaybe = (dataFetcher as any).getTotalCommission?.();

//           let netProfitNum: number;

//           if (
//             typeof grossProfitMaybe === 'number' &&
//             typeof totalSwapMaybe === 'number' &&
//             typeof totalCommissionMaybe === 'number'
//           ) {
//             netProfitNum = toNum(grossProfitMaybe) + toNum(totalSwapMaybe) + toNum(totalCommissionMaybe);
//           } else {
//             netProfitNum = sumNetProfit(history);
//           }

//           profit = netProfitNum;
//           gain = netDeposit > 0 ? Number(((profit / netDeposit) * 100).toFixed(2)) : 0;

//           drawdown = calculateMaxDrawdown(history, netDeposit);

//           const balance = netDeposit + profit;
//           drawdownFloating = calculateDrawdownFloating(balance, equity);

//           if (typeof (dataFetcher as any).getWinrate === 'function') {
//             const wr = (dataFetcher as any).getWinrate();
//             winRate = Number.isFinite(wr) ? `${Number(wr).toFixed(1)} %` : null;
//           } else {
//             const won = history.filter(t => (t as any).type && toNum((t as any).profit ?? 0) > 0).length;
//             const lost = history.filter(t => (t as any).type && toNum((t as any).profit ?? 0) < 0).length;
//             const total = won + lost;
//             winRate = total > 0 ? `${((won / total) * 100).toFixed(1)} %` : null;
//           }
//         }

//         return {
//           name,
//           placement: 1,
//           gain,
//           drawdown,
//           drawdownFloating,
//           profit,
//           winRate,
//           fileName: fileNameWoExtension,
//           maxSingleLot: Number(maxSingleLot.toFixed(3)),
//           maxLayerVolume: Number(maxLayerVolume.toFixed(3)),
//         };
//       })
//     );

//     // sort: gain desc, dd asc (jika gain sama), profit desc
//     datas.sort((a, b) => {
//       if (b.gain === a.gain) {
//         if (a.drawdown === b.drawdown) return b.profit - a.profit;
//         return a.drawdown - b.drawdown;
//       }
//       return b.gain - a.gain;
//     });

//     datas.forEach((d, i) => (d.placement = i + 1));
//     return datas;
//   } catch (err) {
//     console.error('Error reading leaderboard data:', err);
//     return [];
//   }
// });

import fs from 'fs/promises';
import path from 'path';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { defineEventHandler, getQuery } from 'h3';
import { DataFetcher } from '~/helpers/data-fetcher';
import type { PositionData } from '~/helpers/data-fetcher';

dayjs.extend(customParseFormat);

interface SummaryData {
  name: string;
  placement: number;
  gain: number;
  drawdown: number;
  drawdownFloating: number;
  profit: number;            // NET: profit + commission + swap
  winRate: string | null;
  fileName: string;

  // Over-lot / layering metrics:
  maxSingleLot: number;         // lot terbesar posisi tunggal
  maxConcurrentLot: number;     // puncak total lot aktif bersamaan (global)
  maxConcurrentPositions: number; // puncak jumlah posisi aktif bersamaan (global)
  maxConcurrentAt?: string;     // timestamp ketika puncak terjadi (DD/MM/YYYY HH:mm:ss)
}

const isCryptoSymbol = (symbol: string): boolean => {
  const s = (symbol ?? '').toUpperCase();
  return ['BTC', 'ETH', 'DOGE', 'XRP', 'SOL', 'ADA', 'USDT', 'LTC', 'BCH'].some(c => s.includes(c));
};

// ---------- helpers angka/teks ----------
const cleanTxt = (s: any): string =>
  String(s ?? '')
    .replace(/\u00A0/g, ' ')   // nbsp -> spasi
    .replace(/[–—]/g, '-')     // en/em dash -> hyphen
    .replace(/\s+/g, ' ')
    .trim();

const toNum = (v: any): number => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (v == null) return 0;
  const n = parseFloat(String(v).replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

// per trade NET
const netOf = (t: any): number =>
  toNum(t?.profit ?? 0) + toNum(t?.commission ?? 0) + toNum(t?.swap ?? 0);

const sumNetProfit = (rows: PositionData[]): number =>
  rows.reduce((s, r) => s + netOf(r), 0);

// ---------- parsing waktu (MT4/MT5) ----------
const parseAnyDate = (raw: any): number | null => {
  const txt = cleanTxt(raw);
  if (!txt) return null;

  // Pola umum MT4/MT5 (ketat)
  const formats = [
    'DD/MM/YYYY HH:mm:ss', 'DD/MM/YYYY HH:mm',
    'D/M/YYYY H:mm:ss', 'D/M/YYYY H:mm',
    'YYYY.MM.DD HH:mm:ss', 'YYYY.MM.DD HH:mm',
    'YYYY-M-D H:mm:ss', 'YYYY-M-D H:mm',
    'YYYY-MM-DD HH:mm:ss', 'YYYY-MM-DD HH:mm',
  ];
  for (const f of formats) {
    const d = dayjs(txt, f, true);
    if (d.isValid()) return d.valueOf();
  }

  // fallback longgar (terakhir, bila format aneh)
  const auto = dayjs(txt);
  return auto.isValid() ? auto.valueOf() : null;
};

// MT4: time/time_formatted = open, time2/time2_formatted = close
const getOpenMs = (t: any): number => {
  // 1) Utamakan MT4 field
  const ms1 = parseAnyDate(t?.time_formatted ?? t?.time);
  if (ms1) return ms1;

  // 2) Kandidat lain (MT5/variasi)
  const cands = [
    t?.open_time, t?.openTime, t?.time_open, t?.timeOpen,
    t?.open_time_formatted, t?.openTimeFormatted, t?.['Open Time']
  ];
  for (const c of cands) {
    if (!c) continue;
    if (typeof c === 'number' && Number.isFinite(c)) return c > 1e12 ? c : c * 1000;
    const ms = parseAnyDate(c);
    if (ms) return ms;
  }
  return 0; // invalid → skip posisi
};

const isOpenMarker = (txt: string): boolean =>
  !txt || txt === '-' || txt === '---' || txt === '–' || txt === '—' || /^sedang running$/i.test(txt);

const getCloseMs = (t: any): number | null => {
  const raws = [
    t?.time2_formatted, t?.time2,
    t?.close_time_formatted, t?.closeTimeFormatted,
    t?.close_time, t?.closeTime, t?.['Close Time']
  ];

  for (const raw of raws) {
    if (raw == null) continue;
    const txt = cleanTxt(raw);
    if (isOpenMarker(txt)) return null; // masih terbuka

    if (typeof raw === 'number' && Number.isFinite(raw)) {
      return raw > 1e12 ? raw : raw * 1000;
    }
    const ms = parseAnyDate(txt);
    if (ms) return ms;
  }
  return null; // gagal parse → treat masih terbuka
};

// ticket/order id
const getPositionKey = (h: any): string =>
  String(h?.position ?? h?.position_id ?? h?.ticket ?? h?.order ?? h?.dealId ?? h?.id ?? '');

// lot
const getVol = (h: any): number =>
  toNum(h?.volume ?? h?.lots ?? h?.size ?? h?.Size ?? h?.Volume ?? 0);

// ---------- lot metrics (overlap global, lintas simbol/type) ----------
function calcConcurrent(history: PositionData[]) {
  let maxSingleLot = 0;
  let maxConcurrentLot = 0;
  let maxConcurrentPositions = 0;
  let atTsForMax = 0;

  type Pos = { volume: number; openMs: number; closeMs: number | null; };
  const posMap = new Map<string, Pos>();

  // Gabung baris per ticket → satu entitas posisi
  for (const raw of (history || []) as any[]) {
    const vol = getVol(raw);
    const openMs = getOpenMs(raw);
    const closeMs = getCloseMs(raw);
    if (vol <= 0 || openMs === 0) continue;

    const key = getPositionKey(raw) || `${openMs}|${vol}|${Math.random()}`;
    const prev = posMap.get(key);
    if (!prev) {
      posMap.set(key, { volume: vol, openMs, closeMs });
    } else {
      prev.volume = Math.max(prev.volume, vol);          // jaga-jaga jika tampilan berubah
      prev.openMs = Math.min(prev.openMs, openMs);       // earliest open
      // close: jika salah satu null → tetap null (masih terbuka)
      prev.closeMs = (prev.closeMs == null || closeMs == null) ? null : Math.max(prev.closeMs, closeMs);
    }
  }

  const positions = Array.from(posMap.values());
  for (const p of positions) if (p.volume > maxSingleLot) maxSingleLot = p.volume;

  // Sweep-line (CLOSE didahulukan bila timestamp sama)
  interface Event { t: number; dLot: number; dPos: number; kind: -1 | 1 } // -1=close, 1=open
  const evts: Event[] = [];
  for (const p of positions) {
    // validasi interval: jika close <= open, geser close = open + 1 ms
    let cMs = p.closeMs;
    if (cMs != null && cMs <= p.openMs) cMs = p.openMs + 1;

    evts.push({ t: p.openMs, dLot: +p.volume, dPos: +1, kind: 1 });
    if (cMs != null) {
      evts.push({ t: cMs, dLot: -p.volume, dPos: -1, kind: -1 });
    }
  }

  evts.sort((a, b) => (a.t - b.t) || (a.kind - b.kind)); // close (-1) dulu

  let curLot = 0;
  let curPos = 0;
  for (const e of evts) {
    curLot += e.dLot;
    curPos += e.dPos;

    // simpan puncak (prioritas lot; jika sama, pilih yang posisinya lebih banyak)
    if (curLot > maxConcurrentLot || (curLot === maxConcurrentLot && curPos > maxConcurrentPositions)) {
      maxConcurrentLot = curLot;
      maxConcurrentPositions = curPos;
      atTsForMax = e.t;
    }

    if (curLot < 0) curLot = 0;
    if (curPos < 0) curPos = 0;
  }

  return {
    maxSingleLot: Number(maxSingleLot.toFixed(3)),
    maxConcurrentLot: Number(maxConcurrentLot.toFixed(3)),
    maxConcurrentPositions,
    maxConcurrentAt: atTsForMax ? dayjs(atTsForMax).format('DD/MM/YYYY HH:mm:ss') : undefined,
  };
}

// ---------- drawdown ----------
function calculateMaxDrawdown(history: PositionData[], startingBalance: number): number {
  let balance = startingBalance;
  let peak = startingBalance;
  let maxDrawdown = 0;

  for (const h of history) {
    balance += netOf(h); // gunakan NET per trade
    if (balance > peak) peak = balance;
    const dd = peak - balance;
    if (dd > maxDrawdown) maxDrawdown = dd;
  }
  return peak > 0 ? Number(((maxDrawdown / peak) * 100).toFixed(2)) : 0;
}

function calculateDrawdownFloating(balance: number, equity: number): number {
  if (balance <= 0) return 0;
  const dd = ((balance - equity) / balance) * 100;
  return Math.max(0, Number(dd.toFixed(2)));
}

// ---------- handler ----------
export default defineEventHandler(async (event): Promise<SummaryData[]> => {
  const query = getQuery(event);
  const folder = query?.batch ? `history/${query.batch}` : 'database';
  const batch = (query?.batch as string | null) || null;
  const skipFilterCrypto = batch === '05_2025' || batch === '06_2025';
  const databaseDir = path.join(process.cwd(), folder);

  try {
    const allFiles = (await fs.readdir(databaseDir))
      .filter(f => /\.(html?|HTML?)$/.test(f)); // ambil .htm/.html saja

    const datas = await Promise.all(
      allFiles.map(async (file) => {
        const filePath = path.join(folder, file);
        const fileNameWoExtension = path.basename(file, path.extname(file));
        const df: any = new DataFetcher(filePath);

        const name: string = df.fetchByPropertyName?.('Name:') || '-';
        const rawHistory: PositionData[] = df.fetchDataPosition?.() || [];

        // NET deposit (deposit - withdraw)
        const totalDeposit = toNum(df.getTotalDeposit?.() ?? df.getDeposit?.() ?? 0);
        const totalWithdraw = toNum(df.getTotalWithdraw?.() ?? df.getWithdraw?.() ?? 0);
        let netDeposit = Math.max(0, totalDeposit - totalWithdraw);

        // Fallback MT4: Balance - total NET profit
        if (netDeposit <= 0) {
          const balanceStr = String(df.fetchByPropertyName?.('Balance:') || '0');
          const balanceNum = toNum(balanceStr);
          const totalNetProfitFallback = sumNetProfit(rawHistory);
          netDeposit = Math.max(0, balanceNum - totalNetProfitFallback);
        }

        // Equity
        let equity = 0;
        if (typeof df.getEquity === 'function') {
          equity = toNum(df.getEquity());
        } else {
          equity = toNum(String(df.fetchByPropertyName?.('Equity:') || '0'));
        }

        // Filter crypto bila perlu
        const hasCrypto = !skipFilterCrypto && rawHistory.some((h: any) => isCryptoSymbol(h?.symbol ?? ''));
        const history = hasCrypto ? rawHistory.filter((h: any) => !isCryptoSymbol(h?.symbol ?? '')) : rawHistory;

        // Lot/Layering metrics
        const { maxSingleLot, maxConcurrentLot, maxConcurrentPositions, maxConcurrentAt } = calcConcurrent(history);

        // Profit/Gain/DD
        let profit = 0;
        let gain = 0;
        let drawdown = 0;
        let drawdownFloating = 0;
        let winRate: string | null = null;

        // Prefer header (gross + swap + comm); fallback sum per-trade
        const grossProfitMaybe = df.getTotalProfit?.();
        const totalSwapMaybe = df.getTotalSwap?.();
        const totalCommissionMaybe = df.getTotalCommission?.();
        if (
          typeof grossProfitMaybe === 'number' &&
          typeof totalSwapMaybe === 'number' &&
          typeof totalCommissionMaybe === 'number'
        ) {
          profit = toNum(grossProfitMaybe) + toNum(totalSwapMaybe) + toNum(totalCommissionMaybe);
        } else {
          profit = sumNetProfit(history);
        }

        gain = netDeposit > 0 ? Number(((profit / netDeposit) * 100).toFixed(2)) : 0;

        drawdown = calculateMaxDrawdown(history, netDeposit);

        const balance = netDeposit + profit;
        const eq = equity || balance;
        drawdownFloating = history.length === 0 || netDeposit <= 0
          ? 0
          : calculateDrawdownFloating(balance, eq);

        if (typeof df.getWinrate === 'function') {
          const wr = df.getWinrate();
          winRate = Number.isFinite(wr) ? `${Number(wr).toFixed(1)} %` : null;
        } else {
          const won = history.filter((t: any) => toNum(t?.profit) > 0).length;
          const lost = history.filter((t: any) => toNum(t?.profit) < 0).length;
          const total = won + lost;
          winRate = total > 0 ? `${((won / total) * 100).toFixed(1)} %` : null;
        }

        const out: SummaryData = {
          name,
          placement: 1,
          gain,
          drawdown,
          drawdownFloating,
          profit,
          winRate,
          fileName: fileNameWoExtension,
          maxSingleLot,
          maxConcurrentLot,
          maxConcurrentPositions,
        };
        if (maxConcurrentAt) out.maxConcurrentAt = maxConcurrentAt;

        return out;
      })
    );

    // sorting: gain desc → drawdown asc → profit desc
    datas.sort((a, b) => {
      if (b.gain === a.gain) {
        if (a.drawdown === b.drawdown) return b.profit - a.profit;
        return a.drawdown - b.drawdown;
      }
      return b.gain - a.gain;
    });

    // placement
    datas.forEach((d, i) => (d.placement = i + 1));
    return datas;
  } catch (err) {
    console.error('Error reading leaderboard data:', err);
    return [];
  }
});

