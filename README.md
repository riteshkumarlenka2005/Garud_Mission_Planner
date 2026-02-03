# Garud Mission Planner

> Real-time mission data gateway for modular tactical drone system

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🎯 Overview

Garud Mission Planner is a full-stack web platform for controlling and monitoring modular tactical drone systems. It provides real-time telemetry visualization, mission management, and media handling capabilities.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React/Astro)                    │
│    ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────────────┐   │
│    │  Home   │  │  About  │  │ Mission │  │    Dashboard    │   │
│    └────┬────┘  └────┬────┘  └────┬────┘  └────────┬────────┘   │
│         │            │            │                 │            │
│    ┌────┴────────────┴────────────┴─────────────────┴───────┐   │
│    │           WebSocket + REST API Client Layer             │   │
│    └────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Backend (FastAPI)                            │
│    ┌──────────────────┐    ┌────────────────────────────────┐   │
│    │   REST API       │    │      WebSocket Server          │   │
│    │  /telemetry      │    │      /ws/live                  │   │
│    │  /events         │    │  (real-time broadcasting)      │   │
│    │  /mission        │    └────────────────────────────────┘   │
│    │  /media          │                                         │
│    └──────────────────┘                                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Firebase (Optional)                          │
│    ┌─────────────────┐    ┌─────────────────────────────────┐   │
│    │    Firestore    │    │          Storage                │   │
│    │  (Persistence)  │    │    (Images/Videos)              │   │
│    └─────────────────┘    └─────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| **Frontend** | React, Astro, TypeScript |
| **Styling** | Tailwind CSS, Framer Motion |
| **Charts** | Recharts |
| **Backend** | Python, FastAPI, Pydantic |
| **Real-time** | WebSocket |
| **Database** | Firebase Firestore (optional) |
| **Storage** | Firebase Storage (optional) |

## � Project Structure

```
Garud_Mission_Planner/
├── aero-sense-frontend/       # Frontend application
│   ├── app/                   # Page components
│   │   ├── page.tsx           # Home page
│   │   ├── about/             # About page
│   │   ├── dashboard/         # Real-time dashboard
│   │   └── mission/           # Mission list & details
│   ├── components/            # Reusable UI components
│   ├── hooks/                 # Custom React hooks
│   │   ├── useTelemetry.ts    # Real-time telemetry
│   │   └── useMissionData.ts  # Mission state
│   ├── lib/                   # Utilities
│   │   ├── api.ts             # REST API client
│   │   ├── websocket.ts       # WebSocket client
│   │   ├── firebase.ts        # Firebase SDK
│   │   └── mockData.ts        # Mock data generator
│   └── types/                 # TypeScript interfaces
│
├── aero-sense-backend/        # Backend application
│   ├── main.py                # FastAPI entry point
│   ├── api/                   # REST endpoints
│   │   ├── telemetry.py       # POST /telemetry/update
│   │   ├── events.py          # POST /events/push
│   │   ├── media.py           # POST /media/image, /video
│   │   └── mission.py         # GET/POST /mission/state
│   ├── models/                # Pydantic models
│   ├── services/              # Business logic
│   └── ws/                    # WebSocket handlers
│
└── firebase/                  # Firebase configuration
    ├── firebase.json
    ├── firestore.rules
    └── storage.rules
```

## 🚀 Quick Start

### Backend

```bash
cd aero-sense-backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API Documentation: http://localhost:8000/docs

### Frontend

```bash
cd aero-sense-frontend
npm install
npm run dev
```

Frontend: http://localhost:4321

## 📡 API Reference

### Telemetry

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/telemetry/update` | Ingest telemetry from drone |
| GET | `/telemetry/latest` | Get latest telemetry |

### Events

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/events/push` | Push mission event |
| GET | `/events/recent` | Get recent events |

### Mission

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/mission/state` | Get current state |
| POST | `/mission/state` | Update mission state |
| POST | `/mission/start` | Start new mission |
| POST | `/mission/stop` | Stop current mission |

### Media

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/media/image` | Upload image |
| POST | `/media/video` | Upload video |

### WebSocket

Connect to `ws://localhost:8000/ws/live` for real-time updates.

Message types received:
- `telemetry` - Telemetry updates
- `event` - Mission events
- `missionState` - State changes
- `image` / `video` - Media uploads

## 🌐 Environment Variables

### Frontend (.env)

```env
PUBLIC_BACKEND_API_URL=http://localhost:8000
PUBLIC_BACKEND_WS_URL=ws://localhost:8000

# Firebase (optional)
PUBLIC_FIREBASE_API_KEY=
PUBLIC_FIREBASE_AUTH_DOMAIN=
PUBLIC_FIREBASE_PROJECT_ID=
PUBLIC_FIREBASE_STORAGE_BUCKET=
PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
PUBLIC_FIREBASE_APP_ID=
PUBLIC_FIREBASE_DATABASE_URL=
```

## 🔧 Mission Stages

1. Pre-Flight Check
2. Launch
3. GPS Flight
4. GPS Denied Detected
5. Vision Navigation Active
6. Obstacle Interaction
7. Surveillance Capture
8. Payload Delivery
9. Mission Complete
10. Emergency Override

## 📊 Telemetry Fields

- **GPS**: latitude, longitude
- **Flight**: altitude, velocity, heading
- **Environment**: windSpeed, windDirection, temperature, humidity
- **Weather**: rainAlert, humidityAlert, fogDensity
- **Navigation**: gnssConfidence, gnssLock, riskLevel
- **Autonomy**: autonomyState, obstacleDetected
- **System**: batteryLevel, rpiStatus, esp32Status, signalStrength

## 📝 License

MIT License - see LICENSE file for details
