# Kind Flames - Firestore Database Schema

## Version: 2.0 (Firebase/Firestore)
**Last Updated:** 2025-10-22

---

## 1. Overview

This document defines the complete database schema for the Kind Flames Admin System. The database uses Cloud Firestore, a NoSQL document database with real-time synchronization capabilities.

---

## 2. Firestore Collections Structure

Firestore is a NoSQL database organized in collections and documents. Unlike relational databases, relationships are handled through references and subcollections.

```
🔥 Firestore Database
│
├── 📁 categories (collection)
│   └── 📄 {categoryId} → Category document
│
├── 📁 materials (collection)
│   └── 📄 {materialId} → Material document
│
├── 📁 designs (collection)
│   └── 📄 {designId} → Design document
│       └── 📁 materials (subcollection)
│           └── 📄 {materialId} → DesignMaterial document
│
├── 📁 settings (collection)
│   └── 📄 {settingKey} → Setting document
│
└── 📁 costHistory (collection)
    └── 📄 {historyId} → CostHistory document

📌 Relationships:
- Materials → Categories: categoryId field (reference)
- Designs → Materials: subcollection with materialId references
- CostHistory → Materials: materialId field (reference)
```

---

## 3. Collection Definitions

### 3.1 Categories Collection

**Path:** `/categories/{categoryId}`

Stores material category information (Containers, Wax Types, Scents, etc.)

#### Document Structure

```typescript
interface Category {
  name: string;           // Category name (e.g., "Containers")
  description?: string;   // Detailed description
  icon?: string;          // Icon identifier for UI
  color?: string;         // Display color (hex code)
  createdAt: Timestamp;   // Auto-generated creation time
  updatedAt: Timestamp;   // Auto-generated update time
}
```

#### Field Details

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | ✅ | Category name (max 100 chars) |
| description | string | ❌ | Detailed description |
| icon | string | ❌ | Icon identifier for UI display |
| color | string | ❌ | Hex color code (e.g., "#3B82F6") |
| createdAt | Timestamp | ✅ | Auto-set on creation |
| updatedAt | Timestamp | ✅ | Auto-updated on changes |

#### Example Document

```javascript
// Document ID: "cat_containers_001"
{
  name: "Containers",
  description: "Jars, tins, and vessels for candles",
  icon: "container",
  color: "#3B82F6",
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now()
}
```

#### Security Rules

```javascript
match /categories/{categoryId} {
  allow read: if request.auth != null;
  allow create, update: if request.auth != null;
  allow delete: if request.auth != null && !hasActiveMaterials(categoryId);
}
```

---

### 3.2 Materials Collection

**Path:** `/materials/{materialId}`

Stores individual material items with pricing and metadata

#### Document Structure

```typescript
interface Material {
  categoryId: string;       // Reference to category document ID
  name: string;             // Material name
  unitCost: number;         // Cost per unit
  unitMeasure: string;      // Unit of measure (oz, lb, piece, etc.)
  supplier?: string;        // Supplier name
  sku?: string;             // SKU/Product code
  notes?: string;           // Additional notes
  imageUrl?: string;        // Firebase Storage URL
  isActive: boolean;        // Active status
  createdAt: Timestamp;     // Creation timestamp
  updatedAt: Timestamp;     // Last update timestamp
}
```

#### Example Document

```javascript
// Document ID: "mat_soy_wax_001"
{
  categoryId: "cat_wax_types_001",
  name: "Soy Wax 464",
  unitCost: 3.20,
  unitMeasure: "lb",
  supplier: "Nature Wax",
  sku: "SOY-464-LB",
  notes: "Great for container candles",
  imageUrl: "gs://kindflames.appspot.com/materials/soy-wax.jpg",
  isActive: true,
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now()
}
```

#### Firestore Indexes

```javascript
// Composite index for filtering active materials by category
{
  collectionGroup: "materials",
  fields: [
    { fieldPath: "categoryId", order: "ASCENDING" },
    { fieldPath: "isActive", order: "ASCENDING" },
    { fieldPath: "name", order: "ASCENDING" }
  ]
}
```

