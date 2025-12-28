# 🏋️ Fitness App Microservices

> A modern, cloud-native fitness tracking platform built with Spring Boot microservices, AI-powered recommendations, and React.

![Java](https://img.shields.io/badge/Java-21-orange?style=flat-square&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.6-brightgreen?style=flat-square&logo=spring-boot)
![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2025.0.0-brightgreen?style=flat-square&logo=spring)
![React](https://img.shields.io/badge/React-19.2-blue?style=flat-square&logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?style=flat-square&logo=mongodb)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-blue?style=flat-square&logo=postgresql)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-Messaging-orange?style=flat-square&logo=rabbitmq)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Services](#services)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Configuration](#configuration)
- [Development Status](#development-status)
- [License](#license)

---

## 🌟 Overview

**Fitness App Microservices** is a distributed fitness tracking platform designed for scalability and maintainability. It enables users to track their physical activities, receive AI-powered workout recommendations via Google Gemini, and manage their fitness profiles—all through a secure, microservices-based architecture.

### Key Features

- ✅ **Activity Tracking** — Log and monitor fitness activities (running, cycling, weight training, etc.)
- ✅ **AI-Powered Recommendations** — Personalized fitness suggestions powered by **Google Gemini AI**
- ✅ **User Management** — Secure user registration and profile management
- ✅ **Centralized Configuration** — Externalized configs via Spring Cloud Config Server
- ✅ **Service Discovery** — Dynamic service registration with Netflix Eureka
- ✅ **API Gateway** — Unified entry point with OAuth2/JWT security via Keycloak
- ✅ **Event-Driven Architecture** — Asynchronous messaging with RabbitMQ

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph Client
        FE[React Frontend - WIP]
    end
    
    subgraph API Layer
        GW[API Gateway<br/>:8080]
    end
    
    subgraph Core Services
        US[User Service<br/>:8084]
        AS[Activity Service<br/>:8082]
        AI[AI Service<br/>:8083]
    end
    
    subgraph Infrastructure
        EU[Eureka Server<br/>:8761]
        CS[Config Server<br/>:8888]
    end
    
    subgraph External
        KC[Keycloak<br/>:8181]
        GM[Google Gemini API]
    end
    
    subgraph Data Layer
        PG[(PostgreSQL)]
        MG[(MongoDB)]
        RB[RabbitMQ]
    end
    
    FE --> GW
    GW --> |OAuth2/JWT| KC
    GW --> US
    GW --> AS
    GW --> AI
    
    US --> PG
    AS --> MG
    AS --> RB
    AI --> MG
    AI --> GM
    AI --> RB
    
    US --> EU
    AS --> EU
    AI --> EU
    GW --> EU
    
    US --> CS
    AS --> CS
    AI --> CS
    GW --> CS
```

---

## 🔧 Services

| Service | Port | Description | Database |
|---------|------|-------------|----------|
| **Eureka Server** | `8761` | Service discovery and registration | — |
| **Config Server** | `8888` | Centralized configuration management | — |
| **API Gateway** | `8080` | Routing, load balancing, OAuth2 security | — |
| **User Service** | `8084` | User registration and profile management | PostgreSQL |
| **Activity Service** | `8082` | Activity tracking and CRUD operations | MongoDB |
| **AI Service** | `8083` | AI recommendations via Google Gemini | MongoDB |

---

## 💻 Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Java 21** | Runtime environment |
| **Spring Boot 3.5.6** | Application framework |
| **Spring Cloud 2025.0.0** | Microservices infrastructure |
| **Spring Security + OAuth2** | Authentication & authorization |
| **Spring Data JPA** | PostgreSQL ORM |
| **Spring Data MongoDB** | MongoDB integration |
| **Spring AMQP** | RabbitMQ messaging |
| **Spring WebFlux** | Reactive web client |
| **Lombok** | Boilerplate reduction |

### Infrastructure
| Technology | Purpose |
|------------|---------|
| **Netflix Eureka** | Service discovery |
| **Spring Cloud Config** | Externalized configuration |
| **Spring Cloud Gateway** | API gateway & routing |
| **Keycloak** | Identity and access management |
| **RabbitMQ** | Message broker |
| **PostgreSQL** | Relational database (users) |
| **MongoDB** | Document database (activities, recommendations) |

### Frontend *(Work in Progress)*
| Technology | Purpose |
|------------|---------|
| **React 19.2** | UI framework |
| **Vite 7.2** | Build tool & dev server |
| **ESLint** | Code quality |

### AI Integration
| Technology | Purpose |
|------------|---------|
| **Google Gemini API** | AI-powered fitness recommendations |

---

## 📦 Prerequisites

Ensure you have the following installed:

- **Java 21** (or higher)
- **Maven 3.9+**
- **Node.js 18+** & **npm** (for frontend)
- **Docker** (recommended for databases)
- **MongoDB** (running on default port `27017`)
- **PostgreSQL** (running on default port `5432`)
- **RabbitMQ** (running on default port `5672`)
- **Keycloak** (running on port `8181`)

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/fitness-app-microservices.git
cd fitness-app-microservices
```

### 2. Start Infrastructure Services (Docker)

```bash
# Start MongoDB, PostgreSQL, RabbitMQ, and Keycloak
docker run -d --name mongodb -p 27017:27017 mongo:latest
docker run -d --name postgres -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:latest
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:management
docker run -d --name keycloak -p 8181:8080 -e KEYCLOAK_ADMIN=admin -e KEYCLOAK_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak:latest start-dev
```

### 3. Configure Keycloak

1. Access Keycloak at `http://localhost:8181`
2. Create a realm: `fitness-oauth2`
3. Configure clients and roles as required

### 4. Start Microservices (In Order)

```bash
# 1. Start Config Server
cd configserver && ./mvnw spring-boot:run

# 2. Start Eureka Server
cd ../eureka && ./mvnw spring-boot:run

# 3. Start API Gateway
cd ../gateway && ./mvnw spring-boot:run

# 4. Start Core Services (in separate terminals)
cd ../userservice && ./mvnw spring-boot:run
cd ../activityservice && ./mvnw spring-boot:run
cd ../aiservice && ./mvnw spring-boot:run
```

### 5. Start Frontend (Development Mode)

```bash
cd fitness-app-frontend
npm install
npm run dev
```

### 6. Verify Services

- **Eureka Dashboard**: http://localhost:8761
- **API Gateway**: http://localhost:8080
- **Frontend**: http://localhost:5173

---

## 📡 API Documentation

### User Service Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/users/register` | Register a new user |
| `GET` | `/api/users/{userId}` | Get user profile |
| `GET` | `/api/users/{userId}/validate` | Validate user exists |

### Activity Service Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/activities` | Create a new activity |
| `GET` | `/api/activities` | Get user's activities (requires `X-User-ID` header) |
| `GET` | `/api/activities/{activityId}` | Get specific activity |

### AI Recommendation Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/recommendation/user/{userId}` | Get user's recommendations |
| `GET` | `/api/recommendation/activity/{activityId}` | Get activity-specific recommendation |

> **Note**: All endpoints require authentication via OAuth2/JWT tokens through Keycloak.

---

## ⚙️ Configuration

### Environment Variables

Set the following environment variables or update config files:

| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key | — |
| `POSTGRES_URL` | PostgreSQL connection URL | `localhost:5432` |
| `MONGO_URI` | MongoDB connection URI | `localhost:27017` |
| `RABBITMQ_HOST` | RabbitMQ host | `localhost` |
| `KEYCLOAK_URL` | Keycloak server URL | `localhost:8181` |

### Config Server

Centralized configurations are stored in:
```
configserver/src/main/resources/config/
├── activity-service.yml
├── ai-service.yml
├── api-gateway.yml
└── user-service.yml
```

---

## 📊 Development Status

| Component | Status | Notes |
|-----------|--------|-------|
| Eureka Server | ✅ Complete | Service discovery operational |
| Config Server | ✅ Complete | Centralized configuration ready |
| API Gateway | ✅ Complete | OAuth2/Keycloak integration |
| User Service | ✅ Complete | PostgreSQL + JPA |
| Activity Service | ✅ Complete | MongoDB + RabbitMQ |
| AI Service | ✅ Complete | Gemini AI integration |
| **Frontend** | 🚧 In Progress | React 19 + Vite setup |

---

## 📁 Project Structure

```
fitness-app-microservices/
├── activityservice/          # Activity tracking microservice
│   └── src/main/java/com/fitness/activityservice/
│       ├── controller/       # REST controllers
│       ├── service/          # Business logic
│       ├── model/            # Domain models
│       ├── dto/              # Data transfer objects
│       ├── repo/             # MongoDB repositories
│       └── config/           # Configuration classes
├── aiservice/                # AI recommendation microservice
│   └── src/main/java/com/fitness/aiservice/
│       ├── controller/       # REST controllers
│       ├── service/          # Gemini AI integration
│       ├── model/            # Domain models
│       └── repository/       # MongoDB repositories
├── userservice/              # User management microservice
│   └── src/main/java/com/fitness/userservice/
│       ├── controller/       # REST controllers
│       ├── service/          # Business logic
│       ├── model/            # JPA entities
│       ├── dto/              # Data transfer objects
│       └── repository/       # JPA repositories
├── gateway/                  # API Gateway
│   └── src/main/java/com/fitness/gateway/
│       ├── SecurityConfig    # OAuth2 configuration
│       └── user/             # User sync components
├── configserver/             # Spring Cloud Config Server
│   └── src/main/resources/config/
├── eureka/                   # Netflix Eureka Server
├── fitness-app-frontend/     # React frontend (WIP)
│   └── src/
└── README.md
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ using Spring Boot & React**

</div>
