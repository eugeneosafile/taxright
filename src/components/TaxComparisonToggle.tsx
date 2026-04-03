import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, ArrowUp, Scale } from "lucide-react";

interface ComparisonData {
  oldTax: number;
  newTax: number;
  oldRate: number;
  newRate: number;
  oldLabel: string;
  newLabel: string;
  breakdown?: {
    old: { label: string; value: number }[];
    new: { label: string; value: number }[];
  };
}

interface TaxComparisonToggleProps {
  comparisonData: ComparisonData;
  formatCurrency: (amount: number) => string;
  showComparison: boolean;
  onToggle: (show: boolean) => void;
  toggleLabel?: string;
  keyChanges?: string[];
}

export const TaxComparisonToggle = ({
  comparisonData,
  formatCurrency,
  showComparison,
  onToggle,
  toggleLabel = "Compare with Old PITA Rules",
  keyChanges,
}: TaxComparisonToggleProps) => {
  const { oldTax, newTax, oldRate, newRate, oldLabel, newLabel, breakdown } = comparisonData;
  
  const difference = oldTax - newTax;
  const percentChange = oldTax > 0 ? ((difference / oldTax) * 100) : 0;
  const isSaving = difference > 0;
  const isIncrease = difference < 0;

  return (
    <div className="space-y-4">
      {/* Toggle Switch */}
      <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
        <div className="flex items-center gap-3">
          <Scale className="h-5 w-5 text-primary" />
          <div>
            <Label htmlFor="compare-toggle" className="text-sm font-medium">
              {toggleLabel}
            </Label>
            <p className="text-xs text-muted-foreground">
              See the difference between old and new tax regulations
            </p>
          </div>
        </div>
        <Switch
          id="compare-toggle"
          checked={showComparison}
          onCheckedChange={onToggle}
        />
      </div>

      {/* Comparison View */}
      {showComparison && (
        <Card className="p-6 border-2 border-primary/20 bg-gradient-to-br from-background to-muted/20">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            Tax Comparison: {oldLabel} vs {newLabel}
          </h3>

          {/* Summary Comparison */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {/* Old Tax */}
            <div className="text-center p-4 bg-muted/50 rounded-lg border">
              <Badge variant="outline" className="mb-2">{oldLabel}</Badge>
              <p className="text-2xl font-bold text-muted-foreground">
                {formatCurrency(oldTax)}
              </p>
              <p className="text-sm text-muted-foreground">
                Effective Rate: {oldRate.toFixed(2)}%
              </p>
            </div>

            {/* New Tax (Highlighted) */}
            <div className="text-center p-4 bg-primary/10 rounded-lg border-2 border-primary">
              <Badge className="mb-2 bg-primary">{newLabel}</Badge>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(newTax)}
              </p>
              <p className="text-sm text-muted-foreground">
                Effective Rate: {newRate.toFixed(2)}%
              </p>
            </div>

            {/* Difference */}
            <div className={`text-center p-4 rounded-lg border ${
              isSaving ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 
              isIncrease ? 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800' : 
              'bg-muted/50'
            }`}>
              <Badge variant="outline" className={`mb-2 ${
                isSaving ? 'border-green-500 text-green-700 dark:text-green-400' : 
                isIncrease ? 'border-red-500 text-red-700 dark:text-red-400' : ''
              }`}>
                {isSaving ? 'You Save' : isIncrease ? 'Increase' : 'No Change'}
              </Badge>
              <div className="flex items-center justify-center gap-1">
                {isSaving && <ArrowDown className="h-5 w-5 text-green-600" />}
                {isIncrease && <ArrowUp className="h-5 w-5 text-red-600" />}
                <p className={`text-2xl font-bold ${
                  isSaving ? 'text-green-600' : isIncrease ? 'text-red-600' : ''
                }`}>
                  {formatCurrency(Math.abs(difference))}
                </p>
              </div>
              <p className={`text-sm ${
                isSaving ? 'text-green-600' : isIncrease ? 'text-red-600' : 'text-muted-foreground'
              }`}>
                {percentChange !== 0 ? `${Math.abs(percentChange).toFixed(1)}% ${isSaving ? 'less' : 'more'}` : 'Same amount'}
              </p>
            </div>
          </div>

          {/* Band Comparison if available */}
          {breakdown && (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-muted-foreground">{oldLabel} Breakdown</h4>
                <div className="space-y-1">
                  {breakdown.old.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm p-2 bg-muted/30 rounded">
                      <span className="text-muted-foreground">{item.label}</span>
                      <span>{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-primary">{newLabel} Breakdown</h4>
                <div className="space-y-1">
                  {breakdown.new.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm p-2 bg-primary/5 rounded border border-primary/20">
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="font-medium">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Key Changes Note */}
          <div className="mt-4 p-3 bg-muted/50 rounded-lg text-sm">
            <p className="font-medium mb-1">Key Changes in NTA 2025:</p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              {keyChanges ? keyChanges.map((change, idx) => (
                <li key={idx}>{change}</li>
              )) : (
                <>
                  <li>New 0% bracket for first ₦800,000 (was 7% under old PITA)</li>
                  <li>Minimum wage earners fully exempt</li>
                  <li>Military/Security personnel exempt</li>
                  <li>Simplified relief structure with CRA</li>
                </>
              )}
            </ul>
          </div>
        </Card>
      )}
    </div>
  );
};

// Old VAT calculation (5% rate before increase)
export const calculateOldVAT = (lines: { amountExVAT: number; isOutput: boolean; isZeroRatedOutput?: boolean; relatesToTaxableSupplies?: boolean }[]) => {
  const OLD_VAT_RATE = 0.05; // Old rate was 5%
  
  let outputVAT = 0;
  let inputVAT = 0;
  
  for (const line of lines) {
    if (line.isOutput) {
      if (!line.isZeroRatedOutput) {
        outputVAT += line.amountExVAT * OLD_VAT_RATE;
      }
    } else {
      if (line.relatesToTaxableSupplies !== false) {
        inputVAT += line.amountExVAT * OLD_VAT_RATE;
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
};

// Old CGT calculation (10% flat for all)
export const calculateOldCGT = (gain: number, isCompany: boolean) => {
  // Old CGT was 10% for everyone, no share exemptions
  const OLD_CGT_RATE = 0.10;
  return {
    taxableGain: gain,
    cgtTax: gain * OLD_CGT_RATE,
    taxRate: OLD_CGT_RATE * 100,
  };
};

// No ETR existed before (new regime)
export const calculateOldETR = () => {
  return {
    topUpTax: 0,
    actualETR: 0,
    minimumETR: 0,
    existed: false,
  };
};

// Old Non-Resident (no 4% backstop, simpler WHT rules)
export const calculateOldNonResident = (totalIncome: number, profits: number, whtDue: number) => {
  const OLD_CIT_RATE = 0.30;
  const baseTax = profits * OLD_CIT_RATE;
  // Old rules: just CIT or WHT, whichever higher
  const taxPayable = Math.max(baseTax, whtDue);
  return {
    baseTax,
    taxPayable,
    minBy4Percent: 0, // Didn't exist
  };
};

// Old Free Zone (full exemption, no transition)
export const calculateOldFreeZone = (isFreeZone: boolean, profit: number) => {
  // Old rules: Free zones were fully exempt regardless of sales ratio
  if (isFreeZone) {
    return {
      isExempt: true,
      citTax: 0,
      exemptionReason: "Free zone enterprises were fully exempt under old rules",
    };
  }
  return {
    isExempt: false,
    citTax: profit * 0.30,
    exemptionReason: null,
  };
};

// Old PITA calculation function for comparison
export const calculateOldPITA = (grossIncome: number, totalDeductions: number = 0) => {
  // Old PITA bands (pre-NTA 2025)
  const OLD_PIT_BANDS = [
    { min: 0, max: 300000, rate: 7 },
    { min: 300000, max: 600000, rate: 11 },
    { min: 600000, max: 1100000, rate: 15 },
    { min: 1100000, max: 1600000, rate: 19 },
    { min: 1600000, max: 3200000, rate: 21 },
    { min: 3200000, max: Infinity, rate: 24 },
  ];

  // Old CRA: Higher of ₦200,000 or 1% of gross, PLUS 20% of gross
  const oldCRA = Math.max(200000, grossIncome * 0.01) + (grossIncome * 0.2);
  const chargeableIncome = Math.max(0, grossIncome - oldCRA - totalDeductions);

  let totalTax = 0;
  const breakdown: { label: string; value: number }[] = [];

  for (let i = 0; i < OLD_PIT_BANDS.length; i++) {
    const band = OLD_PIT_BANDS[i];
    if (chargeableIncome <= band.min) break;

    const taxableInBand = Math.min(chargeableIncome, band.max) - band.min;
    if (taxableInBand > 0) {
      const taxForBand = (taxableInBand * band.rate) / 100;
      totalTax += taxForBand;

      if (taxForBand > 0) {
        breakdown.push({
          label: `₦${(band.min / 1000).toFixed(0)}k - ${
            band.max === Infinity ? "above" : `₦${(band.max / 1000).toFixed(0)}k`
          } (${band.rate}%)`,
          value: taxForBand,
        });
      }
    }
  }

  return {
    chargeableIncome,
    totalTax,
    effectiveRate: grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0,
    breakdown,
  };
};

// Old CIT calculation (pre-NTA 2025)
export const calculateOldCIT = (turnover: number, taxableProfit: number) => {
  // Old rules: 30% for all companies, no small company exemption at ₦50M
  // Old threshold was ₦25M for small companies
  const OLD_SMALL_COMPANY_THRESHOLD = 25000000;
  const isSmallCompany = turnover <= OLD_SMALL_COMPANY_THRESHOLD;
  
  if (isSmallCompany) {
    return {
      corporateTax: 0,
      effectiveRate: 0,
      isSmall: true,
    };
  }

  // 30% CIT rate
  const corporateTax = taxableProfit * 0.30;
  // Old tertiary education tax was 2%
  const tertiaryEduTax = taxableProfit * 0.02;
  const totalTax = corporateTax + tertiaryEduTax;

  return {
    corporateTax: totalTax,
    effectiveRate: turnover > 0 ? (totalTax / turnover) * 100 : 0,
    isSmall: false,
    breakdown: [
      { label: 'Company Income Tax (30%)', value: corporateTax },
      { label: 'Tertiary Education Tax (2%)', value: tertiaryEduTax },
    ],
  };
};

export default TaxComparisonToggle;
