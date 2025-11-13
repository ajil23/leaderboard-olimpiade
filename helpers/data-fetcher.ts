import fs from 'node:fs';
import * as path from 'node:path';
import * as cheerio from 'cheerio';
import dayjs from 'dayjs';

export interface PositionData {
  time: string | null;
  time_formatted: string;
  position: number;
  symbol: string | null;
  type: string | null;
  volume: number;
  price: number;
  sl: number | null;
  tp: number | null;
  time2: string | null;
  price2: number;
  commission: number;
  swap: number | null;
  profit: number | null;
}

interface GroupedData {
  [key: string]: PositionData[];
}

interface DailySummary {
  date: string;
  totalProfit: number;
}

interface DealData {
  time: string;
  time_formatted: string;
  deal: number;
  symbol: string;
  type: string;
  direction: string;
  volume: number;
  price: number;
  order: number;
  commission: number;
  fee: number;
  swap: number;
  profit: number;
  balance: number;
  comment: string;
}

interface GroupedDealsData {
  [key: string]: DealData[];
}

interface DailyDealsSummary {
  date: string;
  totalBalanceClosingDay: number;
}

export class DataFetcher {
  fileName: string;
  writeFile: boolean;
  $: cheerio.CheerioAPI;

  constructor(filePath: string, writeFile: boolean = false) {
    this.fileName = path.basename(filePath);
    this.writeFile = writeFile;
    this.$ = cheerio.loadBuffer(fs.readFileSync(filePath));
  }

  fetchDataPosition(limit: number | null = null): PositionData[] {
    const row: any[] = this.$('tr[align="right"]').toArray();
    const positionsData: PositionData[] = [];
    let iterator = 0;

    for (const r of row) {
      const tds = this.$(r).children('td');
      if (tds.length !== 14) break;
      if (limit && iterator >= limit) break;

      const data: PositionData = {
        time: this.$(tds[0]).html(),
        time_formatted: dayjs(this.$(tds[0]).html()).format('DD/MM/YYYY HH:mm:ss'),
        position: Number(this.$(tds[1]).html() ?? '0'),
        symbol: this.$(tds[2]).html(),
        type: this.$(tds[3]).html(),
        volume: Number(this.$(tds[5]).html() ?? '0'),
        price: Number(this.$(tds[6]).html() ?? '0'),
        sl: this.$(tds[7]).html() ? Number(this.$(tds[7]).html()) : null,
        tp: this.$(tds[8]).html() ? Number(this.$(tds[8]).html()) : null,
        time2: this.$(tds[9]).html(),
        price2: Number(this.$(tds[10]).html() ?? '0'),
        commission: Number(this.$(tds[11]).html() ?? '0'),
        swap: this.$(tds[12]).html() ? Number(this.$(tds[12]).html()) : null,
        profit: this.$(tds[13]).html() ? Number(this.$(tds[13]).html()?.replaceAll(' ', '')) : null,
      };
      positionsData.push(data);
      iterator++;
    }

    if (this.writeFile) {
      fs.writeFileSync(`${process.cwd()}/out/out.json`, JSON.stringify(positionsData));
    }

    return positionsData;
  }

  fetchDataPositionGrouped(): GroupedData {
    const rawData: PositionData[] = this.fetchDataPosition();
    const groupedData: GroupedData = {};

    for (const data of rawData) {
      const arrKey: string = dayjs(data.time).format('DD-MM-YYYY');
      if (arrKey in groupedData) {
        groupedData[arrKey].push(data);
      } else {
        groupedData[arrKey] = [data];
      }
    }

    if (this.writeFile) {
      fs.writeFileSync(`${process.cwd()}/out/out.json`, JSON.stringify(groupedData));
    }

    return groupedData;
  }

  fetchDailySummary(): DailySummary[] {
    const groupedData: GroupedData = this.fetchDataPositionGrouped();

    const dailySummary: DailySummary[] = Object.keys(groupedData).map((date) => {
      const dailyData = groupedData[date];
      const totalProfit = dailyData.reduce((sum, position) => sum + (position.profit ?? 0), 0);
      return { date, totalProfit };
    });

    if (this.writeFile) {
      fs.writeFileSync(`${process.cwd()}/out/out.json`, JSON.stringify(dailySummary));
    }

    return dailySummary;
  }

