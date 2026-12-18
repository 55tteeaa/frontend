# Arhitectură și rute

## Organizare

- `src/main.jsx` montează aplicația React, routerul și stilurile globale.
- `src/App.jsx` definește rutele, restaurarea vizuală a temei și porțile de acces pe bază de sesiune/rol.
- `src/context/AuthContext.jsx` deține sesiunea utilizatorului și operațiile de autentificare.
- `src/api/client.js` este clientul HTTP comun.
- `src/pages/` conține paginile funcționale.
- `src/components/Layout.jsx` și `src/components/Sidebar.jsx` definesc cadrul navigabil după autentificare.
- `src/index.css` și Tailwind furnizează stilurile globale și temele.

## Ciclul de pornire

1. `main.jsx` montează `App` într-un `React.StrictMode`.
2. `App` învelește routerul cu `AuthProvider`.
3. La inițializare, `AuthContext` citește tokenul `campus_token` din `localStorage`.
4. Dacă tokenul există, interfața cere `/auth/me`; datele locale ale utilizatorului sunt actualizate numai după validarea API.
5. Cât timp validarea rulează, se afișează ecranul de inițializare. Sesiunea invalidă este eliminată; la o eroare temporară de rețea este afișat un mesaj de autentificare.

## Rute

| Rută | Acces | Pagină |
|---|---|---|
| `/login` | Publică | Login |
| `/register` | Publică | Înregistrare student |
| `/` | Autentificat | Catalog resurse |
| `/resursa/:id` | Autentificat | Detalii și rezervare resursă |
| `/rezervarile-mele` | Autentificat | Rezervările utilizatorului curent |
| `/setari` | Autentificat | Date cont și schimbare parolă |
| `/schimba-parola` | Autentificat | Formular forțat pentru parola temporară |
| `/admin/cereri` | Administrator | Cereri în așteptare |
| `/admin/istoric` | Administrator | Cereri soluționate |
| `/admin/resurse` | Administrator | CRUD resurse și imagini |
| `/admin/utilizatori` | Administrator | Utilizatori și resetare parolă |

Rutele publice neautentificate redirecționează către `/login`, păstrând destinația solicitată pentru navigarea ulterioară. După autentificare, utilizatorul fără acces admin este trimis din rutele admin la catalog.

Dacă `user.mustChangePassword` este adevărat, restul rutelor sunt blocate până la schimbarea parolei. La final, studentul ajunge în catalog, iar administratorul la cereri.

## Navigare și temă

`Layout` afișează meniul și datele contului. Meniul permite deconectarea, care elimină tokenul și utilizatorul local. Bara laterală este diferită pentru student și administrator.

Tema (`light`, `dark`, `pink`, `neon`) se păstrează în `localStorage` sub `campus-theme` și este aplicată ca atribut `data-theme` pe elementul `<html>`.
