# VenueIQ — Intelligent Stadium Coordination Platform

VenueIQ is a production-grade, full-stack orchestration system designed for real-time crowd management and fan experience optimization during high-attendance sporting events.

---

## 🚀 System Architecture
- **Framework**: Next.js 14 (App Router) with TypeScript (Strict Mode)
- **State Management**: Zustand (Auth, Global UI) & React Query (Data Fetching)
- **Database**: 
  - **Firestore**: User profiles, Event configuration, Security-sensitive metadata.
  - **Realtime Database**: Live crowd density, queue wait times, and fan locations.
- **AI Engine**: Google Gemini 1.5-Flash for predictive routing and proactive alerts.
- **Messaging**: Firebase Cloud Messaging (FCM) for low-latency emergency broadcasts.
- **Deployment**: containerized via Docker and deployed to Google Cloud Run.

---

## 🔒 Security & Performance
- **Zero-Any Policy**: 100% TypeScript coverage with interfaces for every data structure.
- **Zod Validation**: Strict runtime schema validation for all incoming API data.
- **Production Rules**: RBAC (Role-Based Access Control) enforced via Firestore and RTDB security rules.
- **API Security**: Forced Firebase ID token verification and CSRF protection headers.
- **Efficiency**: 
  - Dynamic imports for heavy components (VenueMap, Analytics).
  - Centralized realtime subscription helpers with automatic cleanup.
  - Atomic database transactions for consistency.

---

## 🌐 Google Cloud Integration

| Service | Implementation Detail |
|---------|-----------------------|
| **Gemini 1.5-Flash** | AI Routing Engine: Minimizes fan congestion by optimizing (walk + wait) time via structured JSON output. |
| **Gemini Proactive** | Surge Prediction: Generates contextual tips (food/exit) when match phases change. |
| **Firebase Auth** | Secure Google-provider authentication with automatic RBAC profile initialization. |
| **FCM** | Multi-platform notification broadcasting to event-specific topics. |
| **Cloud Run** | Serverless hosting on `asia-south1`, integrated with GitHub Actions CI/CD. |

---

## ♿ Accessibility & UX
- **WCAG 2.1 AA Compliant**: semantic HTML5 landmarks throughout.
- **Assistive Tech**: ARIA landmarks, `aria-current` indicators, and `skip-link` support.
- **Focus Management**: High-visibility `:focus-visible` states for keyboard navigation.
- **Performance**: Edge-cached layouts and optimistic UI updates for zero-lag interactions.

---

## 🧪 Testing Suite
- **Unit Testing**: Jest + React Testing Library (70%+ coverage target).
- **A11y Testing**: `jest-axe` integrated into unit test runner.
- **E2E Testing**: Cypress framework for critical user flows (Login, Route, Alert).

### Run Tests:
```bash
npm test          # Unit & Accessibility Tests
npm run cypress   # E2E Dashboard
```

---

## 🛠️ Environment Setup
Add these to your `.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY="..."
NEXT_PUBLIC_FIREBASE_PROJECT_ID="..."
FIREBASE_ADMIN_PRIVATE_KEY="..."
GEMINI_API_KEY="..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

*Built by Antigravity for the VenueIQ Production Challenge.*
