# CollegeERP frontend

React + Vite client for the CollegeERP Spring Boot application in `..\collegeErp`.

## Run locally

1. Start the Spring Boot backend on port `8080`. Its current CORS configuration allows `http://localhost:5173`.
2. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if the API is hosted elsewhere.
3. Run `npm install` and `npm run dev`, then open `http://localhost:5173`.

`npm run build` creates the production bundle in `dist`.

## Authentication and API compatibility

The client uses the backend's `/api/v1` routes and DTO property names. The JWT is kept in `localStorage` because the current backend returns a bearer token in the login response and does not issue an HttpOnly cookie. The browser storage choice is a compromise; serve the app over HTTPS, avoid untrusted scripts, and consider moving to a backend-managed HttpOnly cookie if the backend later supports it. Passwords are never persisted. Logout calls `/auth/logout`, and a password change clears the session and requires login again.

List APIs returning Spring `Page` responses use `page`, `size`, `keyword`, and the filters supported by each controller. List APIs returning arrays are normalized only at the rendering boundary; the original server response is not treated as a page.

The backend restricts faculty-subject assignment listing to `ADMIN`, although faculty can submit attendance for assignments they are authorized to teach. Accordingly, the faculty dashboard shows an explicit assignment-list availability message; faculty attendance entry accepts backend identifiers and relies on server-side authorization. This client does not call administrator-only lists as a faculty user or infer faculty assignments.

## Included workspace routes

The public product landing page and login are available at `/` and `/login`. Authenticated workspaces use `/app`; academic setup and institutional CRUD are administrator-only, while attendance, examinations, results, and visible notices are exposed only for roles allowed by the controllers.
