# ⚡ Socket Plate Configurator

A **React + Vite** web application for configuring wall back plates (_Rückwände_) with customizable socket cutout positioning and validation.

![Socket Plate Configurator](screenshot.png)

---

## 🎯 Features

### 🧩 Plate Management

- ✅ Add or remove multiple back plates
- ✅ Configure custom plate dimensions (**width × height in cm**)
- ✅ Size limits: **20×20 cm → 200×200 cm**
- ✅ Real-time **SVG canvas preview**

### 🔌 Socket Management System

- ✅ Toggle **socket cutouts ON/OFF** per plate
- ✅ Add multiple socket groups (**1–5 sockets**)
- ✅ Orientation options: **Horizontal / Vertical**
- ✅ **Drag & drop** positioning with live feedback
- ✅ **Smart validation**:
  - Min. distance from edges: **3 cm**
  - Min. distance between socket groups: **4 cm**
  - Prevents overlapping or out-of-bounds placement
- ✅ Socket size: **7×7 cm** with **0.2 cm gap**
- ✅ Visual cues: invalid sockets turn **red**

### ⚖️ Validation & Constraints

- Available only for plates ≥ **40×40 cm**
- Auto-removes sockets on resize (with confirmation)
- Prevents sockets from exceeding plate boundaries
- Live validation ensures correct configuration

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 16
- **npm** or **yarn**

### Installation

```bash
# Clone the repository
git clone <your-repo-url>

# Navigate to the project folder
cd socket-plate-configurator

# Install dependencies
npm install

# Start development server
npm run dev

```

## 📁 Project Structure

socket-plate-configurator/
├── src/
│ ├── components/
│ ├── hooks/
│ ├── utils/
│ ├── App.jsx
│ └── main.jsx
└── public/

## 🎨 Usage

Add new plates and configure their dimensions

Enable socket cutouts for eligible plates (≥ 40×40 cm)

Drag & drop sockets on the plate with live validation

Invalid positions are highlighted in red

## 🛠️ Tech Stack

React 18

Vite

SVG rendering

Custom React hooks for logic separation

ESLint for linting

## 🧠 Notes

This template is built on top of the official React + Vite setup, which provides:

Fast Refresh for instant feedback

Lightweight build configuration

ESLint integration

For production setups, TypeScript is recommended. See:

Vite React TS Template

TypeScript ESLint

## Screenshots

Main view:
![Main view](public/screenshots/desktop1.png)
![Main view](public/screenshots/desktop2.png)
![Main view](public/screenshots/desktop3.png)

Mobile view:
![Main view](public/screenshots/mobile1.png)
![Main view](public/screenshots/mobile2.png)

Tablet view:
![Main view](public/screenshots/tablet.png)

```

```
