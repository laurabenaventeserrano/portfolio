/*
  ENGINEERING AND TOOLS (Laura, 10 Dic 2026): lo que Laura construye para su propio flujo de trabajo:
  plugins de Figma, servidores MCP y skills. Sección propia en la portada (EngineeringSection.tsx).

  Para añadir una pieza, copia una entrada y rellénala. El orden de la lista es el orden en pantalla.
  · `project`: slug de una página de CRAFT_PROJECTS (craft.ts). La tarjeta abre esa página.
  · `href`: enlace externo (GitHub, Figma Community…). Se abre en otra pestaña. Si hay `project`, manda `project`.
  · `image`: miniatura 16:9 opcional en public/. Sin imagen, la tarjeta es solo texto.
  Nada de tarjetas vacías: si la lista está vacía, la sección, su punto lateral y su entrada en el menú no aparecen.
  Los textos son de Laura; los marcados "pendiente" esperan su aprobación.
*/

export type EngineeringKind = 'Figma plugin' | 'MCP server' | 'Skill';

export type EngineeringItem = {
  id: string;
  kind: EngineeringKind;
  title: string;
  /** Una línea: qué hace */
  text: string;
  /** Con qué está hecho, en mono */
  tools: string;
  project?: string;
  href?: string;
  /** Texto de la tag del cursor (por defecto, "Explore the process" o "Open it") */
  cursor?: string;
  image?: string;
  /** Qué se ve en la miniatura, para lectores de pantalla */
  alt?: string;
};

export const ENGINEERING: EngineeringItem[] = [
  {
    // Texto pendiente de Laura (sale del caso de estudio del 5 Dic 2026)
    id: 'lucide-sync',
    kind: 'Figma plugin',
    title: 'Lucide Sync',
    text: 'A Figma plugin that keeps my icon library in sync with Lucide, at 16, 24 and 40 px with the right stroke.',
    tools: 'Figma Plugin API · TypeScript · Claude Code',
    // Abre el código en GitHub (Laura, 10 Dic 2026)
    href: 'https://github.com/laurabenaventeserrano/lucide-sync',
    cursor: 'View on GitHub',
    image: '/craft/lucide-sync-media/06-settings-16-24-40.png',
    alt: 'The settings icon at 16, 24 and 40 px.',
  },
  // MCP (pendiente: Laura lo añadirá)
  // { id: '', kind: 'MCP server', title: '', text: '', tools: '', href: '' },
  // Skills (pendiente: Laura las añadirá)
  // { id: '', kind: 'Skill', title: '', text: '', tools: '', href: '' },
];
