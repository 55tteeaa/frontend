# Campus Cercetare — Frontend

Interfața React 19 + Vite pentru catalogul resurselor universitare, rezervări și administrare.

## Pornire rapidă

Pentru stack-ul complet din rădăcina proiectului, inclusiv PostgreSQL și API, urmează [instrucțiunile principale](../README.md). Pentru dezvoltarea izolată a frontend-ului:

```sh
npm ci
npm run dev
```

Vite pornește implicit la `http://localhost:5173`. API-ul implicit este `http://localhost:4000/api`; nu există proxy Vite.

## Funcționalități

- Conturi de student, login email/parolă și fluxuri de schimbare a parolei.
- Catalog de resurse și rezervări de intervale consecutive de 1–4 ore.
- Gestionarea rezervărilor și a solicitărilor de aprobare.
- Administrarea resurselor, imaginilor și conturilor.

Pentru dezvoltare locală există conturi demo afișate direct pe pagina de login. Credențialele demo sunt publice, nu sunt sigure pentru deploy public și parola de administrator trebuie schimbată la prima conectare.

## Documentație tehnică

Documentația detaliată, organizată după funcționalitate, se găsește în [frontend/docs/](./docs/README.md).

## Comenzi disponibile

```sh
npm run dev
npm run lint
npm run build
npm run preview
```

Nu sunt configurate teste automate frontend sau un script de type-check. Nu edita manual `node_modules/` sau `dist/`.
