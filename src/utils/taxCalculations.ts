// 2026 Nigeria Tax Act - Complete Implementation

// ========== Personal Income Tax (PIT) ==========

export interface PITInput {
  annualGrossIncome: number;
  annualRentPaid?: number;
  isMinimumWageEarner?: boolean;
}

export interface PITResult {
  grossIncome: number;
  rentRelief: number;
  chargeableIncome: number;
  totalTax: number;
  effectiveRate: number;
  breakdown: { bracket: string; amount: number }[];
  isExempt: boolean;
}

const PIT_BANDS = [
  { min: 0, max: 800000, rate: 0 },
  { min: 800000, max: 3000000, rate: 15 },
  { min: 3000000, max: 12000000, rate: 18 },
  { min: 12000000, max: 25000000, rate: 21 },
  { min: 25000000, max: 50000000, rate: 23 },
  { min: 50000000, max: Infinity, rate: 25 },
];

export function calculatePIT(input: PITInput): PITResult {
  const { annualGrossIncome, annualRentPaid = 0, isMinimumWageEarner = false } = input;

  // Check exemption
  if (annualGrossIncome <= 800000 || isMinimumWageEarner) {
    return {
      grossIncome: annualGrossIncome,
      rentRelief: 0,
      chargeableIncome: 0,
      totalTax: 0,
      effectiveRate: 0,
      breakdown: [],
      isExempt: true,
    };
  }

  // Calculate rent relief
  const rentRelief = Math.min(annualRentPaid * 0.2, 500000);
  const chargeableIncome = Math.max(0, annualGrossIncome - rentRelief);

  // Calculate tax by bands
  let totalTax = 0;
  const breakdown: { bracket: string; amount: number }[] = [];

  for (let i = 0; i < PIT_BANDS.length; i++) {
    const band = PIT_BANDS[i];
    if (chargeableIncome <= band.min) break;

    const taxableInBand = Math.min(chargeableIncome, band.max) - band.min;
    if (taxableInBand > 0) {
      const taxForBand = (taxableInBand * band.rate) / 100;
      totalTax += taxForBand;

      if (taxForBand > 0) {
        breakdown.push({
          bracket: `₦${(band.min / 1000).toFixed(0)}k - ${band.max === Infinity ? 'above' : `₦${(band.max / 1000).toFixed(0)}k`} (${band.rate}%)`,
          amount: taxForBand,
        });
      }
    }
  }

  return {
    grossIncome: annualGrossIncome,
    rentRelief,
    chargeableIncome,
    totalTax,
    effectiveRate: (totalTax / annualGrossIncome) * 100,
    breakdown,
    isExempt: false,
  };
}

// ========== Company Tax (CIT) & Development Levy ==========

export interface CITInput {
  turnover: number;
  fixedAssets: number;
  profitBeforeTax: number;
  capitalAllowanceAnnual: number;
  assessableProfit?: number;
  isNonResident?: boolean;
}

export interface CITResult {
  isSmallCompany: boolean;
  taxableProfit: number;
  corporateTax: number;
  developmentLevy: number;
  totalTax: number;
  effectiveRate: number;
}

const CIT_RATE = 0.30; // 30%
const DEVELOPMENT_LEVY_RATE = 0.04; // 4%
const SMALL_COMPANY_TURNOVER = 50000000; // ₦50M
const SMALL_COMPANY_ASSETS = 250000000; // ₦250M

export function calculateCIT(input: CITInput): CITResult {
  const { turnover, fixedAssets, profitBeforeTax, capitalAllowanceAnnual, assessableProfit, isNonResident = false } = input;

  // Check if small company
  const isSmallCompany = turnover <= SMALL_COMPANY_TURNOVER && fixedAssets < SMALL_COMPANY_ASSETS;

  if (isSmallCompany) {
    return {
      isSmallCompany: true,
      taxableProfit: 0,
      corporateTax: 0,
      developmentLevy: 0,
      totalTax: 0,
      effectiveRate: 0,
    };
  }

  // Calculate taxable profit
  const taxableProfit = Math.max(0, profitBeforeTax - capitalAllowanceAnnual);
  const corporateTax = taxableProfit * CIT_RATE;
  
  // Development levy only for non-small, non-resident companies
  const developmentLevy = (!isNonResident && assessableProfit) ? assessableProfit * DEVELOPMENT_LEVY_RATE : 0;
  const totalTax = corporateTax + developmentLevy;

  return {
    isSmallCompany: false,
    taxableProfit,
    corporateTax,
    developmentLevy,
    totalTax,
    effectiveRate: turnover > 0 ? (totalTax / turnover) * 100 : 0,
  };
}

