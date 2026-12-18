# Administrare

## Acces

Rutele de administrare și elementele de meniu sunt afișate utilizatorului cu `role === "ADMIN"`. Backend-ul trebuie să aplice aceeași autorizare; regulile clientului nu sunt o limită de securitate.

## Cereri și istoric

Funcționalitatea de aprobare, respingere și istoric este documentată în [Rezervările mele și cereri](./rezervari-si-cereri.md).

## Resurse

Pagina `/admin/resurse` încarcă `GET /resources` și permite:

- creare: `POST /resources`;
- editare: `PUT /resources/:id`;
- ștergere: `DELETE /resources/:id`;
- încărcare/înlocuire imagine: `PUT /resources/:id/image`.

Formularul include cod, nume, subtitlu, descriere, departament, tip de echipament, locație, durata maximă, cerința de aprobare și regulile resursei. Codul este normalizat cu majuscule, durata este convertită în număr, iar regulile sunt transformate din linii într-o listă fără valori goale.

Imaginile acceptate de interfață sunt JPEG, PNG și WebP, maximum 5 MiB. Imaginea este citită în browser cu `FileReader`, apoi trimisă ca Base64 împreună cu tipul MIME. Backend-ul trebuie să valideze din nou tipul și dimensiunea.

Ștergerea cere confirmare explicită, avertizând că rezervările asociate sunt șterse definitiv prin comportamentul API/DB. Acțiunile de creare, editare, încărcare și ștergere afișează mesaje de succes sau eroare.

## Conturi utilizator

Pagina `/admin/utilizatori` solicită `GET /auth/users` și afișează numele, e-mailul, rolul, departamentul și dacă utilizatorul trebuie să schimbe parola.

Pentru resetarea unui alt utilizator, adminul confirmă acțiunea, iar UI trimite `POST /auth/users/:id/reset-password`. Răspunsul conține o parolă temporară generată de server; aceasta este afișată în pagină o singură dată în sesiunea UI și trebuie comunicată utilizatorului printr-un canal sigur. Utilizatorul trebuie să o schimbe la prima autentificare.

Butonul este dezactivat pentru contul admin curent. Pentru propria parolă se folosește pagina Setări cont. Nu închide sau reîncărca pagina înainte să notezi în siguranță parola temporară, deoarece UI-ul nu o poate recupera ulterior.

## Fișiere relevante

- `src/pages/AdminResources.jsx`
- `src/pages/AdminUsers.jsx`
- `src/pages/AdminRequests.jsx`
- `src/components/Sidebar.jsx`
- `src/App.jsx`
