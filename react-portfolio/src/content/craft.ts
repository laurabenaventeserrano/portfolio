/*
  CRAFT: la galería de la portada (#craft) y las páginas de cada proyecto de Craft. Solo datos:
  la rejilla, el visor, las páginas y el menú se ajustan solos.

  Para añadir una pieza suelta a la galería:
  1. Deja el archivo en public/craft/ (vídeo .mp4 H.264 o imagen .jpg / .png / .webp / .gif).
     Vídeo: mejor 1280 px de ancho, sin audio, menos de ~60 MB. Añade también un fotograma .jpg como póster.
  2. Añade una entrada a CRAFT (abajo). El orden de la lista es el orden en pantalla.
  3. `size` decide el ancho en escritorio: 'full' (toda la fila), 'wide' (2/3), 'half' (1/2), 'third' (1/3).
     En móvil todas ocupan el ancho entero. `ratio` es la proporción de la miniatura (por defecto 16 / 9).

  Proyectos con página propia (CRAFT_PROJECTS): la pieza de la galería lleva `project` con su slug
  y abre /craft/<slug>. Allí se ven sus vídeos en orden. Un vídeo sin archivo (`video` vacío) no se pinta;
  si el archivo no carga, tampoco. Un enlace sin `href` no se pinta.

  Si CRAFT está vacía, la sección, su punto lateral y su entrada en el menú no aparecen.
  Nada de piezas inventadas ni tarjetas vacías: solo trabajo real.
*/

export type CraftItem = {
  id: string;
  /** Nombre corto: va en el aria-label y en el visor */
  title: string;
  /** Antetítulo bajo la pieza, sobre el título (solo piezas con `project`) */
  eyebrow?: string;
  /** Una línea opcional, junto al nombre en el visor (mono, gris) */
  meta?: string;
  /** Qué se ve en pantalla, para lectores de pantalla */
  alt: string;
  /** Vídeo en bucle y sin sonido: /craft/archivo.mp4 */
  video?: string;
  /** Imagen (o GIF). En un vídeo, su póster (opcional: sin él se ve el primer fotograma) */
  image?: string;
  /** Proporción de la miniatura, p. ej. '16 / 9', '4 / 5', '1 / 1' */
  ratio?: string;
  size?: 'full' | 'wide' | 'half' | 'third';
  /** Slug de un proyecto de CRAFT_PROJECTS: la pieza abre su página */
  project?: string;
  /** Enlace externo opcional. Si está, la pieza lo abre en otra pestaña en vez del visor */
  href?: string;
  /** Texto de la tag del cursor al pasar por encima cuando hay enlace, p. ej. 'Open in Figma' */
  cursor?: string;
};

/** Un vídeo o una imagen de una etapa del proceso. Se pinta solo si `src` existe en public/ */
export type CraftMedia = {
  /** /video/archivo.mp4 o /craft/archivo.jpg. El tipo sale de la extensión (.mp4 / .webm = vídeo) */
  src: string;
  /** Póster del vídeo (opcional) */
  poster?: string;
  /** Qué se ve, para lectores de pantalla (texto de Laura) */
  alt: string;
  /** Pie opcional bajo la pieza (texto de Laura) */
  caption?: string;
  /** Ancho en escritorio. Sin él, la pieza destacada va a todo el ancho y el resto se reparte solo */
  size?: 'full' | 'wide' | 'half' | 'third';
  /** Proporción, p. ej. '16 / 9' (por defecto) */
  ratio?: string;
  /** Pieza principal de la etapa: a todo el ancho */
  feature?: boolean;
  /** `label` de uno de los `links` del proyecto: la pieza abre ese enlace (Figma, el producto) y su tag de cursor
      dice el `cursor` del enlace. Si el enlace aún no tiene URL, la pieza abre el visor */
  opens?: string;
};

/** Una etapa del proceso: número, título, herramientas, descripción, explicaciones opcionales y sus piezas, en orden */
export type CraftStep = {
  num: string;
  title: string;
  tools: string;
  description: string;
  /** Párrafos opcionales tras la descripción (texto de Laura) */
  notes?: string[];
  media: CraftMedia[];
};

