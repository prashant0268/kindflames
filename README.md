# Kind Flames - Candle Business Admin System

> A comprehensive web-based management platform for candle manufacturing operations

---

## Overview

Kind Flames Admin System is designed to streamline the management of a candle making business by providing tools for:

- Managing candle designs and their specifications
- Tracking materials inventory with detailed categorization
- Calculating production costs accurately
- Analyzing pricing and profitability
- Generating business insights and reports

---

## Project Structure

```
kindflames/
├── kindflamesadminweb/       # Frontend React application
├── kindflamesadminservice/   # Backend Node.js API service
├── PRODUCT_SPECIFICATIONS.md # Detailed product requirements
├── MISSION_AND_VISION.md     # Business mission and vision
├── TECHNICAL_ARCHITECTURE.md # System architecture documentation
├── DATABASE_SCHEMA.md        # Complete database schema
└── README.md                 # This file
```

---

## Documentation

### Core Documents

1. **[PRODUCT_SPECIFICATIONS.md](./PRODUCT_SPECIFICATIONS.md)**
   - Complete functional requirements
   - Feature specifications
   - User interface design
   - Success metrics
   - Future enhancements roadmap

2. **[MISSION_AND_VISION.md](./MISSION_AND_VISION.md)**
   - Company mission statement
   - Core values and philosophy
   - Strategic goals
   - Target market analysis

3. **[TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md)**
   - System architecture overview
   - Technology stack details
   - API design and endpoints
   - Deployment architecture
   - Security and performance considerations

4. **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)**
   - Complete database schema
   - Entity relationship diagrams
   - Prisma schema definition
   - Sample queries and seed data

---

## Key Features

### Material Management
- Organize materials into categories (Containers, Wax Types, Scents, Wicks, Packaging, etc.)
- Track unit costs and suppliers
- Search, filter, and sort functionality
- Material cost history tracking

### Design Management
- Create and manage candle designs
- Associate materials with specific quantities
- Upload product images
- Track design status (Active, Archived, Development)

### Cost Calculator
- Automatic material cost calculation
- Labor cost tracking
- Overhead and markup configuration
- Profit margin analysis
- Real-time cost updates

### Reporting & Analytics
- Cost breakdowns by design
- Material usage statistics
- Most/least expensive designs
- Export capabilities (CSV/PDF)

---

## Technology Stack

### Frontend (kindflamesadminweb)
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS + shadcn/ui
- **State Management:** React Context + Hooks
- **Routing:** React Router v6
- **Forms:** React Hook Form + Zod validation
- **Firebase SDK:** Web SDK v10

### Backend (Firebase)
- **Platform:** Firebase (Google Cloud)
- **Database:** Cloud Firestore (NoSQL)
- **Functions:** Cloud Functions for Firebase
- **Authentication:** Firebase Authentication
- **Storage:** Firebase Storage
- **Hosting:** Firebase Hosting + CDN

---

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- npm or pnpm
- Firebase CLI (`npm install -g firebase-tools`)
- Firebase account (free tier available)
- Git

### Initial Firebase Setup

1. **Create Firebase Project**
   ```bash
   # Login to Firebase
   firebase login

   # Create project in Firebase Console
   # Visit: https://console.firebase.google.com
   # Click "Add project" and follow the wizard
   ```

2. **Enable Firebase Services**
   - Go to Firebase Console → Your Project
   - Enable **Firestore Database** (Start in production mode)
   - Enable **Authentication** (Email/Password & Google)
   - Enable **Storage**
   - Enable **Hosting**

3. **Get Firebase Configuration**
   - Go to Project Settings → General
   - Scroll to "Your apps" → Click Web icon (</>)
   - Register app name: "Kind Flames Admin"
   - Copy the firebaseConfig object

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd kindflames

# Install frontend dependencies
cd kindflamesadminweb
npm install

# Create environment file
cp .env.example .env.local

# Add your Firebase config to .env.local
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Install Firebase Functions dependencies
cd ../functions
npm install
```

### Initialize Firebase in Project

```bash
# From project root
firebase init

# Select:
# - Firestore
# - Functions
# - Hosting
# - Storage
# - Emulators

# Follow prompts:
# - Use existing project
# - Accept defaults for Firestore rules
# - TypeScript for Functions
# - ESLint yes
# - Install dependencies yes
# - Public directory: kindflamesadminweb/dist
# - Single-page app: yes
# - Select all emulators for local development
```

### Development Setup

```bash
# Terminal 1: Start Firebase Emulators
firebase emulators:start

# Terminal 2: Start Frontend Dev Server
cd kindflamesadminweb
npm run dev

