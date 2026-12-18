# Autentificare și conturi

## Login

Pagina `/login` cere e-mail și parolă și trimite `POST /auth/login` cu `{ email, password }`. Emailul este trimis cu spațiile marginale eliminate. În caz de succes, răspunsul conține tokenul și utilizatorul public; sesiunea este salvată în `localStorage`.

Destinația după login:

- administratorul ajunge implicit la `/admin/cereri`;
- studentul ajunge implicit la `/`;
- dacă utilizatorul a fost redirecționat de la o rută protejată, acea destinație este restaurată;
- schimbarea obligatorie a parolei are prioritate asupra rutelor obișnuite.

Erorile de validare/server sunt afișate pe formular. Dacă browserul nu poate contacta API-ul, clientul prezintă URL-ul API și recomandă verificarea backend-ului și a accesibilității din browser.

### Conturi demo locale

Pagina login are butoane separate de completare a datelor pentru:

- student: `andrei.popescu@student.usv.ro` / `CampusDemo2026!`;
- administrator: `elena.rusu@usv.ro` / `CampusAdmin2026!`.

Parola demo de administrator trebuie schimbată la prima conectare. Aceste acreditări sunt publice, exclusiv pentru demonstrații locale și nu trebuie folosite într-o instalare publică. Seed-ul backend trebuie să fi rulat pentru ca utilizatorii să existe.

## Înregistrare

`/register` colectează nume, e-mail, facultate/departament și parolă cu confirmare. Interfața limitează lungimea câmpurilor, cere minimum 12 caractere pentru parolă și folosește `pattern` pentru domeniul `@student.usv.ro`.

Formularul trimite `POST /auth/register` cu `name`, `email`, `department`, `password`. Backend-ul creează exclusiv roluri `STUDENT`; la succes, utilizatorul este autentificat și trimis în catalog. Un e-mail deja înregistrat produce o eroare afișată în formular.

Nu există verificare prin e-mail. Restricția domeniului este validată și pe server; validarea browserului nu reprezintă o măsură de autorizare.

## Restaurare și închidere sesiune

- Cheile browserului: `campus_token`, `campus_user`.
- Tokenul Bearer este atașat automat de `apiFetch`.
- La încărcare, utilizatorul cache-uit nu este acceptat ca dovadă de login: se solicită `/auth/me`.
- Răspunsurile `401`/`403` la restaurare elimină tokenul și utilizatorul.
- O eroare de conectivitate nu șterge tokenul; utilizatorul vede mesajul că sesiunea nu a putut fi validată.
- Deconectarea șterge ambele chei.

Tokenul este păstrat în `localStorage`, nu într-un cookie `httpOnly`. Adecvat pentru demo local, acest mecanism necesită HTTPS și evaluare suplimentară înaintea unei expuneri publice.

## Schimbarea parolei

`/setari` permite utilizatorului autentificat să-și schimbe parola. Se trimit parola curentă și parola nouă la `POST /auth/change-password`. Formularul confirmă parola nouă și impune minimum 12 caractere; backend-ul verifică parola curentă și respinge reutilizarea ei.

Pentru un cont cu `mustChangePassword`, ruta obligatorie `/schimba-parola` cere parola temporară și o parolă nouă. Nu există flux de recuperare automată sau trimitere e-mail.

## Fișiere relevante

- `src/pages/Login.jsx`, `src/pages/Register.jsx`, `src/pages/PasswordChange.jsx`
- `src/context/AuthContext.jsx`
- `src/App.jsx`
- `src/api/client.js`
