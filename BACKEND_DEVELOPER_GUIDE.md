# TaxRight.io - Backend Developer Guide

## Overview
TaxRight.io is a Nigerian tax compliance platform built with React, TypeScript, Vite, and Tailwind CSS. This guide provides everything needed to integrate backend functionality.

---

## Current Architecture

### Frontend Stack
- **Framework**: React 18 with TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **State**: React Query for server state, localStorage for auth simulation
- **Routing**: React Router DOM v6

### File Structure
```
src/
├── pages/                    # Route components
│   ├── Index.tsx             # Landing page
│   ├── Onboarding.tsx        # Signup flow
│   ├── SignIn.tsx            # Login page
│   ├── Dashboard.tsx         # Dashboard router (redirects by user type)
│   ├── dashboards/           # User-type specific dashboards
│   │   ├── IndividualDashboard.tsx
│   │   ├── BusinessDashboard.tsx
│   │   └── FreelancerDashboard.tsx
│   ├── calculators/          # Tax calculator pages
│   │   ├── PITCalculator.tsx
│   │   ├── CITCalculator.tsx
│   │   ├── VATCalculator.tsx
│   │   ├── WHTCalculator.tsx (deleted - use DetailedWHTCalculator)
│   │   ├── CGTCalculator.tsx
│   │   ├── ETRCalculator.tsx
│   │   ├── NonResidentCalculator.tsx
│   │   └── FreeZoneCalculator.tsx
│   ├── DetailedPITCalculator.tsx
│   ├── DetailedCITCalculator.tsx
│   ├── DetailedVATCalculator.tsx
│   ├── DetailedWHTCalculator.tsx  # Full WHT with treaty relief & credit notes
│   ├── ComplianceCenter.tsx  # Tax compliance hub
│   ├── Filing.tsx            # Expert marketplace & filing services
│   ├── Refunds.tsx           # Refund tracking
│   ├── AIAssistant.tsx       # AI chat interface
│   ├── StatementAnalyzer.tsx # Bank statement upload & analysis
│   ├── KnowledgeHub.tsx      # Tax education content
│   ├── Profile.tsx           # User profile management
│   ├── Settings.tsx          # App settings
│   └── NotFound.tsx          # 404 page
├── components/               # Reusable components
│   ├── ui/                   # shadcn/ui base components
│   ├── AuthGuard.tsx         # Auth protection wrapper
│   ├── FormattedCurrency.tsx # Currency display with tooltip
│   ├── PDFReportDownload.tsx # PDF generation
│   ├── ShareResults.tsx      # Social sharing
│   └── TaxComparisonToggle.tsx # Old vs new tax comparison
├── utils/
│   ├── taxCalculations.ts    # All tax calculation logic
│   └── userTaxConfig.ts      # User type → tax type mapping
└── hooks/                    # Custom React hooks
```

---

## User Types & Tax Access

### Centralized Configuration: `src/utils/userTaxConfig.ts`

| User Type    | Taxes Available                           |
|--------------|-------------------------------------------|
| Individual   | PIT, CGT                                  |
| SME          | CIT, VAT, WHT, CGT                        |
| Corporate    | CIT, VAT, WHT, CGT, ETR, Free Zone        |
| Freelancer   | PIT, VAT, WHT, CGT                        |

**Key Functions:**
- `getStoredUserType()` - Reads user type from localStorage
- `getUserTaxTypes(userType)` - Returns applicable taxes
- `hasTaxAccess(userType, taxId)` - Check access to specific tax

---

## Routes Reference

### Public Routes
| Path | Component | Description |
|------|-----------|-------------|
| `/` | Index | Landing page |
| `/signup` | Onboarding | User registration |
| `/signin` | SignIn | User login |
| `/forgot-password` | ForgotPassword | Password reset |
| `/calculators` | Calculators | Free PIT calculator (no auth) |
| `/calculators/pit` | PITCalculator | Personal Income Tax |
| `/knowledge-hub` | KnowledgeHub | Tax education |

### Protected Routes (require auth)
| Path | Component | Description |
|------|-----------|-------------|
| `/dashboard` | Dashboard | Routes to user-type dashboard |
| `/dashboard/individual` | IndividualDashboard | Individual taxpayer view |
| `/dashboard/business` | BusinessDashboard | SME/Corporate view |
| `/dashboard/freelancer` | FreelancerDashboard | Freelancer view |
| `/profile` | Profile | User profile |
| `/settings` | Settings | App settings |
| `/ai-assistant` | AIAssistant | TaxPadi AI chat |
| `/statement-analyzer` | StatementAnalyzer | Bank statement upload |
| `/compliance` | ComplianceCenter | Tax compliance hub |
| `/filing` | Filing | Expert marketplace |
| `/refunds` | Refunds | Refund tracker |
| `/tax-summary` | TaxSummary | Calculation results |

### Calculator Routes
| Path | Component | Auth Required |
|------|-----------|---------------|
| `/calculators/pit` | PITCalculator | No |
| `/calculators/cit` | CITCalculator | Yes (SME/Corp) |
| `/calculators/vat` | VATCalculator | Yes (SME/Corp/Freelancer) |
| `/calculators/wht` | DetailedWHTCalculator | Yes (SME/Corp/Freelancer) |
| `/calculators/cgt` | CGTCalculator | Yes (All) |
| `/calculators/etr` | ETRCalculator | Yes (Corporate) |
| `/calculators/free-zone` | FreeZoneCalculator | Yes (Corporate) |
| `/calculators/non-resident` | NonResidentCalculator | Yes |
| `/detailed-pit-calculator` | DetailedPITCalculator | Yes |
| `/detailed-cit-calculator` | DetailedCITCalculator | Yes |
| `/detailed-vat-calculator` | DetailedVATCalculator | Yes |
| `/detailed-wht-calculator` | DetailedWHTCalculator | Yes |