// ========== Minimum Effective Tax Rate (ETR) Top-Up ==========

export interface ETRInput {
  turnover: number;
  isMNEConstituent?: boolean;
  profitBeforeTax: number;
  depreciation: number;
  personnelCost: number;
  coveredTaxPaid: number;
}

export interface ETRResult {
  isSubjectToETR: boolean;
  profitsForETR: number;
  actualETR: number;
  minimumETR: number;
  topUpTax: number;
}

const MINIMUM_ETR = 0.15; // 15%
const ETR_TURNOVER_THRESHOLD = 20000000000; // ₦20bn

export function calculateETR(input: ETRInput): ETRResult {
  const { turnover, isMNEConstituent = false, profitBeforeTax, depreciation, personnelCost, coveredTaxPaid } = input;

  const isSubjectToETR = isMNEConstituent || turnover >= ETR_TURNOVER_THRESHOLD;

  if (!isSubjectToETR) {
    return {
      isSubjectToETR: false,
      profitsForETR: 0,
      actualETR: 0,
      minimumETR: MINIMUM_ETR * 100,
      topUpTax: 0,
    };
  }

  const profitsForETR = profitBeforeTax - 0.05 * (depreciation + personnelCost);
  const actualETR = profitsForETR > 0 ? coveredTaxPaid / profitsForETR : 0;
  const topUpTax = actualETR < MINIMUM_ETR ? MINIMUM_ETR * profitsForETR - coveredTaxPaid : 0;

  return {
    isSubjectToETR: true,
    profitsForETR,
    actualETR: actualETR * 100,
    minimumETR: MINIMUM_ETR * 100,
    topUpTax: Math.max(0, topUpTax),
  };
}

// ========== Capital Gains Tax (CGT) ==========

export interface CGTInput {
  isCompany: boolean;
  gain: number;
  assetIsSharesInNigerianCompany?: boolean;
  proceeds12m?: number;
  gain12m?: number;
  reinvestedInNigerianCompany?: boolean;
  reinvestedPortion?: number;
}

export interface CGTResult {
  taxableGain: number;
  taxRate: number;
  cgtTax: number;
  isExempt: boolean;
  exemptionReason?: string;
}

const CGT_COMPANY_RATE = 0.30; // 30%
const CGT_INDIVIDUAL_RATE = 0.10; // 10% simplified

export function calculateCGT(input: CGTInput): CGTResult {
  const { isCompany, gain, assetIsSharesInNigerianCompany = false, proceeds12m = 0, gain12m = 0, reinvestedInNigerianCompany = false, reinvestedPortion = 0 } = input;

  // Check share disposal exemption
  if (assetIsSharesInNigerianCompany && proceeds12m <= 150000000 && gain12m <= 10000000) {
    return {
      taxableGain: 0,
      taxRate: 0,
      cgtTax: 0,
      isExempt: true,
      exemptionReason: 'Share disposal exemption (proceeds ≤ ₦150M and gain ≤ ₦10M)',
    };
  }

  // Apply reinvestment relief
  let taxableGain = gain;
  if (reinvestedInNigerianCompany && reinvestedPortion > 0) {
    taxableGain = Math.max(0, gain - reinvestedPortion);
  }

  const taxRate = isCompany ? CGT_COMPANY_RATE : CGT_INDIVIDUAL_RATE;
  const cgtTax = taxableGain * taxRate;

  return {
    taxableGain,
    taxRate: taxRate * 100,
    cgtTax,
    isExempt: false,
  };
}

// ========== VAT ==========