/** Tarjeta destacada en Selected work (portada). Textos propios, aprobados aparte de los de la página */
export type CraftCard = {
  eyebrow: string;
  title: string;
  headline: string;
  description: string;
  workflow: string[];
  /** Texto de la tag del cursor al pasar por encima (no hay botón) */
  cta: string;
  /** Vídeo propio de la portada. Mientras no exista (o no cargue) se ve `poster` */
  video?: string;
  poster: string;
};

export type CraftProject = {
  slug: string;
  card?: CraftCard;
  eyebrow: string;
  title: string;
  subtitle?: string;
  intro?: string;
  workflow?: string;
  /** Vídeo del proceso completo, bajo la cabecera y antes de las etapas. Se pinta solo si existe en public/ */
  overview?: CraftMedia;
  steps: CraftStep[];
  links: { label: string; href?: string; /** Tag del cursor en las piezas que abren este enlace (por defecto, `label`) */ cursor?: string }[];
};

export const craftPath = (slug: string) => `/craft/${slug}`;

/* Textos aprobados por Laura (21 Nov 2026), carácter a carácter. No cambiarlos. */
export const CRAFT_PROJECTS: CraftProject[] = [
  {
    slug: 'ai-document-review',
    // Página del proyecto (textos aprobados 21 Nov 2026)
    eyebrow: 'DESIGN ENGINEERING / 001',
    title: 'AI Document Review',
    subtitle: 'From AI prototype to polished UI.',
    intro: 'An iterative design workflow combining AI-assisted prototyping, hands-on UI refinement and code implementation.',
    workflow: 'Claude Code → Figma → React',
    // El proceso completo con sus rótulos (hecho en Remotion, 26 Nov 2026). `alt` es texto nuevo: pendiente de que Laura lo apruebe.
    overview: {
      src: '/video/ai-document-review-process.mp4',
      poster: '/video/ai-document-review-process.jpg',
      alt: 'Screen recordings of the whole process in six captioned steps: a coded prototype, pairing with Claude Code, design tokens and components in Figma, the review flows, and the final React build.',
    },
    // Tarjeta de la portada (textos aprobados 21 Nov 2026). El vídeo aún no existe: al dejarlo en
    // public/video/ai-document-review-home-process.mp4 aparece solo. Hasta entonces, el fotograma de la portada del archivo de Figma.
    // El timelapse de Figma no va aquí: se queda en Craft.
    card: {
      eyebrow: 'DESIGN ENGINEERING · AI WORKFLOW',
      title: 'AI Document Review',
      headline: 'From AI prototype to polished UI.',
      description: 'Prototyped with Claude Code, refined in Figma using design tokens and variables, then brought back to React.',
      workflow: ['Claude Code', 'Figma', 'React'],
      cta: 'Explore the process',
      video: '/video/ai-document-review-home-process.mp4',
      poster: '/craft/figma-timelapse.jpg',
    },
    /*
      Las cuatro etapas, en orden. Para añadir un vídeo o una captura, deja el archivo en public/video/
      y añade (o descomenta) una línea en `media` de su etapa. El orden de la lista es el orden en pantalla.
      Una pieza cuyo archivo no existe no se pinta; una etapa sin piezas muestra solo su texto.
      `alt` (y `caption`, `notes`) son textos de Laura: los que están vacíos esperan su texto.
    */
    steps: [
      {
        num: '01', title: 'AI prototyping', tools: 'Claude Code · React · shadcn/ui',
        description: 'I started by building a functional prototype with Claude Code, exploring the core interactions and user flows directly in React.',
        media: [
          { src: '/video/ai-document-review-01-prototype.mp4', poster: '/video/ai-document-review-01-prototype.jpg', opens: 'View live prototype', alt: '', feature: true },
        ],
      },
      {
        num: '02', title: 'UI refinement', tools: 'Figma · UI Design',
        description: 'I brought the prototype into Figma to refine the visual hierarchy, typography, spacing and interaction states. AI helped me move faster, but the final design decisions were mine.',
        media: [
          // El timelapse de Figma de Craft: se enlaza desde aquí, el archivo no se mueve
          { src: '/craft/figma-timelapse.mp4', opens: 'Explore in Figma', poster: '/craft/figma-timelapse.jpg', alt: 'Sped-up screen recording of a Figma file for an AI document review: design foundations, text styles, component variants and annotated UX flows being built, with the review panel showing six checks passed.', feature: true },
          { src: '/video/ai-document-review-02-figma-refinement.mp4', poster: '/video/ai-document-review-02-figma-refinement.jpg', opens: 'Explore in Figma', ratio: '1280 / 698', alt: '', feature: true },
        ],
      },
      {
        num: '03', title: 'Design system & tokens', tools: 'Figma Variables · Design Tokens · Components',
        description: 'I created and organized Figma variables, design tokens and reusable components to establish a consistent visual language across the interface.',
        media: [
          { src: '/video/ai-document-review-03-tokens.mp4', poster: '/video/ai-document-review-03-tokens.jpg', opens: 'Explore in Figma', ratio: '1280 / 734', alt: '', feature: true },
        ],
      },
      {
        num: '04', title: 'Back to code', tools: 'VS Code · Claude Code · React',
        description: 'I brought the refined Figma designs back into VS Code, using Claude Code to update the React components and align the implementation with the final design.',
        media: [
          { src: '/video/ai-document-review-04-back-to-code.mp4', poster: '/video/ai-document-review-04-back-to-code.jpg', opens: 'View live prototype', ratio: '1280 / 628', alt: '', feature: true },
        ],
      },
    ],
    links: [
      { label: 'Explore in Figma', href: 'https://www.figma.com/design/0o6fZYZgcKvpZlkbjAJFNr/craft--AI-Document-Review-%E2%80%94-Design-System--Copy-?node-id=0-1&t=CHgiHTJI9L2IakrI-1' },
      // Falta la URL del prototipo en vivo: mientras esté vacía, el enlace no aparece
      { label: 'View live prototype', href: '', cursor: 'Open the product' },
    ],
  },
  {
    /*
      Lucide Sync (Laura, 10 Dic 2026): el caso de estudio del 5 Dic (portfolio/design-system/caso-de-estudio.md en
      ~/Documents/listening-room), traducido al inglés lo más fiel posible. PENDIENTE DE QUE LAURA APRUEBE TODOS LOS TEXTOS.
      Las cifras son las reales del trabajo en Figma (28 Nov 2026).
    */
    slug: 'lucide-sync',
    eyebrow: 'DESIGN ENGINEERING / 002',
    title: 'Lucide Sync',
    subtitle: 'Sorting out the foundations and building my own plugin.',
    intro: 'How I turned a multi-brand system with messy variables into a coherent foundation, and built a Figma plugin so the icon library never falls out of sync again.',
    workflow: 'Figma → Claude Code → Figma plugin',
    // Sin tarjeta en Selected work: se abre desde la galería de Craft (Laura, 10 Dic 2026)
    steps: [
      {
        num: '01', title: 'Starting point', tools: '2 brands · 4 modes · 215 variables',
        description: 'The system serves two brands, Laura (my portfolio) and Maux, each with a light and a dark theme: four modes over one collection of semantic tokens. When I audited the files, the system worked, but it couldn’t be maintained.',
        notes: [
          'Names had no shared rule: bg next to background, l / m / s next to sm / md / lg, tracking next to letter-spacing, and states glued to the name (bg-hover).',
          'Tokens had no category: bg/page or text/muted didn’t say they were colours. Some names were generated from values with junk decimals, like font/line-height/122-400002.',
          'Code syntax was disconnected from the name: color/bg/page was exported as var(--paper), so design and code spoke different languages.',
          'Too many colours: 46 primitives, of which Theme used only 24, and the two brands’ greys differed by 1–3 RGB units. There was red for errors but no green or orange for success and warning, and the documentation had fallen out of date.',
        ],
        media: [],
      },
      {
        num: '02', title: 'A naming standard', tools: 'Figma Variables · Code syntax',
        description: 'Before touching anything, I defined rules that would work for every variable.',
        notes: [
          'Category → property → variant → state, lowercase and kebab-case. Full words: background, foreground, letter-spacing, border-width. The state always goes last. One size scale: sm · md · lg · xl.',
          'Primitives are named by value and semantics by role: spacing/16 and color/gray/500 versus color/text/muted and radius/md. The code syntax is the path: color/background/page → var(--color-background-page).',
          'I renamed more than 180 variables across the two files of the system. Figma keeps the links when you rename, so no layer or component lost its token.',
        ],
        media: [],
      },
      {
        num: '03', title: 'Fewer colours, better chosen', tools: 'Figma Variables · Modes',
        description: 'With real usage data, simplifying was easy to justify. I went from 46 to 18 colours: I deleted the ones nothing used and merged gray and stone into one neutral scale shared by both brands.',
        notes: [
          'I added green (success) and orange (warning) with the same logic as red: step 600 for the light modes and 400 for the dark ones. The 600s meet AA contrast for text on white. Every semantic token now points to its new colour, without touching a single layer.',
        ],
        media: [
          { src: '/craft/lucide-sync-media/01-palette.png', alt: 'Final palette: 10 neutrals and 4 accent hues.', ratio: '2080 / 1807', feature: true },
          { src: '/craft/lucide-sync-media/02-text-tokens-4-modes.png', alt: 'Text tokens in the four modes, with the primitive each one points to.', ratio: '2080 / 1039', feature: true },
        ],
      },
      {
        num: '04', title: 'Documentation that doesn’t go stale', tools: 'Figma Variables · Text styles',
        description: 'On the Color page, every swatch is linked to its variable and every column sets a mode, so the table shows the same token in Laura Light, Laura Dark, Maux Light and Maux Dark. If a value changes, the documentation updates itself.',
        notes: [
          '15 text styles are linked to variables: family, style, size, line-height and letter-spacing all come from Theme. The same style appears in Libertinus Serif (Laura) or Bricolage Grotesque (Maux) depending on the mode.',
        ],
        media: [
          { src: '/craft/lucide-sync-media/03-type-laura-maux.png', alt: 'The same text style in the two brands.', ratio: '1940 / 1389', feature: true },
        ],
      },
      {
        num: '05', title: 'Icons: three sizes, three weights', tools: 'Lucide · Components · Variants',
        description: 'The library starts from 40 Lucide icons. Each one is a component set icon/{name} with the property Size = 16 · 24 · 40. Because they all share that property, swapping one icon for another inside a component keeps the size.',
        notes: [
          'The stroke can’t scale in proportion. At 1.5 px on 24, it would be 1 px on 16 (too thin) and 2.5 px on 40 (too heavy). The rule is optical: 1.25 px at 16, 1.5 px at 24, 2 px at 40.',
        ],
        media: [
          { src: '/craft/lucide-sync-media/04-icon-library.png', alt: 'The icon library in the three sizes.', ratio: '1924 / 648', feature: true },
          { src: '/craft/lucide-sync-media/05-house-16-24-40.png', alt: 'house at 16, 24 and 40 px.', ratio: '776 / 416', size: 'half' },
          { src: '/craft/lucide-sync-media/06-settings-16-24-40.png', alt: 'settings at 16, 24 and 40 px.', ratio: '776 / 416', size: 'half' },
        ],
      },
      {
        num: '06', title: 'The plugin: Lucide Sync', tools: 'Figma Plugin API · TypeScript · Claude Code + Figma MCP',
        description: 'Keeping 120 variants in sync with Lucide by hand doesn’t scale. Every new icon or Lucide release meant repeating the same work, and that’s where inconsistencies creep in. So I built a plugin that does it for me.',
        notes: [
          'It reads the official library (lucide-static) at a pinned version, so the result is reproducible, and lets you search by name and by tag. It generates the three sizes applying the stroke rule.',
          'It compensates for scaling. Lucide draws on a 24-unit grid, so for the stroke to measure X px at size S, the SVG stroke-width must be X × 24 / S. For example, 1.25 px at 16 → 1.875.',
          'It updates without breaking anything: if the icon already exists, it replaces the drawing inside each variant but keeps the component, so instances stay linked. One button, “Use the icons on this page”, resyncs the whole library.',
          'I developed it from Claude Code with the Figma MCP, as a generative plugin: TypeScript code and a panel built with Figma’s native controls. Before calling it done, I tested the logic against the real file and checked that the resulting stroke measured exactly 1.25, 1.5 and 2 px.',
        ],
        media: [
          // Falta la captura del panel del plugin abierto en Figma: al dejarla en public/craft/lucide-sync-media/07-plugin-panel.png aparece sola.
          { src: '/craft/lucide-sync-media/07-plugin-panel.png', alt: '', feature: true },
        ],
      },
      {
        num: '07', title: 'What I learned', tools: 'Naming · Data · Automation',
        description: 'Naming is design. The structure of the names decides how the system is found and used, in Figma and in code.',
        notes: [
          'Simplifying needs data. Knowing that only 24 of 46 colours were in use turned a matter of taste into an easy decision.',
          'Optical rules aren’t proportional. Stroke weight is the clearest example.',
          'Automating protects consistency. The plugin doesn’t just save time: it makes the rule apply the same way every time.',
        ],
        media: [],
      },
    ],
    links: [
      // Carpeta del equipo de Figma (Laura, 10 Dic 2026): pide acceso para verla, a propósito. Sin el parámetro fuid (id de usuario).
      { label: 'Explore in Figma', href: 'https://www.figma.com/files/team/1682688404745984137/folder/693116564' },
      { label: 'View the code on GitHub', href: 'https://github.com/laurabenaventeserrano/lucide-sync' },
    ],
  },
];

