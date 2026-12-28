import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, reducedMotion } from './gsap';

/*
  Scroll suave (Lenis), el mismo que usan elespacio, guillaumezhu y altshift.
  Va sincronizado con el reloj de GSAP para que las secciones fijas no tiemblen.
  Con movimiento reducido no se activa: el scroll es el del sistema.
  Una sola instancia para todo el sitio; scrollToTop / scrollToEl la usan si existe.
*/
let lenis: Lenis | null = null;

const headerOffset = () =>
  -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0);

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

export function scrollToEl(el: HTMLElement, immediate = true) {
  if (lenis) lenis.scrollTo(el, { offset: headerOffset(), immediate, force: true });
  else el.scrollIntoView();
}

/* Mantiene en su sitio lo que se está leyendo cuando la página cambia de ancho (el panel de Ask Laura).
   Devuelve una función: llámala después del cambio y de ScrollTrigger.refresh() */
export function keepPlace() {
  const top = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0) + 24;
  // El primer elemento pequeño (más bajo que la pantalla) cerca de arriba: un titular, un párrafo, una imagen
  let el: HTMLElement | null = null;
  for (let y = top; y < window.innerHeight * 0.6 && !el; y += 40) {
    for (const x of [window.innerWidth * 0.2, window.innerWidth * 0.4]) {
      const hit = document.elementFromPoint(x, y);
      if (hit instanceof HTMLElement && hit.offsetHeight < window.innerHeight * 0.8) { el = hit; break; }
    }
  }
  const before = el?.getBoundingClientRect().top ?? 0;
  return () => {
    if (!el || !el.isConnected) return;
    const delta = el.getBoundingClientRect().top - before;
    if (Math.abs(delta) < 1) return;
    const y = window.scrollY + delta;
    // Lenis aún guarda el alto de antes: que lo vuelva a medir, o recortaría el salto al final de la página
    if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); }
    else window.scrollTo(0, y);
  };
}

/* Congela el scroll de la página mientras hay algo encima (el visor de Craft) */
export function lockScroll(lock: boolean) {
  if (lock) lenis?.stop(); else lenis?.start();
  document.documentElement.style.overflow = lock ? 'hidden' : '';
}

export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled || reducedMotion()) return;
    lenis = new Lenis({ lerp: 0.1, anchors: { offset: headerOffset() } });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, [enabled]);
}
