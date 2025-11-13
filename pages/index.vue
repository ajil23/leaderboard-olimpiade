<script setup lang="ts">
import leaderboardBanner from '@/assets/images/leaderboard-banner.svg'
import podiumImg from '@/assets/images/podium.svg'
import crownGold from '@/assets/images/crown-gold.png'
import crownSilver from '@/assets/images/crown-silver.png'
import crownBronze from '@/assets/images/crown-bronze.png'
import leaderboardCardHeader from '@/assets/images/card-header.png'
import shadeImage from '@/assets/images/background-shade.svg'
import { formatRupiah } from '~/helpers/utilities'
import { useRoute, useRouter } from 'vue-router'

const batchOptions = [
  { label: 'Mei 2025', value: '05_2025' },
  { label: 'Juni 2025', value: '06_2025' },
  { label: 'Juli 2025', value: '07_2025' },
  { label: 'Agustus 2025', value: '' }
];

const selectedBatch = ref('');
const batchContainer = ref<HTMLElement | null>(null);
const isLoading = ref(false);

const { data, refresh } = await useFetch(() =>
  selectedBatch.value
    ? `/api/get-summary-data?batch=${selectedBatch.value}`
    : '/api/get-summary-data'
);

const allData = computed(() => data.value || [])

const manualBlacklist: Record<string, string[]> = {
  '05_2025': [],
  '06_2025': ['ndysygvie00740', 'aronskekofficial4630', 'jesterlynn']
};

const currentBlacklist = computed(() => {
  return manualBlacklist[selectedBatch.value] || []
});

// ===== Fungsi untuk cek Over Lot =====
function isOverLot(t: any): boolean {
  const maxSingle = Number(t.maxSingleLot || 0);
  const maxConcurrent = Number(t.maxConcurrentLot || 0);
  return maxSingle > 0.05 || maxConcurrent > 0.05;
}

// ===== Fungsi untuk menampilkan alasan eliminasi =====
function eliminationReasons(t: any): string {
  const reasons: string[] = [];
  
  if (t.drawdown > 20) {
    reasons.push('Drawdown');
  }
  
  if (isOverLot(t)) {
    reasons.push('Over lot');
  }
  
  if (currentBlacklist.value.includes(t.name)) {
    reasons.push('Masuk list eliminasi');
  }
  
  return reasons.length > 0 ? reasons.join(', ') : 'Tereliminasi';
}

// ===== Filter eliminated dan nonEliminated =====
const eliminated = computed(() =>
  allData.value.filter(t =>
    t.drawdown > 20 || 
    isOverLot(t) || 
    currentBlacklist.value.includes(t.name)
  )
);

const nonEliminated = computed(() =>
  allData.value.filter(t =>
    t.drawdown <= 20 && 
    !isOverLot(t) && 
    !currentBlacklist.value.includes(t.name)
  )
);

const podium = computed(() => nonEliminated.value.slice(0, 3))
const rest = computed(() => nonEliminated.value.slice(3))

watch(selectedBatch, async () => {
  isLoading.value = true;
  await refresh();
  await nextTick();
  isLoading.value = false;

  const activeButton = batchContainer.value?.querySelector('.active-batch') as HTMLElement;
  activeButton?.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' });
});

useHead({
  title: 'Leaderboard - Sekolah Trading Forex Rizki Aditama'
})

onMounted(() => {
  const targetDate = new Date("Juli 18, 2025 19:59:59").getTime();
  const timer = setInterval(() => {
    const el = document.getElementById("custom-timer");
    if (!el) return;

    const now = new Date().getTime();
    const diff = targetDate - now;
    let days = Math.floor(diff / (1000 * 60 * 60 * 24));
    let hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    let minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    let seconds = Math.floor((diff % (1000 * 60)) / 1000);

    el.innerHTML =
      "<div class='custom-days'><div class='custom-numbers'>" + days + "</div>days</div>" +
      "<div class='custom-hours'><div class='custom-numbers'>" + hours + "</div>hours</div>" +
      "<div class='custom-minutes'><div class='custom-numbers'>" + minutes + "</div>minutes</div>" +
      "<div class='custom-seconds'><div class='custom-numbers'>" + seconds + "</div>seconds</div>";

    if (diff < 0) {
      clearInterval(timer);
      el.innerHTML = "Kompetisi Trading Batch 3 Telah Berakhir!";
    }
  }, 1000);
});

