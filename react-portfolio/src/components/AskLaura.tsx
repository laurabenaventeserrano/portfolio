import '../styles/ask.css';
import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LINKS, ROUTES, WORK } from '../content/site';
import { ScrollTrigger } from '../motion/gsap';
import { keepPlace } from '../motion/useSmoothScroll';

/*
  Ask Laura (25 Dic 2026): un chat para preguntarle cosas a Laura, como si fuera ella (referencia: RacheLLM de rachelchen.tech),
  con el sistema del sitio: blanco y negro, línea prisma, Libertinus en el saludo.
  · Se abre con el botón flotante de abajo a la derecha (AskLauraButton) o desde cualquier sitio con openAskLaura().
  · En escritorio el panel empuja la página a un lado (no la tapa); en móvil ocupa la pantalla.
  · Las respuestas llegan en streaming desde /api/ask-laura (server/askLaura.ts). Solo sabe lo que hay en server/knowledge.ts.
  · El modelo puede poner tarjetas de casos ([[card:case1]]) y termina con tres preguntas para seguir ([[next: … | … | …]]).
  · La conversación se guarda en sessionStorage: sobrevive al cambiar de página, no a cerrar la pestaña.
*/

interface Turn { role: 'user' | 'assistant'; content: string; error?: boolean }

/* Lo que se manda al modelo: sin los avisos de error ni la pregunta que no llegó a responderse */
const forModel = (turns: Turn[]) =>
  turns.filter((t, i) => !t.error && !(t.role === 'user' && turns[i + 1]?.error)).map(({ role, content }) => ({ role, content }));

/* Iconos dibujados (trazo de 1,5 px, rejilla de 24, la familia Lucide del sistema). Sin caracteres Unicode haciendo de icono */
const ICONS = {
  restart: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5'],
  close: ['M18 6 6 18', 'm6 6 12 12'],
  send: ['m5 12 7-7 7 7', 'M12 19V5'],
  next: ['m15 10 5 5-5 5', 'M4 4v7a4 4 0 0 0 4 4h12'],
} as const;

function Icon({ name, size = 16 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg className="ask__svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.5 * 24 / size} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

/* El texto de una respuesta, sin marcas, para leerlo en voz alta una vez terminada */
const plain = (raw: string) => parse(raw).parts.filter((_, i) => i % 2 === 0).join(' ').replace(/\*\*/g, '').trim();

/* Encendido en la rama laura-llm (Laura, 25 Dic 2026). Para que responda hace falta ANTHROPIC_API_KEY (Netlify y .env.local). */
export const ASK_LAURA_ENABLED = true;

const STORE = 'ask-laura';
const OPEN = 'ask-laura:open';
const TOGGLE = 'ask-laura:toggle';
const STATE = 'ask-laura:state';

export const openAskLaura = () => window.dispatchEvent(new Event(OPEN));

const SUGGESTIONS: Record<string, string[]> = {
  [ROUTES.home]: ['What does a Product Designer who engineers do?', 'Tell me about your AI product work', 'What kind of role are you looking for?'],
  [ROUTES.case1]: ['Why did you choose deep linking?', 'How did you validate it?', 'What was your role in the migration?'],
  [ROUTES.case2]: ['Where did AI enter the workflow?', 'How does the human review work?', 'What actually shipped?'],
  [ROUTES.case3]: ['How did you use AI to build it?', 'How do the confidence scores work?', 'What changed for the people migrating data?'],
  [ROUTES.case4]: ['Why is this a concept?', 'How does the assistant use context?', 'How does it connect to Case 01?'],
  [ROUTES.case5]: ['How did you design across mobile, TV and voice?', 'What were Living Apps?', 'What was your role at frog?'],
};

/* Tarjetas: la clave es la de ROUTES (case1…case5). Salen de los mismos datos que Selected work. */
const CARDS = new Map(
  WORK.flatMap((w) => {
    const key = Object.entries(ROUTES).find(([, path]) => path === w.to)?.[0];
    return key ? [[key, w] as const] : [];
  }),
);

/* ---------- Texto de la respuesta: párrafos, listas, **negrita** y enlaces. Sin HTML del modelo. ---------- */
const INLINE = /(\*\*[^*]+\*\*|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|github\.com|laurabenavente\.com)[^\s,)]*)/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(part)) return <a key={i} href={`mailto:${part}`}>{part}</a>;
    if (/(linkedin\.com|github\.com|laurabenavente\.com)/.test(part)) {
      const href = part.startsWith('http') ? part : `https://${part}`;
      return <a key={i} href={href} target="_blank" rel="noreferrer">{part}</a>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function Prose({ text }: { text: string }) {
  return (
    <>
      {text.trim().split(/\n{2,}/).filter((b) => b.trim()).map((block, i) => {
        const lines = block.trim().split('\n');
        if (lines.every((l) => /^\s*([-*•]|\d+\.)\s/.test(l))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*•]|\d+\.)\s/, ''))}</li>)}</ul>;
        }
        return <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>;
      })}
    </>
  );
}

