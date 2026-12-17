# StudentTrack – Student Academic Performance Management System

StudentTrack is a full-stack, role-based Student Academic Performance Management System designed to manage academic records, monitor student performance and provide meaningful academic insights through a centralized platform.

The application provides three dedicated interfaces for **Students, Faculty and Administrators**, each with specific permissions and functionalities.

It uses React and Vite for the frontend, Node.js and Express.js for the backend, and MySQL for persistent data storage.

---

## 1. Project Objectives

- Centralize student academic information and records.
- Provide separate dashboards for Students, Faculty and Administrators.
- Simplify academic record management.
- Enable faculty members to manage marks and monitor student performance.
- Allow students to track their semester-wise academic progress.
- Provide administrators with institutional and departmental performance analytics.
- Reduce manual work involved in academic administration.

## 2. User Roles and Functionalities

### A. Student Dashboard

Students can access their personal academic information.

Features:
- View personal profile and academic details.
- View semester-wise academic results.
- View subject-wise internal and external marks.
- View grades and credit information.
- Track Semester Grade Point Average (SGPA).
- Track Cumulative Grade Point Average (CGPA).
- Monitor overall academic progress.

Students have read-only access to their own academic records.

### B. Faculty Dashboard

Faculty members can manage and monitor the academic performance of students enrolled in their assigned subjects.

Features:
- View assigned subjects and semesters.
- View students enrolled in assigned classes.
- Enter and update student marks.
- Monitor internal and external assessment performance.
- View student academic records.
- Export class performance reports.

Faculty access is restricted to their assigned subject-semester classes.

### C. Admin Dashboard

The administrator manages the overall academic structure and institutional information.

Features:
- View institution-wide academic analytics.
- Create, update and deactivate student records.
- Register and manage faculty information.
- Manage departments and subjects.
- Assign faculty members to subjects and semesters.
- Configure academic years and semesters.
- Monitor student academic records.
- View department-wise performance analytics.
- View subject-wise performance analytics.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js 19 |
| Build Tool | Vite 8 |
| Routing | React Router DOM |
| HTTP Client | Axios |
| Charts | Chart.js, React Chart.js 2 |
| Backend | Node.js |
| Backend Framework | Express.js 5 |
| Database | MySQL 8 |
| Database Driver | mysql2 |
| Authentication | JSON Web Tokens (JWT) |
| Password Hashing | bcryptjs |
| Input Validation | Zod |
| Security | Helmet, Express Rate Limit, CORS |
| Environment Configuration | dotenv |
| Version Control | Git and GitHub |

## 4. Project Architecture

The application follows a three-layer architecture:

1. **Presentation Layer:** React frontend provides role-specific dashboards and user interfaces.
2. **Application Layer:** Express.js backend handles authentication, API requests, validation and business logic.
3. **Data Layer:** MySQL stores student information, faculty details, academic records, marks, grades and related information.

### Application Workflow

```text
             USER
               |
               v
        Authentication
               |
               v
        Role Verification
               |
       +-------+-------+
       |       |       |
       v       v       v
    STUDENT  FACULTY  ADMIN
       |       |       |
       +-------+-------+
               |
               v
        React Frontend
               |
               v
          Axios API
               |
               v
        Express Backend
               |
       +-------+-------+
       |               |
       v               v
   Validation      JWT Auth
       |               |
       +-------+-------+
               |
               v
          MySQL Database
```

## 5. Repository Structure

```text
StudentTrack/
|
|-- backend/
|   |-- routes/
|   |-- middleware/
|   |-- config/
|   |-- server.js
|   |-- package.json
|   |-- .env.example
|
|-- frontend/
|   |-- src/
|   |-- public/
|   |-- package.json
|   |-- vite.config.js
|
|-- database/
|   |-- schema.sql
|   |-- sample_data.sql
|   |-- views.sql
|   |-- analytical_queries.sql
|   |-- migrations/
|
|-- documentation/
|   |-- ER_Diagram.md
|   |-- Normalization.md
|   |-- Project_Report.md
|
|-- .gitignore
|-- README.md
```

---

# 6. Installation and Setup Guide

Follow these instructions to run StudentTrack on a new computer.

## Step 1: Prerequisites

Install the following software before starting.

| Software | Required Version |
|---|---|
| Node.js | 20.19 or newer |
| npm | Included with Node.js |
| MySQL Server | 8.0 or newer |
| Git | Latest stable version |
| VS Code | Recommended |

