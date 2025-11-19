# Kind Flames - Product Specifications

## Version: 2.0 (Firebase Platform)
**Last Updated:** 2025-10-22

---

## 1. Executive Summary

Kind Flames Admin System is a comprehensive web-based management platform for candle manufacturing operations. The system enables efficient management of candle designs, materials inventory, cost calculations, and business analytics to streamline production planning and pricing decisions.

---

## 2. Product Overview

### 2.1 Purpose
To provide a centralized admin platform for managing all aspects of candle design, material inventory, and cost analysis for a candle making business.

### 2.2 Target Users
- Business owner/admin
- Production managers
- Inventory managers
- Cost analysts

### 2.3 Key Benefits
- Centralized material and design management
- Automated cost calculations
- Real-time pricing insights
- Improved inventory tracking
- Data-driven business decisions

---

## 3. Functional Requirements

### 3.1 Material Management

#### 3.1.1 Material Categories
**Description:** System to organize materials into logical categories

**Features:**
- Create, read, update, delete material categories
- Category examples: Containers, Wax Types, Scents, Wicks, Packaging, Shipping Containers, Labels, Additives
- Category description and metadata

**Acceptance Criteria:**
- Admin can manage unlimited categories
- Categories can be assigned icons/colors for visual identification
- Cannot delete category if materials are associated with it

#### 3.1.2 Material Inventory
**Description:** Comprehensive material database with pricing and metadata

**Features:**
- Add/edit/delete materials
- Fields per material:
  - Material name
  - Category
  - Unit cost (price)
  - Unit of measure (oz, lb, piece, etc.)
  - Supplier information
  - SKU/Product code
  - Notes/description
  - Image (optional)
  - Last updated date
- Search and filter materials
- Filter by category
- Sort by name, cost, category

**Acceptance Criteria:**
- All materials must have name, category, unit cost, and unit of measure
- Materials can be duplicated for quick entry
- Material cost history tracked for reporting
- Bulk import via CSV supported

### 3.2 Candle Design Management

#### 3.2.1 Design Database
**Description:** Repository of all candle designs with complete specifications

**Features:**
- Create, read, update, delete candle designs
- Fields per design:
  - Design name
  - Description
  - Product image
  - Status (Active, Archived, Development)
  - Created date
  - Last modified date
  - Notes

**Acceptance Criteria:**
- Support for multiple images per design
- Design can be duplicated to create variations
- Archived designs remain in system but marked inactive
- Search/filter by name, status

#### 3.2.2 Design-Material Association
**Description:** Link materials to designs with quantities

**Features:**
- Add materials to a design
- Specify quantity needed for each material
- Visual material list per design
- Remove materials from design
- Material quantity adjustment

**Acceptance Criteria:**
- Materials organized by category in design view
- Real-time cost calculation as materials added/removed
- Validation that quantity is positive number
- Warning if material quantity seems unusual

### 3.3 Cost Calculator

#### 3.3.1 Material Costing
**Description:** Automatic calculation of material costs per design

**Features:**
- Sum of (material unit cost × quantity) for all materials
- Itemized breakdown showing each material's contribution
- Category-wise cost breakdown
- Real-time updates on material/quantity changes

**Acceptance Criteria:**
- Calculations accurate to 2 decimal places
- Updates instantly when material prices change
- Historical cost tracking available

#### 3.3.2 Labor Costing
**Description:** Labor cost calculation for production

**Features:**
- Input labor hours per design
- Set hourly labor rate
- Calculate total labor cost
- Labor rate configurable globally or per design

**Acceptance Criteria:**
- Support for different labor rates (skilled vs. standard)
- Labor time estimations saved with design

#### 3.3.3 Total Cost & Pricing
**Description:** Complete cost analysis with pricing recommendations

**Features:**
- Total production cost = Materials + Labor + Overhead
- Overhead percentage (configurable)
- Markup percentage configuration
- Suggested retail price calculation
- Profit margin display ($ and %)
- Break-even analysis

**Formula:**
```
Material Cost = Σ(material_unit_cost × quantity)
Labor Cost = labor_hours × hourly_rate
Overhead = (Material + Labor) × overhead_percentage
Total Cost = Material + Labor + Overhead
Retail Price = Total Cost × (1 + markup_percentage)
Profit = Retail Price - Total Cost
Profit Margin % = (Profit / Retail Price) × 100
```

**Acceptance Criteria:**
- All calculations visible and transparent
- Configure overhead % globally (default: 15%)
- Configure markup % per design or globally (default: 100%)
- Export cost breakdown to PDF/CSV

### 3.4 Reporting & Analytics

#### 3.4.1 Cost Reports
**Features:**
- Most/least expensive designs
- Cost trends over time
- Material price history
- Average production cost

