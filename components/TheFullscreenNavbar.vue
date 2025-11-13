<script setup lang="ts">
import { faYoutube, faLinkedin, faTiktok, faInstagram } from '@fortawesome/free-brands-svg-icons';
import { faTimes } from '@fortawesome/free-solid-svg-icons';

onMounted(() => {
  const menuIcon = document.querySelector('.navbar .menu-icon');
  const hamenu = document.querySelector('.hamenu') as HTMLElement | null;
  const closeMenu = document.querySelector('.hamenu .close-menu');
  const menuItems = document.querySelectorAll('.one-scroll .menu-links .main-menu > li');
  const mainMenuItems = document.querySelectorAll('.hamenu .menu-links .main-menu > li');
  const subMenus = document.querySelectorAll('.hamenu .menu-links .main-menu .sub-menu, .hamenu .menu-links .main-menu .sub-menu2');
  const dmenus = document.querySelectorAll('.hamenu .menu-links .main-menu .dmenu, .hamenu .menu-links .main-menu .sub-dmenu');

  const dmenuItems = document.querySelectorAll('.main-menu > li .dmenu');
  dmenuItems.forEach(dmenu => {
    dmenu.addEventListener('click', function () {
      const subMenu = this.closest('li')?.querySelector('.sub-menu');
      if (subMenu) {
        subMenu.classList.toggle('sub-open');
        subMenu.style.display = subMenu.style.display === 'block' ? 'none' : 'block';
      }
      this.classList.toggle('dopen');
    });
  });

  const subDmenuItems = document.querySelectorAll('.sub-menu > ul > li .sub-dmenu');
  subDmenuItems.forEach(subDmenu => {
    subDmenu.addEventListener('click', function () {
      const subMenu2 = this.closest('li')?.querySelector('.sub-menu2');
      if (subMenu2) {
        subMenu2.classList.toggle('sub-open');
        subMenu2.style.display = subMenu2.style.display === 'block' ? 'none' : 'block';
      }
      this.classList.toggle('dopen');
    });
  });

  menuIcon?.addEventListener('click', () => {
    hamenu?.classList.add("open");
    if (hamenu) {
      hamenu.style.left = "0";
    }
  });

  const closeHandler = () => {
    hamenu?.classList.remove("open");
    setTimeout(() => {
      if (hamenu) {
        hamenu.style.left = "-100%";
      }
    }, 300);
    dmenus.forEach(dmenu => dmenu.classList.remove("dopen"));
    subMenus.forEach(subMenu => {
      if (subMenu instanceof HTMLElement) {
        subMenu.style.display = "none";
      }
    });
  };

  closeMenu?.addEventListener('click', closeHandler);
  menuItems.forEach(item => item.addEventListener('click', closeHandler));

  mainMenuItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      item.classList.remove('hoverd');
      mainMenuItems.forEach(sibling => {
        if (sibling !== item) sibling.classList.add('hoverd');
      });
    });

    item.addEventListener('mouseleave', () => {
      item.classList.remove('hoverd');
      mainMenuItems.forEach(sibling => sibling.classList.remove('hoverd'));
    });
  });
});
</script>