export interface VATLine {
  description: string;
  amountExVAT: number;
  isOutput: boolean;
  relatesToTaxableSupplies?: boolean;
  isZeroRatedOutput?: boolean;
}

export interface VATInput {
  lines: VATLine[];
  defaultRate?: number;
}

export interface VATResult {
  outputVAT: number;
  inputVAT: number;
  netVAT: number;
  isRefund: boolean;
}

const VAT_RATE = 0.075; // 7.5%

export function calculateVAT(input: VATInput): VATResult {
  const { lines, defaultRate = VAT_RATE } = input;

  let outputVAT = 0;
  let inputVAT = 0;

  for (const line of lines) {
    if (line.isOutput) {
      // Output VAT
      if (!line.isZeroRatedOutput) {
        outputVAT += line.amountExVAT * defaultRate;
      }
    } else {
      // Input VAT (claimable if related to taxable supplies)
      if (line.relatesToTaxableSupplies !== false) {
        inputVAT += line.amountExVAT * defaultRate;
      }
    }
  }

  const netVAT = outputVAT - inputVAT;

  return {
    outputVAT,
    inputVAT,
    netVAT: Math.abs(netVAT),
    isRefund: netVAT < 0,
  };
}

// ========== Non-Resident PE/SEP ==========

export interface NonResidentInput {
  totalIncomeFromNG: number;
  profitsDetermined?: number;
  ebitMargin?: number;
  whtDue: number;
  whtLiable: boolean;
}

export interface NonResidentResult {
  profits: number;
  baseTax: number;
  minByWHT: number;
  minBy4Percent: number;
  taxPayable: number;
}

const FALLBACK_EBIT_MARGIN = 0.15; // 15%
const MIN_4_PERCENT = 0.04; // 4%

export function calculateNonResident(input: NonResidentInput): NonResidentResult {
  const { totalIncomeFromNG, profitsDetermined, ebitMargin = FALLBACK_EBIT_MARGIN, whtDue, whtLiable } = input;

  // Determine profits
  const profits = profitsDetermined !== undefined ? profitsDetermined : totalIncomeFromNG * ebitMargin;
  const baseTax = profits * CIT_RATE;

  const minByWHT = whtLiable ? whtDue : 0;
  const minBy4Percent = !whtLiable ? totalIncomeFromNG * MIN_4_PERCENT : 0;

  const taxPayable = Math.max(baseTax, minByWHT, minBy4Percent);

  return {
    profits,
    baseTax,
    minByWHT,
    minBy4Percent,
    taxPayable,
  };
}

// ========== Free Zone Profits ==========

export interface FreeZoneInput {
  year: number;
  isFreeZone: boolean;
  customsTerritorySalesRatio: number; // 0 to 1
  profitFromCustomsSales: number;
  citRate?: number;
}

export interface FreeZoneResult {
  isExempt: boolean;
  taxableProfit: number;
  citTax: number;
  exemptionReason?: string;
}

const FREE_ZONE_TRANSITION_YEAR = 2028;
const FREE_ZONE_THRESHOLD = 0.25; // 25%

export function calculateFreeZone(input: FreeZoneInput): FreeZoneResult {
  const { year, isFreeZone, customsTerritorySalesRatio, profitFromCustomsSales, citRate = CIT_RATE } = input;

  if (!isFreeZone) {
    return {
      isExempt: false,
      taxableProfit: profitFromCustomsSales,
      citTax: profitFromCustomsSales * citRate,
    };
  }

  // Pre-2028 rules
  if (year < FREE_ZONE_TRANSITION_YEAR) {
    if (customsTerritorySalesRatio <= FREE_ZONE_THRESHOLD) {
      return {
        isExempt: true,
        taxableProfit: 0,
        citTax: 0,
        exemptionReason: `Customs territory sales ≤ 25% (${(customsTerritorySalesRatio * 100).toFixed(1)}%)`,
      };
    } else {
      return {
        isExempt: false,
        taxableProfit: profitFromCustomsSales,
        citTax: profitFromCustomsSales * citRate,
      };
    }
  }

  // From 2028 onward: tax all customs-territory sales
  return {
    isExempt: false,
    taxableProfit: profitFromCustomsSales,
    citTax: profitFromCustomsSales * citRate,
  };
}

