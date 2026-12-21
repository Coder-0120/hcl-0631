
<div align="center">

# 🎓 College ERP
### Smart Academic Management · One Connected Campus

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=21&pause=1000&color=6C63FF&center=true&vCenter=true&width=650&lines=Manage+Students+%26+Faculty;Track+Attendance+%26+Results;Simplify+Academic+Operations;One+Platform.+Three+Roles.+Connected+Campus." alt="Animated College ERP tagline" />

<p>
<img src="img.png"/>
</p>

<p>
<a href="#-overview">Overview</a> •
<a href="#-features">Features</a> •
<a href="#-architecture">Architecture</a> •
<a href="#-setup">Setup</a> •
<a href="#-api-documentation">API Docs</a>
</p>

</div>

---

## ✨ Overview

**College ERP** is a full-stack College Enterprise Resource Planning application designed to simplify academic and administrative activities through a centralized digital platform.

The application provides dedicated dashboards and functionalities for three user roles:

- 🛡️ **Administrator** – Manages academic structure, users, enrollment, examinations and results.
- 👨‍🏫 **Faculty** – Manages assigned subjects, attendance and academic activities.
- 🎓 **Student** – Accesses personal academic details, attendance, results and notices.

The primary objective is to reduce manual administrative work, improve academic transparency and provide a connected college management experience.

---

## 🚀 Features

### 🛡️ Admin Dashboard
- Manage departments, courses, semesters and subjects.
- Create and manage student and faculty profiles.
- Automatic linked user account creation.
- Manage semester and subject enrollment.
- Assign faculty to eligible subjects.
- Create examination sessions.
- Manage student examination results.
- Publish notices and announcements.
- View dashboard statistics and academic analytics.

### 👨‍🏫 Faculty Dashboard
- View assigned subjects.
- View eligible students based on academic assignments.
- Mark and manage attendance.
- Support PRESENT, ABSENT, LATE and EXCUSED statuses.
- View examination-related student information.
- Review student academic performance.
- Access relevant notices.

### 🎓 Student Dashboard
- View personal profile and academic details.
- View semester and subject enrollment.
- Track attendance records.
- View examination results.
- Check CGPA where available.
- View college notices and announcements.

### 🔐 Security Features
- JWT-based authentication.
- Role-based authorization.
- Spring Security integration.
- BCrypt password hashing.
- Protected REST APIs.
- First-login password change support.
- Backend validation for academic assignments and enrollment.
- Soft deletion for supported records.

---

## 🧰 Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI | Bootstrap, Tailwind CSS |
| Charts | Recharts |
| HTTP Client | Axios |
| Backend | Java, Spring Boot |
| API | Spring Web, REST APIs |
| ORM | Spring Data JPA, Hibernate |
| Database | MySQL |
| Security | Spring Security, JWT, BCrypt |
| Documentation | Swagger, OpenAPI |
| Build Tool | Maven |

---

## 🏗️ Architecture

```mermaid
flowchart TB
    A["Admin / Faculty / Student"] --> B["React + Vite Frontend"]
    B --> C["Axios HTTP Client"]
    C --> D["Spring Security + JWT"]
    D --> E["REST Controllers"]
    E --> F["Service Layer"]
    F --> G["Repository Layer"]
    G --> H[("MySQL Database")]
```

### Backend Request Flow

1. User performs an operation in the React frontend.
2. Axios sends an HTTP request to the Spring Boot backend.
3. Spring Security validates JWT authentication.
4. Controller receives the request.
5. Service layer applies business logic and validations.
6. Repository communicates with MySQL using JPA/Hibernate.
7. Backend returns the response to the frontend.

---

## 🧩 Core Modules

<details>
<summary><strong>🔑 Authentication and User Management</strong></summary>

- User login and authentication.
- JWT token generation and validation.
- Role-based access control.
- BCrypt password encryption.
- Linked student and faculty accounts.
- First-login password change.

</details>

<details>
<summary><strong>🏛️ Academic Management</strong></summary>

- Department management.
- Course management.
- Semester management.
- Subject management.
- Academic relationships and validations.

</details>

<details>
<summary><strong>👨‍🎓 Student and Faculty Management</strong></summary>

