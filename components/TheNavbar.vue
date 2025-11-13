<script setup lang="ts">
import sekolahtradinglogo from '@/assets/images/logo_sekolah_trading.svg'
import flameIcon from '@/assets/images/flame.svg' // (opsional, aman dibiarkan)
import { onMounted, ref, onBeforeUnmount } from 'vue'

const isHome = ref(false)

onMounted(() => {
  isHome.value =
    window.location.hostname === 'leaderboard.sekolahtrading.id' &&
    window.location.pathname === '/'

  const items = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.nav-links > li > .dropdown-text')
  )

  // Toggle open by click (mengunci dropdown agar tetap terbuka)
  const clickHandler = (e: MouseEvent) => {
    const a = e.currentTarget as HTMLAnchorElement
    e.preventDefault() // cegah lompat ke '#'
    const li = a.closest('li')
    if (!li) return
    const alreadyOpen = li.classList.contains('open')

    // Tutup semua dropdown yang terbuka
    document.querySelectorAll('.nav-links li.open').forEach(el => el.classList.remove('open'))

    // Buka kembali jika sebelumnya tertutup
    if (!alreadyOpen) {
      li.classList.add('open')
      a.setAttribute('aria-expanded', 'true')
    } else {
      a.setAttribute('aria-expanded', 'false')
    }
  }

  items.forEach(a => {
    a.setAttribute('role', 'button')
    a.setAttribute('aria-haspopup', 'true')
    a.setAttribute('aria-expanded', 'false')
    a.addEventListener('click', clickHandler)
  })

  // Klik di luar area nav → tutup
  const outside = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    if (!target.closest('.nav-links')) {
      document.querySelectorAll('.nav-links li.open').forEach(el => el.classList.remove('open'))
      items.forEach(a => a.setAttribute('aria-expanded', 'false'))
    }
  }

  // Tekan ESC → tutup
  const onEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.nav-links li.open').forEach(el => el.classList.remove('open'))
      items.forEach(a => a.setAttribute('aria-expanded', 'false'))
    }
  }

  document.addEventListener('click', outside)
  document.addEventListener('keydown', onEsc)

  // cleanup
  ;(window as any).__dropdownCleanup = () => {
    items.forEach(a => a.removeEventListener('click', clickHandler))
    document.removeEventListener('click', outside)
    document.removeEventListener('keydown', onEsc)
  }
})

onBeforeUnmount(() => {
  ;(window as any).__dropdownCleanup?.()
})
</script>

<template>
  <nav class="navbar">
    <div class="container">
      <div class="logo">
        <a href="https://sekolahtrading.id">
          <img :src="sekolahtradinglogo" alt="Sekolah Trading" />
        </a>
      </div>
      <ul class="nav-links">
        <li><a href="https://sekolahtrading.id/belajar-forex">Belajar Trading</a></li>

        <li>
          <a href="#" class="dropdown-text">Tools</a>
          <ul class="dropdown">
            <li><a href="https://sekolahtrading.id/terminal-trading">Terminal</a></li>
            <li><a href="https://sekolahtrading.id/kalkulator-ukuran-posisi">Lot Calculator</a></li>
          </ul>
        </li>

        <li>
          <a href="#" class="dropdown-text">Analisa Terbaru</a>
          <ul class="dropdown">
            <li><a href="https://sekolahtrading.id/analisa-terbaru/analisa-forex">Analisa Forex</a></li>
            <li><a href="https://sekolahtrading.id/analisa-terbaru/berita-forex">Berita Forex</a></li>
          </ul>
        </li>

        <li>
          <a href="#" class="dropdown-text">Artikel</a>
          <ul class="dropdown article-dropdown">
            <li><a href="https://sekolahtrading.id/glosarium">Forexclopedia</a></li>
            <li><a href="https://sekolahtrading.id/artikel/trading">Trading</a></li>
            <li><a href="https://sekolahtrading.id/artikel/forex">Forex</a></li>
            <li><a href="https://sekolahtrading.id/artikel/crypto">Crypto</a></li>
            <li><a href="https://sekolahtrading.id/artikel/emas">Emas</a></li>
            <li><a href="https://sekolahtrading.id/artikel/broker-reviews">Ulasan Broker</a></li>
          </ul>
        </li>

        <li><a href="https://sekolahtrading.id/konsultasi">Curhat Traders</a></li>

        <li>
          <a href="#" class="dropdown-text">Store</a>
          <ul class="dropdown">
            <li><a href="https://sekolahtrading.id/store/buku">Buku</a></li>
            <li><a href="https://sekolahtrading.id/store/baju">Baju</a></li>
          </ul>
        </li>

        <li><a href="https://sekolahtrading.id/setra-ai">Setra-AI</a></li>

        <li>
          <a href="#" class="dropdown-text">Events</a>
          <ul class="dropdown">
            <li>
              <a
                href="https://sekolahtrading.id/kompetisi-trading"
                :class="{ active: isHome }"
              >Olimpiade</a>
            </li>
            <li><a href="https://www.foreximf.com/clash-of-gold-trader-2" target="_blank">Clash of Gold Trader</a></li>
            <!-- <li><a href="https://sekolahtrading.id/seminar">Seminar</a></li> -->
          </ul>
        </li>

        <li class="contest-container">
          <a href="https://pro.sekolahtrading.id/setra-capital-program" class="contest">
            Setra Capital Program 
            <!-- <span class="coming-soon">Coming soon</span> -->
          </a>
        </li>
      </ul>

      <div class="menu-toggle ms-auto menu-icon text-white">
        <span class="icon ti-align-right"></span>
      </div>
    </div>
  </nav>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@200;400&display=swap');