<template>
  <div>
    <div class="hamenu">
      <div class="close-menu cursor-pointer">
        <font-awesome :icon="faTimes" size="lg" />
      </div>
      <div class="container-fluid rest flex">
        <div class="menu-links">
          <ul class="main-menu rest">
            <li>
              <div class="o-hidden">
                <a href="https://sekolahtrading.id" class="link"><span class="fill-text" data-text="Beranda">Beranda</span></a>
              </div>
            </li>
            <li>
              <div class="o-hidden">
                <a href="https://sekolahtrading.id/belajar-forex" class="link"><span class="fill-text" data-text="Belajar Trading">Belajar
                    Trading</span></a>
              </div>
            </li>
            <li>
              <div class="o-hidden">
                <div class="link cursor-pointer dmenu"><span class="fill-text" data-text="Tools">Tools</span>
                  <i></i>
                </div>
              </div>
              <div class="sub-menu">
                <ul>
                  <li>
                    <a href="https://sekolahtrading.id/terminal" class="sub-link text-light">Terminal</a>
                  </li>
                  <li>
                    <a href="https://sekolahtrading.id/kalkulator-ukuran-posisi" class="sub-link text-light">Lot Calculator</a>
                  </li>
                </ul>
              </div>
            </li>
            <li>
              <div class="o-hidden">
                <div class="link cursor-pointer dmenu"><span class="fill-text" data-text="Analisa Terbaru">Analisa
                    Terbaru</span>
                  <i></i>
                </div>
              </div>
              <div class="sub-menu">
                <ul>
                  <li>
                    <a href="https://sekolahtrading.id/analisa-terbaru/analisa-forex" class="sub-link text-light">Analisa Forex</a>
                  </li>
                  <li>
                    <a href="https://sekolahtrading.id/analisa-terbaru/berita-forex" class="sub-link text-light">Berita Forex</a>
                  </li>
                </ul>
              </div>
            </li>
            <li>
              <div class="o-hidden">
                <div class="link cursor-pointer dmenu"><span class="fill-text" data-text="Artikel">Artikel</span>
                  <i></i>
                </div>
              </div>
              <div class="sub-menu">
                <ul>
                  <li>
                      <a href="https://sekolahtrading.id/glosarium" class="sub-link text-light">Forexclopedia</a>
                  </li>
                  <li>
                    <a href="https://sekolahtrading.id/artikel/trading" class="sub-link text-light">Trading</a>
                  </li>
                  <li>
                    <a href="https://sekolahtrading.id/artikel/forex" class="sub-link text-light">Forex</a>
                  </li>
                  <li>
                    <a href="https://sekolahtrading.id/artikel/crypto" class="sub-link text-light">Crypto</a>
                  </li>
                  <li>
                    <a href="https://sekolahtrading.id/artikel/emas" class="sub-link text-light">Emas</a>
                  </li>
                  <li>
                    <a href="https://sekolahtrading.id/artikel/broker-reviews" class="sub-link text-light">Ulasan Broker</a>
                  </li>
                </ul>
              </div>
            </li>
            <li>
              <div class="o-hidden">
                <a href="https://sekolahtrading.id/konsultasi" class="link"><span class="fill-text"
                    data-text="Curhat Traders">Curhat Traders</span></a>
              </div>
            </li>
            <li>
              <div class="o-hidden">
                <div class="link cursor-pointer dmenu"><span class="fill-text" data-text="Store">Store</span>
                  <i></i>
                </div>
              </div>
              <div class="sub-menu">
                <ul>
                  <li>
                    <a href="https://sekolahtrading.id/store/buku" class="sub-link text-light">Buku</a>
                  </li>
                  <li>
                    <a href="https://sekolahtrading.id/store/baju" class="sub-link text-light">Baju</a>
                  </li>
                </ul>
              </div>
            </li>
            <li>
              <div class="o-hidden">
                <a href="https://sekolahtrading.id/setra-ai" class="link"><span class="fill-text"
                    data-text="Setra-AI">Setra-AI</span></a>
              </div>
            </li>
            <li>
              <div class="o-hidden">
                <div class="link cursor-pointer dmenu"><span class="fill-text" data-text="Events">Events</span>
                  <i></i>
                </div>
              </div>
              <div class="sub-menu">
                <ul>
                  <li>
                    <a href="https://sekolahtrading.id/kompetisi-trading" class="sub-link text-light">Olimpiade</a>
                  </li>
                  <li>
                    <a href="https://www.foreximf.com/clash-of-gold-trader-2" class="sub-link text-light" target="_blank">Clash of Gold Trader</a>
                  </li>
                  <!-- <li>
                    <a href="https://sekolahtrading.id/seminar" class="sub-link text-light">Seminar</a>
                  </li> -->
                </ul>
              </div>
            </li>
            <!-- <li>
              <div class="o-hidden">
                <a href="https://sekolahtrading.id/kompetisi-trading" class="link"><span class="fill-text"
                    data-text="Olimpiade">Olimpiade</span></a>
              </div>
            </li> -->
            <li>
              <div class="o-hidden">
                <a href="https://pro.sekolahtrading.id/setra-capital-program" class="link"><span class="fill-text"
                    data-text="Setra Capital Program">Setra Capital Program</span></a>
              </div>
            </li>
          </ul>
        </div>
        <div class="cont-info valign">
          <div class="text-center w-full">
            <div class="logo">
              <img src="@/assets/images/logo_sekolah_trading.svg" alt="logo" class="w-100">
            </div>
            <div class="social-icon my-16">
              <a href="https://www.youtube.com/@RizkiAditama" aria-label="YouTube Rizki Aditama">
                <font-awesome :icon="faYoutube" size="lg" />
              </a>
              <a href="https://www.tiktok.com/@aditama.rizki" aria-label="TikTok Aditama Rizki">
                <font-awesome :icon="faTiktok" size="lg" />
              </a>
              <a href="https://www.linkedin.com/company/tama-produksi-media" aria-label="LinkedIn Tama Produksi Media">
                <font-awesome :icon="faLinkedin" size="lg" />
              </a>
              <a href="https://www.instagram.com/aditama.rizki/" aria-label="Instagram Aditama Rizki">
                <font-awesome :icon="faInstagram" size="lg" />
              </a>
            </div>
            <div class="item mt-30">
              <h5>Banyuwangi <br> Jawa Timur, Indonesia</h5>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>

