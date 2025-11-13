import { DataFetcher } from '~/helpers/data-fetcher'
import { cleanCharacter } from '~/helpers/utilities'
import fs from 'node:fs'
import type { PositionData } from '~/helpers/data-fetcher'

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

export const getTotalData = (fileName: string, limit: number | null, batch: string | null): DataSource | null => {
  const folder = batch ? `history/${batch}` : 'database'
  const fullPath = `${process.cwd()}/${folder}/${fileName}`

  if (!fs.existsSync(fullPath)) return null

  const dataFetcher = new DataFetcher(fullPath)

  const dailyProfitData = dataFetcher.fetchDailySummary()
  const dealsData = dataFetcher.fetchDailyDealsSummary()
  const balance = dataFetcher.fetchByPropertyName('Balance:') || '-'
  const profit = dataFetcher.fetchByPropertyName('Total Net Profit:') || '-'
  const winRate = dataFetcher.fetchByPropertyName('Profit Trades (% of total):')
  const gain = Number((cleanCharacter(profit) / cleanCharacter(balance) * 100).toFixed(2))
  const withdraw = dataFetcher.getWithdraw()
  const deposit = dataFetcher.getDeposit()
  const drawdown = cleanCharacter((dataFetcher.fetchByPropertyName('Balance Drawdown Maximal:')?.split('(')[1] ?? '0').replace(')', ''))
  const userName = dataFetcher.fetchByPropertyName('Name:') || '-'
  const company = dataFetcher.fetchByPropertyName('Company:') || '-'
  const wonTotal = dataFetcher.getWonTotal()
  const loseTotal = dataFetcher.getLoseTotal()
  const history = dataFetcher.fetchDataPosition(limit)

  return {
    dailyProfit: dailyProfitData,
    dailyDealsData: dealsData,
    account: { userName, company },
    meta: {
      balance, profit, winRate, gain, deposit, drawdown, withdraw, wonTotal, loseTotal
    },
    history
  }
}

export default defineEventHandler((event): DataSource | null => {
  const query = getQuery(event)
  const id = getRouterParam(event, 'id')
  const batch = query?.batch as string | null || null
  const limit = query?.limit ? Number(query.limit) : null
  const fileName = `${id}.html`

  return getTotalData(fileName, limit, batch)
})
