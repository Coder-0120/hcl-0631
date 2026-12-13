# PeopleDesk HRMS frontend

Responsive React + Vite HRMS frontend using Bootstrap 5, React Bootstrap, React Router, Axios, React Icons, and Chart.js.

## Run locally

1. Start the Spring Boot services, including the API Gateway on port `8080`.
2. From `Sample/HRMS Project/hrmsfrontend`, run `npm install` once and then `npm run dev`.
3. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

The Axios client sends requests to `http://localhost:8080`. During Vite development, documented API paths are forwarded through the Vite dev-server proxy to the gateway so browser requests remain same-origin and do not require gateway CORS headers. If the gateway is not running or a documented route is not available, the interface shows the returned error instead of using sample records. In a deployed frontend, configure CORS on the API Gateway to allow the frontend's actual origin.

## Backend-supported operations

- Add an employee and look up an employee by ID. Employee listing, update, and delete are not exposed by the current backend.
- Mark attendance and request monthly attendance by employee. The monthly response counts distinct attendance dates; holidays, weekly offs, leave, and half-days are not inferred.
- Create and retrieve salary structures, calculate payroll manually or using attendance, and retrieve payroll history. Aggregate organization-wide dashboard totals are not currently exposed.

Dashboard charts are loaded on demand for a supplied employee ID and are built only from API responses.
