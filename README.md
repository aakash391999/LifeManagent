# 🧠 Life Manager (ExploreExpo)

**Life Manager** is a **production-ready, offline-first personal productivity and lifestyle management application** built with **React Native** and **Expo**.

It helps you manage **tasks, expenses, habits, health, and personal notes** in a single, secure app — **without requiring an internet connection**. All user data is stored **locally on the device**, ensuring **privacy, speed, and reliability**.

![App Icon](./assets/appIcon.png)

---

## 🎯 Who Is This App For?

- **Privacy-Conscious Individuals**: People who want full ownership of their data without cloud syncing or tracking.
- **Offline Users**: Ideal for users with limited or unreliable internet access.
- **Micro-Productivity**: Students and professionals needing to manage daily routines, finances, and tasks in one place.
- **Small Business Owners**: Track expenses and tasks on the go without subscriptions.
- **Developers**: A robust, scalable boilerplate for building offline-first Expo apps.

---

## 🔒 Why Information Sovereignty? (Offline-First)

- ✅ **Zero Cloud Reliance**: Works fully in Airplane Mode.
- ✅ **Privacy by Design**: No servers, no analytics, no third-party tracking.
- ✅ **Instant Performance**: Local database (SQLite) means zero network latency.
- ✅ **Data Ownership**: Your data lives on your device, not on someone else's server.

---

## 🚀 Key Features

### 🔐 Authentication & Security
- **Secure Onboarding**: Guided setup for first-time users.
- **PIN Protection**: Mandatory 4-digit PIN to secure your data.
- **Biometric Unlock**: Support for Face ID and Touch ID for quick access.
- **Auto-Lock**: App locks automatically when backgrounded for enhanced security.

### 🏠 Dashboard
- **Daily Overview**: Central hub showing tasks due today, active habits, and daily spending.
- **Quick Actions**: One-tap access to create tasks, log expenses, or track habits.
- **Universal Search**: Global search across tasks, notes, expenses, and habits (with deep linking).

### ✅ Task Management
- **Smart Lists**: Filter by Today, Upcoming, and Completed.
- **Tagging System**: Add custom tags (`#work`, `#urgent`) to organize across modules.
- **Priorities**: Visual priority levels (High, Medium, Low).
- **Reminders**: Set due dates and times.
- **Rich Details**: Add notes and sub-tasks.

### 💰 Expense Tracking
- **Transaction Logging**: Record income and expenses with categories.
- **Visual Analytics**: Beautiful charts showing spending distribution.
- **Budgeting**: Track monthly versus all-time spending.
- **Custom Categories**: Manage your own expense categories with colors and icons.

### 🔄 Habit Tracker
- **Streak System**: Gamified tracking with current and best streaks.
- **Flexible Scheduling**: Daily, Weekly, or Monthly habit frequencies.
- **Visual Progress**: Completion heatmaps and success rates.
- **Detailed History**: Review past performance for every habit.

### ❤️ Health & Vitals
- **Vitals Tracker**: Log Weight, Blood Pressure, Heart Rate, Glucose, etc.
- **Medicine Reminders**: Track prescriptions, dosages, and frequencies.
- **Health Notes**: Securely journal symptoms or doctor visits.
- **Emergency Info**: Store critical medical ID and emergency contacts.

### 📝 Notes & "Second Brain"
- **Bidirectional Linking**: Connect notes using `[[WikiLinks]]` to build a knowledge graph.
- **Rich Text**: Create detailed notes with formatting.
- **Backlinks**: See which notes reference the current note.
- **Unified Tags**: Use the same tags from Tasks to organize Notes.

### ⚙️ Settings & Customization
- **Theme Support**: Beautiful Light and Dark modes (System/Manual).
- **Multi-Language**: Support for English, Hindi, Arabic, Chinese, and more.
- **Data Management**: Export your data or reset the database.

---

## 📱 Architecture & Tech Stack

This app is built for **scale** and **maintainability**, using modern React Native practices.

- **Framework**: [React Native](https://reactnative.dev/) (Expo Managed Workflow)
- **Language**: TypeScript
- **State Management**: React Context API
- **Database**: `expo-sqlite` (Local SQL engine)
- **Navigation**: React Navigation (Native Stack + Bottom Tabs)
- **Styling**: `StyleSheet` + `expo-linear-gradient`
- **Animations**: `react-native-reanimated`
- **Internationalization**: `i18next`

---

## 🔁 Application Flow

1. **Splash Screen**: Branded loading experience.
2. **Auth Stack**:
   - **Welcome**: Value proposition.
   - **Onboarding**: Feature walkthrough.
   - **Set PIN**: Security initialization.
   - **Biometric Setup**: Hardware security integration.
   - **Unlock**: Routine entry point.
3. **Main App**:
   - **Home Dashboard**: Summary and Search.
   - **Tabs**: Dedicated views for Tasks, Habits, Expenses.
   - **Feature Stacks**: Deep dives into Vitals, Note Editing, Settings, etc.

---

## 🏁 Getting Started

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd ExploreExpo
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the application**:
   ```bash
   npx expo start -c
   ```

4. **Launch**:
   - Scan the QR code with **Expo Go** (Android/iOS).
   - Press `i` for iOS Simulator or `a` for Android Emulator.

---

## 📄 License & Attribution

This project is open-source and available for personal and educational use.
Icons by [Ionicons](https://ionic.io/ionicons).
Built with ❤️ using Expo.
