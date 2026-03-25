<div align="center">

# 🧩 Autilia

**Bridging the gap between families and autism specialists.**

*A platform that transforms anxiety into action, isolation into connection, and questions into solutions.*

[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?style=flat-square&logo=node.js)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Framework-Express.js-000000?style=flat-square&logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=flat-square&logo=mongodb)](https://mongodb.com)
[![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=flat-square&logo=react)](https://reactjs.org)
[![Socket.io](https://img.shields.io/badge/RealTime-Socket.io-010101?style=flat-square&logo=socket.io)](https://socket.io)

</div>

---

## 🧭 Table of Contents

- [Overview](#-overview)
- [Problem Statement](#-problem-statement)
- [Features](#-features)
  - [Parent Interface](#-parent-interface)
  - [Specialist Interface](#-specialist-interface)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Target Users](#-target-users)
- [Roadmap](#-roadmap)

---

## 🌟 Overview

**Autilia** is a web platform dedicated to improving the care and daily management of autistic children by creating a continuous communication bridge between **parents** and **specialists** (psychologists and speech therapists).

In Algeria and beyond, families dealing with autism face a critical gap: in-person consultations are infrequent, leaving parents without support between sessions — while specialists lack visibility into the child's day-to-day progress. Autilia was built to close that gap.

> *"More than a platform, Autilia is a path to walk together."*

---

## ❓ Problem Statement

Parents of autistic children face daily challenges without immediate answers between specialist sessions. Meanwhile, psychologists and speech therapists lack continuous feedback on each child's evolution, slowing down the adjustment of care strategies.

**Core question this project addresses:**
> How can we help parents manage inter-session difficulties by facilitating real-time exchange with specialists and ensuring regular, structured follow-up?

---

## ✨ Features

Autilia provides **two complementary interfaces**, each tailored to its user's specific needs.

### 👨‍👩‍👧 Parent Interface

| Feature | Description |
|---|---|
| **Registration & Onboarding** | Create an account with child info; optional in-platform autism screening test if no prior diagnosis exists |
| **Specialist Matching** | Browse available psychologists with location, pricing, and contact info; filter by proximity, experience, and location; send a "Connect" request to form a care team |
| **Task Management** | View, complete, and track tasks assigned by the specialist team; interactive progress tracking over time |
| **Consultation Calendar** | See all upcoming appointments (psychologist & speech therapist) with date and time |
| **Secure Messaging** | Direct chat with both the psychologist and the speech therapist |
| **Notes** | Record daily observations about the child to prepare for sessions |
| **Daily Suggestions** | A new educational article + a stimulating daily challenge for the child, surfaced on the dashboard |
| **Article Library** | Searchable and filterable resource library on autism awareness and best practices |

---

### 🩺 Specialist Interface (Psychologist & Speech Therapist)

| Feature | Description |
|---|---|
| **Patient Management** | View and manage the list of followed children and their profiles |
| **Task Assignment** | Create and assign exercises tailored to each child's needs and track completion status |
| **Appointment Scheduling** | Plan consultations directly from the platform; visible to parents in real time |
| **Secure Messaging** | Communicate directly with parents between sessions |
| **Progress Tracking** | Monitor child evolution through parent-reported task completion and notes |

---

## 🛠 Tech Stack

| Layer | Technology | Role |
|---|---|---|
| **Backend** | Node.js + Express.js | REST API, business logic, authentication |
| **Database** | MongoDB | Flexible document storage for users, tasks, sessions |
| **Real-time** | Socket.io | Instant messaging between parents and specialists |
| **Frontend** | React | Responsive web UI for both interfaces |

### Why this stack?

- **Node.js** enables fast, non-blocking I/O — critical for real-time features like messaging and live notifications.
- **MongoDB** offers the flexibility needed to model diverse data: child profiles, task histories, appointment structures, and article content.
- **Socket.io** makes the messaging layer feel instant, which is essential for building trust between parents and specialists.
- **React** allows clean separation between the parent and specialist UIs while sharing reusable components.

---

## 🏗 Architecture

```
autilia/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection, environment config
│   │   ├── controllers/     # Route handlers (users, tasks, messages, appointments)
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API route definitions
│   │   ├── middleware/       # Auth, error handling
│   │   ├── services/        # Business logic layer
│   │   └── utils/           # Helpers
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── pages/           # Parent dashboard, Specialist dashboard, Login, etc.
│   │   ├── components/      # Shared UI components
│   │   ├── services/        # API calls
│   │   └── App.jsx
│   └── public/
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

```bash
git clone https://github.com/your-org/autilia.git
cd autilia/backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the server:

```bash
npm run dev
```

### Frontend Setup

```bash
cd ../frontend
npm install
npm start
```

The app will run at `http://localhost:3000`.

---

## 🎯 Target Users

**Autilia** is designed for two distinct user groups:

**Parents**
- Those who **suspect** their child may have autism and want to take an online screening test.
- Those with a **confirmed diagnosis** seeking structured, continuous specialist follow-up.

**Specialists**
- **Psychologists** who want to offer ongoing support beyond in-person sessions.
- **Speech therapists (orthophonistes)** who collaborate with psychologists to form a complete care team per child.

---

## 🔮 Roadmap

- [x] Core authentication (parent & specialist accounts)
- [x] Specialist matching and connection system
- [x] Task assignment and tracking
- [x] Appointment calendar
- [x] Real-time messaging (Socket.io)
- [x] Article library
- [ ] In-platform autism screening test (full implementation)
- [ ] Mobile application (React Native)
- [ ] Push notifications
- [ ] Admin dashboard for platform moderation
- [ ] Multi-language support (Arabic, French, English)

---

## 🤝 Contributing

Contributions are welcome. Please open an issue first to discuss what you'd like to change.

---

## 📄 License

This project was developed as part of an academic program. All rights reserved.

---

<div align="center">
  <i>Built with purpose — for every family that needed a clearer path.</i>
</div>
