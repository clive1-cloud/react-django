# Stock Prediction Portal: Project Documentation

A full-stack web app with a **Django REST Framework (DRF)** backend and a **React (Vite)** frontend.
Right now it covers user **registration**, **JWT login**, **logout**, **protected pages** and **automatic token refresh**. These form the base for the stock prediction features to come.

---

## Contents

1. [Architecture at a glance](#1-architecture-at-a-glance)
2. [Folder structure](#2-folder-structure)
3. [Getting started (run the project)](#3-getting-started-run-the-project)
4. [Building it from scratch, step by step](#4-building-it-from-scratch-step-by-step)
5. [How DRF and React are integrated](#5-how-drf-and-react-are-integrated)
6. [File-by-file reference](#6-file-by-file-reference)
7. [Request flows (end to end)](#7-request-flows-end-to-end)
8. [How to add a new feature](#8-how-to-add-a-new-feature)
9. [Known issues and suggested improvements](#9-known-issues-and-suggested-improvements)

---

## 1. Architecture at a glance

```
 Browser  http://localhost:5173                     Django  http://127.0.0.1:8000
┌──────────────────────────────────┐              ┌──────────────────────────────────┐
│ React (Vite)                     │   JSON over  │ Django + DRF                     │
│                                  │     HTTP     │                                  │
│ Register.jsx ── axios ───────────┼─────────────►│ /api/v1/register/      RegisterView│
│ Login.jsx    ── axios ───────────┼─────────────►│ /api/v1/token/         (simplejwt)│
│ Dashboard.jsx── axioInstance ────┼─────────────►│ /api/v1/protected-view/ ProtectedView│
│ axioInstance (auto refresh) ─────┼─────────────►│ /api/v1/token/refresh/ (simplejwt)│
│                                  │◄─────────────┤                                  │
│ localStorage: accessToken,       │   CORS allows│ SQLite db: auth_user table       │
│               refreshToken       │   :5173      │                                  │
└──────────────────────────────────┘              └──────────────────────────────────┘
```

* **Two separate servers.** Django serves only JSON (no HTML pages), and React serves the user interface.
* **CORS** (`django-cors-headers`) lets the browser accept responses from Django even though they come from a different origin (another port).
* **JWT** (`djangorestframework-simplejwt`) handles authentication. On login, Django returns an *access* token and a *refresh* token. React stores both and sends the access token in an `Authorization: Bearer …` header on protected requests.

---

## 2. Folder structure

```
backend/
├── DOCUMENTATION.md          ← this file
├── .gitignore                ← ignores .env, db.sqlite3, node_modules, .venv ...
├── .venv/                    ← Python virtual environment (not committed)
├── drf/                      ← DJANGO BACKEND
│   ├── .env                  ← SECRET_KEY, DEBUG (not committed)
│   ├── requirements.txt      ← Python packages
│   ├── manage.py             ← Django command-line tool
│   ├── db.sqlite3            ← database (not committed)
│   ├── drf/                  ← project package (settings + root URLs)
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py / asgi.py
│   ├── accounts/             ← app: user serializer + views
│   │   ├── serializers.py
│   │   └── views.py
│   └── api/                  ← app: all /api/v1/ routes
│       └── urls.py
└── frontend-react/           ← REACT FRONTEND
    ├── .env                  ← VITE_BACKEND_BASE_API (not committed)
    ├── index.html            ← the single HTML page; loads Bootstrap + main.jsx
    ├── package.json          ← npm scripts and dependencies
    ├── vite.config.js
    └── src/
        ├── main.jsx          ← entry point
        ├── App.jsx           ← routes + layout
        ├── AuthProvider.jsx  ← global login state (Context)
        ├── PrivateRoute.jsx  ← guard: only logged-in users
        ├── PublicRoute.jsx   ← guard: only logged-out users
        ├── axioInstance.js   ← axios with token header + auto refresh
        ├── assets/css/style.css
        └── components/
            ├── Header.jsx, Footer.jsx, Button.jsx, Main.jsx
            ├── Register.jsx, Login.jsx
            └── Dashboard/Dashboard.jsx
```

---

## 3. Getting started (run the project)

### Prerequisites
* Python 3.12+
* Node.js 20+ and npm

### 3.1 Backend (Django)

```bash
cd backend
python -m venv .venv                  # create the virtual environment (once)
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate

cd drf
pip install -r requirements.txt
```

Create **`drf/.env`**:

```
SECRET_KEY=put-a-long-random-string-here
DEBUG=True
```

(To generate a key, run `python -c "from django.core.management.utils import get_random_secret_key as g; print(g())"`.)

```bash
python manage.py migrate              # creates db.sqlite3 and the auth_user table
python manage.py createsuperuser      # optional: admin login for /admin/
python manage.py runserver            # http://127.0.0.1:8000
```

### 3.2 Frontend (React)

In a **second terminal**:

```bash
cd backend/frontend-react
npm install
```

Create **`frontend-react/.env`**:

```
VITE_BACKEND_BASE_API=http://127.0.0.1:8000/api/v1/
```

```bash
npm run dev                           # http://localhost:5173
```

### 3.3 Try it
1. Open http://localhost:5173 and click **register** to create an account.
2. Click **login** and sign in. The header now shows **Dashboard** and **Logout**.
3. Open **Dashboard**. The browser console (F12) should show `success: {status: "request was permitted"}`.
4. Click **Logout**. If you then go to `/dashboard`, you are redirected to `/login`.

---

## 4. Building it from scratch, step by step

This section repeats the order in which the project was built, so you can rebuild it or use it as a template.

### Step 1: Create the Django project and apps
```bash
pip install django djangorestframework python-decouple
django-admin startproject drf          # creates drf/manage.py and drf/drf/settings.py ...
cd drf
python manage.py startapp accounts     # user logic
python manage.py startapp api          # API route list
```
Add `'rest_framework'`, `'accounts'` and `'api'` to `INSTALLED_APPS` in `settings.py`.
Move `SECRET_KEY` and `DEBUG` into `.env` and read them with `config()` from `decouple`.

### Step 2: Route the API
* `drf/urls.py`: `path('api/v1/', include('api.urls'))`
* Create `api/urls.py` with an empty `urlpatterns = []`. You fill it in during the next steps.

### Step 3: Registration endpoint (serializer → view → URL)
1. **Serializer** (`accounts/serializers.py`): a `ModelSerializer` for Django's `User` with `fields = ['username','email','password']`. Make `password` `write_only` and override `create()` to call `User.objects.create_user()` so the password is **hashed**.
2. **View** (`accounts/views.py`): `RegisterView(generics.CreateAPIView)` with `serializer_class = UserSerializer` and `permission_classes = [AllowAny]`.
3. **URL** (`api/urls.py`): `path('register/', UserViews.RegisterView.as_view())`.
4. Test it with DRF's browsable API at http://127.0.0.1:8000/api/v1/register/.

> This *serializer → view → URL* pattern is the recipe for every DRF endpoint.

### Step 4: Create the React app
```bash
npm create vite@latest frontend-react -- --template react
cd frontend-react
npm install axios react-router-dom bootstrap
```
Add the Bootstrap CDN `<link>` to `index.html`, then create `src/assets/css/style.css` and import it in `App.jsx`.

### Step 5: Layout components
* `Button.jsx`: a reusable `<Link>` styled as a button, with `text`, `class` and `url` props.
* `Header.jsx`, `Footer.jsx`, `Main.jsx`.
* In `App.jsx`, wrap everything in `<BrowserRouter>`, put `<Header/>` and `<Footer/>` outside `<Routes>` so they appear on every page, and add `<Route path='/' element={<Main/>}/>`.

### Step 6: Allow React to call Django (CORS)
```bash
pip install django-cors-headers
```
In `settings.py`, add `'corsheaders'` to `INSTALLED_APPS`, add `'corsheaders.middleware.CorsMiddleware'` at the **top** of `MIDDLEWARE`, and set `CORS_ALLOWED_ORIGINS = ['http://localhost:5173']`.
Without this step, the browser console shows *"blocked by CORS policy"*.

### Step 7: Register page
Create `Register.jsx` with controlled inputs (`useState` + `value` + `onChange`). On submit, it runs `axios.post('http://127.0.0.1:8000/api/v1/register/', {username,email,password})`. If Django returns 400, the response body is `{field: [messages]}`. The component saves that in `errors` and shows each message under its input. Add the route `/register`.

### Step 8: JWT login on the backend
```bash
pip install djangorestframework-simplejwt
```
* `settings.py`: set `REST_FRAMEWORK = {'DEFAULT_AUTHENTICATION_CLASSES': ('rest_framework_simplejwt.authentication.JWTAuthentication',)}` and `SIMPLE_JWT` lifetimes.
* `api/urls.py`: add `token/` → `TokenObtainPairView` and `token/refresh/` → `TokenRefreshView`.

### Step 9: Login page + global auth state
1. `AuthProvider.jsx`: `createContext()` plus a provider holding `isLoggedIn`, which starts as `true` if `localStorage` already has an `accessToken`.
2. In `App.jsx`, wrap the app in `<AuthProvider>`.
3. `Login.jsx`: POST to `/token/`, save `access` and `refresh` in `localStorage`, call `setIsLoggedIn(true)`, and navigate home.
4. In `Header.jsx`, read `isLoggedIn` to switch between **login/register** and **Dashboard/Logout**. Logout removes the tokens and sets `isLoggedIn` to `false`.

### Step 10: Protected endpoint + route guards
* Backend: add `ProtectedView(APIView)` with `permission_classes = [IsAuthenticated]` and route it as `protected-view/`.
* Frontend: `PrivateRoute.jsx` renders its child page only when the user is logged in, and otherwise redirects to `/login`. `PublicRoute.jsx` does the reverse for `/login` and `/register`.
* Create `Dashboard.jsx` and route it as `/dashboard`, wrapped in `PrivateRoute`.

### Step 11: axios instance with interceptors
`axioInstance.js`:
* `baseURL` comes from `import.meta.env.VITE_BACKEND_BASE_API`.
* The **request interceptor** adds `Authorization: Bearer <accessToken>`.
* The **response interceptor** handles a `401` like this: it calls `token/refresh/` with the refresh token, saves the new access token, and repeats the original request once.

Dashboard calls `protected-view/` through this instance.

---

## 5. How DRF and React are integrated

| Concern | Django side | React side |
|---|---|---|
| **Base address** | `drf/urls.py` mounts `api/v1/` | `.env` → `VITE_BACKEND_BASE_API`, used by `axioInstance.js` |
| **Cross-origin access** | `corsheaders` + `CORS_ALLOWED_ORIGINS=['http://localhost:5173']` | Vite dev server runs on port 5173 |
| **Data format** | Serializers convert models ↔ JSON; `Response()` returns JSON | axios sends JS objects as JSON and parses JSON in `response.data` |
| **Validation errors** | Serializer returns `400 {"field": ["msg"]}` | `Register.jsx` puts `error.response.data` in `errors` state and shows each message under its field |
| **Login** | `TokenObtainPairView` → `{access, refresh}` | `Login.jsx` stores the tokens in `localStorage` |
| **Who is the user?** | `JWTAuthentication` reads the `Authorization: Bearer` header | `axioInstance` request interceptor adds it |
| **Access control** | `IsAuthenticated` → 401 if no valid token | `PrivateRoute` hides pages; the interceptor refreshes on 401 |
| **Token expiry** | `SIMPLE_JWT`: access 120 min, refresh 1 day | Response interceptor → `token/refresh/` |
| **Logout** | Nothing (JWT is stateless) | `Header.jsx` deletes the tokens and sets `isLoggedIn=false` |

### Endpoint reference

| Method | URL | Auth | Request body | Success response | Used in |
|---|---|---|---|---|---|
| POST | `/api/v1/register/` | none | `{username, email, password}` | `201 {username, email}` | `Register.jsx` |
| POST | `/api/v1/token/` | none | `{username, password}` | `200 {access, refresh}` | `Login.jsx` |
| POST | `/api/v1/token/refresh/` | none | `{refresh}` | `200 {access}` | `axioInstance.js` |
| GET | `/api/v1/protected-view/` | Bearer | none | `200 {status: "request was permitted"}` | `Dashboard.jsx` |

---

## 6. File-by-file reference

Each file also has comments in the code. This table explains how the files work together.

### Backend (`drf/`)

| File | Role | Works with |
|---|---|---|
| `manage.py` | Command-line tool: `runserver`, `migrate`, `startapp`… | `drf/settings.py` |
| `drf/settings.py` | Configuration: apps, middleware, DB, **CORS**, **REST_FRAMEWORK**, **SIMPLE_JWT**; reads `.env` | every app |
| `drf/urls.py` | Root router: `/admin/`, `/api/v1/` → `api.urls` | `api/urls.py` |
| `api/urls.py` | List of all API endpoints | `accounts/views.py`, simplejwt views |
| `accounts/serializers.py` | `UserSerializer`: validates sign-up data and hashes the password | `RegisterView` |
| `accounts/views.py` | `RegisterView` (create user), `ProtectedView` (auth test) | serializer, `api/urls.py` |
| `accounts/models.py`, `api/models.py` | Empty: the built-in `User` model is used | (none) |
| `wsgi.py` / `asgi.py` | Entry points for production servers | `settings.py` |

### Frontend (`frontend-react/`)

| File | Role | Works with |
|---|---|---|
| `index.html` | The only HTML page: Bootstrap CDN + `<div id="root">` | `main.jsx` |
| `src/main.jsx` | Mounts `<App/>` into `#root` | `App.jsx` |
| `src/App.jsx` | Wraps the app in `AuthProvider` and `BrowserRouter`; defines routes | every page and guard |
| `src/AuthProvider.jsx` | Context with `isLoggedIn` / `setIsLoggedIn` | Header, Login, guards |
| `src/PrivateRoute.jsx` | Shows the page if logged in, otherwise goes to `/login` | `AuthContext`, Dashboard |
| `src/PublicRoute.jsx` | Shows the page if logged out, otherwise goes to `/dashboard` | `AuthContext`, Login, Register |
| `src/axioInstance.js` | axios with `baseURL`, token header and auto refresh | Dashboard, Django token API |
| `components/Header.jsx` | Navbar; login/register or dashboard/logout | `AuthContext`, Button |
| `components/Footer.jsx` | Footer | App |
| `components/Button.jsx` | Reusable button-styled `<Link>` | Header, Main |
| `components/Main.jsx` | Home page content | Button |
| `components/Register.jsx` | Sign-up form → `POST register/` | `RegisterView` |
| `components/Login.jsx` | Login form → `POST token/`; stores tokens | `AuthContext`, simplejwt |
| `components/Dashboard/Dashboard.jsx` | Protected page; calls `protected-view/` | `axioInstance`, `ProtectedView` |
| `assets/css/style.css` | Dark theme + sticky footer layout | App |
| `vite.config.js` | Dev server / bundler config | (none) |

---

## 7. Request flows (end to end)

### Registration
```
Register.jsx  handleRegistration()
   └─ axios.post('/api/v1/register/', {username,email,password})
        └─ Django: drf/urls.py → api/urls.py → RegisterView.post()
             └─ UserSerializer.is_valid()
                  ├─ invalid → 400 {"username": ["...exists"]} → errors state → red text
                  └─ valid   → create() → User.objects.create_user() (hashed)
                               → 201 {username,email} → success alert
```

### Login
```
Login.jsx  handleLogin()
   └─ axios.post('/api/v1/token/', {username,password})
        └─ TokenObtainPairView checks the hashed password
             ├─ wrong → 401 → "Invalid credentials"
             └─ ok    → {access, refresh}
                  → localStorage.setItem(...)
                  → setIsLoggedIn(true)   (Header + guards re-render)
                  → navigate('/')
```

### Protected request with automatic refresh
```
Dashboard.jsx useEffect
   └─ axioInstance.get('protected-view/')
        ├─ request interceptor: add "Authorization: Bearer <access>"
        └─ Django JWTAuthentication + IsAuthenticated
             ├─ valid   → 200 {status:"request was permitted"}
             └─ expired → 401
                  └─ response interceptor
                       ├─ POST token/refresh/ {refresh} → new access → retry original request
                       └─ refresh fails → remove both tokens → error returned to Dashboard
```

### Logout
```
Header.jsx handleLogout() → remove tokens → setIsLoggedIn(false) → navigate('/login')
```

---

## 8. How to add a new feature

Example: a protected endpoint that returns a stock prediction, plus a React page that shows it.

**Backend**
1. Put the logic in a view. In `api/views.py`:
   ```python
   from rest_framework.views import APIView
   from rest_framework.permissions import IsAuthenticated
   from rest_framework.response import Response

   class StockPredictionView(APIView):
       permission_classes = [IsAuthenticated]
       def post(self, request):
           ticker = request.data.get('ticker')
           # ... run the model ...
           return Response({'ticker': ticker, 'prediction': []})
   ```
2. Route it in `api/urls.py`:
   ```python
   from . import views
   path('predict/', views.StockPredictionView.as_view()),
   ```
3. If it stores data, add a model in `api/models.py` and a serializer, then run `python manage.py makemigrations && python manage.py migrate`.

**Frontend**
1. Create the component, e.g. `components/Dashboard/Prediction.jsx`, and call the API through **`axioInstance`** so the token and refresh are handled for you:
   ```jsx
   const res = await axioInstance.post('predict/', { ticker })
   ```
2. Add a route in `App.jsx`, wrapped in `PrivateRoute` if it needs login:
   ```jsx
   <Route path='/predict' element={<PrivateRoute><Prediction/></PrivateRoute>}/>
   ```
3. Link to it with `<Button text="Predict" class="btn-info" url="/predict"/>`.

**Rules of thumb**
* Every endpoint needs a serializer (when it handles model data), a view and a URL.
* Use `axioInstance` with a *relative* path (`'predict/'`) for any call that needs login. Plain `axios` is fine only for public endpoints.
* Read the login state with `useContext(AuthContext)`. Don't read `localStorage` directly in components.

---

## 9. Known issues and suggested improvements

These were spotted while writing this documentation. None of them has been changed in the code yet.

| Where | Issue | Suggestion |
|---|---|---|
| `axioInstance.js` | When the refresh fails, the tokens are removed but `isLoggedIn` stays `true`, so the UI still shows the user as logged in until the page reloads. | After removing the tokens, redirect to `/login` (e.g. `window.location.href = '/login'`) or update the context. |
| `Login.jsx`, `Register.jsx` | The URL `http://127.0.0.1:8000/api/v1/...` is hard-coded. | Use `import.meta.env.VITE_BACKEND_BASE_API` or `axioInstance.post('token/')`. |
| `Dashboard.jsx` | Uses a full URL and sets the `Authorization` header manually, although `axioInstance` already does both. | `axioInstance.get('protected-view/')`. |
| `Login.jsx` | `isLoggedin` (lower-case *in*) doesn't exist in the context. | Remove it from the destructuring. |
| `Main.jsx` | The "Explore Now" button has no `url`, and `Footer` is imported but not used. | Add `url="/dashboard"` and remove the import. |
| `index.html` | Bootstrap CSS 5.3.3 is loaded with Bootstrap JS **6.0.0-alpha**. | Use the same 5.3.x version for both (or the `bootstrap` npm package that is already installed). |
| `axioInstance.js` | `console.log` prints the whole request config, including the token. | Remove these logs before deploying. |
| `settings.py` | `ALLOWED_HOSTS = []` and `DEBUG` from `.env` | Set real hosts, `DEBUG=False` and production CORS origins before deploying. |
| Several files | Unused imports (`React`, `useState`, `axios`, `render`) make `npm run lint` fail. | Remove them. |
| Security note | Tokens in `localStorage` can be read by any script running on the page (XSS). | Fine for learning; for production, consider httpOnly cookies. |
