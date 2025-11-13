import fs from 'node:fs';
import path from 'node:path';
import { DataFetcher } from '~/helpers/data-fetcher';
import { cleanCharacterWithoutDash } from '~/helpers/utilities';
import type { PositionData } from '~/helpers/data-fetcher';

interface SummaryData {
  name: string;
  placement: number;
  gain: number;
  drawdown: number;
  profit: number;
  winRate: string | null;
  fileName: string;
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

export default defineEventHandler(async (event): Promise<SummaryData[]> => {
  const query = getQuery(event);
  const folder = query?.batch ? `history/${query.batch}` : 'database';
  const batch = query?.batch as string | null || null;
  const skipFilterCrypto = batch === '05_2025' || batch === '06_2025';
  const databaseDir = path.join(process.cwd(), folder);

  if (!fs.existsSync(databaseDir)) return [];

  const allFiles: string[] = fs.readdirSync(databaseDir);
  const datas: SummaryData[] = [];

  for (const file of allFiles) {
    const filePath = path.join(folder, file);
    const fileNameWoExtension = path.basename(file, path.extname(file));
    const dataFetcher = new DataFetcher(filePath);

    const name: string = dataFetcher.fetchByPropertyName('Name:') || '-';
    const history: PositionData[] = dataFetcher.fetchDataPosition();
    const hasCrypto = !skipFilterCrypto && history.some(h => isCryptoSymbol(h.symbol ?? ''));

    let gain = 0;
    let drawdown = 0;
    let profit = 0;
    let winRate: string | null = null;

    if (hasCrypto) {
      const filtered: PositionData[] = history.filter(h => !isCryptoSymbol(h.symbol ?? ''));
      const deposit = dataFetcher.getDeposit();

      if (filtered.length === 0 || deposit <= 0) {
        profit = 0;
        gain = 0;
        drawdown = 0;
        winRate = null;
      } else {
        profit = filtered.reduce((sum, t) => sum + (t.profit ?? 0), 0);
        const endingBalance = deposit + profit;
        gain = endingBalance > 0 ? Number((profit / endingBalance * 100).toFixed(2)) : 0;
        drawdown = calculateMaxDrawdown(filtered, deposit);

        const won = filtered.filter(t => (t.profit ?? 0) > 0).length;
        const lost = filtered.filter(t => (t.profit ?? 0) < 0).length;
        const total = won + lost;
        winRate = total > 0 ? `${((won / total) * 100).toFixed(1)} %` : null;
      }
    } else {
      const netProfitRaw = dataFetcher.fetchByPropertyName('Total Net Profit:') || '0';
      const balanceRaw = dataFetcher.fetchByPropertyName('Balance:') || '1';

      gain = Number((Number(cleanCharacterWithoutDash(netProfitRaw)) / Number(cleanCharacterWithoutDash(balanceRaw)) * 100).toFixed(2));
      drawdown = Number(cleanCharacterWithoutDash((dataFetcher.fetchByPropertyName('Balance Drawdown Maximal:')?.split('(')[1] ?? '0').replace(')', '')));
      profit = Number(cleanCharacterWithoutDash(netProfitRaw));
      const raw = dataFetcher.fetchByPropertyName('Profit Trades (% of total):');
      winRate = raw?.match(/\(([^)]+)\)/)?.[1] || null;
    }

    datas.push({
      name,
      placement: 1,
      gain,
      drawdown,
      profit,
      winRate,
      fileName: fileNameWoExtension,
    });
  }

  datas.sort((a, b) => {
    if (b.gain === a.gain) {
      if (a.drawdown === b.drawdown) return b.profit - a.profit;
      return a.drawdown - b.drawdown;
    }
    return b.gain - a.gain;
  });

  datas.forEach((d, i) => d.placement = i + 1);
  return datas;
});
