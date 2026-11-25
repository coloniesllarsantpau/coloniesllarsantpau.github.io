<template>
  <div>
    <nav class="main-navigation" aria-label="Principal">
      <!-- Canvi 7 (pla 038): al mòbil, un botó amb el text «Menú» que obre i tanca el panell. -->
      <button
        ref="toggleButton"
        type="button"
        class="toggle-menu"
        aria-controls="menu-principal"
        :aria-expanded="isMenuOpen ? 'true' : 'false'"
        @click="toggleMenu()"
      >
        <span class="toggle-menu__icon" aria-hidden="true" />
        <span>Menú</span>
      </button>
      <section id="menu-principal" class="navigation-links font-medium" :class="{ expanded: isMenuOpen }">
        <slot :close-navigation="closeMenu" />
      </section>
    </nav>
  </div>
</template>

<script setup lang="ts">
const isMenuOpen = ref(false);
const toggleButton = ref<HTMLButtonElement | null>(null);

// Mentre el panell és obert, el contingut de sota és `inert`: el focus no hi pot quedar amagat.
watch(isMenuOpen, (open) => {
  const content = document.getElementById('contingut');
  if (content) content.inert = open;
});

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value;
};

const closeMenu = () => {
  isMenuOpen.value = false;
};

// Escape tanca el panell i torna el focus al botó.
const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isMenuOpen.value) {
    closeMenu();
    toggleButton.value?.focus();
  }
};

// En passar a pantalla ampla, el menú sempre es veu: es tanca l'estat del mòbil.
let wideScreen: MediaQueryList | undefined;
const onWideScreen = (event: MediaQueryListEvent) => {
  if (event.matches) closeMenu();
};

onMounted(() => {
  document.addEventListener('keydown', onKeydown);
  wideScreen = window.matchMedia('(min-width: 1024px)');
  wideScreen.addEventListener('change', onWideScreen);
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown);
  wideScreen?.removeEventListener('change', onWideScreen);
  const content = document.getElementById('contingut');
  if (content) content.inert = false;
});
</script>

<style lang="scss" scoped>
.main-navigation {
  position: absolute;
  display: flex;
  width: 100%;
  justify-content: center;
  align-items: center;
  height: $main-navigation-height-desktop;
  z-index: 2;

  .navigation-links {
    display: flex;
    align-content: center;
    gap: 3rem;
    height: 70px;
  }

  // Després de les regles base: han de guanyar-les (abans, .mobile afegia especificitat).
  @include small-screen {
    position: relative;
    height: 4rem;
    // Canvi 7 (pla 038): la barra i el panell del mòbil, blaus en lloc de negres.
    background: $blue-base;
    color: white;
    justify-content: start;
    // La barra i el panell del mòbil són foscos a totes les rutes: focus en groc clar.
    --focus-color: #{$yellow-light};

    .toggle-menu {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      min-height: 44px;
      margin-left: 0.75rem;
      padding: 0.5rem 0.9rem;
      border: 2px solid white;
      border-radius: 2rem;
      color: white;
      font-size: 1.125rem;
      // Com a la proposta gràfica: «MENÚ» en majúscules i negreta, com les entrades del menú.
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      cursor: pointer;
    }

    .toggle-menu__icon,
    .toggle-menu__icon::before,
    .toggle-menu__icon::after {
      display: block;
      width: 1.25rem;
      height: 2px;
      background: currentColor;
      transition: transform 0.2s;
    }

    .toggle-menu__icon {
      position: relative;

      &::before,
      &::after {
        content: '';
        position: absolute;
        left: 0;
      }

      &::before {
        top: -6px;
      }

      &::after {
        top: 6px;
      }
    }

    // Obert, la icona fa una creu: el mateix botó tanca el panell.
    .toggle-menu[aria-expanded='true'] .toggle-menu__icon {
      background: transparent;

      &::before {
        transform: translateY(6px) rotate(45deg);
      }

      &::after {
        transform: translateY(-6px) rotate(-45deg);
      }
    }

    // Panell a pantalla completa. Tancat, és `visibility: hidden`: ni es veu ni rep el focus.
    .navigation-links {
      width: 100%;
      flex-direction: column;
      gap: 0;
      overflow: hidden;
      position: fixed;
      top: 0;
      height: 100vh;
      background: $blue-base;
      justify-content: center;
      right: 100%;
      visibility: hidden;
      // Sobre el blau del panell, l'entrada activa i la del ratolí en groc clar a totes les rutes: el color secundari
      // de les rutes vermelles i grogues és el blau i no es veuria.
      --color-secondary: #{$yellow-light};
      transition:
        right 0.5s,
        visibility 0s linear 0.5s;

      &.expanded {
        right: 0;
        visibility: visible;
        transition: right 0.5s;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .navigation-links,
      .navigation-links.expanded,
      .toggle-menu__icon,
      .toggle-menu__icon::before,
      .toggle-menu__icon::after {
        transition: none;
      }
    }
  }

  // El botó del menú només es veu en pantalla petita.
  @include large-screen {
    .toggle-menu {
      display: none;
    }
  }
}
</style>
