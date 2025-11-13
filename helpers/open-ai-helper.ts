import fs from 'node:fs';
import path from 'node:path';
import { OpenAI } from 'openai'
import { getTotalData } from '~/server/api/[id]'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export async function getRecommendation(fileName: string, batch: string | null = null): Promise<string> {
  try {
    const data = getTotalData(fileName, 0, batch)
    if (!data) throw new Error('File not found or empty')

    // 🔹 Deteksi currency berdasarkan ekstensi file
    const isMT5 = fileName.endsWith('.html') // MT5 = HTML
    const currency = isMT5 ? 'IDR' : 'USD'

    const prompt = `
Baca report JSON dari ${isMT5 ? 'MetaTrader 5' : 'MetaTrader 4'} di bawah.
Analisa dan berikan saran berdasarkan performa trading dari report ini.
Gunakan asumsi semua currency dalam <b>${currency}</b>.

Tulis dengan gaya menarik, tidak membosankan, dan tidak terlalu panjang.
Perlu dicatat: Semua transaksi yang melibatkan aset crypto (seperti BTCUSD, ETHUSD, dll) telah diabaikan.
Gunakan data non-crypto saja sebagai dasar analisis performa dan psikologi trader.

Format Output:
1. Gunakan format HTML (tanpa tag <body>, <head>, atau <html>)
2. Gunakan <b> untuk penekanan kalimat penting
3. Jangan sebut nama company
4. Gunakan sudut pandang netral karena akan dibaca publik

Data report JSON:
\n\n${JSON.stringify(data)}
    `

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7
    })

    return response.choices[0]?.message?.content?.trim() || 'Tidak ada rekomendasi yang tersedia.'
  } catch (err) {
    console.error('Error in getRecommendation:', err)
    throw new Error('Failed to summarize the file.')
  }
}