// ========== Utility Functions ==========

export function formatCurrency(amount: number, useShorthand: boolean = true): string {
  if (isNaN(amount) || !isFinite(amount)) {
    return '₦0';
  }

  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (useShorthand) {
    if (absAmount >= 1_000_000_000) {
      // Billions
      const value = absAmount / 1_000_000_000;
      return `${sign}₦${value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)}B`;
    }
    if (absAmount >= 1_000_000) {
      // Millions
      const value = absAmount / 1_000_000;
      return `${sign}₦${value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)}M`;
    }
    if (absAmount >= 1_000) {
      // Thousands
      const value = absAmount / 1_000;
      return `${sign}₦${value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)}K`;
    }
  }

  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

// ========== Legacy Support (for existing pages) ==========

export interface TaxResult {
  grossIncome: number;
  taxableIncome: number;
  totalTax: number;
  effectiveRate: number;
  breakdown: { bracket: string; amount: number }[];
}

export function calculatePersonalIncomeTax(grossIncome: number): TaxResult {
  const result = calculatePIT({ annualGrossIncome: grossIncome });
  return {
    grossIncome: result.grossIncome,
    taxableIncome: result.chargeableIncome,
    totalTax: result.totalTax,
    effectiveRate: result.effectiveRate,
    breakdown: result.breakdown,
  };
}

export interface BusinessTaxResult {
  revenue: number;
  expenses: number;
  taxableProfit: number;
  corporateTax: number;
  vat: number;
  totalTax: number;
}

export function calculateBusinessTax(revenue: number, expenses: number, isSME: boolean = false): BusinessTaxResult {
  const taxableProfit = Math.max(0, revenue - expenses);
  const citResult = calculateCIT({
    turnover: revenue,
    fixedAssets: isSME ? 100000000 : 300000000,
    profitBeforeTax: taxableProfit,
    capitalAllowanceAnnual: 0,
    assessableProfit: taxableProfit,
  });
  
  const vat = revenue * VAT_RATE;

  return {
    revenue,
    expenses,
    taxableProfit,
    corporateTax: citResult.corporateTax,
    vat,
    totalTax: citResult.totalTax + vat,
  };
}

export interface Transaction {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category?: string;
}

export function categorizeTransaction(description: string, amount: number): Transaction['category'] {
  const desc = description.toLowerCase();

  if (desc.includes('salary') || desc.includes('wages') || desc.includes('payroll')) {
    return 'Salary/Wages';
  }
  if (desc.includes('transfer') && amount > 0) {
    return 'Business Income';
  }
  if (desc.includes('dividend') || desc.includes('interest')) {
    return 'Investment Income';
  }
  if (desc.includes('rent') || desc.includes('lease')) {
    return 'Rent/Lease';
  }
  if (desc.includes('utility') || desc.includes('electricity') || desc.includes('water')) {
    return 'Utilities';
  }
  if (desc.includes('fuel') || desc.includes('transport') || desc.includes('uber') || desc.includes('taxi')) {
    return 'Transportation';
  }
  if (desc.includes('office') || desc.includes('supplies')) {
    return 'Office Expenses';
  }

  return amount > 0 ? 'Other Income' : 'Other Expenses';
}

export function analyzeStatementTransactions(transactions: Transaction[]) {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const categorySummary = transactions.reduce((acc, t) => {
    const category = t.category || 'Uncategorized';
    if (!acc[category]) {
      acc[category] = { income: 0, expense: 0, count: 0 };
    }
    if (t.type === 'income') {
      acc[category].income += t.amount;
    } else {
      acc[category].expense += Math.abs(t.amount);
    }
    acc[category].count++;
    return acc;
  }, {} as Record<string, { income: number; expense: number; count: number }>);

  return {
    totalIncome: income,
    totalExpenses: expenses,
    netIncome: income - expenses,
    categorySummary,
    transactionCount: transactions.length,
  };
}
