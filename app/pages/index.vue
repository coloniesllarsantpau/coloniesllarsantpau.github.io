<template>
  <section class="content-wrapper homepage">
    <!-- Abans, un carrusel (hooper) amb una sola diapositiva: n'hi ha prou amb la diapositiva fixa. -->
    <div class="slider">
      <div class="slide">
        <SpText class="slide__title font-titles fade-in-text" :importance="1" size="xxl">{{ home.title }}</SpText>
        <img
          class="fade-in-image"
          src="/photos/Llar_Sant_Pau_Exterior_Masia.webp"
          alt="Façana de pedra de la masia de la casa de colònies Llar Sant Pau, amb el campanar al darrere"
        />
      </div>
    </div>
    <div class="content content--mq">
      <section class="homepage__lacasa">
        <SpTextArticle class="homepage__lacasa-first" highlight="right">
          <template #left>
            <p class="homepage__lacasa-first__text">
              <HomeTextParts :parts="home.intro" />
            </p>
          </template>
          <template #right>
            <img
              src="/photos/Llar_Sant_Pau_Menjador.webp"
              alt="Menjador annex amb una taula llarga de fusta i l'altell"
            />
          </template>
        </SpTextArticle>
        <SpTextArticle :gap="false" highlight="left">
          <template #left>
            <img src="/photos/Llar_Sant_Pau_Piscina.webp" alt="Piscina envoltada de gespa, amb el bosc al fons" />
          </template>
          <template #right>
            <div class="small-houses__wrapper">
              <div class="small-hosues">
                <img v-for="index in 10" :key="index" src="/logo/logo-without-circle.svg" alt="" />
              </div>
            </div>
          </template>
        </SpTextArticle>
        <SpTextArticle class="homepage__lacasa-last" highlight="right">
          <template #left>
            <div class="homepage__lacasa-last__text">
              <p v-for="(paragraph, index) in home.reputation" :key="index">
                <span v-for="(sentence, sentenceIndex) in paragraph" :key="sentenceIndex">
                  <HomeTextParts :parts="sentence" />
                </span>
              </p>
            </div>
          </template>
          <template #right>
            <img src="/photos/Llar_Sant_Pau_Entorns.webp" alt="Prat i muntanyes dels entorns de la casa" />
          </template>
        </SpTextArticle>
        <h2 class="on-som font-titles">{{ home.whereWeAre }}</h2>
      </section>
    </div>
    <!-- Canvi 5 (pla 038): un enllaç amb aspecte de botó en lloc de la captura de Google Maps (map.png). -->
    <div class="homepage__map content content--mq">
      <a class="homepage__map-link" :href="home.mapUrl" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M12 2.5c-3.9 0-7 3-7 6.9 0 5.1 7 12.1 7 12.1s7-7 7-12.1c0-3.9-3.1-6.9-7-6.9z"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          />
          <circle cx="12" cy="9.5" r="2.6" fill="currentColor" />
        </svg>
        <span>{{ home.mapLinkText }}</span>
      </a>
    </div>
  </section>
</template>

<script setup lang="ts">
import { seoHead } from '~/data/seo';
import { home } from '~/data/home';

useHead(seoHead('/'));
</script>

<style lang="scss" scoped>
@keyframes fadeIn {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

.fade-in-image {
  animation: fadeIn 0.3s;
}
.fade-in-text {
  animation: fadeIn 0.6s;
}

.homepage {
  display: flex;
  flex-direction: column;
  background: var(--color-primary);
  color: white;
  // Canvi 1 (pla 038): la foto ja no puja sota el menú; el menú queda en una franja blava, el fons de la pàgina.

  &__lacasa {
    display: flex;
    flex-direction: column;
    gap: 1rem;

    // Canvi 5 (pla 038, com a la proposta gràfica): «On som?» centrat i amb una línia blanca a sobre. Els 4rem que
    // el separaven del text de sobre es reparteixen a banda i banda de la línia: el títol no es mou.
    h2 {
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid white;
      text-align: center;
    }

    &-last {
      &__text {
        display: flex;
        flex-direction: column;
        gap: 2rem;
      }
    }

    .small-houses__wrapper {
      position: relative;
      flex: 1;
    }

    .small-hosues {
      display: none;
      flex-direction: row;
      align-items: flex-end;
      gap: 1rem;

      img {
        max-width: 60px;
        align-self: flex-end;
      }
    }
  }

  // Abans, el selector .desktop (pantalla ampla).
  @include large-screen {
    .homepage__lacasa {
      margin-bottom: -2rem;
    }

    .homepage__lacasa-first {
      margin-bottom: -5rem;
      z-index: 1;

      &__text {
        padding-bottom: 6rem;
      }
    }

    .homepage__lacasa-last {
      margin-top: 3rem;
    }

    .small-hosues {
      display: flex;
      position: absolute;
      bottom: 0;
      left: 1rem;
    }
  }
}

// Canvi 5 (pla 038): botó del mapa, centrat sota «On som?» com a la proposta gràfica. Sense marge de més a sobre (l'espai fins a
// «On som?» és el mateix que hi havia fins al mapa) i amb una mica d'aire fins al peu.
.homepage__map {
  justify-content: center;
  padding-top: 0;
  padding-bottom: 2rem;
}

.homepage__map-link {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 44px;
  padding: 0.6rem 1.4rem;
  border: 2px solid white;
  border-radius: 2rem;
  color: white;
  font-size: 1.25rem;
  font-weight: 600;

  @include small-screen {
    font-size: 1.125rem;
  }

  &:hover {
    background: $ink;
  }

  svg {
    flex: none;
    width: 1.5rem;
    height: 1.5rem;
  }
}

// Canvi 4 (pla 038): les paraules ressaltades de la portada en groc clar (4,54:1 sobre el blau, abans 3,88:1).
.homepage :deep(.color-secondary) {
  color: $yellow-light;
}

// Canvi 2 (revisió, 2026-11-25): la foto no passa de l'alçada de la pantalla menys el menú, com a la maqueta
// (85vh), perquè el nom es vegi sense desplaçar-se. Al mòbil vertical fa almenys el 55 % de la pantalla (abans, una
// tira de 66vw on la franja del títol tapava la façana). svh: les barres del navegador del mòbil no el tapen.
.slider {
  --nav-height: #{$main-navigation-height-desktop};

  position: relative;
  width: 100%;
  height: min(max(66vw, 55svh), calc(100svh - var(--nav-height)));

  @include small-screen {
    --nav-height: 4rem;
  }

  .slide {
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 100%;
    height: 100%;
    overflow: hidden;

    // Retall pel centre d'interès: la façana i el campanar.
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 57% 50%;
    }

    &__title {
      color: white;
      position: absolute;
      width: 100%;
      display: flex;
      justify-content: center;
      z-index: 1;
      // Canvi 2 (pla 038): com a la proposta gràfica, el nom va a la part de baix de la foto.
      bottom: 12%;

      // Franja de tinta al 55 % darrere del nom, perquè el blanc es llegeixi sobre les parts clares de la foto, i el nom
      // més petit, amb la mateixa mida que la proposta. La caixa del text de Fraunces queda dins de la franja.
      :deep(h1) {
        padding: 0.2em 0.35em;
        background: $photo-veil;
        font-size: clamp(2.5rem, 0.5rem + 9vw, 10rem);
        line-height: 1.25;
        white-space: nowrap;

        // Com a la maqueta: a les pantalles més estretes, el nom es pot partir abans de sortir de la foto.
        @media (max-width: 340px) {
          white-space: normal;
          text-align: center;
        }
      }
    }
  }
}
</style>