onMounted(() => {
  const container = batchContainer.value;
  if (!container) return;

  let isDown = false;
  let startX: number;
  let scrollLeft: number;

  container.addEventListener('mousedown', (e) => {
    isDown = true;
    container.classList.add('dragging');
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });

  container.addEventListener('mouseleave', () => {
    isDown = false;
    container.classList.remove('dragging');
  });

  container.addEventListener('mouseup', () => {
    isDown = false;
    container.classList.remove('dragging');
  });

  container.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 2;
    container.scrollLeft = scrollLeft - walk;
  });
});

const truncateName = (name, maxLength = 10) => {
  if (!name) return '';
  return name.length > maxLength ? name.substring(0, maxLength) + '…' : name;
};
</script>

<template>
  <div v-if="isLoading" class="my-10">
    <div class="flex justify-center items-center space-x-3">
      <span class="loader w-6 h-6 border-4 border-green-400 border-t-transparent rounded-full animate-spin"></span>
      <span class="text-white font-semibold">Memuat data batch...</span>
    </div>
  </div>
  <img :src="shadeImage" alt="" class="shade-img">
  <div class="text-center container mx-auto">
    <img :src="leaderboardBanner" alt="" class="mx-auto px-3 pt-5 leaderboard-banner">
    <div class="mt-5 relative">
      <div class="batch-scroll-container" ref="batchContainer">
        <div class="batch-scroll-inner">
          <button
            v-for="batch in batchOptions"
            :key="batch.value"
            :class="[
              'batch-button',
              selectedBatch === batch.value ? 'active-batch' : 'inactive-batch'
            ]"
            @click="selectedBatch = batch.value"
          >
            {{ batch.label }}
          </button>
        </div>
      </div>
    </div>
    <div id="custom-timer"></div>
    <h1 class="custom2-h1">Ikuti Olimpiade Batch 4</h1>
    <div class="podium-container relative px-4" v-if="podium.length"> 
      <ul class="winner-sect absolute flex justify-between text-white">
        <li class="flex-1 text-center second-winner">
          <img :src="crownSilver" alt="" class="crown mx-auto mb-2" />
          <div v-if="podium[1]">
            <span class="block winner-name font-bold">
              <NuxtLink :to="`/statistics/${podium[1].fileName}${selectedBatch ? `?batch=${selectedBatch}` : ''}`">
                {{ truncateName(podium[1].name) }}
              </NuxtLink>
            </span>
            <span class="badge badge-green italic">Gain {{ podium[1].gain }}%</span>
          </div>
          <div v-else><span>????</span></div>
        </li>
        <li class="flex-1 text-center first-winner">
          <img :src="crownGold" alt="" class="crown mx-auto mb-2" />
          <div v-if="podium[0]">
            <span class="block winner-name font-bold">
              <NuxtLink :to="`/statistics/${podium[0].fileName}${selectedBatch ? `?batch=${selectedBatch}` : ''}`">
                {{ truncateName(podium[0].name) }}
              </NuxtLink>
            </span>
            <span class="badge badge-green italic">Gain {{ podium[0].gain }}%</span>
          </div>
          <div v-else><span>????</span></div>
        </li>
        <li class="flex-1 text-center third-winner">
          <img :src="crownBronze" alt="" class="crown mx-auto mb-2" />
          <div v-if="podium[2]">
            <span class="block winner-name font-bold">
              <NuxtLink :to="`/statistics/${podium[2].fileName}${selectedBatch ? `?batch=${selectedBatch}` : ''}`">
                {{ truncateName(podium[2].name) }}  
              </NuxtLink>
            </span>
            <span class="badge badge-green italic">Gain {{ podium[2].gain }}%</span>
          </div>
          <div v-else><span>????</span></div>
        </li>
      </ul>
      <img :src="podiumImg" alt="" class="podium-img mx-auto" />
    </div>
    <div class="leaderboard-container px-4" v-if="data && data.length">
      <div class="leader-card">
      <img :src="leaderboardCardHeader" alt="" class="w-full">
      <div class="leader-card-body overflow-x-auto">
        <table class="w-full border-separate border-spacing-y-3" style="font-size: 14px;">
        <thead>
          <tr>
          <th class="text-gray-500 font-medium whitespace-nowrap">No</th>
          <th class="text-gray-500 font-medium whitespace-nowrap">Trader Name</th>
          <th class="text-gray-500 font-medium whitespace-nowrap">Gain</th>
          <th class="text-gray-500 font-medium whitespace-nowrap">Drawdown</th>
          <th class="text-gray-500 font-medium whitespace-nowrap">Profit</th>
          <th class="text-gray-500 font-medium whitespace-nowrap">Win Rate</th>
          </tr>
        </thead>
        <tbody>
          <!-- Trader yang qualified -->
          <tr v-for="(trader, index) in rest" :key="`ok-${index}`">
            <td class="cell first-cell whitespace-nowrap">
              <span
                v-if="index + 4 <= 7"
                :class="['rank-medal', `rank-${index + 4}`]"
              >
                {{ index + 4 }}
              </span>
              <span v-else>
                {{ index + 4 }}
              </span>
            </td>
            <td class="cell whitespace-nowrap">
              <NuxtLink :to="`/statistics/${trader.fileName}${selectedBatch ? `?batch=${selectedBatch}` : ''}`">
                {{ trader.name }}
              </NuxtLink>
            </td>
            <td class="cell whitespace-nowrap">{{ trader.gain }}%</td>
            <td class="cell whitespace-nowrap">{{ trader.drawdown }}%</td>
            <td class="cell whitespace-nowrap">{{ formatRupiah(trader.profit) }}</td>
            <td class="cell last-cell whitespace-nowrap">
              {{ trader.winRate || '-' }}
            </td>
          </tr>
          
          <!-- Trader yang tereliminasi -->
          <tr v-for="(trader, index) in eliminated" :key="`elim-${index}`">
            <td class="cell first-cell whitespace-nowrap" style="color: #b91c1c; background: #ffe5e5; font-weight: bold">
              {{ index + rest.length + 4 }}
            </td>
            <td class="cell whitespace-nowrap" style="color: #b91c1c; background: #ffe5e5; font-weight: bold">
              <NuxtLink :to="`/statistics/${trader.fileName}${selectedBatch ? `?batch=${selectedBatch}` : ''}`">{{ trader.name }}</NuxtLink>
            </td>
            <td class="cell whitespace-nowrap" style="color: #b91c1c; background: #ffe5e5; font-weight: bold">
              {{ trader.gain }}%
            </td>
            <td class="cell whitespace-nowrap" style="color: #b91c1c; background: #ffe5e5; font-weight: bold">
              {{ trader.drawdown }}%
            </td>
            <td class="cell whitespace-nowrap" style="color: #b91c1c; background: #ffe5e5; font-weight: bold">
              {{ formatRupiah(trader.profit) }}
            </td>
            <td class="cell last-cell whitespace-nowrap" style="color: #b91c1c; background: #ffe5e5; font-weight: bold">
              {{ eliminationReasons(trader) }}
            </td>
          </tr>
        </tbody>
        </table>
      </div>
      </div>
    </div>
    <div v-else class="text-center">
      <h1 style="font-size: 32px; color: white; font-weight: bold;" class="mt-10">Leaderboard Batch 4 Segera</h1>
    </div>
  </div>
