<template>
  <section class="content-wrapper thehouse">
    <AppBar>La casa</AppBar>
    <div class="thehouse__content">
      <SpPhotoText title="Planta Baixa" image-url="/photos/Llar_Sant_Pau_Entrada.webp">
        <template #overlay>
          <div class="thehouse__content__overlay">
            <p>La planta baixa consta d'un <strong>rebedor</strong>, una</p>
            <p><strong>cuina totalment equipada</strong>, un <strong class="white">lavabo</strong> i</p>
            <p>una sala amb <strong>tv i vídeo</strong>.</p>
          </div>
        </template>
      </SpPhotoText>
      <SpPhotoText title="Primer pis" image-url="/photos/Llar_Sant_Pau_Habitacio_28.webp">
        <template #overlay>
          <div class="thehouse__content__overlay">
            <!-- Era <storng> (errada): el navegador no hi aplicava cap estil i, amb el prerenderitzat (IA-1), trencava la
                 hidratació. <span> es veu igual; posar-ho en negreta seria un canvi visible, pendent de decidir. -->
            <p>Al primer pis podem trobar una <span>infermeria de 4 llits</span> amb</p>
            <p>
              <strong class="white">bany complert</strong>; una <strong>habitació de 4 llits</strong> amb
              <strong class="white">bany complert</strong>
            </p>
            <p>
              <strong class="white">adaptat per a minusvàlids</strong>; una <strong>sala per a activitats</strong>: un
            </p>
            <p>
              <strong>dormitori gran amb 28 llits</strong> i <strong class="white">lavabo</strong> (accessible per les
            </p>
            <p>escales o per la rampa d'accés per a minusvàlids).</p>
          </div>
        </template>
      </SpPhotoText>
      <SpPhotoText title="Segon pis" image-url="/photos/Llar_Sant_Pau_Habitacio_26.webp">
        <template #overlay>
          <div class="thehouse__content__overlay">
            <p>
              Al segon pis hi ha un <strong>dormitori de 26 llits</strong> i un <strong class="white">lavabo</strong>,
              juntament
            </p>
            <p>amb un <strong>dormitori de 14 llits</strong> i una <strong>sala per a activitats</strong>.</p>
          </div>
        </template>
      </SpPhotoText>
    </div>
    <div class="content content--mq">
      <SpTextArticle class="thehouse__description">
        <template #left>
          <div class="thehouse__description-text">
            <p>
              <span>La casa disposa d’edificis annexos; un on hi ha lavabos, dutxes i wc separats per sexe; </span>
              <span>un altre on s’hi troba cal Campaner, una sala de 70m2 per a tota classe d’activitats; </span>
              <span
                >i finalment, en un altre edifici annex, hi ha l’edifici on hi podem trobar la cuina/menjador, amb
                capacitat per a 85 persones.</span
              >
            </p>
            <p>
              <span
                >La casa també disposa d’una gran varietat d’instal·lacions com varies sales per fer activitats
                lúdiques, manualitats, jocs de taula, etc.
              </span>
              <span
                >Disposa de calefacció a totes les habitacions de la casa, on tots els llits són lliteres amb armari
                individual.
              </span>
              <span
                >Es destaca un gran camp de gespa al costat de la casa, al qual s’hi pot realitzar diferents esports i
                activitats.
              </span>
              <span
                >I també, s’hi pot trobar una pista poliesportiva municipal, la qual es pot utilitzar amb reserva prèvia
                a l’Ajuntament.
              </span>
              <span>Hi ha connexió wifi a tot el recinte.</span>
            </p>
          </div>
        </template>
        <template #right>
          <img class="thehouse__description-background" src="/thehouse-background.svg" alt="" />
        </template>
      </SpTextArticle>
    </div>
  </section>
</template>

<script setup lang="ts">
import { seoHead } from '~/data/seo';

useHead(seoHead('/lacasa'));
</script>

<style lang="scss" scoped>
.thehouse {
  background: var(--color-primary);
  color: white;

  &__content {
    &__overlay {
      text-align: center;

      strong {
        color: var(--color-secondary);

        &.white {
          color: white;
        }
      }

      @include small-screen {
        padding: 0 2rem;
      }
    }
  }

  &__description {
    &-text {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    &-background {
      position: absolute;
      bottom: 0;
      // Abans venia de `img` a SpTextArticle; l'estil d'abast d'un component ja no arriba al contingut d'un slot.
      align-self: center;

      @include small-screen {
        display: none;
      }
    }
  }
}
</style>
