# FitTrack — Personal Fitness Companion

A responsive browser-based fitness tracker built with HTML, CSS and vanilla JavaScript.

## Features
- Local login and registration with a per-browser profile
- Dashboard with daily steps, calories, workout minutes and water
- Manual activity logging and activity history (add/delete)
- Weekly calorie activity chart
- Virtual fitness garden that grows as activities are logged
- Daily mini challenge
- Wellness check-in for water, weight, waist, sleep, energy and mood
- Motivational reminders and progress milestones
- Responsive layout for desktop and mobile

## Run locally
1. Extract `FitTrack.zip`.
2. Open the `FitTrack` folder.
3. Double-click `index.html`, or serve the folder with a local development server.
   - VS Code: install Live Server, right-click `index.html`, choose **Open with Live Server**.
   - Or run `python -m http.server 5500` from the folder and open `http://localhost:5500`.

No build step or external backend is required.

## Important limitations
- This is a front-end prototype. Login credentials and fitness records are stored in browser `localStorage`; this is **not secure production authentication**.
- Data is only available in the same browser profile on the same device. Clearing browser storage deletes it.
- Steps are currently displayed as 0 unless you extend the app with a step-entry/device integration. Workout minutes and calories are manually logged.
- For production, use Firebase Authentication (never store plain-text passwords) and Firestore or another database with per-user security rules. Add device health APIs only with explicit user permission.

## Suggested Firebase upgrade
1. Create a Firebase project and register a web app.
2. Enable Email/Password in Authentication.
3. Add Firebase SDK configuration in a separate config module.
4. Replace the local login/register handlers with Firebase Authentication.
5. Store user activity and wellness documents in Firestore under a user-specific path.
6. Configure Firestore security rules so each authenticated user can access only their own records.
