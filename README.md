# Manoj Rugvedi — Portfolio

A dark, terminal/IDE-inspired portfolio built with React + Vite. The header behaves like
a real shell: it boots with a startup log, then accepts typed commands
(`about`, `projects`, `contact`, `whoami`, `help`, `clear`, and the easter egg
`sudo hire-me`) that scroll to the matching section, styled like open files in an editor
(line numbers, syntax-highlighted tokens, hover row highlight).

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Deploy

**Vercel**
```bash
npm i -g vercel
vercel
```
Framework preset: Vite. No extra config needed.

**Netlify**
```bash
npm run build
```
Drag the generated `dist/` folder into Netlify, or connect the repo with:
- Build command: `npm run build`
- Publish directory: `dist`

## Before you publish — placeholders to replace

Search for these and swap in your real details:

| File | What to update |
|---|---|
| `src/App.jsx` → `ContactSection` | `your.email@example.com`, GitHub URL, LinkedIn URL, phone number |
| `src/App.jsx` → `PROJECTS` array | Tighten/adjust each project's `desc` and `tags` to match exactly what you want a recruiter to see — these are written from what I know of your projects, so double-check accuracy |
| `index.html` | `<title>` and meta description if you want a different tagline |

## Customizing

- **Colors**: all in `src/index.css` under `:root` — change the `--syn-*` variables to re-theme the whole syntax-highlight palette.
- **Add a project**: add an object to the `PROJECTS` array in `src/App.jsx` — it'll automatically render as an expandable file.
- **Add a command**: add a `case` to the `switch` inside `runCommand` in `TerminalNav`.
- **Resume download**: if you want a "resume" command that opens a PDF, drop the file in `public/` (e.g. `public/resume.pdf`) and add a case that does `window.open('/resume.pdf')`.

## Accessibility notes already handled

- Respects `prefers-reduced-motion` (boot sequence and reveal animations turn off).
- Keyboard-focusable command chips and links with visible focus rings.
- Responsive down to small mobile widths (line-number gutter hides on narrow screens).
