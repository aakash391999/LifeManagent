# ExploreExpo - Premium Life Management System 🚀

[![Expo](https://img.shields.io/badge/Expo-54.0-blue.svg?style=flat-square&logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.81-61DAFB.svg?style=flat-square&logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6.svg?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

**ExploreExpo** is a state-of-the-art, all-in-one productivity and lifestyle management application built with Expo and React Native. Designed with a high-end **Glassmorphism UI**, it offers a seamless and aesthetically pleasing experience for managing your daily life.

---

## ✨ Key Features

### 📅 Task & Schedule Management
- **Smart Task Lists**: Organize your day with intuitive task tracking.
- **Priority Levels**: Focus on what matters most with color-coded priorities.
- **Calendar Integration**: Visualize your deadlines and events in a sleek calendar view.

### 🧘 Habit Tracking & Wellness
- **Daily Habits**: Build lasting routines with a beautiful habit checklist.
- **Streak System**: Stay motivated by tracking your consistency.
- **Medicine Tracker**: Never miss a dose with comprehensive medication scheduling and intake history.

### 🎓 Study & Academic Hub
- **Subject Management**: Organize your learning by subjects.
- **Assignment Tracker**: Keep track of upcoming deadlines and submission statuses.
- **Study Statistics**: Monitor your academic progress over time.

### 💰 Expense & Finance Tracking
- **Budgeting**: Log your expenses and visualize your spending habits.
- **Financial Goals**: Set and track savings targets.

### 📝 Notes & Knowledge Base
- **Rich Notes**: Capture ideas and information with a clean, focused editor.
- **Categorization**: Keep your thoughts organized and easily searchable.

### 🎨 Premium Personalization
- **9+ Unique Themes**: Choose from *Light, Dark, Midnight, Forest, Ocean, Sunset, Aurora, Rose,* and *Cyberpunk*.
- **Glassmorphism Design**: Advanced UI utilizing `expo-blur` for a depth-rich, modern experience.
- **Dynamic Status Bars**: System UI elements adapt automatically to your chosen theme.

---

## �️ User Flow

1.  **Welcome & Onboarding**: First-time users are greeted with a premium animated welcome screen and guided through a basic setup (name, primary goals).
2.  **Home Dashboard**: The central hub. Users get a high-level overview of their day: pending tasks, habit completion rate, and upcoming assignments.
3.  **Module Navigation**: Using the floating quick-actions or the tab bar, users can jump into specific life areas:
    *   **Focus Mode**: Create tasks and set priorities.
    *   **Daily Rituals**: Check off habits and log medication.
    *   **Growth Hub**: Record study hours and track assignment progress.
4.  **Security Interaction**: Whenever the app is resumed or opened (if enabled), users are prompted for Biometric authentication to protect their local database.
5.  **Refine & Export**: From the Settings tab, users can switch themes instantly, change languages, or export their entire life-data for safe-keeping.

---

## � Application Flow

```mermaid
graph TD
    A[Welcome Screen] -->|Onboarding| B(Home Dashboard)
    B --> C{Main Modules}
    
    C -->|Manage| D[Tasks & Calendar]
    C -->|Track| E[Habits & Meds]
    C -->|Learn| F[Study & Assignments]
    C -->|Finance| G[Expenses & Goals]
    C -->|Review| H[Notes & Security]
    
    D --> I[SQLite Database]
    E --> I
    F --> I
    G --> I
    H --> I
    
    I --> J[Settings & Themes]
    J -->|Visual Update| B
    
    style A fill:#f9f,stroke:#333,stroke-width:2px
    style B fill:#bbf,stroke:#333,stroke-width:4px
    style I fill:#dfd,stroke:#333,stroke-width:2px
```

---

## �🔍 Feature Deep Dive

### 🧪 Smart Glassmorphism UI
Unlike standard apps, ExploreExpo uses a custom-built `GlassCard` system. It dynamically calculates background blur based on the underlying theme, ensuring that even in "light" themes like *Rose*, the UI remains legible and visually "deep."

### 💊 Intelligent Medication Logic
The app doesn't just remind you to take meds; it keeps a chronological intake history. It handles complex schedules (Daily, Weekly, Specific Days) and ensures you stay on top of your health protocols with zero friction.

### 📊 Academic Syllogism
Specifically built for students, the study module links **Subjects** to **Assignments**. This allows you to track not just "what is due," but how your workload is balanced across different spheres of your education.

### 🔒 Privacy by Design (SQLite)
Your data never touches a cloud server. By using a locally hosted **SQLite** database, we ensure that your personal notes, financial logs, and health data are truly *yours*. No internet? No problem. Everything works perfectly offline.

---

## �🛡️ Privacy & Security
- **Local First**: All your data stays on your device using **SQLite**. Your privacy is guaranteed.
- **Biometric Lock**: Secure your sensitive information with Fingerprint or FaceID.
- **Backup & Restore**: Export your data to a local file and restore it whenever you need.

---

## 🚀 Why Choose ExploreExpo?

1. **Aesthetic Excellence**: A UI designed to be "wowed" at first sight, inspired by modern glass-based design systems.
2. **Offline-Ready**: No internet connection required for core features.
3. **Multi-Language Support**: Fully internationalized with `i18next` (English, Hindi, Spanish, French, and more).
4. **Performance Focused**: Built with TypeScript and optimized animations for 60FPS fluid interactions.

---

## 🛠️ Tech Stack

- **Core**: React Native (0.81), Expo (SDK 54)
- **Language**: TypeScript
- **Navigation**: React Navigation 7
- **Database**: Expo SQLite
- **Styling**: Vanilla Stylesheet with dynamic Theme Context
- **Effects**: Expo Blur, Expo Linear Gradient
- **Internationalization**: i18next & react-i18next

---

## 💻 Getting Started

### Prerequisites
- Node.js (v18 or newer)
- Expo Go app on your phone or an emulator

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/aakash391999/LifeManagent.git
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the project:
   ```bash
   npx expo start
   ```

---

## 🏗️ Build & Distribution

To generate a standalone version of the app for sharing or publishing:

### 1. Development (Internal Testing)
If you want to share the app with friends or testers without publishing to the store:
- Install the **Expo Go** app on your iOS/Android device.
- Run `npx expo start` and scan the QR code.

### 2. Standard Build (APK/IPA)
To create a standalone installable file:
1.  Install EAS CLI: `npm install -g eas-cli`
2.  Login to your Expo account: `eas login`
3.  Configure your project: `eas build:configure`
4.  Build for Android (APK):
    ```bash
    eas build --platform android --profile preview
    ```
5.  Build for iOS:
    ```bash
    eas build --platform ios --profile preview
    ```

### 3. GitHub Releases
Once you have your build URL from Expo, you can download the `.apk` or `.ipa` and upload it to the **Releases** section of this GitHub repository so users can download it directly.

---

## 📸 Preview

*(Add your screenshots here to showcase the stunning Glassmorphism UI!)*

---

## 📝 License
Distributed under the MIT License. See `LICENSE` for more information.

---
Created with ❤️ by [Aakash](https://github.com/aakash391999)