</script>

<style scoped>
/* ========= [ animation ]  =========*/
/* --------------- Menu --------------- */
.hamenu {
  position: fixed;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100vh;
  background: #094d38;
  overflow: hidden;
  z-index: 99999999999;
  -webkit-transition: all 0.7s cubic-bezier(1, 0, 0.55, 1);
  -o-transition: all 0.7s cubic-bezier(1, 0, 0.55, 1);
  transition: all 0.7s cubic-bezier(1, 0, 0.55, 1);
}

.hamenu:after {
  content: '';
  background-image: url(@/assets/images/menu-shape.webp);
  background-size: contain;
  background-repeat: repeat;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: .5;
}

.hamenu .close-menu {
  position: absolute;
  top: 30px;
  right: 40px;
  width: 60px;
  height: 60px;
  line-height: 60px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  text-align: center;
  cursor: pointer;
  z-index: 4;
}

.hamenu .close-menu {
  color: #fff;
  -webkit-transform: translateY(-100px);
  -ms-transform: translateY(-100px);
  transform: translateY(-100px);
  opacity: 0;
  -webkit-transition: all .4s;
  -o-transition: all .4s;
  transition: all .4s;
}

.hamenu.open .close-menu {
  -webkit-transform: translateY(0);
  -ms-transform: translateY(0);
  transform: translateY(0);
  opacity: 1;
  -webkit-transition-delay: 1s;
  -o-transition-delay: 1s;
  transition-delay: 1s;
}

.hamenu.open .menu-links .main-menu>li .link {
  -webkit-transform: translateY(0);
  -ms-transform: translateY(0);
  transform: translateY(0);
  opacity: 1;
  -webkit-transition-delay: 1s;
  -o-transition-delay: 1s;
  transition-delay: 1s;
}

.hamenu.open .cont-info {
  -webkit-transform: translateX(0);
  -ms-transform: translateX(0);
  transform: translateX(0);
}

.hamenu.open .cont-info .text-center {
  -webkit-transform: translateY(0);
  -ms-transform: translateY(0);
  transform: translateY(0);
  opacity: 1;
  -webkit-transition-delay: 1.4s;
  -o-transition-delay: 1.4s;
  transition-delay: 1.4s;
}

.hamenu .menu-links {
  color: #fff;
  height: 100vh;
  padding-top: 140px;
  padding-left: 70px;
  padding-right: 70px;
  overflow: auto;
  width: 100%;
  background: #094d38;
}

.hamenu .menu-links::-webkit-scrollbar {
  width: 5px;
}

.hamenu .menu-links::-webkit-scrollbar-track {
  background: #111;
}

.hamenu .menu-links::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 5px;
}

.hamenu .menu-links .main-menu {
  position: relative;
  z-index: 2;
}

.hamenu .menu-links .main-menu ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.hamenu .menu-links .main-menu>li {
  -webkit-transition: all .5s;
  -o-transition: all .5s;
  transition: all .5s;
  list-style: none;
}

.hamenu .menu-links .main-menu>li .link {
  font-size: 50px;
  font-weight: 600;
  line-height: 1.2;
  padding: 15px 30px;
  width: 100%;
  position: relative;
  display: block;
  -webkit-transform: translateY(100px);
  -ms-transform: translateY(100px);
  transform: translateY(100px);
  opacity: 0;
  -webkit-transition: all .7s;
  -o-transition: all .7s;
  transition: all .7s;
}

.hamenu .menu-links .main-menu>li .link i {
  position: absolute;
  width: 90px;
  top: 0;
  right: 0;
  bottom: 0;
}

.hamenu .menu-links .main-menu>li .link i:before {
  content: '';
  width: 1px;
  height: 16px;
  position: absolute;
  top: 50%;
  left: 50%;
  background: #fff;
}