- Student profile creation.
- Faculty profile creation.
- Automatic linked user account creation.
- Academic department and course association.
- Soft deletion support.

</details>

<details>
<summary><strong>📚 Enrollment Management</strong></summary>

- Student semester enrollment.
- Student subject enrollment.
- Semester history tracking.
- Faculty-subject assignment.
- Academic compatibility validation.

</details>

<details>
<summary><strong>📅 Attendance Management</strong></summary>

Supported attendance statuses:

`PRESENT` | `ABSENT` | `LATE` | `EXCUSED`

Faculty can mark attendance for eligible students belonging to their assigned subjects.

</details>

<details>
<summary><strong>📝 Examination and Result Management</strong></summary>

- Examination session creation.
- Academic group association.
- Student examination records.
- Result management.
- Student result viewing.
- CGPA and performance summaries where configured.

</details>

<details>
<summary><strong>📢 Notice Management</strong></summary>

- Create college announcements.
- Publish notices.
- Provide role-relevant information to users.

</details>

---

## 🔄 Application Workflows

### Student Creation Workflow

```mermaid
flowchart TD
    A["Admin creates student"] --> B["Validate academic details"]
    B --> C["Create Student Record"]
    C --> D["Create Linked User Account"]
    D --> E["Generate Initial Password"]
    E --> F["Store BCrypt Password Hash"]
    F --> G["Student Login"]
```

### Attendance Workflow

```mermaid
flowchart TD
    A["Faculty Login"] --> B["Open Assigned Subject"]
    B --> C["Load Eligible Students"]
    C --> D["Mark Attendance"]
    D --> E["Validate Assignment and Enrollment"]
    E --> F["Save Attendance"]
    F --> G["Student Views Attendance"]
```

### Examination Workflow

```mermaid
flowchart TD
    A["Admin Creates Exam Session"] --> B["Select Academic Group"]
    B --> C["Manage Examination Records"]
    C --> D["Record Student Results"]
    D --> E["Publish Results"]
    E --> F["Student Views Results"]
```

---

## 🗄️ Database Design

The application uses MySQL with Spring Data JPA and Hibernate.

### Main Entities

- User
- Department
- Course
- Semester
- Subject
- Student
- Faculty
- StudentSemesterHistory
- StudentSubjectEnrollment
- FacultySubjectAssignment
- Attendance
- Examination
- Result
- Notice
- RefreshToken (if enabled)

### Entity Relationships

```mermaid
erDiagram
    DEPARTMENT ||--o{ COURSE : contains
    COURSE ||--o{ SEMESTER : has
    SEMESTER ||--o{ SUBJECT : includes
    DEPARTMENT ||--o{ STUDENT : has
    DEPARTMENT ||--o{ FACULTY : has
    STUDENT ||--o{ STUDENT_SEMESTER_HISTORY : maintains
    STUDENT ||--o{ STUDENT_SUBJECT_ENROLLMENT : enrolls
    FACULTY ||--o{ FACULTY_SUBJECT_ASSIGNMENT : assigned
    STUDENT ||--o{ ATTENDANCE : receives
    STUDENT ||--o{ RESULT : obtains
    EXAMINATION ||--o{ RESULT : contains
```

*The diagram provides a conceptual overview; actual relationships follow the backend entity mappings.*

---

## ⚙️ Setup

### Prerequisites

Install the following:

- Java 17 or configured project version
- Maven
- MySQL Server
- Node.js and npm
- Git

### 1. Clone Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <PROJECT_DIRECTORY>
```

### 2. Create MySQL Database

```sql
CREATE DATABASE college_erp;
```

### 3. Configure Backend

Open:

`src/main/resources/application.properties`

Example configuration:

```properties
spring.application.name=college-erp
server.port=8080

spring.datasource.url=jdbc:mysql://localhost:3306/college_erp
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD:your_password}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true

jwt.secret=${JWT_SECRET:replace-with-a-long-secure-secret}
```

> Update these properties according to your actual backend configuration. Never commit database credentials or JWT secrets.

### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 5. Configure Frontend API URL

Example `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

Ensure backend CORS allows:

```text
http://localhost:5173
```

---

## ▶️ Run Application

