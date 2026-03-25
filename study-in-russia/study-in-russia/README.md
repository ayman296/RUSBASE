# 🎓 Study in Russia — Full Stack App

A complete multilingual mobile application for students wanting to study in Russia.

## 📁 Project Structure

```
study-in-russia/
├── backend/          → Node.js + Express + MongoDB API
├── admin-panel/      → React.js Admin Dashboard
└── mobile-app/       → React Native (Expo) Mobile App
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env    # Fill in your credentials
npm run seed            # Seed sample data (cities, universities, documents)
npm run dev             # Start on port 5000
```

**Required .env values:**
| Variable | Value |
|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017/study_in_russia` |
| `JWT_SECRET` | Any long random string |
| `ADMIN_EMAIL` | `admin@studyinrussia.com` |
| `ADMIN_PASSWORD` | Your chosen password |
| `CLOUDINARY_CLOUD_NAME` | `desvzdpnr` |
| `CLOUDINARY_API_KEY` | `449348635998489` |
| `CLOUDINARY_API_SECRET` | From Cloudinary dashboard |
| `GOOGLE_TRANSLATE_API_KEY` | From Google Cloud Console |

---

### 2. Admin Panel Setup

```bash
cd admin-panel
npm install
npm start     # Opens at http://localhost:3000
```

Login with your `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`

---

### 3. Mobile App Setup

```bash
cd mobile-app
npm install
```

**Update API URL** in `src/api/index.js`:
```js
// For Android emulator:
export const API_URL = 'http://10.0.2.2:5000/api';

// For iOS simulator:
export const API_URL = 'http://localhost:5000/api';

// For physical device (use your computer's local IP):
export const API_URL = 'http://192.168.1.XXX:5000/api';
```

```bash
npx expo start        # Scan QR with Expo Go app
npx expo start --android   # Android emulator
npx expo start --ios       # iOS simulator
```

---

## 🔗 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Student registration |
| POST | `/api/auth/login` | Student login |
| POST | `/api/auth/admin/login` | Admin login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Universities
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/universities` | List (with filters) |
| GET | `/api/universities/:id` | Single university |
| GET | `/api/universities/search-specialization?q=medicine` | Search specializations |
| POST | `/api/universities` | Create (admin) |
| PUT | `/api/universities/:id` | Update (admin) |
| DELETE | `/api/universities/:id` | Delete (admin) |
| POST | `/api/universities/:id/specializations` | Add specialization (admin) |

### Cities, Documents, Applications, Chat, Currency, StudyInfo
All follow the same RESTful pattern — see `backend/src/routes/` for full details.

---

## 🌍 Supported Languages
Arabic, English, Russian, Hindi, Turkish, Spanish, French, Chinese, Persian

AI auto-translation via Google Translate API when admin saves content.

---

## 🔧 Production Deployment

### Backend (Recommended: Railway, Render, or DigitalOcean)
```bash
# Set NODE_ENV=production
# Use MongoDB Atlas for database
# Set all .env variables in your hosting dashboard
npm start
```

### Admin Panel (Recommended: Netlify, Vercel)
```bash
cd admin-panel
REACT_APP_API_URL=https://your-backend-url.com/api npm run build
# Upload /build folder to Netlify
```

### Mobile App (Expo EAS Build)
```bash
npm install -g eas-cli
eas login
eas build --platform android   # APK for testing
eas build --platform ios        # IPA for TestFlight
eas submit                      # Submit to stores
```

---

## 📱 App Screens
- Onboarding (3 slides)
- Login / Register
- Home (search, quick links, featured universities, currency)
- Universities list with filters (city, search)
- University detail with specializations
- Specialization search with sort by price/ranking
- Cities list + city detail (costs, climate, community)
- Required documents (by degree level, accordion)
- Currency calculator (EGP→RUB, USD→RUB)
- Study in Russia informational page
- Apply form + document upload
- My Applications + status timeline
- Chat with consultant (real-time)
- Profile + settings

## 🖥️ Admin Panel Sections
- Dashboard (stats, charts, recent applications)
- Universities management (+ specializations)
- Cities management
- Required documents management
- Applications management + status update
- Real-time chat with students
- Currency rates
- Study Info page editor
- Push notifications sender
- Translation management (per-field override + re-translate)

---

## ⚙️ Tech Stack
| Layer | Technology |
|-------|-----------|
| Mobile App | React Native + Expo |
| Admin Panel | React.js + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Real-time | Socket.IO |
| Images | Cloudinary |
| Translation | Google Translate API |
| Auth | JWT |
| Notifications | Firebase FCM |

---

*Study in Russia App v1.0 — Built with ❤️*