# Access:
# - Frontend: http://localhost:5173
# - Emulator UI: http://localhost:4000
# - Firestore Emulator: localhost:8080
# - Auth Emulator: localhost:9099
```

### Seed Initial Data

```bash
# Run seed script to populate categories and settings
cd scripts
ts-node seed.ts
```

---

## Development Workflow

### Phase 1: Project Setup (Current)
- [x] Create project structure
- [x] Write specifications and documentation
- [ ] Initialize frontend project
- [ ] Initialize backend project
- [ ] Set up database with Prisma

### Phase 2: Core Development
- [ ] Implement database models
- [ ] Build REST API endpoints
- [ ] Create UI components
- [ ] Implement material management
- [ ] Implement design management

### Phase 3: Advanced Features
- [ ] Build cost calculator
- [ ] Add reporting functionality
- [ ] Implement search and filtering
- [ ] Add data export features

### Phase 4: Testing & Deployment
- [ ] Write unit tests
- [ ] Integration testing
- [ ] User acceptance testing
- [ ] Deploy to production

---

## Firebase Services

### Firestore Collections

- **categories** - Material categories
- **materials** - Material inventory
- **designs** - Candle designs (with materials subcollection)
- **settings** - Application settings
- **costHistory** - Historical cost tracking

### Cloud Functions

- **calculateDesignCost** - Calculate total cost for a design
- **generateCostReport** - Generate cost analysis reports
- **generateUsageReport** - Material usage analytics
- **onMaterialCostChange** - Trigger for cost history tracking

### Authentication

- Email/Password authentication
- Google Sign-In
- Session management

See [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md) for complete architecture documentation.

---

## Database

The system uses Cloud Firestore (NoSQL). The database includes:

**Top-level Collections:**
- **categories** - Material categorization
- **materials** - Inventory with pricing
- **designs** - Candle product designs
- **settings** - Application configuration
- **costHistory** - Historical cost tracking

**Subcollections:**
- **designs/{designId}/materials** - Material quantities per design

See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for detailed schema information.

---

## Cost Calculation Formula

```
Material Cost = Σ(material_unit_cost × quantity)
Labor Cost = labor_hours × hourly_rate
Overhead = (Material + Labor) × overhead_percentage
Total Cost = Material + Labor + Overhead
Retail Price = Total Cost × (1 + markup_percentage)
Profit = Retail Price - Total Cost
Profit Margin % = (Profit / Retail Price) × 100
```

---

## Configuration

Configuration is managed through environment variables and Firebase:

### Frontend (.env.local)
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### Cloud Functions (.env)
```env
# Functions configuration set via Firebase CLI
# firebase functions:config:set service.key="value"
```

### Firebase Configuration Files
- `firebase.json` - Firebase services configuration
- `firestore.rules` - Firestore security rules
- `firestore.indexes.json` - Firestore composite indexes
- `storage.rules` - Storage security rules
- `.firebaserc` - Project aliases

---

## Contributing

This is a private business project. Development guidelines:

1. Follow TypeScript best practices
2. Write meaningful commit messages
3. Test all changes before committing
4. Update documentation as needed
5. Follow the established code style (ESLint + Prettier)

---

## Testing

Testing strategy:

- **Frontend:** Vitest + React Testing Library
- **Functions:** Firebase Emulator Suite + Jest
- **E2E:** Playwright (future)

```bash
# Run frontend tests
cd kindflamesadminweb
npm test

# Run functions tests
cd functions
npm test

# Test with emulators
firebase emulators:exec "npm test"
```

---

## Deployment

### Production Deployment to Firebase

```bash
# Build frontend
cd kindflamesadminweb
npm run build

# Deploy everything to Firebase
cd ..
firebase deploy

# Or deploy specific services:
firebase deploy --only hosting          # Frontend only
firebase deploy --only functions        # Cloud Functions only
firebase deploy --only firestore:rules  # Firestore rules only
firebase deploy --only storage:rules    # Storage rules only
```

### Multi-Environment Setup

```bash
# Set up multiple environments
firebase use --add  # Add staging/production projects

# Deploy to specific environment
firebase use staging && firebase deploy
firebase use prod && firebase deploy
```

### CI/CD with GitHub Actions

See `.github/workflows/deploy.yml` for automated deployment pipeline.

---

## Roadmap

### Version 1.0 (Current Scope)
- Core material and design management
- Cost calculator
- Basic reporting
- Single user system

### Version 2.0 (Future)
- Multi-user support with authentication
- Advanced analytics and dashboards
- Inventory quantity tracking
- Batch production tracking
- Mobile app

### Version 3.0 (Vision)
- Order management
- Customer database
- Supplier integration
- Production scheduling
- E-commerce integration

---

## License

Proprietary - All rights reserved

---

## Contact

For questions or support, contact the business owner.

---

## Acknowledgments

Built with modern web technologies and best practices to support the growth of Kind Flames candle business.

---

**Last Updated:** 2025-10-22
**Version:** 2.0 (Firebase Architecture)
**Status:** Documentation Updated - Ready for Firebase Implementation
