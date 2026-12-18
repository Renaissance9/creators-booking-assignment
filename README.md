# Creators.app — Frontend Assignment

A responsive, frontend-only implementation of the supplied authentication and creator booking design screenshots.

## Tech stack

React, Vite, JavaScript (ES modules), CSS, Lucide icons, and browser localStorage. No backend, API keys, paid services, or database are required.

## Run locally

Use Node.js 22.12+ (Node 24 also works). From the project directory:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (typically http://localhost:5173).

```bash
npm test
npm run build
npm run preview
```

## Demo credentials

- Existing account: **aanya@example.com**
- Password: **Demo1234!**
- Mock verification code: **123456**

To sign up, enter a different valid email, verify the demo code, create a password (minimum 8 characters), and complete the profile. The mobile path accepts a valid Indian 10-digit mobile number and uses the same demo verification code. Google and Apple buttons simulate account selection; they never connect to an external identity provider.

## Review walkthrough

1. Sign in as the existing demo creator, or sign up and complete a new profile (including optional profile-photo upload, zoom, crop, and save).
2. From Bookings, open Priya Sharma's request details. Accept a request to move it into upcoming calls, or decline it with a reason, optional note, and mock refund. The success notification offers Undo.
3. Switch between Fans and Brands. Open upcoming details, cancel a booking, and view Past calls.
4. Join Kabir's lobby, toggle simulated microphone/camera, join a simulated call, then end it.
5. Open **Manage availability & Pricing**. Enable/disable days, edit or add time ranges, reject overlapping or reversed ranges, copy hours, add/remove unavailable date ranges, choose a timezone, modify booking rules or edit call pricing, and save.
6. Open the booking page from the sidebar or booking-page link. Submit a mock fan booking with your contact details, available dates, call type, and time. Return to Bookings to review it.
7. Open Home for the upcoming-call reminder demo. It transitions to a live reminder after 18 seconds while viewing Home; the “Remind me in 5 min” button schedules a five-minute local reminder.
8. Refresh to verify saved session, settings, booking changes, and newly created mock account persistence. Sign out through the account menu.

## Design and scope

- The supplied screenshots were the visual reference for the authentication cards, onboarding, sidebar, booking dashboard, availability page, detail drawer, decline dialog, and notification states.
- Screenshot text and sample data are retained where practical; date examples and prices are intentionally demo values. Profile name/handle are derived from the signed-in account.
- Desktop layouts follow the screenshot proportions; smaller screens reorganize cards and collapse the sidebar into a menu.
- The screenshot frames, Figma annotation lines, and crop overlays outside the actual product UI are not rendered.
- For the flows not fully shown in the references, the verification, reset password, public booking, pricing, and lobby screens follow the same visual language.
- Sidebar sections unrelated to authentication or booking intentionally provide a return-to-bookings action, rather than fake unrelated features.

## Mock data and limitations

This assignment is a client-side demonstration, not production authentication or scheduling. Use only fake emails/passwords. Demo accounts, session state, photo and scheduling data are persisted in localStorage per browser; new mock account passwords are hashed locally with Web Crypto (not production-grade authentication). There is no server-side security, identity provider, OTP delivery, actual payment/ refund processing, live camera/microphone, or cross-device persistence. The copied public booking URL works as a frontend route, with local demo data; changes made in another tab require refreshing the creator dashboard. The timezone selector stores the preference, but there is no real cross-timezone backend scheduler. The metric cards are illustrative figures, while request and upcoming counts update as bookings change.

## Deployment to Vercel

1. Create a new GitHub repository, then push this project's contents (not the parent ZIP and not node_modules):
   ```bash
   git init
   git add .
   git commit -m "Build creators booking frontend"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```
2. Open Vercel, import that GitHub repository, and choose the Vite framework preset.
3. Confirm build command `npm run build`, output directory `dist`, and install command `npm ci`. No environment variables are needed.
4. Deploy. Open the generated Vercel URL in a clean browser and test the demo login before submitting the GitHub and deployment links.

## Folder structure

```text
src/
  App.jsx                    workspace, session, navigation, public booking flow
  data.js                    fixtures and validation/formatting helpers
  hooks.js                   local persistence hook
  main.jsx                   React entry point
  styles.css                 responsive reference-based visual styling
  components/
    Auth.jsx                 authentication and profile creation
    Availability.jsx         weekly schedule and booking preferences
    Bookings.jsx             booking cards, details, decisions, lobby
    UI.jsx                   accessible reusable UI primitives
tests/
  data.test.js               validation and formatting unit tests
```

The assignment is self-contained and deployable as a static Vite application.

## Quality checks performed

- 10/10 Node unit tests passing.
- Successful production Vite build.
- Chromium browser smoke tests: existing account login (invalid and valid password), email signup, password reset, mobile signup, photo crop, booking details, accept/decline/Undo, copying weekly hours, adding unavailable dates, saving settings, page refresh, call lobby, public booking submission.
- Desktop 1440px and mobile 390px layouts visually checked; no horizontal overflow in the tested mobile dashboard or availability screen.