You can verify your installations using:

```bash
node -v
npm -v
git --version
mysql --version
```

**Important:** Make sure MySQL Server is running before proceeding with database configuration.

## Step 2: Clone the Repository

Open a terminal or PowerShell window.

Run:

```bash
git clone https://github.com/meghanaBms07/StudentTrack.git
```

Navigate into the project:

```bash
cd StudentTrack
```

Open the project in VS Code:

```bash
code .
```

## Step 3: Configure the MySQL Database

Make sure MySQL Server is running.

Open PowerShell in the root `StudentTrack` directory.

### 3.1 Create the database and tables

Execute:

```powershell
cmd /c "mysql -u root -p < database\schema.sql"
```

Enter your local MySQL root password when prompted.

### 3.2 Insert sample data

```powershell
cmd /c "mysql -u root -p studenttrack_db < database\sample_data.sql"
```

This inserts sample academic information, including:

- 20 students.
- 3 faculty members.
- 3 departments.
- 6 subjects.
- 4 semesters.
- Faculty assignments.
- Student enrollments.
- Academic marks and calculated grades.

### 3.3 Create database views

```powershell
cmd /c "mysql -u root -p studenttrack_db < database\views.sql"
```

### 3.4 Execute analytical SQL queries (optional)

```powershell
cmd /c "mysql -u root -p studenttrack_db < database\analytical_queries.sql"
```

This script contains SQL examples used for academic analysis and reporting.

**Note:** Run the schema, sample data and views scripts in the specified order when setting up a fresh database. Do not rerun the sample data script unnecessarily, as it may insert duplicate records.

For an existing database, back it up before applying any migration. The institutional email migration is located at:

```text
database/migrations/20261211_institutional_emails.sql
```

Apply it only when upgrading an older database that requires that migration.

---

## Step 4: Backend Setup

Open a new terminal in the project root.

Navigate to the backend directory:

```bash
cd backend
```

### 4.1 Install backend dependencies

```bash
npm install
```

This automatically installs the packages specified in `backend/package.json`.

### 4.2 Configure environment variables

Create your local `.env` file from the provided example.

In PowerShell:

```powershell
Copy-Item .env.example .env
```

Open `backend/.env` and configure the values:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=studenttrack_db

JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=8h
```

Replace:

- `DB_USER` with your MySQL username.
- `DB_PASSWORD` with your local MySQL password.
- `JWT_SECRET` with a long, random secret.

Do not upload your actual `.env` file or database credentials to GitHub.

### 4.3 Start the backend server

Run:

```bash
npm run dev
```

The backend API will run at:

```text
http://localhost:5000
```

Verify the database connection using:

```text
http://localhost:5000/api/health
```

---

## Step 5: Frontend Setup

Keep the backend running.

Open a second terminal window.

Navigate to the frontend directory from the project root:

```bash
cd frontend
```

### 5.1 Install frontend dependencies

```bash
npm install
```

### 5.2 Start the frontend

```bash
npm run dev
```

Vite will provide a local development URL, normally:

```text
http://localhost:5173
```

Open this URL in your browser.

The frontend communicates with the backend API running on port 5000.

If the API runs at a different origin, configure `VITE_API_URL` using the frontend's environment configuration.

---

# 7. Required Dependencies and Packages

The following packages are already declared in the respective `package.json` files. Running `npm install` inside each directory installs them automatically.

### Backend Dependencies

| Package | Purpose |
|---|---|
| express | Backend web framework and REST APIs |
| mysql2 | MySQL database connectivity |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment variable management |
| cors | Cross-origin resource sharing |
| zod | Request validation |
| helmet | HTTP security headers |
| express-rate-limit | API request rate limiting |

### Frontend Dependencies

| Package | Purpose |
|---|---|
| react | Frontend UI development |
| react-dom | Rendering React components |
| react-router-dom | Client-side routing |
| axios | HTTP requests to backend APIs |
| chart.js | Data visualization |
| react-chartjs-2 | Chart.js integration with React |

### Frontend Development Dependencies

| Package | Purpose |
|---|---|
| vite | Development server and build tool |
| @vitejs/plugin-react | React support for Vite |
| oxlint | Code linting |
| @types/react | React type definitions |
| @types/react-dom | React DOM type definitions |

No separate global installation of these npm packages is required.

---

# 8. Demo Login Credentials

The sample database contains demonstration accounts for all three user roles.

**Default demo password for all sample accounts:**

```text
StudentTrack123!
```

| Role | Login Email |
|---|---|
| Admin | admin@bmsce.ac.in |
| Faculty | aarav.cs@bmsce.ac.in |
| Student | ananya.cs@bmsce.ac.in |

These are application-generated demonstration identifiers and are not verified institutional email accounts.

The application generates student and faculty login identifiers using their first name and department, adding a numeric suffix when required to maintain uniqueness.

---

# 9. Academic Grading System

StudentTrack uses the following assessment and grading approach:

- Internal Assessment: 50 marks.
- External Examination: 100 marks.
- Total Assessment: 150 marks.

### Percentage Calculation

```text
Percentage = (Internal + External) / 150 * 100
```

### Grade Mapping

| Percentage | Grade | Grade Points |
|---|---|---|
| 90% and above | O | 10 |
| 80% – 89% | A+ | 9 |
| 70% – 79% | A | 8 |
| 60% – 69% | B+ | 7 |
| 50% – 59% | B | 6 |
| 40% – 49% | C | 5 |
| Below 40% | F | 0 |

SGPA and CGPA are calculated using credit-weighted grade points.

---

# 10. Database Design and Documentation

The database is designed to maintain structured academic information and relationships between institutional entities.

Database-related files:

| File | Description |
|---|---|
| `database/schema.sql` | Database and table creation |
| `database/sample_data.sql` | Sample records |
| `database/views.sql` | SQL views for academic information |
| `database/analytical_queries.sql` | Analytical SQL queries |
| `documentation/ER_Diagram.md` | Entity Relationship Diagram |
| `documentation/Normalization.md` | Database normalization |
| `documentation/Project_Report.md` | Project documentation |

The project demonstrates important DBMS concepts such as:

- Relational database design.
- Primary and foreign keys.
- Referential integrity.
- SQL joins.
- Aggregate functions.
- Grouping and filtering.
- Database views.
- Data normalization.
- Transaction management.
- Academic performance analysis.

---

# 11. Testing and Validation

### Backend Testing

Navigate to the backend directory:

```bash
cd backend
npm test
```

The backend uses Node.js's built-in test runner.

### Frontend Build Validation

Navigate to the frontend directory:

```bash
cd frontend
npm run build
```

### Frontend Linting

```bash
npm run lint
```

### API Health Check

Open:

```text
http://localhost:5000/api/health
```

This endpoint can be used to verify backend and database connectivity.

---

# 12. Important Notes for Team Members

1. Always pull the latest changes before starting development.

   ```bash
   git pull origin main
   ```

2. Create a separate feature branch for your assigned work.

   ```bash
   git switch -c feature/your-feature-name
   ```

3. Do not directly modify the main branch during collaborative development.

4. Never commit `.env` files, database passwords or JWT secrets.

5. Ensure that MySQL is running before starting the backend.

6. Install frontend and backend dependencies separately.

7. Do not manually delete or modify database records without understanding their relationships.

8. Test your changes locally before creating a pull request.

9. Use meaningful commit messages.

10. Coordinate database schema changes with the other team members.

---

# 13. Team Contributions

StudentTrack is developed collaboratively, with responsibilities divided across four major areas:

| Member | Area of Contribution |
|---|---|
| Member 1 | Database design, schema development, SQL queries and database documentation |
| Member 2 | Backend development, REST APIs, authentication and database integration |
| Member 3 | Frontend development, student dashboard and API integration |
| Member 4 | Faculty and admin modules, analytics, testing and integration |

All team members contribute to integration, debugging, documentation and final project validation.

---

# 14. Future Enhancements

Potential improvements include:

- Email notifications for academic updates.
- Student performance prediction.
- Advanced academic analytics.
- Exportable PDF academic reports.
- Attendance management integration.
- Password reset and account management.
- Deployment on cloud infrastructure.

---

## 15. Conclusion

StudentTrack provides a centralized and role-based solution for academic performance management. By integrating students, faculty and administrators into a single platform, it simplifies academic record management, improves accessibility of information and enables better monitoring of institutional performance.

The project demonstrates the practical application of database management concepts, full-stack web development, REST API integration, authentication, SQL queries and data visualization.

**Repository:** https://github.com/meghanaBms07/StudentTrack
