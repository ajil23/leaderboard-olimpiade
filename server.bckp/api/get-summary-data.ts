// import fs from 'node:fs';
// import path from 'node:path';
// import { DataFetcher } from '~/helpers/data-fetcher';
// import { cleanCharacter, cleanCharacterWithoutDash } from '~/helpers/utilities';

// // Define the structure of the data object
// interface SummaryData {
//   name: string;
//   placement: number;
//   gain: number;
//   drawdown: number;
//   profit: number;
//   winRate: string | null;
//   fileName: string;
// }

// export default defineEventHandler(async (event): Promise<SummaryData[]> => {
//   const databaseDir: string = path.join(process.cwd(), 'database');
  
//   // Read all files in the directory
//   const allFiles: string[] = fs.readdirSync(databaseDir);
//   const datas: SummaryData[] = [];

//   for (const file of allFiles) {
//     const fileNameWoExtension: string = path.basename(file, path.extname(file));
//     const dataFetcher: DataFetcher = new DataFetcher(path.basename(file));

//     const name: string = dataFetcher.fetchByPropertyName('Name:') || '-';
//     const gain: number = Number(
//       (
//         Number(cleanCharacterWithoutDash(dataFetcher.fetchByPropertyName('Total Net Profit:')!)) /
//         Number(cleanCharacterWithoutDash(dataFetcher.fetchByPropertyName('Balance:')!)) *
//         100
//       ).toFixed(2)
//     );
//     const drawdown: number = Number(cleanCharacterWithoutDash(
//       (dataFetcher.fetchByPropertyName('Balance Drawdown Maximal:')?.split('(')[1] ?? '0')
//         .replace('(', '')
//         .replace(')', '')
//     ));
//     const profit: number = Number(cleanCharacterWithoutDash(dataFetcher.fetchByPropertyName('Total Net Profit:') || '-'));
//     const winRate: string | null = dataFetcher.fetchByPropertyName('Profit Trades (% of total):');

//     datas.push({
//       name,
//       placement: 1,
//       gain,
//       drawdown,
//       profit,
//       winRate,
//       fileName: fileNameWoExtension,
//     });
//   }

//   // Sort datas by gain (descending), drawdown (ascending), and profit (descending)
//   datas.sort((a, b) => {
//     if (b.gain === a.gain) {
//       if (a.drawdown === b.drawdown) {
//         return b.profit - a.profit; // Sort by profit if gain and drawdown are equal
//       }
//       return a.drawdown - b.drawdown; // Sort by drawdown (lesser is better) if gain is equal
//     }
//     return b.gain - a.gain; // Sort by gain (descending)
//   });

//   return datas;
// });

// 🗂️ get-summary-data.ts — mendukung batch via query "batch=07_2024"
import fs from 'node:fs';
import path from 'node:path';
import { DataFetcher } from '~/helpers/data-fetcher';
import { cleanCharacterWithoutDash } from '~/helpers/utilities';

interface SummaryData {
  name: string;
  placement: number;
  gain: number;
  drawdown: number;
  profit: number;
  winRate: string | null;
  fileName: string;
}

export default defineEventHandler(async (event): Promise<SummaryData[]> => {
  const query = getQuery(event);
  const folder = query?.batch ? `history/${query.batch}` : 'database';
  const databaseDir = path.join(process.cwd(), folder);

  if (!fs.existsSync(databaseDir)) return [];

  const allFiles: string[] = fs.readdirSync(databaseDir);
  const datas: SummaryData[] = [];

  for (const file of allFiles) {
    const filePath = path.join(folder, file);
    const fileNameWoExtension: string = path.basename(file, path.extname(file));
    const dataFetcher: DataFetcher = new DataFetcher(filePath);

    const name: string = dataFetcher.fetchByPropertyName('Name:') || '-';
    const gain: number = Number((
      Number(cleanCharacterWithoutDash(dataFetcher.fetchByPropertyName('Total Net Profit:')!)) /
      Number(cleanCharacterWithoutDash(dataFetcher.fetchByPropertyName('Balance:')!)) * 100
    ).toFixed(2));

    const drawdown: number = Number(cleanCharacterWithoutDash(
      (dataFetcher.fetchByPropertyName('Balance Drawdown Maximal:')?.split('(')[1] ?? '0')
        .replace('(', '')
        .replace(')', '')
    ));

    const profit: number = Number(cleanCharacterWithoutDash(
      dataFetcher.fetchByPropertyName('Total Net Profit:') || '-'
    ));

    const winRate: string | null = dataFetcher.fetchByPropertyName('Profit Trades (% of total):');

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
      if (a.drawdown === b.drawdown) {
        return b.profit - a.profit;
      }
      return a.drawdown - b.drawdown;
    }
    return b.gain - a.gain;
  });

  datas.forEach((d, i) => d.placement = i + 1);
  return datas;
});

