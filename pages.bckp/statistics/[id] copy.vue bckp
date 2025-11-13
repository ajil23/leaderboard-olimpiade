<script lang="ts" setup>
import chartStatisticPlaceholder from '@/assets/images/chart-placeholder.svg'
import { formatRupiah, cleanCharacter, cleanCharacterWithoutDash } from '@/helpers/utilities'
import type { PositionData } from '~/helpers/data-fetcher';
import type { DataSource } from '~/server.bckp2/api/[id]';
import type { SetraRecommendation } from '~/server.bckp2/api/setra-recommendation/[id]'
import { faExclamationTriangle } from '@fortawesome/free-solid-svg-icons'

const route = useRoute()

const isLoadMoreActive: Ref<boolean> = ref(false)
const isLoadMoreLoading: Ref<boolean> = ref(false)

// const { data: leaderboardData, refresh: refreshLeaderboardData } = await useFetch<DataSource>(() => `/api/${route.params.id}?limit=${isLoadMoreActive.value ? null : 3}`)
const batch = route.query.batch as string | undefined;
const leaderboardData = ref<DataSource | null>(null);

async function fetchLeaderboardData() {
  const query = [
    isLoadMoreActive.value ? null : 'limit=3',
    batch ? `batch=${batch}` : null,
  ].filter(Boolean).join('&');

  leaderboardData.value = await $fetch(`/api/${route.params.id}${query ? `?${query}` : ''}`);
}

// fetch pertama kali
await fetchLeaderboardData();

watch(isLoadMoreActive, async () => {
  isLoadMoreLoading.value = true;
  await fetchLeaderboardData();
  isLoadMoreLoading.value = false;
});

const historySorted = computed(() => {
  const history = leaderboardData.value?.history || []
  
  // Jika hanya 3 entry, paksa tampil 3 terakhir dari total semua (manual ambil slice)
  if (!isLoadMoreActive.value && history.length > 3) {
    return [...history.slice(-3)].sort((a, b) => new Date(b.time ?? '').getTime() - new Date(a.time ?? '').getTime())
  }

  // Jika load more aktif atau data <= 3, tetap sort biasa
  return [...history].sort((a, b) => new Date(b.time ?? '').getTime() - new Date(a.time ?? '').getTime())
})

const isSetraRecommendationLoading: Ref<boolean> = ref(false);
const setraRecommendationData: Ref<SetraRecommendation | null> = ref(null);

async function fetchSetraRecommendation() {
  isSetraRecommendationLoading.value = true;
  try {
    const batch = route.query.batch as string | undefined;
    const query = batch ? `?batch=${batch}` : '';
    const response = await $fetch(`/api/setra-recommendation/${route.params.id}${query}`);
    setraRecommendationData.value = response;
  } catch (error) {
    console.error('Failed to fetch setra recommendation:', error);
  } finally {
    isSetraRecommendationLoading.value = false;
  }
}

onMounted(() => {
  fetchSetraRecommendation();
});

const chartOption = ref({
  credits: {
    enabled: false
  },
  chart: {
    zoomType: null,
    height: 385
  },
  title: {
    text: null
  },
  xAxis: {
    categories: leaderboardData.value?.dailyProfit?.map(d => d.date) || [],
    crosshair: true
  },
  yAxis: [
    {
      title: {
        text: 'Profit',
        enabled: false
      },
      labels: {
        enabled: false // Hide the right label
      }
    },
    {
      title: {
        text: 'Balance'
      },
    }
  ],
  tooltip: {
    shared: true
  },
  plotOptions: {
    column: {
      borderWidth: 0
    },
    series: {
      dataLabels: {
        enabled: false
      },
      enableMouseTracking: true
    }
  },
  colors: ['rgb(144, 238, 144)', 'red'],
  series: [{
    name: 'Profit',
    type: 'column',
    yAxis: 0,
    data: leaderboardData.value?.dailyProfit?.map(d => Number(d.totalProfit.toFixed(2))) || []
  }, {
    name: 'Balance',
    type: 'line',
    yAxis: 1,
    data: leaderboardData.value?.dailyDealsData?.map(d => Number(d.totalBalanceClosingDay.toFixed(2))) || [],
    marker: {
      lineWidth: 2,
      fillColor: '#fff',
      lineColor: 'red'
    }
  }]
});