### Backend

```bash
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8080/api/v1
```

### Frontend

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 📖 API Documentation

Swagger UI is used for REST API documentation and testing.

Once the backend is running, open:

**http://localhost:8080/swagger-ui/index.html**

### Recommended Testing Sequence

- [ ] Admin authentication.
- [ ] Department and course creation.
- [ ] Semester and subject creation.
- [ ] Student and faculty creation.
- [ ] Semester enrollment.
- [ ] Faculty-subject assignment.
- [ ] Attendance management.
- [ ] Examination session creation.
- [ ] Result management.
- [ ] Notice management.
- [ ] Student and faculty self-service API testing.

---

## 🔒 Authentication

Protected APIs use JWT Bearer authentication.

Example request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

Spring Security validates tokens and enforces role-based access.

Passwords are stored using BCrypt hashes rather than plain text.

---

## 📁 Project Structure

```text
CollegeERP/
│
├── backend/
│   ├── src/main/java/com/college/collegeErp/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── repository/
│   │   ├── security/
│   │   ├── service/
│   │   └── CollegeErpApplication.java
│   │
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🧪 Testing Checklist

<details>
<summary><strong>Authentication</strong></summary>

- [ ] Valid login.
- [ ] Invalid login.
- [ ] JWT validation.
- [ ] Unauthorized role access.
- [ ] Password change.

</details>

<details>
<summary><strong>Academic Management</strong></summary>

- [ ] Department CRUD.
- [ ] Course CRUD.
- [ ] Semester CRUD.
- [ ] Subject CRUD.
- [ ] Academic relationship validation.

</details>

<details>
<summary><strong>Student and Faculty</strong></summary>

- [ ] Student creation.
- [ ] Faculty creation.
- [ ] Linked user account creation.
- [ ] Duplicate email validation.
- [ ] Soft deletion.

</details>

<details>
<summary><strong>Enrollment and Attendance</strong></summary>

- [ ] Student semester enrollment.
- [ ] Subject enrollment.
- [ ] Faculty assignment.
- [ ] Attendance PRESENT.
- [ ] Attendance ABSENT.
- [ ] Attendance LATE.
- [ ] Attendance EXCUSED.
- [ ] Faculty assignment validation.

</details>

<details>
<summary><strong>Examination and Results</strong></summary>

- [ ] Examination session creation.
- [ ] Result creation.
- [ ] Student result visibility.
- [ ] CGPA calculation.
- [ ] Unauthorized result access.

</details>


## 🛣️ Future Enhancements

- [ ] **🤖 AI-Powered RAG Chatbot**
    - Integrate a Retrieval-Augmented Generation (RAG) based chatbot.
    - Allow Admin, Faculty and Students to ask questions in natural language.
    - Retrieve relevant information directly from the College ERP database.
    - Support natural language queries such as:
        - "Show the attendance percentage of CSE students."
        - "Which students have attendance below 75%?"
        - "What is the average result of the current semester?"
        - "Show the academic performance of a particular student."
        - "How many students are enrolled in each department?"
    - Generate context-aware responses using database records and AI.
    - Implement role-based data retrieval so users can only access authorized information.

- [ ] **📊 AI-Powered Report Generation**
    - Generate customized academic and administrative reports based on natural language requests.
    - Generate attendance, examination, result, enrollment and department-wise performance reports.
    - Support requests such as:
        - "Generate an attendance report for CSE, Semester 5."
        - "Create a department-wise academic performance report."
        - "Generate a list of students with attendance below 75%."
    - Export generated reports in PDF, Excel and CSV formats.

- [ ] **💰 Fee Management and Online Payments**
- [ ] **📅 Timetable and Classroom Scheduling**
- [ ] **🔔 Email and In-App Notifications**
- [ ] **📈 Advanced Academic Analytics and Visualizations**
- [ ] **☁️ Production Deployment and Monitoring**
## 👨‍💻 Author

<div align="center">

### Anshul Verma

**Full Stack Developer | Java | Spring Boot | MERN**


</div>

---

<div align="center">

### ⭐ Built to make college operations smarter, simpler and connected.

<a href="#-college-erp">⬆ Back to Top</a>

</div>
