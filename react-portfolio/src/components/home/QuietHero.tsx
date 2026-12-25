import { Fragment, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { LINKS } from '../../content/site';
import { gsap, ScrollTrigger } from '../../motion/gsap';
import '../../styles/quiet-hero.css';

/*
  HERO (Laura, 10 Dic 2026): la energía del hero de tuyo.com.
  · Un solo párrafo grande, fijo en pantalla mientras se hace scroll: las palabras pasan de gris a tinta una a una.
  · Entre las palabras, tres miniaturas inclinadas (retrato, timelapse de Figma, Blueprint Camera) que se encienden al llegar.
  · Solo el H1, sin cambiar una palabra. La frase de los 8+ años ya no va en el hero (Laura, 10 Dic 2026).
  · Sin JS o con "reducir movimiento": todo el texto en tinta, sin fijar y sin vídeos en marcha.
  · La versión anterior (vista previa que sigue al cursor) está en el historial de git.
*/

type Thing = { id: string; poster: string; src?: string; tilt: number };
// before: la miniatura va delante de la palabra (no detrás), para que no queden las tres alineadas a la derecha
// br: la palabra empieza línea nueva
type Token = { text: string; href?: string; thing?: Thing; before?: boolean; br?: boolean };

const THINGS: Record<string, Thing> = {
  laura: { id: 'laura', poster: '/images/laurabenavente.jpeg', tilt: -7 },
  designer: { id: 'designer', src: '/craft/figma-timelapse.mp4', poster: '/craft/figma-timelapse.jpg', tilt: 5 },
  engineers: { id: 'engineers', src: '/craft/blueprint-camera-scroll.mp4', poster: '/craft/blueprint-camera-scroll.jpg', tilt: -4 },
};

// Cada token es una palabra (o un enlace) que se enciende de una vez
// Titular de Laura (25 Dic 2026): H1 "Hello! I'm Laura. / A Product Designer who engineers."
const TITLE: Token[] = [
  { text: 'Hello!' }, { text: 'I’m' }, { text: 'Laura', href: '#about' }, { text: '.', thing: THINGS.laura },
  { text: 'A', br: true }, { text: 'Product' }, { text: 'Designer' }, { text: 'who' }, { text: 'engineers' }, { text: '.' },
];
// Debajo, más pequeña: "I help companies create meaningful experiences powered by AI"
const LINE: Token[] = [
  { text: 'I' }, { text: 'help' }, { text: 'companies' }, { text: 'create' }, { text: 'meaningful' },
  { text: 'experiences', href: '#work', thing: THINGS.designer, before: true },
  { text: 'powered' }, { text: 'by' }, { text: 'AI', href: '#craft', thing: THINGS.engineers },
];

// El H1 entero (y el retrato) sale encendido: quien llega lee quién es sin hacer scroll. Con el scroll se enciende la segunda línea
const ALWAYS_ON = TITLE.length;

function Word({ t }: { t: Token }) {
  return t.href ? <a href={t.href} className="say__w say__link">{t.text}</a> : <span className="say__w">{t.text}</span>;
}

/* EASTER EGG (Laura, 12 Dic 2026): las miniaturas se cogen con el ratón o el dedo y se quedan donde se sueltan,
   siempre dentro de la pantalla del hero, con 16 px de margen. Al pasar por encima, la mano abierta; mientras se arrastra,
   el cursor pasa a la mano que agarra. Al cargar la página vuelven a su sitio.
   Se mueven con la propiedad CSS `translate` (no con GSAP, que mezcla en su transform el `scale` de la miniatura). */
const EDGE = 16;
function grab(e: ReactPointerEvent<HTMLSpanElement>) {
  if (e.button !== 0) return;
  const el = e.currentTarget;
  const stage = el.closest('.hero-say__stage');
  if (!stage) return;
  e.preventDefault();
  el.setPointerCapture(e.pointerId);
  const x0 = Number(el.dataset.x ?? 0), y0 = Number(el.dataset.y ?? 0);
  const dx = e.clientX - x0, dy = e.clientY - y0;
  el.classList.add('is-held');
  document.documentElement.classList.add('is-grabbing');
  const place = (x: number, y: number) => { el.style.translate = `${x}px ${y}px`; el.dataset.x = String(x); el.dataset.y = String(y); };
  const move = (ev: PointerEvent) => {
    let x = ev.clientX - dx, y = ev.clientY - dy;
    place(x, y);
    // Se mide después de mover y se devuelve dentro de la pantalla del hero
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    x += Math.max(0, s.left + EDGE - r.left) - Math.max(0, r.right - (s.right - EDGE));
    y += Math.max(0, s.top + EDGE - r.top) - Math.max(0, r.bottom - (s.bottom - EDGE));
    place(x, y);
  };
  const drop = () => {
    el.classList.remove('is-held');
    document.documentElement.classList.remove('is-grabbing');
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', drop);
    el.removeEventListener('pointercancel', drop);
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', drop);
  el.addEventListener('pointercancel', drop);
}

function ThingChip({ t, before }: { t: Thing; before?: boolean }) {
  return (
    <span className="say__thing" data-thing={t.id} data-side={before ? 'before' : undefined}
      style={{ ['--tilt' as string]: `${t.tilt}deg` }} aria-hidden="true" onPointerDown={grab}>
      {t.src
        ? <video src={t.src} poster={t.poster} muted loop playsInline preload="none" tabIndex={-1} />
        : <img src={t.poster} alt="" draggable={false} />}
    </span>
  );
}

function Tokens({ list }: { list: Token[] }) {
  return (
    <>
      {list.map((t, i) => (
        <Fragment key={i}>
          {/* El punto va pegado a la palabra anterior; lo demás lleva espacio delante */}
          {/* "by" nunca se queda sola al final de una línea (va pegada a "AI"), ni "who" (va con "engineers.") */}
          {t.br ? <br /> : i > 0 && t.text !== '.' && (['A', 'by', 'who'].includes(list[i - 1].text) ? '\u00a0' : ' ')}
          {/* La miniatura va pegada a su palabra: nunca se queda sola al principio de una línea */}
          {t.thing
            ? <span className="say__glue">{t.before
                ? <><ThingChip t={t.thing} before /> <Word t={t} /></>
                : <><Word t={t} /> <ThingChip t={t.thing} /></>}</span>
            : <Word t={t} />}
        </Fragment>
      ))}
    </>
  );
}

export default function QuietHero() {
  const track = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = track.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const words = Array.from(root.querySelectorAll<HTMLElement>('.say__w'));
      const things = Array.from(root.querySelectorAll<HTMLElement>('.say__thing'));
      root.classList.add('is-live');
      let last = -1;
      const paint = (p: number) => {
        // Las palabras se encienden entre el 0 % y el 85 % del recorrido; el resto es una pausa para leer
        const n = Math.round(ALWAYS_ON + Math.min(1, p / 0.85) * (words.length - ALWAYS_ON));
        if (n === last) return;
        last = n;
        words.forEach((w, i) => w.classList.toggle('is-on', i < n));
        things.forEach((t) => {
          // La miniatura se enciende con su palabra: la de delante, o la de detrás si va antes
          const word = (t.dataset.side === 'before' ? t.nextElementSibling : t.previousElementSibling) as HTMLElement | null;
          const on = !!word && word.classList.contains('is-on');
          t.classList.toggle('is-on', on);
          const v = t.querySelector('video');
          if (v) { if (on) { v.muted = true; v.play().catch(() => {}); } else v.pause(); }
        });
      };
      paint(0);
      const st = ScrollTrigger.create({
        trigger: root, start: 'top top', end: 'bottom bottom',
        onUpdate: (self) => paint(self.progress),
      });
      return () => {
        st.kill();
        root.classList.remove('is-live');
        words.forEach((w) => w.classList.remove('is-on'));
        things.forEach((t) => { t.classList.remove('is-on'); t.querySelector('video')?.pause(); });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="hero" ref={track} className="hero-say" aria-labelledby="hero-title">
      <div className="hero-say__stage">
        <div className="say">
          <h1 id="hero-title" className="say__h1"><Tokens list={TITLE} /></h1>
          {/* Laura la pidió como h3; es un h2 para no saltar niveles (el primer título después del h1). Se ve como una línea secundaria */}
          <h2 className="say__line"><Tokens list={LINE} /></h2>
        </div>
        <p className="hero-say__links">
          {/* Botón ghost del sistema (pill--line: solo el contorno prisma) */}
          <a href="#work" className="pill pill--line pill--lg">See the work<span className="pill__arrow pill__arrow--down" aria-hidden="true">↓</span></a>
          <a href={LINKS.cv} className="pill pill--line pill--lg">Download CV<span className="pill__arrow pill__arrow--out" aria-hidden="true">↗</span></a>
        </p>
      </div>
    </section>
  );
}
