# Multi-Rate Pricing Calculator

A full-stack pricing calculator built as part of the CrossVal technical
assessment.

The application allows authenticated users to create pricing documents
containing multiple line items, apply percentage or fixed discounts,
calculate taxes, finalize documents, and generate summary reports for a
selected date range.

A major focus of the implementation was ensuring **financial calculation
correctness**, avoiding JavaScript floating-point drift, keeping the
**backend as the single source of truth**, and maintaining a clean
separation between controllers, services, repositories, validation, and
persistence.

## Live Application

**Deployed Application:**
https://mullti-rate-pricing-calculator-1.onrender.com/

------------------------------------------------------------------------

## Tech Stack

### Frontend

-   React
-   TypeScript
-   Vite
-   Tailwind CSS
-   shadcn/ui
-   React Router
-   Axios

### Backend

-   Node.js
-   Express
-   TypeScript
-   MongoDB
-   Mongoose
-   JWT Authentication
-   bcrypt
-   Zod
-   Vitest

### Deployment

-   Render --- Backend API
-   Render --- Frontend
-   MongoDB Atlas --- Production database

------------------------------------------------------------------------

## Project Structure

The frontend and backend are maintained in the same repository.

``` text
multi-rate-pricing-calculator/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── errors/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   │   └── unit/
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── types/
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

------------------------------------------------------------------------

## Architecture

The backend follows a layered architecture:

``` text
Route
  ↓
Validation / Middleware
  ↓
Controller
  ↓
Service
  ↓
Repository
  ↓
MongoDB
```

### Routes

Define API endpoints and attach middleware.

### Validators

Validate incoming request data before it reaches the business logic.

### Controllers

Handle HTTP-specific concerns such as requests, responses, and status
codes.

### Services

Contain the application's business rules, including:

-   pricing calculations
-   document lifecycle rules
-   authentication
-   authorization
-   reporting

### Repositories

Handle database access and isolate Mongoose queries from business logic.

This separation keeps the business logic easier to test and prevents
controllers from becoming tightly coupled to the database.

------------------------------------------------------------------------

## Authentication and User Isolation

Authentication is implemented using **JWTs (JSON Web Tokens)**.

During signup:

1.  The application checks whether the email already exists.
2.  The password is hashed before being stored.
3.  The user is created in MongoDB.

During login:

1.  The user is retrieved by email.
2.  The supplied password is compared against the stored password hash.
3.  A JWT is generated for valid credentials.

Protected API requests include:

``` text
Authorization: Bearer <token>
```

Authentication middleware validates the token and identifies the current
user.

Documents are always accessed using the authenticated user's ID. This
prevents one user from accessing or modifying another user's documents.

The frontend stores the authentication state and automatically includes
the JWT when communicating with protected backend endpoints.

> OAuth was not implemented for this assessment. Authentication is
> handled using email/password credentials with JWT-based authorization.

------------------------------------------------------------------------

## Financial Calculation Strategy

Financial calculations were one of the most important design decisions
in the project.

### The Floating-Point Problem

JavaScript uses IEEE-754 floating-point numbers. Some decimal numbers
therefore cannot be represented exactly.

For example:

``` ts
0.1 + 0.2
```

can produce:

``` text
0.30000000000000004
```

For financial calculations, small precision errors can propagate through
discounts, taxes, line totals, and document totals.

To avoid this, monetary values are **not stored as floating-point
currency values**.

### Integer Cents

All monetary values are represented internally using integer cents.

``` text
$10.00  → 1000
$25.50  → 2550
$100.00 → 10000
```

A line item therefore stores:

``` ts
unitPriceCents: 10000
```

instead of:

``` ts
unitPrice: 100.00
```

The same strategy is used for unit prices, fixed discounts, subtotals,
discount amounts, tax amounts, line totals, and document totals.

------------------------------------------------------------------------

## Calculation Order

Every line item follows the same calculation sequence:

``` text
Subtotal
    ↓
Discount
    ↓
Discounted Amount
    ↓
Tax
    ↓