function getWinRateDisplay(winRate: string | null): string {
  if (!winRate) return '-';

  // Format: 15 (100.00%)
  if (winRate.includes('(')) {
    const match = winRate.match(/\(([\d.]+%)\)/);
    return match ? match[1] : '-';
  }

  // Format: 80.00 % → ambil langsung
  if (winRate.includes('%')) {
    return winRate.replace('%', '').trim() + ' %';
  }

  return '-';
}

watch(isLoadMoreActive, async () => {
  isLoadMoreLoading.value = true
  await refreshLeaderboardData()
  isLoadMoreLoading.value = false
})

function toggleLoadMore() {
  isLoadMoreActive.value = !isLoadMoreActive.value
}

useHead({
  title: 'Statistik Peserta - Sekolah Trading Forex Rizki Aditama'
})
</script>

<template>
  <div class="container mx-auto px-4 py-10" v-if="leaderboardData">
    <h1 class="text-white font-bold challenger-name text-4xl md:text-5xl lg:text-6xl mb-2">{{ leaderboardData?.account.userName }}
    </h1>
    <p class="text-white challenger-subinfo text-lg md:text-xl">Sekolah Trading Member</p>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-7">
      <div class="lg:col-span-1">
        <div class="stats-card">
          <!-- <div class="header-section mb-8">
            <div class="flex flex-col md:flex-row gap-8 md:gap-16">
              <div>
                <h3 class="text-xl md:text-2xl font-bold mb-1">Broker:</h3>
                <span class="text-lg md:text-xl">{{ data?.account.company }}</span>
              </div>
              <div>
                <h3 class="text-xl md:text-2xl font-bold mb-1">Type:</h3>
                <span class="text-lg md:text-xl">Pro</span>
              </div>
            </div>
          </div> -->
          <div class="stats-list space-y-4">
            <div class="stat-item">
              <span class="stat-label">Gain:</span>
              <span class="stat-value">{{ leaderboardData?.meta.gain }}%</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Balance Drawdown Max:</span>
              <span class="stat-value">{{ leaderboardData?.meta.drawdown }}%</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Balance:</span>
              <span class="stat-value">{{ formatRupiah(cleanCharacter(leaderboardData?.meta?.balance || '0')) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Profit:</span>
              <span class="stat-value" :class="{'text-green-800': Number(cleanCharacterWithoutDash(leaderboardData?.meta?.profit || '0')) > 0, 'text-red-800': Number(cleanCharacterWithoutDash(leaderboardData?.meta?.profit || '0')) < 0}">{{ formatRupiah(Number(cleanCharacterWithoutDash(leaderboardData?.meta?.profit || '0'))) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Deposit:</span>
              <span class="stat-value">{{ formatRupiah(leaderboardData?.meta.deposit || 0) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Withdrawals:</span>
              <span class="stat-value">{{ formatRupiah(leaderboardData?.meta.withdraw || 0) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Win Rate</span>
              <span class="stat-value">{{ getWinRateDisplay(leaderboardData?.meta?.winRate || null) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Won Total:</span>
              <span class="stat-value">{{ leaderboardData?.meta.wonTotal }} / {{ (leaderboardData?.meta.wonTotal ?? 0) + (leaderboardData?.meta.loseTotal
                ?? 0) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Lost Total:</span>
              <span class="stat-value">{{ leaderboardData?.meta.loseTotal }} / {{ (leaderboardData?.meta.wonTotal ?? 0) +
                (leaderboardData?.meta.loseTotal ?? 0) }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="lg:col-span-2 space-y-4">
        <div class="stats-card">
          <div class="header-section mb-8">
            <h3 class="text-xl md:text-2xl font-bold mb-1">Performance Statistics:</h3>
          </div>
          <ClientOnly>
            <highchart :options="chartOption"></highchart>
          </ClientOnly>
        </div>
      </div>
    </div>
    <div class="stats-card mt-5">
      <div class="header-section mb-8">
        <h3 class="text-xl md:text-2xl font-bold mb-1">History:</h3>
      </div>
      <div class="stats-list space-y-4">
        <div class="overflow-x-auto">
          <table class="w-full border-separate border-spacing-y-3 text-sm md:text-base">
            <thead>
              <tr>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">Time</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">Position</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">Symbol</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">Type</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">Volume</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">Price</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">S/L</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">T/P</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">Commission</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">Swap</th>
                <th class="text-gray-500 font-medium whitespace-nowrap text-center px-4 py-2">Profit</th>
              </tr>
            </thead>
            <tbody>
              <tr class="rounded-lg" v-for="(row, i) in historySorted" :key="i">
                <td class="cell first-cell whitespace-nowrap text-center">{{ row.time_formatted || '-' }}</td>
                <td class="cell whitespace-nowrap text-center">{{ row.position || '-' }}</td>
                <td class="cell whitespace-nowrap text-center">{{ row.symbol || '-' }}</td>
                <td class="cell whitespace-nowrap text-center">{{ row.type || '-' }}</td>
                <td class="cell whitespace-nowrap text-center">{{ row.volume || '-' }}</td>
                <td class="cell whitespace-nowrap text-center">{{ row.price || '-' }}</td>
                <td class="cell whitespace-nowrap text-center">{{ row.sl || '-' }}</td>
                <td class="cell whitespace-nowrap text-center">{{ row.tp || '-' }}</td>
                <td class="cell whitespace-nowrap text-center">{{ row.commission || '-' }}</td>
                <td class="cell whitespace-nowrap text-center">{{ row.swap || '-' }}</td>
                <td class="cell last-cell whitespace-nowrap text-center">{{ row.profit || '-' }}</td>
              </tr>
            </tbody>
          </table>
          <!-- Make button in tailwind with pill styie button -->
           <div class="text-center">
             <button @click="toggleLoadMore" type="button" :disabled="isLoadMoreLoading" class="loadmore-btn text-white px-5 py-3 rounded-full mt-4">{{ isLoadMoreLoading ? 'Loading ...' : (isLoadMoreActive ? 'Show Less' : 'Load More') }}</button>
           </div>
        </div>
      </div>
    </div>
    <div class="stats-card mt-5">
      <div class="header-section mb-8">
        <h3 class="text-xl md:text-2xl font-bold mb-1">Rekomendasi Setra:</h3>
      </div>
      <div v-if="!isSetraRecommendationLoading">
        <div class="recommendation-available" v-if="setraRecommendationData?.available">
          <span v-html="setraRecommendationData.recommendation"></span>
        </div>
        <div class="recommendation-not-available" v-else>
          <p>Rekomendasi Belum Tersedia</p>
        </div>
      </div>
      <div class="text-center" v-else>
        <Loading />
      </div>
    </div>
  </div>
  <div class="container mx-auto text-white text-center" v-else>
    <h1 class="font-bold text-lg mt-20">
      <font-awesome :icon="faExclamationTriangle" size="lg" class="block mx-auto mb-3" style="font-size: 80px;" />
      Data Report Tidak Ditemukan
    </h1>
  </div>
</template>

<style>
.challenger-name {
  font-size: clamp(2rem, 5vw, 3.75rem);
}

.card-title {
  font-size: clamp(1.25rem, 2vw, 1.3125rem);
}

.challenger-subinfo {
  font-size: clamp(1rem, 2vw, 1.25rem);
}

.metainfo-card {
  border-radius: 21px;
  background-color: white;
}

.stats-card {
  background: white;
  padding: 1.5rem;
  border-radius: 24px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

@media (min-width: 768px) {
  .stats-card {
    padding: 2rem;
  }
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #eee;
}

.stat-label {
  font-size: 0.875rem;
  color: #333;
  font-weight: 500;
}

.stat-value {
  font-size: 0.875rem;
}

.loadmore-btn {
  background-color: #278718;
}

.loadmore-btn:disabled {
  background-color: #6f9969;
}

@media (min-width: 768px) {

  .stat-label,
  .stat-value {
    font-size: 1rem;
  }

  .cell {
    padding: 1rem;
  }
}

/* Hapus border bottom untuk item terakhir */
.stat-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.cell {
  padding: 1.5rem;
  background-color: #EFEFEF;
  color: #333;
  transition: all 0.2s ease;
}

.row-style,
.first-col,
.middle-col,
.last-col {
  display: none;
}

tr:hover .cell {
  background: #f8f8f8;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

table {
  border-collapse: separate;
  border-spacing: 0 1rem;
}

tbody tr {
  transition: all 0.2s ease;
}

.first-cell {
  border-top-left-radius: 50px;
  border-bottom-left-radius: 50px;
}

.last-cell {
  border-top-right-radius: 50px;
  border-bottom-right-radius: 50px;
}
</style>