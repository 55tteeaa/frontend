# Documentația frontend

Documentația descrie implementarea curentă din `src/`. Contractele API complete și regulile serverului sunt definite în backend; paginile de mai jos documentează modul în care interfața le folosește.

## Ghiduri

- [Arhitectură și rute](./arhitectura-si-rute.md) — structura aplicației, navigare și protecția paginilor.
- [Autentificare și conturi](./autentificare.md) — login, înregistrare, sesiune, conturi demo și parole.
- [Catalog și rezervarea resurselor](./catalog-si-rezervari.md) — căutare, calendar, disponibilitate și trimiterea unei rezervări.
- [Rezervările mele și cereri](./rezervari-si-cereri.md) — istoric personal, anulări, aprobări și statusuri.
- [Administrare](./administrare.md) — gestionarea resurselor, imaginilor și conturilor.
- [Client API și configurare](./client-api-si-configurare.md) — URL API, Bearer token, erori și CORS.
- [Dezvoltare și verificări](./dezvoltare-si-verificari.md) — structură, comenzi și limitele testării.

## Stack

- React 19 și Vite.
- React Router pentru rute client-side.
- Context React pentru sesiunea de autentificare.
- Tailwind CSS pentru stilizare; `lucide-react` pentru pictograme.
- Clientul comun de HTTP este `src/api/client.js`.

## Limită de scop

Aceste ghiduri descriu interfața și apelurile pe care le face. Autorizarea, validarea finală, persistența și deciziile concurente aparțin backend-ului și nu trebuie deduse doar din validările UI.