</template>

<style scoped>
.podium-img {
  z-index: 9;
  position: relative;
  z-index: 1;
  width: 100%;
}

.batch-scroll-container {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;
  position: relative;
  padding: 0 1rem;
  margin: 0 auto;
  max-width: 100%;
  scrollbar-width: none;
  mask-image: linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%);
  -webkit-mask-image: linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%);
}

.batch-scroll-container::-webkit-scrollbar {
  display: none;
}

.batch-scroll-inner {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
  width: 100%;
  touch-action: pan-x;
}

.batch-button {
  padding: 0.5rem 1.25rem;
  border-radius: 999px;
  white-space: nowrap;
  font-weight: 600;
  transition: all 0.3s ease;
  cursor: pointer;
}

.active-batch {
  background-color: #29C211;
  color: white;
}

.inactive-batch {
  background-color: #1f8914;
  color: white;
  opacity: 0.8;
}

.inactive-batch:hover {
  opacity: 1;
}

.badge {
  padding: clamp(3px, 1vw, 5px) clamp(10px, 2vw, 15px);
  font-size: clamp(12px, 2vw, 14px);
  border-radius: 20px;
  display: inline-block;
}

.badge-green {
  background-color: #29C211;
}

.batch-scroll-container.dragging {
  cursor: grabbing;
  user-select: none;
}
.batch-scroll-container {
  cursor: grab;
}

.winner-sect {
  left: 0;
  right: 0;
}

