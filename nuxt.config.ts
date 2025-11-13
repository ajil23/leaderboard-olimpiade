// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  ssr: true,
  devtools: {
    enabled: true,
    timeline: {
      enabled: true
    }
  },
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.png' },
        { rel:'stylesheet',
          href:'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css'
        }
      ]
    }
  },
  modules: [
    '@nuxt/icon',
    '@nuxtjs/tailwindcss',
    '@nuxt/fonts',
    '@vesp/nuxt-fontawesome',
    'nuxt-highcharts'
  ],
  nitro: {
    preset: 'bun',
    minify: true,
  },

  css: [
    '@/assets/css/footer.css' // atau 'assets/css/footer.css' tergantung struktur
  ],

  // fontawesome: {
  //   icons: {
      
  //   }
  // }
})