---

### 3.3 Designs Collection

**Path:** `/designs/{designId}`

Stores candle design specifications with a subcollection for materials

#### Document Structure

```typescript
interface Design {
  name: string;             // Design name
  description?: string;     // Design description
  laborHours: number;       // Estimated labor hours
  laborRate: number;        // Hourly labor rate
  status: 'Active' | 'Archived' | 'Development';
  imageUrl?: string;        // Firebase Storage URL
  notes?: string;           // Additional notes
  createdAt: Timestamp;     // Creation timestamp
  updatedAt: Timestamp;     // Last update timestamp
}
```

#### Materials Subcollection

**Path:** `/designs/{designId}/materials/{materialId}`

```typescript
interface DesignMaterial {
  materialId: string;       // Reference to material document
  quantity: number;         // Quantity needed (e.g., 0.5, 1, 2.5)
  notes?: string;           // Material-specific notes
  createdAt: Timestamp;     // When added to design
}
```

#### Example Documents

```javascript
// Design document: "des_lavender_001"
{
  name: "Lavender Dream 8oz",
  description: "Relaxing lavender scent in amber jar",
  laborHours: 0.25,
  laborRate: 20.00,
  status: "Active",
  imageUrl: "gs://kindflames.appspot.com/designs/lavender-dream.jpg",
  notes: "Popular summer scent",
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now()
}

// Material in design: "/designs/des_lavender_001/materials/mat_soy_wax_001"
{
  materialId: "mat_soy_wax_001",
  quantity: 0.5,
  notes: "Use exactly 0.5 lb for 8oz candle",
  createdAt: Timestamp.now()
}
```

---

### 3.4 Settings Collection

**Path:** `/settings/{settingKey}`

Application-wide configuration settings (document ID is the setting key)

#### Document Structure

```typescript
interface Setting {
  value: any;               // Setting value (string, number, boolean, object)
  dataType: 'string' | 'number' | 'boolean' | 'json';
  description?: string;     // Description of setting
  category?: string;        // Setting category (e.g., "costing", "general")
  updatedAt: Timestamp;     // Last update timestamp
}
```

#### Example Documents

```javascript
// Document ID: "default_overhead_percentage"
{
  value: 15,
  dataType: "number",
  description: "Default overhead percentage for cost calculations",
  category: "costing",
  updatedAt: Timestamp.now()
}

// Document ID: "business_name"
{
  value: "Kind Flames",
  dataType: "string",
  description: "Business name displayed in the app",
  category: "general",
  updatedAt: Timestamp.now()
}
```

---

### 3.5 Cost History Collection

**Path:** `/costHistory/{historyId}`

Tracks historical changes to material costs for analytics

#### Document Structure

```typescript
interface CostHistory {
  materialId: string;       // Reference to material document
  oldCost: number;          // Previous unit cost
  newCost: number;          // New unit cost
  changedAt: Timestamp;     // When the cost changed
  changedBy?: string;       // User ID (future multi-user)
  notes?: string;           // Reason for change
}
```

#### Example Document

```javascript
// Document ID: auto-generated
{
  materialId: "mat_soy_wax_001",
  oldCost: 3.00,
  newCost: 3.20,
  changedAt: Timestamp.now(),
  changedBy: "user_12345",
  notes: "Supplier price increase"
}
```

---

## 4. Firestore TypeScript Types

Complete TypeScript interfaces for type-safe Firestore operations:

```typescript
// src/types/firestore.ts

import { Timestamp } from 'firebase/firestore';

export interface Category {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Material {
  categoryId: string;
  name: string;
  unitCost: number;
  unitMeasure: string;
  supplier?: string;
  sku?: string;
  notes?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Design {
  name: string;
  description?: string;
  laborHours: number;
  laborRate: number;
  status: 'Active' | 'Archived' | 'Development';
  imageUrl?: string;
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface DesignMaterial {
  materialId: string;
  quantity: number;
  notes?: string;
  createdAt: Timestamp;
}

export interface Setting {
  value: any;
  dataType: 'string' | 'number' | 'boolean' | 'json';
  description?: string;
  category?: string;
  updatedAt: Timestamp;
}

export interface CostHistory {
  materialId: string;
  oldCost: number;
  newCost: number;
  changedAt: Timestamp;
  changedBy?: string;
  notes?: string;
}

// Helper types with document IDs
export type CategoryWithId = Category & { id: string };
export type MaterialWithId = Material & { id: string };
export type DesignWithId = Design & { id: string };
export type DesignMaterialWithId = DesignMaterial & { id: string };
export type SettingWithId = Setting & { id: string };
export type CostHistoryWithId = CostHistory & { id: string };
```

---

## 5. Firestore Initialization

### Firebase Configuration

```typescript
// src/firebase/config.ts

import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

// Connect to emulators in development
if (import.meta.env.DEV) {
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectAuthEmulator(auth, 'http://localhost:9099');
  connectStorageEmulator(storage, 'localhost', 9199);
  connectFunctionsEmulator(functions, 'localhost', 5001);
}
```

### Firestore Security Rules

```javascript
// firestore.rules

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }

    match /categories/{categoryId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }

    match /materials/{materialId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }

    match /designs/{designId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();

      match /materials/{materialId} {
        allow read, write: if isAuthenticated();
      }
    }

    match /settings/{settingId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }

    match /costHistory/{historyId} {
      allow read: if isAuthenticated();
      allow create: if false; // Only functions can create
    }
  }
}
```

---

## 6. Seed Data Script

Create initial seed data for Firestore:

```typescript
// scripts/seed.ts

import * as admin from 'firebase-admin';
import * as serviceAccount from './serviceAccountKey.json';

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount)
});

const db = admin.firestore();

async function seedCategories() {
  const categories = [
    {
      name: 'Containers',
      description: 'Jars, tins, and vessels for candles',
      icon: 'container',
      color: '#3B82F6'
    },
    {
      name: 'Wax Types',
      description: 'Different wax varieties',
      icon: 'droplet',
      color: '#10B981'
    },
    {
      name: 'Scents',
      description: 'Fragrance oils and essential oils',
      icon: 'flower',
      color: '#F59E0B'
    },
    {
      name: 'Wicks',
      description: 'Cotton, wood, and specialty wicks',
      icon: 'flame',
      color: '#EF4444'
    },
    {
      name: 'Packaging',
      description: 'Boxes, labels, and wrapping materials',
      icon: 'package',
      color: '#8B5CF6'
    },
    {
      name: 'Shipping',
      description: 'Shipping boxes and protective materials',
      icon: 'truck',
      color: '#6366F1'
    }
  ];

  const batch = db.batch();
  categories.forEach(category => {
    const docRef = db.collection('categories').doc();
    batch.set(docRef, {
      ...category,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
  });

  await batch.commit();
  console.log('Categories seeded successfully!');
}

async function seedSettings() {
  const settings = [
    {
      key: 'default_overhead_percentage',
      value: 15,
      dataType: 'number',
      description: 'Default overhead percentage for cost calculations',
      category: 'costing'
    },
    {
      key: 'default_markup_percentage',
      value: 100,
      dataType: 'number',
      description: 'Default markup percentage for pricing',
      category: 'costing'
    },
    {
      key: 'default_labor_rate',
      value: 20.00,
      dataType: 'number',
      description: 'Default hourly labor rate',
      category: 'costing'
    },
    {
      key: 'business_name',
      value: 'Kind Flames',
      dataType: 'string',
      description: 'Business name',
      category: 'general'
    },
    {
      key: 'currency',
      value: 'USD',
      dataType: 'string',
      description: 'Currency code',
      category: 'general'
    }
  ];

  const batch = db.batch();
  settings.forEach(setting => {
    const docRef = db.collection('settings').doc(setting.key);
    batch.set(docRef, {
      value: setting.value,
      dataType: setting.dataType,
      description: setting.description,
      category: setting.category,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
  });

  await batch.commit();
  console.log('Settings seeded successfully!');
}

async function main() {
  await seedCategories();
  await seedSettings();
  console.log('All seed data created successfully!');
  process.exit(0);
}

main().catch((error) => {
  console.error('Error seeding data:', error);
  process.exit(1);
});
```

