# StudentTrack — project report

## Objective

StudentTrack is a role-based student results and academic analytics system built as a DBMS micro-project. React communicates with an Express REST API; the API uses parameterized MySQL queries and the InnoDB schema in `database/schema.sql`.

## Modules

- **Admin:** database-backed overview/analytics, student CRUD (deactivation on delete), faculty registration, department and subject creation, and faculty/subject/semester assignments.
- **Faculty:** sees enrollments for assigned subjects only and records internal/external marks. Updating marks atomically refreshes the published result.
- **Student:** sees only their own semester-wise subjects, marks, grades, SGPA and cumulative CGPA.
- **Database:** normalized entities, FK/unique/check constraints, indexes, four SQL views, and analytical examples including joins, subqueries, aggregates, HAVING, and RIGHT JOIN.
- **Account identifiers:** student and faculty institutional-style login emails are generated server-side from first name and department, with a unique numeric suffix where needed. `admin@bmsce.ac.in` is reserved for the admin account. These addresses are application identifiers, not verified mailboxes; no email is sent.

## API outline

`POST /api/auth/login`, `GET /api/auth/me`, `GET|POST|PUT|DELETE /api/students`, `GET|POST /api/academic/departments`, `GET|POST /api/academic/subjects`, `GET /api/academic/semesters`, `GET|POST /api/academic/faculty`, `POST /api/academic/assignments`, `GET /api/results/mine`, `GET /api/results/students`, `PUT /api/results/marks/:enrollmentId`, and admin-only `GET /api/analytics/overview`. `GET /api/health` verifies connectivity.

## Running and demo accounts

See the root `README.md` for Windows setup, database initialization, the email migration, and demo credentials. The sample dataset has 20 students across three departments, three faculty accounts, six subjects, four semesters, enrollments, marks, and calculated results.

## Verification

Backend API health checks the MySQL connection at startup and on the health endpoint. Frontend production build is validated with `npm run build`. Role checks are enforced at both route and SQL-query level. The user must run the API against their configured local MySQL instance to exercise database-backed login and CRUD.
