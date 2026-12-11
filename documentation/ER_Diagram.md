# StudentTrack relational model

```mermaid
erDiagram
  USERS ||--o| ADMINS : "admin profile"
  USERS ||--o| FACULTY : "faculty profile"
  USERS ||--o| STUDENTS : "student profile"
  DEPARTMENTS ||--o{ FACULTY : employs
  DEPARTMENTS ||--o{ STUDENTS : contains
  DEPARTMENTS ||--o{ SUBJECTS : owns
  ACADEMIC_YEARS ||--o{ SEMESTERS : contains
  ACADEMIC_YEARS ||--o{ STUDENTS : admits
  FACULTY ||--o{ FACULTY_SUBJECT_ASSIGNMENT : receives
  SUBJECTS ||--o{ FACULTY_SUBJECT_ASSIGNMENT : taught_in
  SEMESTERS ||--o{ FACULTY_SUBJECT_ASSIGNMENT : scheduled_for
  STUDENTS ||--o{ ENROLLMENTS : registers
  SUBJECTS ||--o{ ENROLLMENTS : includes
  SEMESTERS ||--o{ ENROLLMENTS : occurs_in
  ENROLLMENTS ||--o| MARKS : assessed_by
  ENROLLMENTS ||--o| RESULTS : produces
  USERS ||--o{ MARKS : enters

  USERS {
    int user_id PK
    varchar full_name
    varchar email UK
    varchar password_hash
    enum role
    boolean is_active
  }
  ADMINS {
    int admin_id PK
    int user_id FK_UK
  }
  DEPARTMENTS {
    int department_id PK
    varchar department_code UK
    varchar department_name UK
  }
  ACADEMIC_YEARS {
    int academic_year_id PK
    varchar year_name UK
    date start_date
    date end_date
  }
  STUDENTS {
    int student_id PK
    int user_id FK_UK
    varchar admission_no UK
    int department_id FK
    int academic_year_id FK
  }
  FACULTY {
    int faculty_id PK
    int user_id FK_UK
    varchar employee_no UK
    int department_id FK
  }
  SUBJECTS {
    int subject_id PK
    varchar subject_code UK
    varchar subject_name
    int department_id FK
    tinyint credits
  }
  SEMESTERS {
    int semester_id PK
    int academic_year_id FK
    tinyint semester_number
    varchar semester_name
  }
  FACULTY_SUBJECT_ASSIGNMENT {
    int assignment_id PK
    int faculty_id FK
    int subject_id FK
    int semester_id FK
  }
  ENROLLMENTS {
    int enrollment_id PK
    int student_id FK
    int subject_id FK
    int semester_id FK
  }
  MARKS {
    int mark_id PK
    int enrollment_id FK_UK
    decimal internal_marks
    decimal external_marks
    int entered_by FK
  }
  RESULTS {
    int result_id PK
    int enrollment_id FK_UK
    decimal total_marks
    varchar letter_grade
    decimal grade_point
    enum result_status
  }
```

`UK` denotes a unique key; `FK_UK` is both a foreign key and unique key. The 1:many relationships are implemented with child-table foreign keys. Student/subject/semester enrollment and faculty/subject/semester assignment are many-to-many relationships resolved by their respective junction tables.
