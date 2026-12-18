# Rezervările mele și cererile administratorului

## Rezervările utilizatorului

Pagina `/rezervarile-mele` solicită `GET /bookings/me` și afișează resursa, locația, data, intervalul, scopul și statusul. Data este formatată în română; comparația pentru anulare folosește fusul `Europe/Bucharest`.

Statusuri vizibile:

- `PENDING` — în așteptare;
- `APPROVED` — aprobată;
- `REJECTED` — respinsă;
- `CANCELLED` — anulată.

Butonul de anulare apare doar pentru rezervări `PENDING` sau `APPROVED` al căror început este în viitor. După confirmarea din dialog, UI-ul trimite `DELETE /bookings/:id` și reîncarcă lista. Backend-ul verifică din nou proprietatea, statusul și timpul; erorile sale sunt afișate în pagină. Anularea păstrează rezervarea în istoric, nu o șterge.

## Cereri pentru administrator

`/admin/cereri` încarcă `GET /bookings/admin?status=PENDING`. Administratorul poate aproba sau respinge fiecare cerere:

- aprobare: `PATCH /bookings/:id/status` cu `{ status: "APPROVED" }`;
- respingere: același endpoint cu `{ status: "REJECTED" }`.

Acțiunile dezactivează temporar butoanele cererii, apoi reîncarcă lista și indicatorii. Mesajele de eroare API sunt expuse în pagină.

Indicatorii prezintă numărul de cereri în așteptare, resursele unice solicitate, departamentele implicate și următoarea cerere programată. Ei sunt furnizați de răspunsul backend și continuă să reprezinte cererile pending inclusiv în pagina de istoric.

## Istoric

`/admin/istoric` cere `GET /bookings/admin?status=HISTORY`. Istoricul arată cererile soluționate cu status aprobată, respinsă sau anulată. În modul istoric nu există butoane de aprobare/respingere.

Nu se trimit notificări e-mail. Studenții verifică statusul actualizat din pagina proprie de rezervări.

## Fișiere relevante

- `src/pages/MyBookings.jsx`
- `src/pages/AdminRequests.jsx`
- `src/components/Sidebar.jsx`
- `src/App.jsx`

Autorizarea reală și tranzițiile valide de status sunt responsabilitatea API-ului; ascunderea rutei în UI nu înlocuiește protecția backend.
