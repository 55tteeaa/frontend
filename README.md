# Campus Cercetare — Frontend

Interfața React 19 + Vite pentru catalogul resurselor universitare, rezervări și administrare.

## Comenzi

Din `frontend/`:

```sh
npm ci
npm run dev
npm run lint
npm run build
```

Vite pornește implicit pe `http://localhost:5173`. Nu există proxy API; configurează `VITE_API_URL` (implicit `http://localhost:4000/api`) pentru adresa accesibilă din browser.

## Funcționalități

- Autentificare și creare cont student cu adresă `@student.usv.ro`.
- Cont demo local: `andrei.popescu@student.usv.ro` / `CampusDemo2026!` (butonul de completare este pe pagina de login).
- Cont demo administrator: `elena.rusu@usv.ro` / `CampusAdmin2026!` (schimbarea parolei este cerută la prima autentificare).
- Catalog și detalii pentru resurse, rezervare pentru zile lucrătoare viitoare, până la patru ore continue.
- Rezervările proprii, starea cererilor și anularea rezervărilor viitoare.
- Panou administrator pentru cereri, resurse și resetarea parolelor utilizatorilor.

Autentificarea nu include verificare de e-mail sau resetare automată prin e-mail. Contul demo are date publice și este doar pentru demonstrații locale; nu îl folosi într-un deployment public. Tokenul JWT este păstrat în `localStorage`; folosește HTTPS în afara dezvoltării locale.

## Structură

- `src/pages/` — paginile aplicației.
- `src/components/` — componente comune și navigare.
- `src/context/` — starea sesiunii.
- `src/api/client.js` — client API comun cu Bearer token.

Nu edita manual `node_modules/` sau `dist/`. Nu sunt configurate teste frontend ori type-check.