/* Separa la respuesta en texto, tarjetas y preguntas para seguir. Mientras llega, esconde una marca a medio escribir. */
function parse(raw: string) {
  let text = raw.replace(/\[\[[^\]]*$/, '');
  let next: string[] = [];
  text = text.replace(/\[\[next:([^\]]*)\]\]/i, (_, list: string) => {
    next = list.split('|').map((q) => q.trim()).filter(Boolean).slice(0, 3);
    return '';
  });
  const parts = text.split(/\[\[card:([\w-]+)\]\]/i);
  return { parts, next };
}

function Card({ id, onGo }: { id: string; onGo: () => void }) {
  const w = CARDS.get(id);
  if (!w) return null;
  return (
    <Link to={w.to} className="ask__card" onClick={onGo} data-cursor="Explore">
      <span className="ask__card-media"><img src={w.img} alt="" loading="lazy" /></span>
      <span className="ask__card-meta"><span>{w.title}</span>{w.status && <span className="ask__card-status"> / {w.status}</span>}</span>
    </Link>
  );
}

function Answer({ raw, onGo }: { raw: string; onGo: () => void }) {
  const { parts } = parse(raw);
  return (
    <>
      {parts.map((part, i) => (i % 2 ? <Card key={i} id={part.toLowerCase()} onGo={onGo} /> : <Prose key={i} text={part} />))}
    </>
  );
}

function Follow({ list, onAsk, label }: { list: string[]; onAsk: (q: string) => void; label: string }) {
  return (
    <ul className="ask__follow" aria-label={label}>
      {list.map((q) => <li key={q}><button type="button" onClick={() => onAsk(q)}><Icon name="next" size={14} />{q}</button></li>)}
    </ul>
  );
}

function load(): Turn[] {
  try { return JSON.parse(sessionStorage.getItem(STORE) ?? '[]') as Turn[]; } catch { return []; }
}

/* Botón flotante abajo a la derecha: el destello de IA y "Ask Laura". Se esconde con el chat abierto */
function AskLauraButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener(STATE, on);
    return () => window.removeEventListener(STATE, on);
  }, []);
  if (!ASK_LAURA_ENABLED || open) return null;
  return (
    <button type="button" className="ask-btn" aria-expanded={open} aria-controls="ask-laura" aria-label="Ask Laura LLM, an AI version of me"
      onClick={() => window.dispatchEvent(new Event(TOGGLE))}>
      {/* Destello de IA: una estrella grande de cuatro puntas y una pequeña (Laura, 25 Dic 2026) */}
      <svg className="ask-btn__mark" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <path className="ask-btn__big" d="M8 4Q8.7 10.3 15 11Q8.7 11.7 8 18Q7.3 11.7 1 11Q7.3 10.3 8 4Z" />
        <path className="ask-btn__small" d="M15.5 1.5Q15.8 4.2 18.5 4.5Q15.8 4.8 15.5 7.5Q15.2 4.8 12.5 4.5Q15.2 4.2 15.5 1.5Z" />
      </svg>
      {/* Solo el icono; el texto aparece al pasar por encima (Laura, 25 Dic 2026) */}
      <span className="ask-btn__txt" aria-hidden="true">Ask Laura LLM</span>
    </button>
  );
}