.hamenu .menu-links .main-menu>li .link i:after {
  content: '';
  width: 16px;
  height: 1px;
  position: absolute;
  top: calc(50% + 8px);
  left: calc(50% - 8px);
  background: #fff;
}

.hamenu .menu-links .main-menu>li .link.dopen i:before {
  opacity: 0;
}

.hamenu .menu-links .main-menu>li .link .fill-text {
  position: relative;
  color: rgba(255, 255, 255, 0.4);
}

.hamenu .menu-links .main-menu>li .link .fill-text:after {
  content: attr(data-text);
  position: absolute;
  top: 4px;
  left: 0;
  color: #fff;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  -webkit-transition: width 0.75s cubic-bezier(0.63, 0.03, 0.21, 1);
  -o-transition: width 0.75s cubic-bezier(0.63, 0.03, 0.21, 1);
  transition: width 0.75s cubic-bezier(0.63, 0.03, 0.21, 1);
}

.hamenu .menu-links .main-menu>li.hoverd .link .fill-text:after {
  width: 0;
}

.hamenu .menu-links .main-menu>li .sub-dmenu {
  font-size: 30px;
  font-weight: 500;
  padding-left: 50px;
  text-transform: capitalize;
  letter-spacing: normal;
  background: rgba(255, 255, 255, 0.009);
}

.hamenu .menu-links .main-menu .sub-menu {
  display: none;
  padding: 20px 0;
}

.hamenu .menu-links .main-menu .sub-menu.no-bord {
  border-top: 0;
  padding: 0;
}

.hamenu .menu-links .main-menu .sub-menu li {
  padding: 0;
  margin: 0;
  line-height: 1;
  font-size: 22px;
  font-weight: 400;
}

.hamenu .menu-links .main-menu .sub-menu li a {
  padding: 12px 12px 12px 40px;
  opacity: .6;
  -webkit-transition: all .4s;
  -o-transition: all .4s;
  transition: all .4s;
}

.hamenu .menu-links .main-menu .sub-menu li a:hover {
  opacity: 1;
}

.hamenu .menu-links .main-menu .sub-menu2 {
  display: none;
  padding: 10px 0 20px;
}

.hamenu .menu-links .main-menu .sub-menu2 li {
  padding: 0;
  margin: 0;
  line-height: 1;
  font-size: 22px;
  font-weight: 400;
}

.hamenu .menu-links .main-menu .sub-menu2 li a {
  padding: 12px 12px 12px 70px;
  opacity: .6;
  -webkit-transition: all .4s;
  -o-transition: all .4s;
  transition: all .4s;
}

.hamenu .menu-links .main-menu .sub-menu2 li a:hover {
  opacity: 1;
}

.valign {
  align-items: center !important;
  display: flex;
}

.hamenu .cont-info {
  padding-left: 30px;
  width: 70%;
  color: #fff;
  background: #083b23;
}

.hamenu .cont-info .logo {
  width: 200px;
  margin: auto;
}

.hamenu .cont-info .logo img {
  width: 100% !important;
}

.hamenu .cont-info .social-icon a {
  margin: 0 15px;
}

.hamenu .cont-info .text-center {
  -webkit-transform: translateY(50px);
  -ms-transform: translateY(50px);
  transform: translateY(50px);
  -webkit-transition: all .4s;
  -o-transition: all .4s;
  transition: all .4s;
  opacity: 0;
}

.hamenu .cont-info .text-center h5 {
  font-size: 20px;
  font-weight: 500;
  letter-spacing: normal;
  line-height: 1.7;
}

@media screen and (max-width: 768px) {
  .hamenu.open .cont-info {
    display: none;
  }

  .hamenu .menu-links .main-menu>li .link {
    font-size: 30px;
  }
}

@media screen and (max-width: 490px) {
  .menu-links {
    padding: 140px 20px 0 20px !important;
  }
}

.sidebar .nav .nav-item .nav-link i.menu-arrow:before {
    content: "\F142";
    font-family: "Material Design Icons";
    font-style: normal;
    display: block;
    font-size: 1rem;
    line-height: 10px;
    -webkit-transition: all 0.2s ease-in;
    -moz-transition: all 0.2s ease-in;
    -ms-transition: all 0.2s ease-in;
    -o-transition: all 0.2s ease-in;
    transition: all 0.2s ease-in;
}

