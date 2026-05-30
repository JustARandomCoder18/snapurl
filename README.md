# SnapURL — URL Shortener

> A production-ready URL shortener built with Node.js, Express & MongoDB.  
> Deployed on **AWS EC2** via a **Jenkins CI/CD pipeline**, served through **Nginx** reverse proxy, managed by **PM2**, and provisioned with **Terraform**.

---

## 🏗️ Architecture

```
GitHub Push
    │
    ▼
Jenkins CI/CD Pipeline
    │
    ├── npm install + run tests
    ├── docker build
    ├── docker push → Docker Hub
    │
    ▼
AWS EC2 (Ubuntu)
    │
    ├── Nginx (reverse proxy, SSL, port 80/443)
    │       │
    │       └── Node.js App (port 3000) via PM2
    │               │
    │               └── MongoDB (port 27017)
    │
    └── Prometheus + Grafana (monitoring, port 9090/3001)
```

---

## ⚙️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18 |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Containerisation | Docker |
| CI/CD | Jenkins |
| Cloud | AWS EC2 |
| Web Server | Nginx (reverse proxy) |
| Process Manager | PM2 |
| Infrastructure | Terraform |
| Monitoring | Prometheus + Grafana |

---

## 🚀 Features

- ✅ Shorten any URL to a clean short link
- ✅ Custom alias support (`/my-custom-link`)
- ✅ Click tracking with timestamp, IP, and referer
- ✅ URL expiry (set TTL in days)
- ✅ Stats dashboard per short URL
- ✅ Overview stats (total URLs, clicks)
- ✅ Rate limiting (50 requests per 15 min per IP)
- ✅ Health check endpoint (`/health`)
- ✅ Docker health checks
- ✅ Clean dark-themed frontend UI

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/urls/shorten` | Create short URL |
| `GET` | `/api/urls` | List all URLs |
| `GET` | `/api/urls/:shortCode` | Get URL info |
| `DELETE` | `/api/urls/:shortCode` | Deactivate URL |
| `GET` | `/:shortCode` | Redirect to original |
| `GET` | `/api/stats/overview` | Overall stats |
| `GET` | `/api/stats/:shortCode` | Per-URL stats |
| `GET` | `/health` | Health check |

---

## 🐳 Run Locally with Docker

```bash
# Clone the repository
git clone https://github.com/nagendrajadon/snapurl.git
cd snapurl

# Copy env file
cp .env.example .env

# Run with Docker Compose (starts app + MongoDB)
docker-compose up -d

# App is live at: http://localhost:3000
# MongoDB UI at:  http://localhost:8081
```

---

## 🖥️ Run Without Docker

```bash
# Prerequisites: Node.js 18+, MongoDB running locally

git clone https://github.com/nagendrajadon/snapurl.git
cd snapurl

npm install
cp .env.example .env
# Edit .env with your MONGO_URI

npm start
# App running at http://localhost:3000
```

---

## 🔧 Jenkins CI/CD Pipeline

The `jenkins/Jenkinsfile` defines a 7-stage pipeline:

```
Checkout → Install → Test → Build Image → Push to DockerHub → Deploy to EC2 → Health Check
```

### Jenkins Setup

1. Install Jenkins on your EC2 instance
2. Add credentials in Jenkins:
   - `EC2_HOST` — your EC2 public IP
   - `EC2_SSH_KEY` — your EC2 .pem key
   - `DOCKERHUB_CREDS` — Docker Hub username/password
3. Create a Pipeline job pointing to this repo
4. Every push to `main` triggers automatic deployment

---

## 🌐 Nginx Configuration

```bash
# Copy config
sudo cp nginx/snapurl.conf /etc/nginx/sites-available/snapurl

# Update domain name in the config
sudo nano /etc/nginx/sites-available/snapurl

# Enable site
sudo ln -s /etc/nginx/sites-available/snapurl /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## 📊 Monitoring

Prometheus scrapes `/health` metrics. Grafana visualises:
- Request rate
- Response time
- Error rate
- MongoDB connection status
- CPU & Memory usage

---

## 🗂️ Project Structure

```
snapurl/
├── src/
│   ├── app.js                  # Entry point
│   ├── models/
│   │   └── Url.js              # Mongoose schema
│   ├── controllers/
│   │   ├── urlController.js    # URL business logic
│   │   └── statsController.js  # Stats logic
│   ├── routes/
│   │   ├── urlRoutes.js
│   │   └── statsRoutes.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── rateLimiter.js
│   └── utils/
│       └── helpers.js
├── public/
│   └── index.html              # Frontend UI
├── tests/
│   └── app.test.js
├── nginx/
│   └── snapurl.conf            # Nginx reverse proxy config
├── jenkins/
│   └── Jenkinsfile             # CI/CD pipeline
├── Dockerfile                  # Multi-stage production build
├── docker-compose.yml          # Local dev environment
├── .env.example
└── README.md
```

---

## 👤 Author

**Nagendra Jadon**  
DevOps & Cloud Engineer  
[linkedin.com/in/nagendra-jadon](https://www.linkedin.com/in/nagendra-jadon)

---

> This project is part of my DevOps portfolio demonstrating end-to-end CI/CD, Docker containerisation, AWS EC2 deployment, Nginx configuration, and infrastructure automation.