**Run seed script:**
```bash
# Install Firebase Admin SDK
npm install firebase-admin

# Run the seed script
ts-node scripts/seed.ts
```

---

## 7. Database Queries

### Common Query Patterns

**Get all active materials by category:**
```typescript
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';

const materialsRef = collection(db, 'materials');
const q = query(
  materialsRef,
  where('categoryId', '==', categoryId),
  where('isActive', '==', true),
  orderBy('name', 'asc')
);

const querySnapshot = await getDocs(q);
const materials = querySnapshot.docs.map(doc => ({
  id: doc.id,
  ...doc.data()
} as MaterialWithId));
```

**Get design with all materials:**
```typescript
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';

// Get design document
const designDoc = await getDoc(doc(db, 'designs', designId));
const design = { id: designDoc.id, ...designDoc.data() } as DesignWithId;

// Get materials subcollection
const materialsSnap = await getDocs(
  collection(db, 'designs', designId, 'materials')
);

const designMaterials = await Promise.all(
  materialsSnap.docs.map(async (matDoc) => {
    const data = matDoc.data();
    const materialDoc = await getDoc(doc(db, 'materials', data.materialId));
    return {
      ...data,
      materialDetails: materialDoc.data(),
      totalCost: data.quantity * materialDoc.data().unitCost
    };
  })
);

// Calculate total material cost
const totalMaterialCost = designMaterials.reduce((sum, dm) => sum + dm.totalCost, 0);
```

**Get cost history for material:**
```typescript
import { query, where, orderBy, limit } from 'firebase/firestore';

const historyRef = collection(db, 'costHistory');
const q = query(
  historyRef,
  where('materialId', '==', materialId),
  orderBy('changedAt', 'desc'),
  limit(10)
);

const historySnap = await getDocs(q);
const costHistory = historySnap.docs.map(doc => ({
  id: doc.id,
  ...doc.data()
}));
```

**Real-time listener:**
```typescript
import { onSnapshot } from 'firebase/firestore';

const unsubscribe = onSnapshot(
  collection(db, 'materials'),
  (snapshot) => {
    const materials = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    // Handle updates
  }
);
```

---

## 8. Backup & Maintenance

### Database Backup
```bash
# Backup PostgreSQL database
pg_dump -U username -d kindflames_db > backup_$(date +%Y%m%d).sql

# Restore from backup
psql -U username -d kindflames_db < backup_20251017.sql
```

### Maintenance Tasks
- Regular VACUUM ANALYZE (PostgreSQL)
- Monitor index usage
- Review and optimize slow queries
- Archive old cost history data (if needed)

---

## Approval

**Prepared By:** AI Assistant
**Review Required By:** Database Administrator / Technical Lead
**Version:** 2.0 (Firebase/Firestore)
**Last Updated:** 2025-10-22
**Status:** Updated for Firebase Implementation

---

## Migration Notes

This schema has been migrated from PostgreSQL (relational) to Cloud Firestore (NoSQL). Key differences:

- **Data Model:** Relational tables → Collections and documents
- **Relationships:** Foreign keys → Document references and subcollections
- **Queries:** SQL → Firestore queries with composite indexes
- **Transactions:** ACID transactions → Firestore transactions and batch writes
- **Real-time:** Polling → Built-in real-time listeners

---

_This schema may evolve as new requirements emerge. Schema changes in Firestore are flexible and don't require migrations._
