# Setup Instructions (Docker)

This project uses Docker for local development and deployment. Follow the steps below based on your operating system.

---

## Prerequisites

Before getting started, ensure you have the following installed:

- Docker Desktop
- Docker Compose (usually included with Docker Desktop)

### Download Docker

- Windows/macOS: https://www.docker.com/products/docker-desktop
- Linux: https://docs.docker.com/engine/install/

---

# Windows Setup

## 1. Extract the Project

Unzip the project archive to your preferred location.

---

## 2. Open the Project Folder

Open **PowerShell** inside the project directory.

Example:

```powershell
cd path\to\project-folder
```

---

## 3. Build and Start Containers

Run the following commands:

```powershell
docker-compose build
docker-compose up
```

> Optional: Run in detached mode

```powershell
docker-compose up -d
```

---

## 4. Seed the Database (First Time Only)

Open another PowerShell window and run:

```powershell
docker exec -it server node seed.js
```

---

## 5. Access the Application

Open your browser and navigate to:

```text
http://localhost
```

---

# Linux Setup

## 1. Extract the Project

```bash
unzip project.zip
cd project-folder
```

---

## 2. Build and Start Containers

```bash
docker-compose build
docker-compose up
```

> Optional: Run in detached mode

```bash
docker-compose up -d
```

---

## 3. Seed the Database (First Time Only)

```bash
docker exec -it server node seed.js
```

---

## 4. Access the Application

Open:

```text
http://localhost
```

---

# macOS Setup

## 1. Extract the Project

Unzip the project archive and open **Terminal**.

Navigate to the project folder:

```bash
cd /path/to/project-folder
```

---

## 2. Build and Start Containers

```bash
docker-compose build
docker-compose up
```

> Optional: Run in detached mode

```bash
docker-compose up -d
```

---

## 3. Seed the Database (First Time Only)

```bash
docker exec -it server node seed.js
```

---

## 4. Access the Application

Open:

```text
http://localhost
```

---

# Default Login Credentials

| Role | Username | Password |
|------|----------|------------|
| Admin | `admin1` | `password123` |
| Manager | `manager1` | `password123` |
| Inspector | `inspector1` | `password123` |

---

# Useful Docker Commands

## Stop Containers

```bash
docker-compose down
```

## View Running Containers

```bash
docker ps
```

## Rebuild Containers

```bash
docker-compose up --build
```

## View Logs

```bash
docker-compose logs -f
```