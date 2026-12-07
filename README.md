# SGD Guild RPG — 16-Bit Employee Management iOS App

A 16-bit *Chrono Trigger*–inspired gamified Employee Management iOS app built with **Expo + React Native + TypeScript + `react-native-svg`**.

## Key Features
- **Boss / Admin Registration on Start Screen**: Register a new Admin/Boss account directly from the launch screen (with Guild/Company Name, Boss credentials, 16-bit RPG Class, and 16-bit *Chrono Trigger* portrait).
- **Admin Command Bar (`Add Employee` & `Daily Task`)**:
  - **Add Employee**: Register employee login credentials, department, job class, and 16-bit avatar.
  - **Daily Task**: Dispatch daily or urgent tasks to specific employees or all employees, choosing from **12 hand-crafted 16-bit *Chrono Trigger* quest icons** (Masamune Blade, Quest Scroll, Epoch Time Gate, Flame Tech, Mana Crystal, Treasure Chest, Aegis Shield, Mega-Elixir, Mystic Nu, Crimson Wyrm, Hero Medal, Epoch Wing).
- **16-Bit *Chrono Trigger* Battle Slash Completion Animation**: Completing a daily task (with optional photo proof via `expo-image-picker`) launches a full SNES-style battle overlay where your 16-bit hero sprite dashes across the arena and slashes the quest's 16-bit avatar with a diagonal pixel X-slash, `CRITICAL!` damage popup, draining HP bar, iOS haptic impacts, and victory hop!
- **16-Bit Character Armory & Avatar Wardrobe**: Switch between 5 animated full-body 16-bit hero classes (Paladin, Warrior, Mage, Hunter, Shaman) and equip any of the 10 hero portraits or 12 quest icons as your avatar.
- **Standalone Offline Storage + Optional WordPress Sync URL**: Persists accounts, employees, tasks, XP, streaks, and avatars locally via `AsyncStorage`, with an optional WordPress portal URL field in Settings.

## Running on Your iPhone (From Windows or macOS)
```bash
npm install
npx expo start
```
1. Install **Expo Go** from the Apple App Store on your iPhone.
2. Scan the QR code shown in your terminal with the iPhone Camera app.

## Building a Native iOS `.ipa`
```bash
npm install -g eas-cli
eas login
eas build --platform ios
```

## Quick Demo Accounts
- **Admin / Boss**: username `admin`, password `password`
- **Employee**: username `employee`, password `password`
