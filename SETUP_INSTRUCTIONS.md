# Kind Flames - Firebase Setup Instructions

## 🚀 Quick Start Guide

This project has been migrated to Firebase. Follow these steps to get started.

---

## 1. Prerequisites

Install the required tools:

```bash
# Install Node.js 18+ (if not already installed)
# Download from: https://nodejs.org/

# Install Firebase CLI globally
npm install -g firebase-tools

# Verify installation
firebase --version
```

---

## 2. Create Firebase Project

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com
   - Click "Add project"
   - Project name: `kindflames-dev` (or your preferred name)
   - Accept terms and create project

2. **Enable Firebase Services**
   - **Firestore Database**
     - Go to Build → Firestore Database
     - Click "Create database"
     - Start in **production mode**
     - Choose location closest to you

   - **Authentication**
     - Go to Build → Authentication
     - Click "Get started"
     - Enable "Email/Password"
     - Enable "Google" (optional)

   - **Storage**
     - Go to Build → Storage
     - Click "Get started"
     - Start in **production mode**

   - **Hosting**
     - Go to Build → Hosting
     - Click "Get started"

3. **Upgrade to Blaze Plan** (Required for Cloud Functions)
   - Go to ⚙️ Settings → Usage and billing
   - Click "Upgrade project"
   - Select **Blaze (Pay as you go)**
   - Note: Free tier is generous, you likely won't be charged for development

---

## 3. Get Firebase Configuration

1. Go to Project Settings (⚙️ icon) → General
2. Scroll to "Your apps" section
3. Click **Web** icon (`</>`)
4. Register app name: `Kind Flames Admin`
5. **Copy the firebaseConfig object**

---

## 4. Local Project Setup

### Step 1: Clone and Install Dependencies

```bash
# Navigate to project
cd C:\Users\prash\Projects\Allura\kindflames

# Install frontend dependencies
cd kindflamesadminweb
npm install

# Install Cloud Functions dependencies
cd ../functions
npm install
```

### Step 2: Configure Firebase Credentials

```bash
# Edit .env.local in kindflamesadminweb directory
cd ../kindflamesadminweb
```

Open `.env.local` and add your Firebase config:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=kindflames-dev.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=kindflames-dev
VITE_FIREBASE_STORAGE_BUCKET=kindflames-dev.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### Step 3: Login to Firebase

```bash
# From project root
cd ..
firebase login

# This will open a browser for authentication
```

### Step 4: Link Project to Firebase

```bash
# Update .firebaserc with your project ID
# Edit the file and replace "kindflames-dev" with your actual project ID
```

Or use the CLI:

```bash
firebase use --add
# Select your project from the list
# Choose alias: default
```

---

## 5. Deploy Firebase Rules and Indexes

```bash
# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Firestore indexes
firebase deploy --only firestore:indexes

# Deploy Storage rules
firebase deploy --only storage:rules
```

---

## 6. Run Development Environment

### Option A: Use Firebase Emulators (Recommended)

```bash
# Terminal 1: Start Firebase Emulators
firebase emulators:start

# Terminal 2: Start Frontend Dev Server
cd kindflamesadminweb
npm run dev
```

Access:
- **Frontend**: http://localhost:5173
- **Emulator UI**: http://localhost:4000
- **Firestore**: localhost:8080
- **Auth**: localhost:9099
- **Functions**: localhost:5001

### Option B: Connect to Live Firebase (Use Cautiously)

```bash
# Edit kindflamesadminweb/src/firebase/config.ts
# Comment out the emulator connections

cd kindflamesadminweb
npm run dev
```

---

## 7. Seed Initial Data

```bash
# Create seed script
# Install dependencies first
npm install -g ts-node
npm install --save-dev @types/node

# Download service account key from Firebase Console:
# Project Settings → Service accounts → Generate new private key
# Save as: scripts/serviceAccountKey.json

# Run seed script
cd ..
mkdir scripts
# Copy the seed script from DATABASE_SCHEMA.md to scripts/seed.ts
ts-node scripts/seed.ts
```

---

## 8. Build and Deploy to Production

```bash
# Build frontend
cd kindflamesadminweb
npm run build

# Deploy everything
cd ..
firebase deploy

# Or deploy specific services:
firebase deploy --only hosting           # Frontend only
firebase deploy --only functions         # Functions only
firebase deploy --only firestore:rules   # Firestore rules only
```

---

## 🔥 Project Structure

```
kindflames/
├── kindflamesadminweb/          # React Frontend
│   ├── src/
│   │   ├── firebase/           # Firebase SDK setup
│   │   │   ├── config.ts       # Firebase initialization
│   │   │   ├── auth.ts         # Authentication helpers
│   │   │   ├── firestore.ts    # Firestore operations
│   │   │   ├── storage.ts      # Storage operations
│   │   │   └── functions.ts    # Cloud Functions calls
│   │   └── types/
│   │       └── firestore.ts    # TypeScript interfaces
│   ├── .env.local              # Firebase config (NOT committed)
│   └── package.json
│
├── functions/                   # Cloud Functions
│   ├── src/
│   │   └── index.ts            # Functions implementation
│   ├── package.json
│   └── tsconfig.json
│
├── firebase.json                # Firebase configuration
├── .firebaserc                  # Firebase project aliases
├── firestore.rules              # Firestore security rules
├── firestore.indexes.json       # Firestore composite indexes
└── storage.rules                # Storage security rules
```

---

## 📝 Important Files

### Frontend Firebase Configuration
- `kindflamesadminweb/src/firebase/config.ts` - Firebase SDK initialization
- `kindflamesadminweb/.env.local` - Firebase credentials (keep secret!)

### Backend (Cloud Functions)
- `functions/src/index.ts` - Cloud Functions implementation
- Available functions:
  - `calculateDesignCost` - Calculate costs for a design
  - `onMaterialCostChange` - Track material cost changes
  - `generateCostReport` - Generate cost reports

### Security & Configuration
- `firestore.rules` - Database security rules
- `storage.rules` - File storage security rules
- `firestore.indexes.json` - Query indexes

---

## 🐛 Troubleshooting

### Emulators not starting?
```bash
# Kill any existing emulator processes
firebase emulators:kill

# Restart
firebase emulators:start
```

### Frontend can't connect to Firebase?
1. Check `.env.local` has correct values
2. Verify emulators are running
3. Check browser console for errors

### Functions deployment fails?
```bash
# Ensure you're on Blaze plan
# Check functions/package.json dependencies
cd functions
npm install
npm run build
```

### Permission denied errors?
- Check `firestore.rules` and `storage.rules`
- Ensure user is authenticated
- Verify security rules are deployed

---

## 📚 Next Steps

1. ✅ Set up Firebase project
2. ✅ Configure local environment
3. ✅ Deploy rules and indexes
4. ✅ Seed initial data
5. 🚀 Start building the frontend UI
6. 🔧 Implement features (Materials, Designs, Cost Calculator)
7. 🎨 Add Tailwind CSS and shadcn/ui components
8. 🧪 Write tests
9. 🚀 Deploy to production

---

## 📖 Documentation

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Guide](https://firebase.google.com/docs/firestore)
- [Cloud Functions](https://firebase.google.com/docs/functions)
- [Project Architecture](./TECHNICAL_ARCHITECTURE.md)
- [Database Schema](./DATABASE_SCHEMA.md)

---

## 🎉 You're Ready!

Your Firebase project is configured and ready for development. Start the emulators and frontend dev server to begin building!

```bash
# Start developing
firebase emulators:start          # Terminal 1
cd kindflamesadminweb && npm run dev  # Terminal 2
```

Visit http://localhost:5173 to see your app!
