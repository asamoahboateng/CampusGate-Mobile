# CampusGate Mobile

## What CampusGate Does

CampusGate is a mobile student transit management system for schools. It enables secure, real-time tracking of student drop-offs and pick-ups using QR code verification. The app serves three user roles — **Super Admins**, **School Admins**, and **Staff** — and provides:

- **QR code scanning** to verify guardian-student pairs at drop-off and pick-up
- **Manual code entry** as a fallback when scanning isn't possible
- **Real-time activity dashboard** showing students at school, drop-offs, and pick-ups for the day
- **Full management suite** for students, guardians, and access codes
- **Offline-first architecture** — transits are recorded locally and synced automatically when connectivity returns
- **GPS and device tracking** on each transit event for audit and safety

## How CampusGate Works

1. A **School Admin registers** the school and creates staff accounts
2. Admin **adds students and guardians**, then **generates unique QR access codes** linking each guardian to their student(s)
3. At drop-off or pick-up, a **staff member opens the scanner**, selects the transit mode (Drop Off / Pick Up), and **scans the guardian's QR code**
4. The app **verifies the code**, displays guardian and student details, checks the student's current status (at school or not), and enforces smart rules (e.g., can't drop off a student already at school, 5-minute cooldown to prevent duplicates)
5. Staff **confirms the transit**, which is recorded with a timestamp, GPS location, and device ID
6. The **Activity screen** provides a live dashboard with stats and a filterable log of all transit events
7. If offline, transits queue locally and **auto-sync** when the connection is restored

## Tech Stack

React Native (Expo), Zustand state management, Axios API client, Expo Camera & SecureStore, AsyncStorage for offline persistence.
