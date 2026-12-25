# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary readers are hiring decision-makers at international tech companies, preferably B2B SaaS, hiring fully remote: Head of Design, Design Director, VP of Product, hiring managers and recruiters. They skim. A recruiter must understand the profile in under ten seconds, and every heading must make sense on its own.

Their job: decide whether Laura Benavente is worth an interview for an **AI Product Designer** role (primary target, confirmed 25 Dec 2026), or for Senior Product Designer and Design Engineer roles.

## Product Purpose

Laura's portfolio site (laurabenavente.com). It exists to win interviews. Success is a hiring reader who, after a skim, can repeat what she does and contacts her or downloads the CV.

## Positioning

- Lead role: AI Product Designer. AI shows in two dimensions, both visible: AI integrated into product experiences, and AI in her own design-and-build workflow. AI is never framed as a productivity shortcut.
- Two realities, shown at once: a Senior Product Designer with 8+ years of shipped product work (Wolters Kluwer, frog / Telefónica), and a practice that has grown into Design Engineering (AI-assisted design and build, prototyping, systems, code).
- Key statement, kept prominent: "I design the product and the system behind it."
- Differentiator: she started in accounting (Madrid, 2008–2010) and later designed software for accounting and tax firms. She understands financial software from both sides: the people using it and the operational system behind it.
- Never minimise the product design career, never present her as a frontend engineer, never invent experience.

## Operating Context

Visitors arrive from a job application, LinkedIn or a recruiter's link, often comparing several candidates. They skim the home page, open one or two cases, and may download the CV PDF. The "Ask Laura" chat lets them ask questions and get answers in Laura's first person, drawn only from her real material.

## Capabilities and Constraints

- Live site: the React app in `react-portfolio/` (React 19, Vite, TypeScript), deployed to Netlify. The static HTML at the repo root is the previous version and is not published.
- Information architecture: Work · Craft · Playground · About · CV · Contact. Case studies are their own routes; categories are AI & Agents · B2B SaaS · Mobile & Connected · Design System & Craft.
- Ask Laura chat: answers only from `server/knowledge.ts`; the API key lives only in Netlify and `.env.local`, never in code or the browser.
- **Source of truth for facts:** when the site, CV and LinkedIn disagree, the site wins (confirmed 25 Dec 2026): 8+ years; "Product Designer" at frog. The CV and LinkedIn are updated to match, and the chat follows the site.
- Undecided: language levels (the site says only "Spanish, English and Dutch"; the CV adds levels and Italian) and freelance dates (the CV and LinkedIn differ; the site gives none).
- Wolters Kluwer and Telefónica work is confidential: a discreet grey footnote at the end of the case, never a badge near the title. Only Movistar/Telefónica screens are cleared to show; `s1-onpremise.jpg` stays unpublished.

## Brand Commitments

- Name: Laura Benavente. Chat name: "Ask Laura".
- Voice: Laura's own words from the site, deck and CV. First person for decisions ("I decided", "I proposed"); the team is credited and plural where honest. Short, direct, specific. Direct titles, no poetic headlines, no generic UX language, no negative constructions about her positioning, no adjectives doing argumentative work. Name the trade-off; state limits precisely.
- New copy is flagged to Laura as new. Existing copy is not rewritten substantially without asking.
- Home hero, approved 25 Dec 2026: "Hello! I'm Laura. / I help companies create meaningful experiences powered by AI".

## Evidence on Hand

- Five cases: CCH iFirm Cloud Migration; AI-Powered Customer Communications (shipped in Canada); AI-Powered Client Data Migration (Adsolut); AI Contextual Assistant for CCH iFirm (concept); Multi-device Product Design for Telefónica (frog).
- Real figures in use, and no others: L → S, 4/5, ~10 sec, 6 / 5 / 1 (Case 01); 3/3, shipped in Canada (Case 02); ~80% accuracy, a day → minutes (Case 03); −12% calls, 2019 (Case 04).
- Craft: AI Document Review process (Figma timelapse in `public/craft/`), Lucide Sync Figma plugin (github.com/laurabenaventeserrano/lucide-sync).
- CV PDF, LinkedIn, GitHub, Instagram @havingfunwithai_ (links in `src/content/site.ts`).
- Absent, never to be fabricated: metrics, testimonials, clients, projects or outcomes beyond the above. Never render a number that is not a real value.

## Product Principles

1. Ten-second clarity: the profile and the lead role are clear on first skim.
2. Real or nothing: no invented numbers, outcomes, clients or experience; the chat repeats only what Laura has said.
3. Her decisions, visible: every case names what she decided and why, with the trade-off.
4. Both careers at once: shipped product design and the Design Engineering / AI practice support each other; neither is minimised.
5. The work leads: cases are calm and content-first; personality lives on the home page and the Playground.

## Accessibility & Inclusion

- Reduced motion and no-JS must still show all content.
- Text, images and videos have no entrance animation; movement is only on elements (portrait, ticker, About photo, lab fan, cursor).
- Keyboard focus visible; the chat and its trigger are reachable and labelled for screen readers.
