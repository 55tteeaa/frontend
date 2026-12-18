# Client API și configurare

## URL-ul API

`src/api/client.js` definește:

```js
import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
```

Nu există proxy API în Vite. Browserul trimite cererile direct la URL-ul configurat; acesta trebuie să fie accesibil de pe calculatorul pe care rulează browserul. Un nume DNS intern de container nu este suficient pentru browser.

Vite citește `VITE_API_URL` la pornirea serverului de dezvoltare sau la build. Pentru stack-ul Compose rădăcină, valoarea este furnizată din compose. Dacă schimbi portul API, URL-ul browserului trebuie să indice portul host publicat.

Backend-ul trebuie să permită origin-ul UI prin `FRONTEND_URL`. Compose-ul demo root aliniază URL-ul UI și CORS prin variabilele de port documentate în README-ul din rădăcină.

## Comportamentul `apiFetch`

Pentru fiecare cerere, clientul:

1. construiește URL-ul prin alipirea endpoint-ului la `API_URL`;
2. setează `Content-Type: application/json`;
3. atașează `Authorization: Bearer <token>` dacă există `campus_token`;
4. aplică opțiunile și headerele transmise de apelant;
5. parsează răspunsul ca JSON;
6. pentru un răspuns HTTP non-2xx, aruncă `Error` cu mesajul API și păstrează `status`;
7. pentru o eroare `TypeError` de la `fetch`, indică URL-ul API și recomandă verificarea backend-ului/accesibilității.

Rutele pentru fotografii folosesc `API_URL` direct într-un `<img>`, deoarece răspunsul este conținut binar, nu JSON.

## Diagnostic rapid

1. Verifică dacă pagina UI se deschide la URL-ul hostului.
2. Deschide `GET <API_URL>/health` în browser sau `curl`.
3. Dacă browserul afișează eroare de rețea, verifică portul API, configurația `VITE_API_URL`, CORS și dacă API-ul este pornit.
4. Dacă răspunsul este `401`/`403`, verifică sesiunea și rolul, nu conectivitatea.
5. Dacă UI a fost build-uit cu un URL greșit, corectează variabila înainte de a recrea/rebuild-ui imaginea.

## Limite cunoscute

- Clientul presupune răspunsuri JSON pentru endpoint-urile folosite prin `apiFetch`; endpoint-urile binare sunt accesate separat.
- Tokenul este în `localStorage`; nu este cookie `httpOnly`.
- Un restart al API-ului cu un secret JWT efemer nou invalidează tokenurile existente; reconectarea rezolvă situația.
- Configurarea CORS/API nu trebuie confundată: CORS autorizează origin-ul, în timp ce `VITE_API_URL` stabilește destinația cererii.