Line Total
```

### 1. Subtotal

``` text
subtotal = quantity × unitPriceCents
```

### 2. Discount

Percentage discount:

``` text
discount = round(subtotal × percentage / 100)
```

Fixed discount:

``` text
discount = fixed discount amount
```

### 3. Discounted Amount

``` text
discountedAmount = subtotal - discount
```

### 4. Tax

Tax is applied after the discount:

``` text
tax = round(discountedAmount × taxPercent / 100)
```

### 5. Line Total

``` text
lineTotal = discountedAmount + tax
```

------------------------------------------------------------------------

## Rounding Strategy

Rounding happens at the **line-item level**.

Percentage discounts and tax calculations can produce fractional cents,
so those values are rounded using:

``` ts
Math.round()
```

Every line therefore produces deterministic integer-cent values before
document totals are calculated.

Document totals are calculated by summing the already calculated
line-item values. This prevents the application from carrying
fractional-cent values through the entire document and only rounding at
the end.

------------------------------------------------------------------------

## Worked Calculation Example

Consider:

``` text
Quantity:       2
Unit Price:     $100.00
Discount:       10%
Tax:            5%
```

Internally:

``` text
Unit Price = 10,000 cents
```

Subtotal:

``` text
2 × 10,000 = 20,000 cents
```

Discount:

``` text
20,000 × 10% = 2,000 cents
```

Discounted amount:

``` text
20,000 - 2,000 = 18,000 cents
```

Tax:

``` text
18,000 × 5% = 900 cents
```

Final line total:

``` text
18,000 + 900 = 18,900 cents
```

The frontend displays this as `$189.00`, while the backend and database
continue working with `18900`.

------------------------------------------------------------------------

## Backend as the Single Source of Truth

The frontend provides a live pricing preview so users can immediately
see how changes affect the document.

However, **frontend calculations are never trusted when saving data**.

The frontend sends the inputs required to perform the calculation:

``` json
{
  "description": "Widget A",
  "quantity": 2,
  "unitPriceCents": 10000,
  "discount": {
    "type": "percent",
    "value": 10
  },
  "taxPercent": 5
}
```

The backend recalculates subtotal, discount, tax, line total, and
document totals using the centralized calculation service before
persisting the document.

This means the client cannot manipulate a calculated total and have the
server trust it.

The **backend is the authoritative source for all persisted financial
values**.

------------------------------------------------------------------------

## Frontend Money Representation

The frontend keeps monetary input user-friendly.

Users work with familiar currency values such as:

``` text
100.00
```

rather than manually entering:

``` text
10000 cents
```

Before sending monetary input to the backend, the frontend converts it
into integer cents:

``` text
$100.00 → 10000 cents
```

When values are received from the backend, they are formatted back into
normal currency for display:

``` text
18900 cents → $189.00
```

The separation is therefore:

``` text
User Interface
$189.00
    ↓
API / Business Logic
18900 cents
    ↓
MongoDB
18900
```

The frontend can calculate a live preview for UX purposes, but persisted
totals always come from the backend.

------------------------------------------------------------------------

## Document Lifecycle

Documents support two states:

``` text
draft
finalized
```

### Draft

Draft documents can be viewed, edited, have their line items modified,
deleted, and finalized.

### Finalized

Once a document is finalized, it becomes read-only.

The frontend disables editing controls for finalized documents, but the
important protection is enforced on the backend.

Even if a client manually sends an API request attempting to modify a
finalized document, the service rejects the operation.

For this implementation, finalized documents also cannot be deleted.

------------------------------------------------------------------------

## Discounts and Taxes

Each line item supports an optional percentage or fixed discount.

Fixed discounts are represented internally as cents. Validation prevents
invalid discounts, including a fixed discount greater than the line
subtotal.

Each line item can also have its own tax percentage.

Tax is calculated **after the discount has been applied**:

``` text
Subtotal
-
Discount
=
Discounted Amount

