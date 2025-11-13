import fs from 'node:fs';
import dayjs from 'dayjs';
import { DataFetcher } from '~/helpers/data-fetcher';
import { cleanCharacter } from '~/helpers/utilities';
import type { PositionData } from '~/helpers/data-fetcher';

export interface DailyProfit {
  date: string;
  totalProfit: number;
}

export interface DailyDealsData {
  totalBalanceClosingDay: number;
}

export interface MetaData {
  balance: string;
  profit: string;
  winRate: string | null;
  gain: number;
  deposit: number;
  drawdown: number;
  withdraw: number;
  wonTotal: number;
  loseTotal: number;
}

interface AccountData {
  userName: string;
  company: string;
}

export interface DataSource {
  dailyProfit: DailyProfit[];
  dailyDealsData: DailyDealsData[];
  meta: MetaData;
  history: PositionData[];
  account: AccountData;
}

const isCryptoSymbol = (symbol: string): boolean => {
  const cryptoList = ['BTC', 'ETH', 'DOGE', 'XRP', 'SOL', 'ADA', 'USDT', 'LTC', 'BCH'];
  return cryptoList.some(c => symbol.toUpperCase().includes(c));
};

function calculateMaxDrawdown(history: PositionData[], deposit: number): number {
  let balance = deposit;
  let peak = deposit;
  let maxDrawdown = 0;

  for (const h of history) {
    balance += h.profit ?? 0;
    if (balance > peak) peak = balance;
    const drawdown = peak - balance;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;
  }

  return peak > 0 ? Number(((maxDrawdown / peak) * 100).toFixed(2)) : 0;
}

function groupDailyProfit(history: PositionData[]): DailyProfit[] {
  const grouped: Record<string, number> = {};
  for (const item of history) {
    const date = item.time_formatted.split(' ')[0];
    grouped[date] = (grouped[date] || 0) + (item.profit ?? 0);
  }
  return Object.entries(grouped).map(([date, totalProfit]) => ({ date, totalProfit }));
}

function groupDailyBalance(history: PositionData[], deposit: number): DailyDealsData[] {
  const grouped: Record<string, number> = {};
  let balance = deposit;

  if (history.length > 0) {
    const firstDate = history[0].time_formatted.split(' ')[0];
    const prevDate = dayjs(firstDate, 'DD/MM/YYYY').subtract(1, 'day').format('DD/MM/YYYY');
    grouped[prevDate] = deposit;

    for (const item of history) {
      const date = item.time_formatted.split(' ')[0];
      balance += item.profit ?? 0;
      grouped[date] = balance;
    }
  }

  return Object.entries(grouped).map(([date, totalBalanceClosingDay]) => ({
    date,
    totalBalanceClosingDay
  }));
}

export const getTotalData = (fileName: string, limit: number | null, batch: string | null): DataSource | null => {
  const folder = batch ? `history/${batch}` : 'database';
  const fullPath = `${process.cwd()}/${folder}/${fileName}`;
  const skipFilterCrypto = batch === '05_2025' || batch === '06_2025';

  if (!fs.existsSync(fullPath)) return null;

  const dataFetcher = new DataFetcher(fullPath);
  const rawHistory = dataFetcher.fetchDataPosition(null);
  const filteredHistory = skipFilterCrypto ? rawHistory : rawHistory.filter(h => !isCryptoSymbol(h.symbol ?? ''));
  const historyAll = limit ? filteredHistory.slice(-limit) : filteredHistory;

  const deposit = dataFetcher.getDeposit();
  const withdraw = dataFetcher.getWithdraw();
  const hasCrypto = !skipFilterCrypto && rawHistory.some(h => isCryptoSymbol(h.symbol ?? ''));

  const dailyProfitData = skipFilterCrypto
    ? dataFetcher.fetchDailySummary()
    : groupDailyProfit(filteredHistory);

  const dealsData = skipFilterCrypto
    ? dataFetcher.fetchDailyDealsSummary()
    : groupDailyBalance(filteredHistory, deposit);

  const userName = dataFetcher.fetchByPropertyName('Name:') || '-';
  const company = dataFetcher.fetchByPropertyName('Company:') || '-';

  let balance: string;
  let profit: string;
  let gain: number;
  let winRate: string | null;
  let drawdown: number;
  let wonTotal: number;
  let loseTotal: number;
  const history: PositionData[] = historyAll;

  if (hasCrypto) {
    if (filteredHistory.length === 0 || deposit <= 0) {
      profit = '0';
      gain = 0;
      drawdown = 0;
      winRate = null;
      wonTotal = 0;
      loseTotal = 0;
      balance = deposit.toFixed(2);
    } else {
      const totalProfit = filteredHistory.reduce((sum, h) => sum + (h.profit ?? 0), 0);
      profit = totalProfit.toFixed(2);
      const endingBalance = deposit + totalProfit;
      gain = endingBalance > 0 ? Number((totalProfit / endingBalance * 100).toFixed(2)) : 0;
      drawdown = calculateMaxDrawdown(filteredHistory, deposit);
      balance = (deposit + totalProfit).toFixed(2);
      wonTotal = filteredHistory.filter(t => (t.profit ?? 0) > 0).length;
      loseTotal = filteredHistory.filter(t => (t.profit ?? 0) < 0).length;
      const total = wonTotal + loseTotal;
      winRate = total > 0 ? `${((wonTotal / total) * 100).toFixed(2)}%` : null;
    }
  } else {
    balance = dataFetcher.fetchByPropertyName('Balance:') || '0';
    profit = dataFetcher.fetchByPropertyName('Total Net Profit:') || '0';
    winRate = dataFetcher.fetchByPropertyName('Profit Trades (% of total):');
    gain = Number((cleanCharacter(profit) / cleanCharacter(balance) * 100).toFixed(2));
    drawdown = cleanCharacter((dataFetcher.fetchByPropertyName('Balance Drawdown Maximal:')?.split('(')[1] ?? '0').replace(')', ''));
    wonTotal = dataFetcher.getWonTotal();
    loseTotal = dataFetcher.getLoseTotal();
  }

  return {
    dailyProfit: dailyProfitData,
    dailyDealsData: dealsData,
    account: { userName, company },
    meta: {
      balance,
      profit,
      winRate,
      gain,
      deposit,
      drawdown,
      withdraw,
      wonTotal,
      loseTotal
    },
    history
  };
};

export default defineEventHandler((event): DataSource | null => {
  const query = getQuery(event);
  const id = getRouterParam(event, 'id');
  const batch = query?.batch as string | null || null;
  const limit = query?.limit ? Number(query.limit) : null;
  const fileName = `${id}.html`;

  return getTotalData(fileName, limit, batch);
});
