# Catalog și rezervarea resurselor

## Catalog

Pagina `/` încarcă resursele prin `GET /resources`. La schimbarea filtrelor, trimite parametrii:

- `search` — text de căutare;
- `department` — departament sau `ALL`;
- `equipmentType` — tip de echipament sau `ALL`;
- `sort` — `recommended` sau `name`.

Opțiunile vizibile pentru departament și tip sunt declarate în `HomeCatalog.jsx`; dacă modelul evoluează, lista UI trebuie ținută în acord cu API-ul și datele existente. Catalogul afișează eticheta dacă resursa necesită aprobare și folosește fotografia API sau un fallback local/icon.

În implementarea actuală, o eroare de încărcare în catalog este scrisă în consola browserului; pagina nu are un mesaj inline dedicat și va afișa lista goală după oprirea încărcării.

## Detalii și disponibilitate

Selectarea unei resurse deschide `/resursa/:id`. Frontend-ul cere în paralel:

- `GET /resources/:id` pentru descriere, locație, reguli și `maxHours`;
- `GET /bookings/resource/:id?startDate=...&endDate=...` pentru intervalele ocupate ale săptămânii afișate.

Calendarul:

- începe cu săptămâna curentă, luni–duminică;
- permite navigarea spre săptămâna următoare și nu permite întoarcerea înainte de săptămâna curentă;
- afișează zilele lucrătoare și intervalele orare 08:00–17:00 (sloturi cu început 08:00–16:00);
- tratează orele trecute în fusul `Europe/Bucharest` ca indisponibile;
- dezactivează weekendurile și arată ocuparea furnizată de backend;
- nu verifică sărbătorile legale.

Datele se reîncarcă atunci când se schimbă resursa, săptămâna sau după trimiterea unei rezervări. Până la terminarea cererii, grila folosește placeholder-e pentru intervalele săptămânii cerute.

## Selectarea duratei

Utilizatorul selectează un slot liber și apoi alege o durată consecutivă. Opțiunile sunt intersecția dintre:

1. maxim 4 ore per rezervare;
2. `resource.maxHours`;
3. orele care rămân până la închiderea programului;
4. orele consecutive încă libere în acea zi.

UI-ul trimite `POST /bookings` cu `resourceId`, `date`, `startHour`, `endHour` și `purpose`. Durata este reprezentată prin diferența dintre ora de sfârșit și cea de început. Serverul revalidează datele, programul și suprapunerile; o cursă concurentă poate întoarce `409`, afișat utilizatorului.

După succes:

- pentru resurse fără aprobare, mesajul confirmă rezervarea;
- pentru resurse care cer aprobare, mesajul confirmă trimiterea cererii;
- se reîncarcă disponibilitatea, iar utilizatorul poate deschide „Rezervările mele”.

## Stări și erori

Sloturile ocupate includ rezervările active `PENDING` și `APPROVED`, conform răspunsului API. Rezervările `CANCELLED` nu mai blochează disponibilitatea. Frontend-ul nu este sursa autoritativă: orice regulă vizuală este verificată din nou în backend.

Erorile API (inclusiv conflictul de rezervare) sunt prezentate în zona de feedback ca alertă. Succesul este prezentat distinct și nu este afișat ca eroare.

## Fișiere și endpoint-uri

- `src/pages/HomeCatalog.jsx` — listare, căutare, filtrare, sortare.
- `src/pages/ResourceBooking.jsx` — detalii, calendar și creare rezervare.
- `src/api/client.js` — transportul HTTP.
- `GET /resources`, `GET /resources/:id`, `GET /bookings/resource/:resourceId`, `POST /bookings`.
