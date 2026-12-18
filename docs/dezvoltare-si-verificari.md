# Dezvoltare și verificări

## Cerințe

- Node.js compatibil cu imaginea proiectului (Node 20).
- Dependențele existente, instalate din lockfile cu `npm ci`.
- API disponibil la `VITE_API_URL`; pentru stack-ul complet, folosește instrucțiunile din [README-ul rădăcinii](../../README.md).

## Comenzi

Din `frontend/`:

```sh
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

- `dev` pornește serverul Vite pe portul `5173`.
- `lint` execută Oxlint.
- `build` generează aplicația optimizată în `dist/`.
- `preview` servește build-ul local pentru verificare.

Nu există script `test` sau `type-check` în `package.json`. Nu afirma existența unor teste frontend automate până când nu sunt adăugate explicit.

## Build container

Dockerfile-ul frontend folosește `npm ci`, copiază aplicația și pornește Vite pe portul `5173`. Compose-ul rădăcină pornește frontend-ul împreună cu API-ul și PostgreSQL; pentru instrucțiuni Fedora/Podman sau Docker Compose, vezi README-ul rădăcinii.

## Structură

```text
src/
  api/          client HTTP și URL API
  components/   layout și navigare
  context/      sesiune utilizator
  pages/        ecranele funcționale
  App.jsx       rutare și protecție de acces
  main.jsx      montarea aplicației
```

## Convenții și diagnostic

- Păstrează apelurile HTTP prin `apiFetch`, cu excepția conținutului binar afișat direct.
- Păstrează traducerile UI în română și expune erorile de server într-un mod vizibil.
- Validarea din UI este pentru experiența utilizatorului; backend-ul revalidează datele și permisiunile.
- Modificările de endpoint, payload sau răspuns trebuie aliniate cu backend-ul.
- Nu edita manual `node_modules/` sau `dist/`; `dist/` este generat la build.
- La lint sunt cunoscute două avertismente în alte module: exportul `useAuth` din context și efectul din `AdminResources`. Nu sunt erori de build.