#### 3.4.2 Material Usage Reports
**Features:**
- Most frequently used materials
- Material inventory value
- Cost by category

**Acceptance Criteria:**
- Exportable to CSV/PDF
- Date range filtering
- Visual charts and graphs

---

## 4. Non-Functional Requirements

### 4.1 Performance
- Page load time < 2 seconds
- Real-time data synchronization
- Offline support with Firebase persistence
- Auto-scaling infrastructure (Firebase)
- Support for 1000+ designs and 5000+ materials

### 4.2 Usability
- Intuitive interface requiring minimal training
- Mobile-responsive design
- Accessible on tablets and desktops
- Real-time updates across devices

### 4.3 Security
- Firebase Authentication (Email/Password, Google OAuth)
- Firestore security rules for data access control
- Role-based access control (future v2.0)
- Automatic HTTPS encryption
- Secure file uploads to Firebase Storage

### 4.4 Reliability
- 99.95% uptime (Firebase SLA)
- Automatic daily backups (Firestore)
- Built-in error handling and validation
- Multi-region data replication

### 4.5 Maintainability
- Clean, documented code
- Modular architecture
- Easy to extend with new features

---

## 5. Technical Specifications

### 5.1 Technology Stack
- **Frontend:** React with TypeScript, Vite, Tailwind CSS
- **Backend:** Firebase Platform (Cloud Functions)
- **Database:** Cloud Firestore (NoSQL)
- **Authentication:** Firebase Authentication
- **Storage:** Firebase Storage
- **Hosting:** Firebase Hosting + CDN

### 5.2 Browser Support
- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)

### 5.3 Data Model
See DATABASE_SCHEMA.md for detailed entity relationships

---

## 6. User Interface Specifications

### 6.1 Navigation Structure
```
Dashboard
├── Overview Stats
├── Recent Activity

Designs
├── All Designs (List View)
├── Add New Design
└── Design Detail/Edit

Materials
├── All Materials
├── By Category
│   ├── Containers
│   ├── Wax Types
│   ├── Scents
│   ├── Wicks
│   ├── Packaging
│   └── Shipping
├── Add New Material
└── Manage Categories

Cost Calculator
├── Design Selection
├── Cost Breakdown
└── Pricing Analysis

Reports
├── Cost Reports
└── Material Usage Reports
```

### 6.2 Design Principles
- Clean, minimal design
- Consistent color scheme
- Clear call-to-action buttons
- Breadcrumb navigation
- Toast notifications for actions
- Confirmation dialogs for destructive actions

---

## 7. Future Enhancements (v2.0+)

- Multi-user support with permissions
- Production batch tracking
- Order management integration
- Customer database
- Inventory quantity tracking (current qty on hand)
- Low stock alerts
- Supplier management portal
- Mobile app
- API for third-party integrations
- Barcode/QR code generation for products
- Production scheduling
- Time tracking for actual vs. estimated labor

---

## 8. Success Metrics

- Time to create new design < 5 minutes
- Cost calculation accuracy 100%
- User satisfaction rating > 4.5/5
- Reduction in pricing errors by 90%
- System adoption rate 100% within 1 month

---

## 9. Constraints & Assumptions

### Constraints
- Single user system (initial version)
- Desktop/tablet focused (mobile secondary)
- English language only

### Assumptions
- User has basic computer literacy
- Stable internet connection available
- Material costs updated manually by user
- No real-time inventory quantity tracking (v1)

---

## 10. Glossary

- **Design:** A specific candle product configuration with associated materials
- **Material:** Raw component used in candle production
- **Unit Cost:** Price per unit of measure for a material
- **Overhead:** Indirect costs (utilities, rent, etc.) expressed as percentage
- **Markup:** Profit margin added to cost to determine retail price
- **SKU:** Stock Keeping Unit - unique identifier for materials

---

## Approval

**Prepared By:** AI Assistant
**Review Required By:** Business Owner
**Version:** 2.0 (Firebase Platform)
**Last Updated:** 2025-10-22
**Status:** Updated for Firebase Implementation

---

## Technology Update Notes

This specification has been updated to use Firebase as the backend platform instead of the original self-hosted stack. Key benefits:

- **Faster Development:** Firebase provides ready-to-use backend services
- **Built-in Scalability:** Auto-scaling infrastructure without manual configuration
- **Real-time Capabilities:** Live data synchronization across devices
- **Reduced Operational Overhead:** Fully managed platform (no server management)
- **Cost-Effective:** Pay-as-you-go pricing with generous free tier
- **Enhanced Security:** Enterprise-grade security built into Firebase

All functional requirements remain unchanged - only the technical implementation has been updated.

---

_This document will be updated based on stakeholder feedback and implementation progress._
