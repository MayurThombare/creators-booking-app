# Creators.app — React frontend assignment

Extract the ZIP and open demo.html in Chrome for the standalone build. The demo runs locally without a server. Use fictional details only.

## Local development

Use Node.js 22.12+ and npm. In the extracted project folder, run

    npm ci
    npm run dev

Open the URL printed by Vite. Run `npm run build` to regenerate dist/index.html, or `npm run preview` to serve it. The included demo.html is a copy of the production build.

## Walkthrough

- **Existing account** — Sign In → aanya@example.com → Creator@123. Try an incorrect password, Forgot password, and Back to Log In. The dashboard opens with sample requests.
- **New creator** — Join as a Creator → new.creator@example.com → choose an 8+ character demo password containing letters, numbers and a symbol. Any email except aanya@example.com and demo@example.com opens registration.
- **Phone** — Use Mobile Number → 9876543210 → 482916. The resend countdown lasts 30 seconds. Google and Apple simulate a successful handoff to profile completion.
- **Profile** — Upload a JPG or PNG up to 2 MB. Drag and zoom the crop, then save. Try aanya for the taken-name error and aanya01 to continue. Choose a colour and font. Complete Building the Website saves the theme locally. Skip goes straight to the dashboard.
- **First-time setup** — Set up bookings → edit weekly hours, copy hours to other days, change rules, or add unavailable dates. Select October 20 and 22, 2026 to see two existing calls. Try switching to Pricing or going back before saving. Save and return via Bookings.
- **Calls** — Open Priya’s details and decline with a note, then Undo. Accept a request to move it to Upcoming. Use the three-dot menu for individual cancellations. Past calls includes the simulated decision history.
- **Notifications** — Click Karina Dang at the bottom left to select Scheduled call, 10-minute reminder or Live call. Try this on Home for the notification reference. This menu also provides first-time setup, sample call reset and sign-out. On narrow screens open the menu at the top first.

## Scope

React, Vite, Tailwind CSS, Lucide, React Icons, React Easy Crop and locally bundled variable fonts. The screens were reconstructed from screenshot references. Typography, dimensions and some small copy are approximations. Missing original photos use initials or the selected profile image. The pricing editor and call lobby are illustrative extensions. Unrelated sidebar destinations are placeholders.

Authentication, email, SMS, call timing, calls, payments, refunds, AI activity, booking links and metrics are simulated. No external messages, real reservations or transactions occur. Saved availability and theme use browser local storage by username. Refresh resets the demo session, profile and call decisions. The October 2026 calendar is a fixed example independent of the current date. Time zone selection labels the schedule. No live calendar or backend is connected.

## Browser tests

After installing dependencies, run

    npx playwright install chromium
    npm test

The tests build the single-file app and exercise login, request actions, schedule editing, mobile OTP, profile creation and the live call notification. Set CHROMIUM_PATH to use an existing Chromium executable.
