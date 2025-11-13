<script setup lang="ts">

</script>

<template>
  <NuxtLoadingIndicator color="red" />
  <div class="main-app">
    <TheNavbar />
    <TheFullscreenNavbar />
    <NuxtPage />
    <TheFooter />
  </div>
</template>

<style>
.main-app {
  background: linear-gradient(to right, #000702, #1fdf00) !important;
  min-height: 100vh;
}

* {
  font-family: Nunito;
  font-family: 'Lato', sans-serif;
  font-family: 'Montserrat', sans-serif;

}
</style>