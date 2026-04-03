import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Sparkles, Calculator, Info, Plus, Trash2, Receipt } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculateVAT, formatCurrency, type VATLine } from "@/utils/taxCalculations";
import { Switch } from "@/components/ui/switch";
import { TaxComparisonToggle, calculateOldVAT } from "@/components/TaxComparisonToggle";
import { FormattedCurrency } from "@/components/FormattedCurrency";
import { PDFReportDownload } from "@/components/PDFReportDownload";
import { ShareResults } from "@/components/ShareResults";

const VATCalculator = () => {
  const navigate = useNavigate();
  const [lines, setLines] = useState<VATLine[]>([
    { description: "", amountExVAT: 0, isOutput: true, relatesToTaxableSupplies: true, isZeroRatedOutput: false },
  ]);
  const [result, setResult] = useState<ReturnType<typeof calculateVAT> | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const addLine = (isOutput: boolean) => {
    setLines([
      ...lines,
      { description: "", amountExVAT: 0, isOutput, relatesToTaxableSupplies: true, isZeroRatedOutput: false },
    ]);
  };

  const removeLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  const updateLine = (index: number, updates: Partial<VATLine>) => {
    const newLines = [...lines];
    newLines[index] = { ...newLines[index], ...updates };
    setLines(newLines);
  };

  const handleCalculate = () => {
    const calculatedResult = calculateVAT({ lines });
    setResult(calculatedResult);
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <Button variant="outline" onClick={() => navigate("/")}>Home</Button>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12 slide-up">
            <Receipt className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl md:text-5xl font-display mb-4">
              VAT Calculator
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Calculate your VAT liability (7.5% rate) for output and input transactions
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left: Form */}
            <div className="space-y-6">
              <Card className="card-elevated p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold">Output VAT (Sales)</h3>
                  <Button onClick={() => addLine(true)} size="sm" variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Output
                  </Button>
                </div>

                <div className="space-y-4">
                  {lines.filter(l => l.isOutput).map((line, index) => {
                    const actualIndex = lines.indexOf(line);
                    return (
                      <div key={actualIndex} className="p-4 bg-muted/50 rounded-lg space-y-3">
                        <div>
                          <Label className="text-sm">Description</Label>
                          <Input
                            placeholder="e.g., Product sales"
                            value={line.description}
                            onChange={(e) => updateLine(actualIndex, { description: e.target.value })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Amount (ex VAT) ₦</Label>
                          <NumberInput
                            placeholder="e.g., 1,000,000"
                            value={line.amountExVAT || 0}
                            onChange={(value) => updateLine(actualIndex, { amountExVAT: value })}
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={line.isZeroRatedOutput}
                              onCheckedChange={(checked) => updateLine(actualIndex, { isZeroRatedOutput: checked })}
                            />
                            <Label className="text-sm">Zero-rated (0%)</Label>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeLine(actualIndex)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Card className="card-elevated p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold">Input VAT (Purchases)</h3>
                  <Button onClick={() => addLine(false)} size="sm" variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Input
                  </Button>
                </div>

                <div className="space-y-4">
                  {lines.filter(l => !l.isOutput).map((line, index) => {
                    const actualIndex = lines.indexOf(line);
                    return (
                      <div key={actualIndex} className="p-4 bg-muted/50 rounded-lg space-y-3">
                        <div>
                          <Label className="text-sm">Description</Label>
                          <Input
                            placeholder="e.g., Office supplies"
                            value={line.description}
                            onChange={(e) => updateLine(actualIndex, { description: e.target.value })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Amount (ex VAT) ₦</Label>
                          <NumberInput
                            placeholder="e.g., 200,000"
                            value={line.amountExVAT || 0}
                            onChange={(value) => updateLine(actualIndex, { amountExVAT: value })}
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={line.relatesToTaxableSupplies !== false}
                              onCheckedChange={(checked) => updateLine(actualIndex, { relatesToTaxableSupplies: checked })}
                            />
                            <Label className="text-sm">Claimable</Label>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeLine(actualIndex)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Button onClick={handleCalculate} size="lg" className="w-full btn-hero h-14">
                <Calculator className="mr-2 h-5 w-5" />
                Calculate VAT
              </Button>
            </div>

            {/* Right: Results */}
            <div className="space-y-6">
              {result ? (
                <>
                  <Card className="card-elevated p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold">VAT Summary</h3>
                      <div className="flex gap-2">
                        <ShareResults 
                          title="My VAT Calculation"
                          summary={`${result.isRefund ? 'VAT Refund' : 'VAT Payable'}: ${formatCurrency(result.netVAT)}`}
                        />
                        <PDFReportDownload 
                          result={{
                            grossIncome: result.outputVAT / 0.075,
                            totalTax: result.netVAT,
                            effectiveRate: 0.075,
                            breakdown: [
                              { bracket: "Output VAT (7.5%)", amount: result.outputVAT },
                              { bracket: "Input VAT (Claimable)", amount: -result.inputVAT },
                            ],
                          }} 
                          calculatorType="vat" 
                          calculatorTitle="Value Added Tax (VAT)"
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between py-3 border-b">
                        <span className="text-muted-foreground">Output VAT (7.5%)</span>
                        <span className="font-bold text-accent"><FormattedCurrency amount={result.outputVAT} /></span>
                      </div>
                      <div className="flex justify-between py-3 border-b">
                        <span className="text-muted-foreground">Input VAT (Claimable)</span>
                        <span className="font-bold text-secondary">-<FormattedCurrency amount={result.inputVAT} /></span>
                      </div>
                      <div className={`flex justify-between py-4 ${result.isRefund ? 'bg-accent/5' : 'bg-primary/5'} -mx-8 px-8 rounded-lg`}>
                        <span className="text-xl font-semibold">
                          {result.isRefund ? 'VAT Refund/Credit' : 'VAT Payable'}
                        </span>
                        <span className={`text-2xl font-bold ${result.isRefund ? 'text-accent' : 'text-primary'}`}>
                          <FormattedCurrency amount={result.netVAT} />
                        </span>
                      </div>
                    </div>
                  </Card>

                  {/* Tax Comparison Toggle */}
                  {(() => {
                    const oldVAT = calculateOldVAT(lines);
                    const comparisonData = {
                      oldTax: oldVAT.netVAT,
                      newTax: result.netVAT,
                      oldRate: 5,
                      newRate: 7.5,
                      oldLabel: "Old VAT (5%)",
                      newLabel: "NTA 2025 (7.5%)",
                    };
                    return (
                      <TaxComparisonToggle
                        comparisonData={comparisonData}
                        formatCurrency={formatCurrency}
                        showComparison={showComparison}
                        onToggle={setShowComparison}
                        toggleLabel="Compare with Old VAT Rate"
                        keyChanges={[
                          "VAT rate increased from 5% to 7.5%",
                          "Zero-rated exports remain unchanged",
                          "Input VAT recovery rules simplified",
                          "Small business threshold adjustments",
                        ]}
                      />
                    );
                  })()}

                  {result.isRefund && (
                    <Card className="card-elevated p-6 bg-accent/10 border-accent/20">
                      <div className="flex items-start gap-3">
                        <Info className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold mb-1">VAT Credit Available</h4>
                          <p className="text-sm text-muted-foreground">
                            Your input VAT exceeds output VAT. You can claim a refund or carry forward the credit.
                          </p>
                        </div>
                      </div>
                    </Card>
                  )}
                </>
              ) : (
                <Card className="card-elevated p-12 text-center">
                  <Receipt className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h4 className="text-lg font-semibold mb-2">Add Your Transactions</h4>
                  <p className="text-muted-foreground">
                    Add output (sales) and input (purchases) to calculate your VAT
                  </p>
                </Card>
              )}
            </div>
          </div>

          {/* Info Card */}
          <Card className="card-elevated p-6 mt-8 bg-muted/30">
            <h4 className="font-bold mb-3 flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              How VAT Works in 2026
            </h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• Standard VAT rate in Nigeria: <strong>7.5%</strong></li>
              <li>• Output VAT: charged on your taxable sales</li>
              <li>• Input VAT: paid on purchases, claimable if related to taxable supplies</li>
              <li>• Zero-rated outputs: Export sales and some basic goods (0% VAT but input VAT claimable)</li>
              <li>• Net VAT = Output VAT - Claimable Input VAT</li>
              <li>• If negative, you have a credit/refund available</li>
            </ul>
          </Card>

          {/* Filing Help CTA */}
          {result && (
            <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 mt-8">
              <div className="text-center space-y-4">
                <h3 className="text-2xl font-bold">Done Calculating? Let Us Handle the Filing 📄</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Our partner tax firms can complete your VAT filing with NRS in 24-48 hours.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button size="lg" className="btn-hero">
                    Get Filing Help
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => navigate("/onboarding")}>
                    Sign Up Free for More Tools
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default VATCalculator;