---

## Data Models

### User (localStorage: `taxright_user`)
```typescript
interface User {
  name: string;
  email: string;
  phone?: string;
  userType: "individual" | "sme" | "corporate" | "freelancer";
  tin?: string;
  address?: string;
  state?: string;
}
```

### Tax Calculation Results (localStorage keys)
- `taxright_pit_result` - PIT calculation results
- `taxright_detailed_pit_result` - Detailed PIT with breakdown
- `taxright_upload_history` - Uploaded document history

---

## Backend Integration Points

### 1. Authentication (Priority: HIGH)
**Current**: localStorage simulation
**Replace with**: Supabase Auth or custom JWT

Files to update:
- `src/pages/Onboarding.tsx` (signup)
- `src/pages/SignIn.tsx` (login)
- `src/pages/ForgotPassword.tsx` (password reset)
- `src/components/AuthGuard.tsx` (protection wrapper)

### 2. User Profile Storage (Priority: HIGH)
**Current**: localStorage
**Replace with**: Supabase `profiles` table

Files to update:
- `src/pages/Profile.tsx`
- `src/pages/Settings.tsx`
- All dashboard components

### 3. Tax Calculations History (Priority: MEDIUM)
**Current**: localStorage
**Replace with**: Supabase `tax_calculations` table

Suggested schema:
```sql
CREATE TABLE tax_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  tax_type TEXT NOT NULL, -- pit, cit, vat, wht, cgt, etr, freezone
  input_data JSONB NOT NULL,
  result_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 4. WHT Credit Notes (Priority: MEDIUM)
**Current**: Generated client-side, not persisted
**Replace with**: Supabase `wht_credit_notes` table

Suggested schema:
```sql
CREATE TABLE wht_credit_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  note_number TEXT UNIQUE NOT NULL,
  recipient_name TEXT NOT NULL,
  recipient_tin TEXT,
  recipient_address TEXT,
  gross_amount DECIMAL(15,2) NOT NULL,
  wht_amount DECIMAL(15,2) NOT NULL,
  wht_rate DECIMAL(5,4) NOT NULL,
  payment_date DATE NOT NULL,
  payment_type TEXT NOT NULL,
  issue_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 5. Filing Requests (Priority: MEDIUM)
**Current**: Toast notification only
**Replace with**: Supabase `filing_requests` table + Edge Function for email

File to update:
- `src/pages/Filing.tsx` (handleFileWithTaxRight function)

### 6. Bank Statement Analysis (Priority: LOW)
**Current**: Demo data only
**Replace with**: Edge Function with document parsing

File to update:
- `src/pages/StatementAnalyzer.tsx`

### 7. AI Assistant (Priority: LOW)
**Current**: Hardcoded responses
**Replace with**: Edge Function calling OpenAI/Anthropic API

File to update:
- `src/pages/AIAssistant.tsx`

---

## Tax Calculation Logic

All tax calculations are in `src/utils/taxCalculations.ts`:

| Function | Description | Inputs |
|----------|-------------|--------|
| `calculatePIT()` | Personal Income Tax | grossIncome, rentPaid, isMinimumWage |
| `calculateCIT()` | Company Income Tax | turnover, fixedAssets, profitBeforeTax, etc. |
| `calculateVAT()` | Value Added Tax | lines (output/input transactions) |
| `calculateWHT()` | Withholding Tax | In DetailedWHTCalculator.tsx |
| `calculateCGT()` | Capital Gains Tax | isCompany, gain, shareDisposal, etc. |
| `calculateETR()` | Effective Tax Rate | turnover, isMNE, profitBeforeTax, etc. |
| `calculateFreeZone()` | Free Zone Tax | year, salesRatio, profit, etc. |
| `calculateNonResident()` | Non-Resident Tax | totalIncomeFromNG, profitsDetermined, etc. |

---

## Environment Variables Needed

When Lovable Cloud is enabled:
```
SUPABASE_URL=xxx
SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx (for Edge Functions)
```

For AI features:
```
OPENAI_API_KEY=xxx (or ANTHROPIC_API_KEY)
```

---

## Notes for Backend Developer

1. **Tax logic is complete** - All NTA 2025/2026 calculations are implemented and tested client-side
2. **WHT includes treaty relief** - 18+ countries with Nigerian DTAs are configured in DetailedWHTCalculator
3. **User type filtering is centralized** - Use `userTaxConfig.ts` for consistent access control
4. **All routes are working** - No 404s, all navigation is functional
5. **Auth is simulated** - Replace localStorage checks with real auth
6. **Data persistence is placeholder** - All localStorage usage needs DB migration

---

## Quick Start for Lovable Cloud

1. Enable Lovable Cloud in project settings
2. Create tables using schemas above
3. Add RLS policies for user-specific data
4. Create Edge Functions for:
   - Email notifications (filing requests)
   - AI chat responses
   - Document parsing (bank statements)
5. Replace localStorage calls with Supabase queries

---

*Last updated: January 2026*