export const CRAFT: CraftItem[] = [
  {
    id: 'ai-document-review',
    eyebrow: 'CRAFT / 001',
    title: 'AI Document Review',
    // Abre el archivo de Figma (Laura, 26 Nov 2026). La página del proyecto sigue enlazada desde Selected work.
    href: 'https://www.figma.com/design/0o6fZYZgcKvpZlkbjAJFNr/craft--AI-Document-Review-%E2%80%94-Design-System--Copy-?node-id=0-1&t=CHgiHTJI9L2IakrI-1',
    cursor: 'Open in Figma',
    video: '/craft/figma-timelapse.mp4',
    image: '/craft/figma-timelapse.jpg',
    alt: 'Sped-up screen recording of a Figma file for an AI document review: design foundations, text styles, component variants and annotated UX flows being built, with the review panel showing six checks passed.',
    size: 'full',
  },
  {
    // Grabación del scroll de Blueprint Camera_001, sin texto añadido (26 Nov 2026). `alt` es texto nuevo, pendiente de Laura.
    id: 'blueprint-camera',
    title: 'Blueprint Camera',
    href: 'https://laurabenavente.com/lab/camera/',
    cursor: 'Play with prototype',
    video: '/craft/blueprint-camera-scroll.mp4',
    image: '/craft/blueprint-camera-scroll.jpg',
    alt: 'Screen recording of Blueprint Camera_001 scrolled from top to bottom: the sixteen parts of an isometric camera travel into place, then blueprint sheets explain how to take a picture, light, aperture, shutter and ISO.',
    size: 'full',
  },


  {
    // Design System Laura / Maux (Laura, 10 Dic 2026): la página Color de Figma como miniatura; abre la carpeta de Figma
    // (pide acceso, a propósito). `alt` es texto nuevo, pendiente de Laura.
    id: 'design-system',
    title: 'Design System Laura / Maux',
    href: 'https://www.figma.com/files/team/1682688404745984137/folder/693116564',
    cursor: 'Open Design System in Figma',
    image: '/craft/lucide-sync-media/00-color-thumb.png',
    alt: 'The Color page of the design system in Figma: the palette of 18 colours, starting with the grey scale and lilac.',
    size: 'full',
  },
];
