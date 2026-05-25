# ✦ Taski — Todo Manager

A full-stack Todo Manager built with **Java Spring Boot**, **MySQL**, and a clean vanilla JS frontend. Ready to run locally and deploy to Railway.app in minutes.

---

## ✦ Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Backend    | Java 17 + Spring Boot 3.2         |
| Database   | MySQL (prod) / H2 in-memory (dev) |
| Frontend   | HTML + CSS + Vanilla JS           |
| Templates  | Thymeleaf                         |
| Build      | Maven                             |
| Deploy     | Railway.app                       |

---

## ✦ Features

- ✅ Create, edit, delete tasks
- ✅ Mark tasks complete / pending
- ✅ Priority levels: Low / Medium / High
- ✅ Due dates
- ✅ Search tasks
- ✅ Filter by status and priority
- ✅ Live stats & progress ring
- ✅ RESTful API (`/api/todos`)
- ✅ H2 auto-used locally (zero config), MySQL on Railway

---

## ✦ Run Locally (Zero Config)

### Prerequisites
- Java 17+
- Maven 3.8+

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/todo-manager.git
cd todo-manager

# 2. Run with Maven (uses H2 in-memory DB automatically)
./mvnw spring-boot:run

# 3. Open in browser
http://localhost:8080
```

> No database setup required for local dev. H2 is used automatically and resets on restart.

### Optional: H2 Console (local only)
Visit `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:tododb`
- Username: `sa`
- Password: *(leave blank)*

---

## ✦ Deploy to Railway.app

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/todo-manager.git
git push -u origin main
```

### Step 2 — Create Railway Project
1. Go to [railway.app](https://railway.app) and sign in
2. Click **New Project → Deploy from GitHub Repo**
3. Select your `todo-manager` repository
4. Railway will auto-detect it as a Java/Maven project and start building

### Step 3 — Add MySQL Database
1. In your Railway project dashboard, click **+ New**
2. Select **Database → MySQL**
3. Railway automatically injects these environment variables:
   - `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, `MYSQLPASSWORD`

### Step 4 — Set Environment Variable
In your Railway service settings → **Variables**, add:
```
SPRING_PROFILES_ACTIVE = railway
```

### Step 5 — Get Your Public URL
Railway will give you a URL like:
```
https://todo-manager-production.up.railway.app
```

That's it! 🎉

---

## ✦ REST API Reference

Base URL: `http://localhost:8080/api/todos`

| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| GET    | `/`               | Get all todos            |
| GET    | `/?completed=true`| Filter by status         |
| GET    | `/?priority=HIGH` | Filter by priority       |
| GET    | `/?search=query`  | Search todos             |
| GET    | `/:id`            | Get single todo          |
| POST   | `/`               | Create todo              |
| PUT    | `/:id`            | Update todo              |
| PATCH  | `/:id/toggle`     | Toggle complete status   |
| DELETE | `/:id`            | Delete todo              |
| GET    | `/stats`          | Get summary stats        |

### Sample POST body
```json
{
  "title": "Finish the project",
  "description": "Make sure tests pass",
  "priority": "HIGH",
  "dueDate": "2024-12-31T18:00:00"
}
```

---

## ✦ Project Structure

```
todo-manager/
├── src/
│   ├── main/
│   │   ├── java/com/todo/app/
│   │   │   ├── TodoManagerApplication.java   ← Entry point
│   │   │   ├── controller/
│   │   │   │   ├── TodoController.java        ← REST API
│   │   │   │   └── WebController.java         ← Serves HTML
│   │   │   ├── model/
│   │   │   │   └── Todo.java                  ← JPA Entity
│   │   │   ├── repository/
│   │   │   │   └── TodoRepository.java        ← DB queries
│   │   │   └── service/
│   │   │       └── TodoService.java           ← Business logic
│   │   └── resources/
│   │       ├── templates/
│   │       │   └── index.html                 ← Frontend UI
│   │       ├── static/
│   │       │   ├── css/style.css
│   │       │   └── js/app.js
│   │       ├── application.properties         ← Default (H2 local)
│   │       └── application-railway.properties ← Railway (MySQL)
│   └── test/
├── Procfile                                   ← Railway process
├── railway.toml                               ← Railway config
├── pom.xml                                    ← Maven build
└── README.md
```

---

## ✦ Keyboard Shortcuts

| Key | Action             |
|-----|--------------------|
| `N` | Open new task form |
| `Esc` | Close modal      |

---

## ✦ License

MIT — free to use, modify, and deploy.
