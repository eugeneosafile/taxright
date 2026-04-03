import { describe, it, expect } from 'vitest';
import {
  calculatePIT,
  calculateCIT,
  calculateETR,
  calculateCGT,
  calculateVAT,
  calculateNonResident,
  calculateFreeZone,
} from './taxCalculations';

describe('PIT Calculator', () => {
  it('Example A: GI=₦3,000,000; Rent=₦1,000,000 → Tax=₦300,000', () => {
    const result = calculatePIT({
      annualGrossIncome: 3000000,
      annualRentPaid: 1000000,
    });

    expect(result.rentRelief).toBe(200000); // min(20% of 1M, 500k) = 200k
    expect(result.chargeableIncome).toBe(2800000);
    expect(result.totalTax).toBeCloseTo(300000, -3); // Allow small rounding
    expect(result.isExempt).toBe(false);
  });

  it('Example B: GI=₦750,000 → Tax=₦0 (exempt)', () => {
    const result = calculatePIT({
      annualGrossIncome: 750000,
    });

    expect(result.totalTax).toBe(0);
    expect(result.isExempt).toBe(true);
  });

  it('Minimum wage earner is exempt', () => {
    const result = calculatePIT({
      annualGrossIncome: 5000000,
      isMinimumWageEarner: true,
    });

    expect(result.totalTax).toBe(0);
    expect(result.isExempt).toBe(true);
  });
});

describe('CIT Calculator', () => {
  it('Example A: Small company → Tax=0, Levy=0', () => {
    const result = calculateCIT({
      turnover: 40000000,
      fixedAssets: 100000000,
      profitBeforeTax: 10000000,
      capitalAllowanceAnnual: 2000000,
    });

    expect(result.isSmallCompany).toBe(true);
    expect(result.corporateTax).toBe(0);
    expect(result.developmentLevy).toBe(0);
    expect(result.totalTax).toBe(0);
  });

  it('Example B: Not small → CIT=₦12M, Levy=₦1.6M', () => {
    const result = calculateCIT({
      turnover: 120000000,
      fixedAssets: 400000000,
      profitBeforeTax: 50000000,
      capitalAllowanceAnnual: 10000000,
      assessableProfit: 40000000,
    });

    expect(result.isSmallCompany).toBe(false);
    expect(result.taxableProfit).toBe(40000000);
    expect(result.corporateTax).toBe(12000000); // 30% of 40M
    expect(result.developmentLevy).toBe(1600000); // 4% of 40M
    expect(result.totalTax).toBe(13600000);
  });
});

describe('ETR Calculator', () => {
  it('ETR Example: Top-up = ₦462,500,000', () => {
    const result = calculateETR({
      turnover: 25000000000, // ₦25bn
      profitBeforeTax: 20000000000,
      depreciation: 2000000000,
      personnelCost: 3000000000,
      coveredTaxPaid: 2500000000,
    });

    expect(result.isSubjectToETR).toBe(true);
    expect(result.profitsForETR).toBe(19750000000); // 20bn - 5%(2bn+3bn)
    expect(result.actualETR).toBeCloseTo(12.658, 1);
    expect(result.topUpTax).toBeCloseTo(462500000, -5); // 15% of 19.75bn - 2.5bn
  });

  it('Not subject to ETR if turnover < ₦20bn and not MNE', () => {
    const result = calculateETR({
      turnover: 10000000000,
      isMNEConstituent: false,
      profitBeforeTax: 1000000000,
      depreciation: 100000000,
      personnelCost: 200000000,
      coveredTaxPaid: 200000000,
    });

    expect(result.isSubjectToETR).toBe(false);
    expect(result.topUpTax).toBe(0);
  });
});

describe('CGT Calculator', () => {
  it('Example A: Individual exempt (proceeds ≤ ₦150M, gain ≤ ₦10M)', () => {
    const result = calculateCGT({
      isCompany: false,
      gain: 8000000,
      assetIsSharesInNigerianCompany: true,
      proceeds12m: 120000000,
      gain12m: 8000000,
    });

    expect(result.isExempt).toBe(true);
    expect(result.cgtTax).toBe(0);
  });

  it('Example B: Company gain ₦30M → Tax=₦9M (30%)', () => {
    const result = calculateCGT({
      isCompany: true,
      gain: 30000000,
    });

    expect(result.isExempt).toBe(false);
    expect(result.taxRate).toBe(30);
    expect(result.cgtTax).toBe(9000000);
  });
});

describe('VAT Calculator', () => {
  it('Example A: Payable ₦60,000', () => {
    const result = calculateVAT({
      lines: [
        { description: 'Sales', amountExVAT: 1000000, isOutput: true, relatesToTaxableSupplies: true },
        { description: 'Supplies', amountExVAT: 200000, isOutput: false, relatesToTaxableSupplies: true },
      ],
    });

    expect(result.outputVAT).toBe(75000); // 7.5% of 1M
    expect(result.inputVAT).toBe(15000); // 7.5% of 200k
    expect(result.netVAT).toBe(60000);
    expect(result.isRefund).toBe(false);
  });

  it('Example B: Refund ₦15,000', () => {
    const result = calculateVAT({
      lines: [
        { description: 'Export', amountExVAT: 1000000, isOutput: true, isZeroRatedOutput: true },
        { description: 'Supplies', amountExVAT: 200000, isOutput: false, relatesToTaxableSupplies: true },
      ],
    });

    expect(result.outputVAT).toBe(0);
    expect(result.inputVAT).toBe(15000);
    expect(result.netVAT).toBe(15000);
    expect(result.isRefund).toBe(true);
  });
});

describe('Non-Resident Calculator', () => {
  it('Example: Total income ₦1bn → Payable ₦45M', () => {
    const result = calculateNonResident({
      totalIncomeFromNG: 1000000000,
      ebitMargin: 0.15,
      whtDue: 30000000,
      whtLiable: true,
    });

    expect(result.profits).toBe(150000000); // 15% of 1bn
    expect(result.baseTax).toBe(45000000); // 30% of 150M
    expect(result.minByWHT).toBe(30000000);
    expect(result.taxPayable).toBe(45000000); // max of all
  });
});

describe('Free Zone Calculator', () => {
  it('Example A: 2027, ratio 20% → Exempt', () => {
    const result = calculateFreeZone({
      year: 2027,
      isFreeZone: true,
      customsTerritorySalesRatio: 0.20,
      profitFromCustomsSales: 10000000,
    });

    expect(result.isExempt).toBe(true);
    expect(result.citTax).toBe(0);
  });

  it('Example B: 2027, ratio 40% → Tax ₦3M', () => {
    const result = calculateFreeZone({
      year: 2027,
      isFreeZone: true,
      customsTerritorySalesRatio: 0.40,
      profitFromCustomsSales: 10000000,
    });

    expect(result.isExempt).toBe(false);
    expect(result.citTax).toBe(3000000); // 30% of 10M
  });

  it('Example C: 2028+ → Always tax ₦3M', () => {
    const result = calculateFreeZone({
      year: 2028,
      isFreeZone: true,
      customsTerritorySalesRatio: 0.10,
      profitFromCustomsSales: 10000000,
    });

    expect(result.isExempt).toBe(false);
    expect(result.citTax).toBe(3000000);
  });
});