.winner-sect li {
  z-index: 10;
}

.podium-container {
  margin: 300px auto 0;
  max-width: 800px;
  z-index: 1;
}

.winner-name {
  font-size: clamp(16px, 3vw, 35px);
  line-height: 1.2;
}

.second-winner {
  margin-top: clamp(-81px, -10vw, -90px);
}

.first-winner {
  margin-top: clamp(-195px, -25vw, -217px);
}

.third-winner {
  margin-top: 0;
}

.crown {
  width: min(150px, 25vw);
  height: auto;
  margin: 0 auto;
}

.leaderboard-banner {
  max-width: 500px;
  width: 80%;
  height: auto;
}

.leader-card-body {
  margin-top: -1px;
  margin-bottom: 50px;
  background-color: #EFEFEF;
  padding: 2rem 0;
  border-radius: 0 0 24px 24px;
  padding: 0 2rem 2rem 2rem;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: #888 #f1f1f1;
}

.leaderboard-container {
  max-width: 1024px;
  margin: -190px auto 0 auto;
  position: relative;
  z-index: 2;
}

.leaderboard-item {
  background-color: white;
}

tbody tr {
  margin-bottom: 1rem;
}

th {
  color: #666;
  font-weight: 500;
}

td {
  color: #333;
}

.row-style,
.first-col,
.middle-col,
.last-col {
  display: none;
}

.cell {
  padding: 1.5rem;
  background: white;
  color: #333;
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

.shade-img {
  position: fixed;
  top: 0;
  left: 0;
  max-width: 600px;
  width: 100%;
  height: auto;
  z-index: 0;
}

.custom2-h1 {
    font-family: 'Lato', sans-serif;
    text-align: center;
    font-size: 1.5em;
    text-transform: uppercase;
    letter-spacing: 2px;
    color: #f3fef8;
    font-weight: 800;
    margin-top: 30px;
}

:deep(#custom-timer) {
  color: #F6F4F3;
  text-align: center;
  text-transform: uppercase;
  font-family: 'Lato', sans-serif;
  font-size: 1.0em;
  font-weight: 900;
  letter-spacing: 3px;
  margin-top: 2rem;
}

:deep(.custom-days),
:deep(.custom-hours),
:deep(.custom-minutes),
:deep(.custom-seconds) {
  display: inline-block;
  padding: 20px;
  width: 120px;
  height: 90px;
  border-radius: 5px;
  margin-right: 15px;
}

:deep(.custom-days) {
}
:deep(.custom-hours) {
  color:rgb(255, 255, 255);
}
:deep(.custom-minutes) {
}
:deep(.custom-seconds) {
  color:rgb(255, 255, 255); 
}

:deep(.custom-numbers) {
  font-family: 'Montserrat', sans-serif;
  color:rgb(255, 255, 255);
  font-size: 4em;
  margin-bottom: 10px;
}

.rank-medal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  font-size: 14px;
  font-weight: bold;
  color: white;
}

.rank-1 { background-color: #FFD700; }
.rank-2 { background-color: #C0C0C0; }
.rank-3 { background-color: #CD7F32; }
.rank-4 { background-color: #E5E4E2; }
.rank-5 { background-color: #2196F3; }
.rank-6 { background-color: #4CAF50; }
.rank-7 { background-color: #FF9800; }

@media (max-width: 768px) {
  .winner-sect {
    position: relative;
    padding: 0 1rem;
    top: 107px;
  }

  .second-winner {
    margin-top: clamp(-60px, -10vw, -90px);
  }

  .first-winner {
    margin-top: clamp(-150px, -25vw, -217px);
  }

  .third-winner {
    margin-top: 15px;
  }

  .podium-container {
    margin-top: clamp(100px, 20vw, 150px);
  }

  .leaderboard-container {
    margin-top: -100px;
  }

  .cell {
    padding: 1rem;
  }

  .badge {
    padding: 3px 10px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .second-winner {
    margin-top: -45px;
  }

  .first-winner {
    margin-top: -101px;
  }
}

@media (max-width: 430px) {
  .third-winner {
    margin-bottom: 30px !important;
  }
}

.leader-card-body::-webkit-scrollbar {
  height: 6px;
}

.leader-card-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.leader-card-body::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 10px;
}

.leader-card-body::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.loader {
  display: inline-block;
  border-radius: 50%;
  border: 4px solid #29C211;
  border-top-color: transparent;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>