.sidebar .nav .nav-item .nav-link .menu-title {
    color: inherit;
    display: inline-block;
    font-size: 0.875rem;
    line-height: 1;
    vertical-align: middle;
}

.sidebar .nav .nav-item .nav-link .badge {
    margin-left: auto;
}

.rtl .sidebar .nav .nav-item .nav-link .badge {
    margin-left: 0;
    margin-right: auto;
}

.sidebar .nav .nav-item .nav-link[aria-expanded="true"] {
    background: rgba(255, 255, 255, 0.4);
    border-top: 1px solid #2647;
    border-radius: 4px;
}

.sidebar .nav .nav-item .nav-link[aria-expanded="true"]:hover {
    border-top: 1px solid none;
}

.sidebar .nav .nav-item .nav-link[aria-expanded="true"] i.menu-arrow:before {
    -moz-transform: rotate(90deg);
    -o-transform: rotate(90deg);
    -ms-transform: rotate(90deg);
    -webkit-transform: rotate(90deg);
    transform: rotate(90deg);
}

.sidebar .nav .nav-item.active>.nav-link {
    background: rgba(255, 255, 255, 0.4);
    position: relative;
    border-top: 1px solid transparent;
    border-radius: 4px;
}

.sidebar .nav .nav-item.active>.nav-link i,
.sidebar .nav .nav-item.active>.nav-link .menu-title,
.sidebar .nav .nav-item.active>.nav-link .menu-arrow {
    color: #fff;
}

.sidebar .nav .nav-item.active+.nav-item .nav-link {
    border-top: 1px solid #26747e;
}

.sidebar .nav .nav-item:first-child .nav-link {
    border-top: 1px solid #26747e;
}

.sidebar .nav:not(.sub-menu) {
    margin-top: 0.5rem;
}

.sidebar .nav:not(.sub-menu)>.nav-item {
    margin-top: 0;
}

.sidebar .nav:not(.sub-menu)>.nav-item:hover>.nav-link {
    background: rgba(255, 255, 255, 0.4);
    color: #fff;
    border-radius: 4px;
    border-top: 1px solid #26747e;
}

.sidebar .nav:not(.sub-menu)>.nav-item:hover>.nav-link i.menu-arrow {
    color: #fff;
}

.sidebar .nav:not(.sub-menu)>.nav-item:hover>.nav-link i.menu-icon {
    color: #fff;
}

.sidebar .nav:not(.sub-menu)>.nav-item:hover+.nav-item .nav-link {
    border-top: 1px solid #26747e;
}

.sidebar .nav.sub-menu {
    margin-bottom: 0;
    margin-top: 0;
    list-style: none;
    padding: 0.25rem 0rem 0 0rem;
    margin: 0 1.5rem;
    background: transparent;
}

.sidebar .nav.sub-menu .nav-item {
    padding: 0rem;
    position: relative;
}

.sidebar .nav.sub-menu .nav-item .nav-link {
    color: #fff;
    padding: 1rem 4rem;
    position: relative;
    font-size: 0.875rem;
    line-height: 1;
    height: auto;
    border-top: 1px solid #26747e;
    margin: 0;
}

.sidebar .nav.sub-menu .nav-item .nav-link:hover {
    color: #d2d2d2;
    background: transparent;
}

.sidebar .nav.sub-menu .nav-item .nav-link:hover::before {
    border: 1px solid #26747e;
}

.sidebar .nav.sub-menu .nav-item .nav-link.active {
    color: #d2d2d2;
}

.sidebar .nav.sub-menu .nav-item .nav-link.active::before {
    border: 1px solid #d2d2d2;
}

.sidebar .nav.sub-menu .nav-item .nav-link::before {
    content: "";
    width: 8px;
    height: 8px;
    position: absolute;
    margin-top: 21px;
    border-radius: 50%;
    border: 2px solid #ffffff;
    left: 2.5rem;
    top: -2px;
}

.sidebar .nav.sub-menu .nav-item:first-child .nav-link {
    border-top: 1px solid #fff;
}

.sidebar .user-profile {
    margin: 2rem 0;
    text-align: center;
    color: #ffffff;
    font-weight: bold;
}

.sidebar .user-profile .user-image img {
    width: 79px;
    height: 79px;
    border-radius: 100%;
    margin-bottom: 0.625rem;
}

.sidebar .user-profile .user-name {
    font-weight: bold;
    margin-bottom: 0.5rem;
}

.sub-menu ul li {
  margin-bottom: 20px !important;
}
</style>