Discounted Amount
×
Tax %
=
Tax
```

The calculation order is centralized in the backend calculation service.

------------------------------------------------------------------------

## Reporting

The application includes a summary reporting endpoint and frontend
Reports page.

Users select an issue-date range and receive:

-   document count
-   combined grand total
-   combined tax
-   combined discounts

Reporting uses persisted server-calculated document totals rather than
independently recalculating pricing.

------------------------------------------------------------------------

## Validation and Error Handling

Incoming requests are validated before reaching the service layer.

Validation covers cases including:

-   missing document title
-   invalid quantities
-   negative prices
-   invalid percentage discounts
-   fixed discounts exceeding the subtotal
-   invalid tax percentages
-   invalid authentication data

The frontend maps validation errors back to the relevant form fields
where possible.

Unexpected backend errors are handled by centralized error middleware.

------------------------------------------------------------------------

## Testing Strategy

The backend was developed using **Test-Driven Development (TDD)**.

The workflow followed:

``` text
Write expected behavior
        ↓
Run test
        ↓
Test fails
        ↓
Implement behavior
        ↓
Run test
        ↓
Test passes
        ↓
Refactor
```

Vitest is used for unit testing.

Tests cover:

-   calculation logic
-   percentage and fixed discounts
-   taxes and rounding
-   invalid monetary values
-   document creation and retrieval
-   document updates
-   document finalization
-   finalized-document protection
-   document deletion
-   reporting
-   authentication
-   request validation
-   authentication middleware
-   controllers
-   centralized error handling

In addition to automated tests, the REST API was manually tested
end-to-end. The deployed backend was also tested against MongoDB Atlas
and through the frontend.

------------------------------------------------------------------------

## Running the Project Locally

### Prerequisites

-   Node.js
-   npm
-   MongoDB locally or MongoDB Atlas

Clone the repository:

``` bash
git clone <repository-url>
cd multi-rate-pricing-calculator
```

### Backend

``` bash
cd backend
npm install
```

Create a `.env` file:

``` env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crossval_pricing
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Start development:

``` bash
npm run dev
```

Build:

``` bash
npm run build
```

Run tests:

``` bash
npm test
```

### Frontend

``` bash
cd frontend
npm install
```

Create a `.env` file:

``` env
VITE_API_URL=http://localhost:5000/api
```

Start development:

``` bash
npm run dev
```

Build:

``` bash
npm run build
```

------------------------------------------------------------------------

## API Overview

### Authentication

``` text
POST /api/auth/signup
POST /api/auth/login
```

### Documents

``` text
GET    /api/documents
GET    /api/documents/:id
POST   /api/documents
PUT    /api/documents/:id
DELETE /api/documents/:id
POST   /api/documents/:id/finalize
```

Protected routes require:

``` text
Authorization: Bearer <JWT>
```

### Reports

``` text
GET /api/reports/summary
```

The summary endpoint accepts a date range and aggregates documents by
issue date.

------------------------------------------------------------------------

## Key Design Decisions

### Integer cents instead of floating-point money

Prevents floating-point drift and makes financial calculations
predictable.

### Per-line rounding

Discount and tax values are rounded at the line level before document
totals are aggregated.

### Centralized calculation service

Pricing logic is defined in one backend service rather than being
duplicated throughout the application.

### Backend authority

The frontend provides previews, but only server-calculated totals are
persisted.

### Layered backend architecture

Controllers, services, repositories, middleware, and validation have
separate responsibilities.

### Backend-enforced immutability

Finalized documents cannot be modified through direct API requests.

### JWT authentication

The API is stateless and protected resources are scoped to the
authenticated user.

------------------------------------------------------------------------

## Assumptions and Trade-Offs

-   Currency is displayed as USD in the frontend.
-   Monetary values are stored as integer cents.
-   Rounding occurs per line item.
-   Tax is calculated after discounts.
-   Finalized documents are immutable.
-   Finalized documents cannot be deleted.
-   Authentication uses JWT rather than OAuth.
-   Frontend calculations are previews only.
-   Backend calculations are authoritative.
-   The project prioritizes correctness and clear architecture over
    unnecessary complexity.

------------------------------------------------------------------------

## Deployment Architecture

``` text
                 GitHub
                    │
             ┌──────┴──────┐
             │             │
             ▼             ▼
          Frontend       Backend
           Render         Render
             │             │
             │    HTTPS    │
             └────────────►│
                           │
                           ▼
                     MongoDB Atlas
```

Secrets such as the MongoDB connection string and JWT secret are
configured using deployment environment variables and are not committed
to the repository.

## Live Project

https://mullti-rate-pricing-calculator-1.onrender.com/