@import url('@/assets/css/themify-icons.css');

@font-face {
  font-family: 'Themify';
  src: url('@/assets/fonts/themify.woff') format('woff');
}

/* ====== BASE: aman buat laptop ====== */
.navbar {
  background: linear-gradient(to right, #000702, #1fdf00);
  padding: 10px 0;
  position: relative;
  z-index: 99;
}

.container {
  font-family: 'Nunito', sans-serif;
  max-width: 1320px;              /* lebih kecil agar muat di 1366px */
  margin: 0 auto;
  padding: 0 clamp(12px, 2vw, 35px);
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo img { height: 42px; }

.nav-links {
  margin-left: auto;
  list-style: none;
  display: flex;
  align-items: center;
  gap: 2px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.28);
  padding: 4px;                   /* diperkecil */
  flex-wrap: nowrap;              /* default: satu baris (monitor besar) */
  max-width: 100%;
}

.nav-links li {
  position: relative;
  padding: 6px 12px;              /* diperkecil */
  white-space: nowrap;
}

.nav-links li a {
  color: #fff;
  text-decoration: none;
  font-weight: 400;
  font-size: 14px;
}

.nav-links li a.active {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255,255,255,0.12);
}

/* --- Dropdown --- */
.dropdown {
  display: none;
  position: absolute;
  top: 100%;                /* hilangkan celah 8px */
  left: 8px;
  min-width: 180px;
  background-color: #04832873;
  backdrop-filter: blur(10px);
  margin-top: 8px;          /* jadikan celah sebagai margin (hover bridge aman) */
  padding: 8px 0;
  border-radius: 8px;
  z-index: 100;
  box-shadow: 0 8px 20px rgba(0,0,0,.2);
}

/* Muncul saat hover, fokus keyboard, atau terkunci klik (class .open) */
.nav-links li:hover > .dropdown,
.nav-links li:focus-within > .dropdown,
.nav-links li.open > .dropdown {
  display: block;
}

.dropdown li { padding: 6px 14px; }
.dropdown li a { color: #fff; font-size: 13.5px; display: block; }
.dropdown li:hover { background-color: rgba(255,255,255,0.2); color: black; }

.article-dropdown { min-width: 210px; }

.nav-links .contest {
  background-color: #ffeb3b;
  padding: 6px 12px;
  border-radius: 999px;
  color: #000 !important;
  font-weight: 800;
  display: inline-block;
}

.nav-links .contest-container { padding-right: 6px; }

.coming-soon {
  background-color: red;
  color: #fff;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 999px;
  position: relative;             /* tidak absolute agar stabil di layar sempit */
  top: -6px;
  margin-left: 6px;
}

/* Opsional: “jembatan” hover kecil di bawah item agar bebas flicker */
.nav-links li::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 10px;   /* jembatan 10px */
}

.nav-links li > .dropdown-text {
  outline: none;
  cursor: pointer; /* karena sekarang bisa klik untuk toggle */
}

/* ====== RESPONSIVE TWEAKS ====== */

/* 1) Hilangkan rule lama yang menyembunyikan nav-links di ≤1142px */
@media (max-width: 1142px) {
  .nav-links {
    display: flex !important;     /* pastikan tetap tampil */
    flex-wrap: wrap;              /* boleh turun baris */
    row-gap: 6px;
    border-radius: 14px;          /* enak saat 2 baris */
  }
  .logo img { height: 38px; }
  .nav-links li { padding: 6px 10px; }
  .nav-links li a { font-size: 13px; }
  .article-dropdown { min-width: 180px; }
}

/* 2) Laptop umum ≤1366px: kompres lagi sedikit */
@media (max-width: 1366px) {
  .container { max-width: 1200px; }
  .nav-links li { padding: 5px 10px; }
  .nav-links li a { font-size: 13px; }
  .logo img { height: 36px; }
}

/* 3) Tablet ≤992px: kalau mau sembunyikan list, tetap bisa */
@media (max-width: 992px) {
  .nav-links {
    display: none !important;
  }
  .logo img { height: 34px; }
}
</style>
