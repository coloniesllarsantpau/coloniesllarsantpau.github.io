<template>
  <main class="main theme-llarsantpau" :class="containerClass.map((classItem) => 'theme-llarsantpau--' + classItem)">
    <a class="skip-link" href="#contingut">Salta al contingut</a>
    <MainNavigation v-slot="{ closeNavigation }">
      <MainNavigationItem v-for="item in navigationItems" :key="item.url" :item="item" @click="closeNavigation" />
    </MainNavigation>
    <section id="contingut" class="main-section" tabindex="-1">
      <slot />
      <footer class="footer">
        <section class="content links">
          <div class="links__item">
            <img class="footer-logo" src="/logo/logo-circle-text.png" alt="Llar Sant Pau" />
          </div>
          <div class="links__item">
            <SpText class="font-titles">Info</SpText>
            <NuxtLink to="/fotos">
              <SpText class="font-sans">Galeria de fotos</SpText>
            </NuxtLink>
            <NuxtLink to="/lacasa">
              <SpText class="font-sans">Descripció de la casa</SpText>
            </NuxtLink>
          </div>
          <div class="links__item">
            <SpText class="font-titles">Legal</SpText>
            <NuxtLink :to="currentPath">
              <SpText class="font-sans">Avís Legal</SpText>
            </NuxtLink>
            <NuxtLink :to="currentPath">
              <SpText class="font-sans">Política de cookies</SpText>
            </NuxtLink>
          </div>
          <div class="links__item">
            <SpText class="font-titles">Contacte</SpText>
            <SpText v-if="contact.phones.length" class="font-sans">
              <template v-for="(phone, index) in contact.phones" :key="phone.href">
                <template v-if="index > 0"> / </template><a :href="phone.href">{{ phone.text }}</a>
              </template>
            </SpText>
            <SpText v-if="contact.email" class="font-sans">
              <a :href="`mailto:${contact.email}`">{{ contact.email }}</a>
            </SpText>
          </div>
        </section>
        <section class="content copyright">
          <NuxtLink to="/">© 2021 LLAR SANT PAU</NuxtLink>
          <div class="social">
            <a href="https://www.instagram.com/llarsantpau" aria-label="Instagram de Llar Sant Pau"
              ><i class="ph-3x ph-instagram-logo"
            /></a>
          </div>
        </section>
      </footer>
    </section>
  </main>
</template>

<script setup lang="ts">
import { contact } from '~/data/contact';

const route = useRoute();

const navigationItems = [
  { name: 'La casa', url: '/lacasa', containerClass: 'blue' },
  { name: 'Serveis', url: '/serveis', containerClass: 'red' },
  { name: 'Excursions', url: '/excursions', containerClass: 'green' },
  {
    name: '',
    url: '/',
    imageUrl: '/logo/logo-inverted.svg',
    alt: 'Llar Sant Pau, inici',
    containerClass: 'homepage blue',
  },
  { name: 'Fotos', url: '/fotos', containerClass: 'yellow' },
  { name: 'Col·laboradors', url: '/collaboradors', containerClass: 'red' },
  { name: 'Contacte', url: '/contacte', containerClass: 'yellow' },
];

// A Pages les rutes acaben en barra (/lacasa/); els elements del menú no. Amb el prerenderitzat (IA-1), l'HTML es genera
// a /lacasa i el navegador hi entra per /lacasa/: sense normalitzar, els enllaços no coincidirien en hidratar.
const currentPath = computed(() => (route.path.length > 1 ? route.path.replace(/\/$/, '') : route.path));

const containerClass = computed(() => {
  const navigationItem = navigationItems.find((item) => item.url === currentPath.value);
  return navigationItem?.containerClass.split(' ') ?? [];
});
</script>

<style lang="scss" scoped>
.main {
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  .main-section {
    // Rep el focus amb «Salta al contingut»: sense contorn, que envoltaria tota la pàgina.
    outline: none;
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    justify-content: space-between;
    min-height: 145vh;

    @include large-screen {
      padding-top: $main-navigation-height-desktop;
    }
  }

  .footer {
    display: flex;
    flex-direction: column;
    background-color: $brown-base;
    color: white;
    // Sobre el marró, el contorn de focus va en tinta (5,81:1); el text continua blanc (el canvi 6 queda descartat).
    --focus-color: #{$ink};

    &-logo {
      max-width: 150px;
    }
  }

  .links {
    display: flex;
    flex-direction: row;
    justify-content: space-evenly;

    @include small-screen {
      align-items: center;
      flex-direction: column;
    }

    &__item {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 1;
      padding: 2rem 0;
      gap: 1rem;
    }
  }

  .copyright {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    border-top: 2px solid white;

    a:hover {
      color: var(--color-secondary);
    }
  }
}
</style>