  fetchByPropertyName(propertyName: string): string | null {
    for (const td of this.$('td')) {
      if (this.$(td).text() === propertyName) {
        return this.$(td).next('td').text();
      }
    }

    for (const th of this.$('th')) {
      if (this.$(th).text() === propertyName) {
        return this.$(th).next('th').text();
      }
    }

    return null;
  }

  fetchDataDeals(): DealData[] {
    let dealTrs: any[] | null = null;
    const dealsData: DealData[] = [];

    for (const b of this.$('b').toArray()) {
      if (this.$(b).text() === 'Deals') {
        dealTrs = this.$(b).parent().parent().parent('tr').nextAll('tr[align="right"]').toArray();
      }
    }

    for (const dealTr of dealTrs ?? []) {
      const tds = this.$(dealTr).children('td');
      if (tds.length !== 15) break;

      dealsData.push({
        time: this.$(tds[0]).text(),
        time_formatted: dayjs(this.$(tds[0]).html()).format('DD/MM/YYYY HH:mm:ss'),
        deal: Number(this.$(tds[1]).text().replaceAll(' ', '')),
        symbol: this.$(tds[2]).text(),
        type: this.$(tds[3]).text(),
        direction: this.$(tds[4]).text(),
        volume: Number(this.$(tds[5]).text().replaceAll(' ', '')),
        price: Number(this.$(tds[6]).text().replaceAll(' ', '')),
        order: Number(this.$(tds[7]).text().replaceAll(' ', '')),
        commission: Number(this.$(tds[9]).text().replaceAll(' ', '')),
        fee: Number(this.$(tds[10]).text().replaceAll(' ', '')),
        swap: Number(this.$(tds[11]).text().replaceAll(' ', '')),
        profit: Number(this.$(tds[12]).text().replaceAll(' ', '')),
        balance: Number(this.$(tds[13]).text().replaceAll(' ', '')),
        comment: this.$(tds[14]).text(),
      });
    }

    if (this.writeFile) {
      fs.writeFileSync(`${process.cwd()}/out/out.json`, JSON.stringify(dealsData));
    }

    return dealsData;
  }

  fetchDataDealsGrouped(): GroupedDealsData {
    const rawData: DealData[] = this.fetchDataDeals();
    const groupedData: GroupedDealsData = {};

    for (const data of rawData) {
      const arrKey: string = dayjs(data.time).format('DD-MM-YYYY');
      if (arrKey in groupedData) {
        groupedData[arrKey].push(data);
      } else {
        groupedData[arrKey] = [data];
      }
    }

    if (this.writeFile) {
      fs.writeFileSync(`${process.cwd()}/out/out.json`, JSON.stringify(groupedData));
    }

    return groupedData;
  }

  fetchDailyDealsSummary(): DailyDealsSummary[] {
    const groupedData: GroupedDealsData = this.fetchDataDealsGrouped();

    const dailyDealsSummary: DailyDealsSummary[] = Object.keys(groupedData).map((date) => {
      const dailyData: DealData[] = groupedData[date];
      const totalBalanceClosingDay: number = dailyData[dailyData.length - 1].balance;
      return { date, totalBalanceClosingDay };
    });

    if (this.writeFile) {
      fs.writeFileSync(`${process.cwd()}/out/out.json`, JSON.stringify(dailyDealsSummary));
    }

    return dailyDealsSummary;
  }

  getWithdraw(): number {
    const withdrawData = this.fetchDataDeals()?.filter((item) => item.type === 'balance' && item.profit < 0) || [];
    return withdrawData.length > 0
      ? Math.abs(withdrawData.reduce((acc, item) => acc + item.profit, 0))
      : 0;
  }

  getDeposit(): number {
    const depositData = this.fetchDataDeals()?.filter((item) => item.type === 'balance' && item.profit >= 0) || [];
    return depositData.length > 0
      ? depositData.reduce((acc, item) => acc + item.profit, 0)
      : 0;
  }

  getWonTotal(): number {
    const wonData = this.fetchDataDeals()?.filter((item) =>
      (item.type === 'sell' || item.type === 'buy') && item.profit > 0) || [];
    return wonData.length;
  }

  getLoseTotal(): number {
    const loseData = this.fetchDataDeals()?.filter((item) =>
      (item.type === 'sell' || item.type === 'buy') && item.profit < 0) || [];
    return loseData.length;
  }

  getFilteredHistory(excludeSymbols: string[]): PositionData[] {
    return this.fetchDataPosition(null).filter(h => !excludeSymbols.includes(h.symbol?.toUpperCase() ?? ''))
  }
}