export default function AskLaura() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>(load);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(turns)); } catch { /* sin almacenamiento: no pasa nada */ } }, [turns]);

  const show = useCallback(() => { opener.current = document.activeElement; setOpen(true); }, []);
  const hide = useCallback(() => {
    setOpen(false);
    if (opener.current instanceof HTMLElement) opener.current.focus();
  }, []);

  useEffect(() => {
    const toggle = () => (open ? hide() : show());
    window.addEventListener(OPEN, show);
    window.addEventListener(TOGGLE, toggle);
    return () => { window.removeEventListener(OPEN, show); window.removeEventListener(TOGGLE, toggle); };
  }, [open, show, hide]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(STATE, { detail: open }));
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') hide(); };
    document.addEventListener('keydown', onKey);
    // La página cambia de ancho: las animaciones con scroll vuelven a medir, y lo que se estaba leyendo no se mueve
    const reflow = (change: () => void) => {
      const restore = keepPlace();
      change();
      requestAnimationFrame(() => { ScrollTrigger.refresh(); restore(); });
    };
    reflow(() => document.documentElement.classList.add('ask-open'));
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      reflow(() => document.documentElement.classList.remove('ask-open'));
    };
  }, [open, hide]);

  // En móvil el panel ocupa la pantalla: al ir a un caso, se cierra
  const go = useCallback(() => { if (window.matchMedia('(max-width: 860px)').matches) setOpen(false); }, []);

  // La lista baja sola mientras llega la respuesta, y al abrir se ve lo último
  useEffect(() => {
    const el = listRef.current;
    if (el && open) el.scrollTop = el.scrollHeight;
  }, [turns, open]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const history = forModel(turns);
    setTurns([...turns, { role: 'user', content: q }, { role: 'assistant', content: '' }]);
    setDraft('');
    setBusy(true);
    setSaid('Laura is typing');
    let final = '';
    const write = (text: string, error = false) => {
      final = text;
      setTurns((all) => {
        const next = all.slice();
        next[next.length - 1] = { role: 'assistant', content: text, ...(error && { error }) };
        return next;
      });
    };
    try {
      const res = await fetch('/api/ask-laura', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: q, history, page: pathname }),
      });
      if (res.status === 429) { write("That's a lot of questions in a row. Give me a minute and ask again.", true); return; }
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => null) as { error?: string } | null;
        write(err?.error ?? `I can't answer right now. Write to me at ${LINKS.emailText}.`, true);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        write(text);
      }
      if (!text.trim()) write(`I can't answer right now. Write to me at ${LINKS.emailText}.`, true);
    } catch {
      write(`I can't answer right now. Write to me at ${LINKS.emailText}.`, true);
    } finally {
      setBusy(false);
      setSaid(plain(final));
      inputRef.current?.focus();
    }
  }

  const submit = (e: FormEvent) => { e.preventDefault(); void ask(draft); };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void ask(draft); }
  };
  const suggestions = SUGGESTIONS[pathname] ?? SUGGESTIONS[ROUTES.home];
  const last = turns[turns.length - 1];
  const follow = !busy && last?.role === 'assistant' ? parse(last.content).next : [];
  if (!ASK_LAURA_ENABLED) return null;

  return (
    <>
    <AskLauraButton />
    <aside id="ask-laura" className="ask" role="dialog" aria-modal="false" aria-labelledby="ask-title" hidden={!open}>
      <header className="ask__head">
        <h2 id="ask-title" className="ask__title">Ask Laura</h2>
        <div className="ask__actions">
          <button type="button" className="ask__icon" onClick={() => { setTurns([]); setSaid(''); inputRef.current?.focus(); }} disabled={busy || turns.length === 0} aria-label="Start again"><Icon name="restart" /></button>
          <button type="button" className="ask__icon" onClick={hide} aria-label="Close Ask Laura"><Icon name="close" /></button>
        </div>
      </header>

      {/* Una sola lectura por respuesta: "Laura is typing" y después la respuesta entera, no cada palabra según llega */}
      <p className="sr-only" role="status">{said}</p>

      <div className="ask__list" ref={listRef} data-lenis-prevent>
        {turns.length === 0 ? (
          <div className="ask__empty">
            <p className="ask__hello">Hi, ask me anything.</p>
            <p className="ask__note">An AI version of me, built with Claude Code and running on Claude, from my portfolio, CV and LinkedIn. It can make mistakes.</p>
            <Follow list={suggestions} onAsk={(q) => void ask(q)} label="Suggested questions" />
          </div>
        ) : (
          <>
            {turns.map((t, i) => (
              <div key={i} className={`ask__msg ask__msg--${t.role}`}>
                {t.role === 'user'
                  ? <p>{t.content}</p>
                  : parse(t.content).parts.join('').trim() || /\[\[card:/i.test(t.content)
                    ? <Answer raw={t.content} onGo={go} />
                    : <p className="ask__typing" aria-hidden="true"><i /><i /><i /></p>}
              </div>
            ))}
            {follow.length > 0 && <Follow list={follow} onAsk={(q) => void ask(q)} label="Ask next" />}
          </>
        )}
      </div>

      <form className="ask__form" onSubmit={submit}>
        <label htmlFor="ask-input" className="sr-only">Ask Laura a question</label>
        <textarea
          id="ask-input" ref={inputRef} rows={1} maxLength={1000}
          value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown}
          placeholder="Ask about my work…" disabled={busy}
        />
        <button type="submit" className="ask__send" disabled={busy || !draft.trim()} aria-label="Send"><Icon name="send" size={18} /></button>
      </form>
    </aside>
    </>
  );
}
