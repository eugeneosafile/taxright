import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, Landmark, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculateFreeZone, formatCurrency, formatPercentage, type FreeZoneResult } from "@/utils/taxCalculations";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TaxComparisonToggle, calculateOldFreeZone } from "@/components/TaxComparisonToggle";
import { FormattedCurrency } from "@/components/FormattedCurrency";
import { PDFReportDownload } from "@/components/PDFReportDownload";
import { ShareResults } from "@/components/ShareResults";

const freeZoneSchema = z.object({
  year: z.number().int().min(2024, "Year must be 2024 or later"),
  isFreeZone: z.boolean(),
  customsTerritorySalesRatio: z.number().min(0).max(1, "Ratio must be between 0 and 1"),
  profitFromCustomsSales: z.number().min(0, "Profit must be positive"),
  citRate: z.number().min(0).max(1).optional(),
});

type FreeZoneFormData = z.infer<typeof freeZoneSchema>;

const FreeZoneCalculator = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState<FreeZoneResult | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<FreeZoneFormData>({
    resolver: zodResolver(freeZoneSchema),
    defaultValues: {
      year: 2027,
      isFreeZone: true,
      customsTerritorySalesRatio: 0.2,
      profitFromCustomsSales: 0,
      citRate: 0.3,
    },
  });

  const isFreeZone = watch("isFreeZone");
  const year = watch("year");

  const onSubmit = (data: FreeZoneFormData) => {
    const calculated = calculateFreeZone({
      year: data.year,
      isFreeZone: data.isFreeZone,
      customsTerritorySalesRatio: data.customsTerritorySalesRatio,
      profitFromCustomsSales: data.profitFromCustomsSales,
      citRate: data.citRate,
    });
    setResult(calculated);
  };

  const chartData = result
    ? [
        { name: "Taxable Profit", value: result.taxableProfit },
        { name: "CIT Tax", value: result.citTax },
      ]
    : [];

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <Button variant="outline" onClick={() => navigate("/calculators")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            All Calculators
          </Button>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="mb-8">
            <Button variant="ghost" onClick={() => navigate("/calculators")} className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Calculators
            </Button>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
                <Landmark className="h-6 w-6 text-green-600" />
              </div>
              <h1 className="text-4xl font-display font-bold">Free Zone Profits Calculator</h1>
            </div>
            <p className="text-muted-foreground">
              Calculate tax on customs-territory sales (pre-2028 vs from 2028 rules)
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form */}
            <Card className="card-elevated p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="year">Tax Year</Label>
                  <Input id="year" type="number" {...register("year", { valueAsNumber: true })} placeholder="2027" />
                  {errors.year && <p className="text-sm text-destructive mt-1">{errors.year.message}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    Rules change in 2028: all customs sales become taxable
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isFreeZone"
                    checked={isFreeZone}
                    onCheckedChange={(checked) => setValue("isFreeZone", checked as boolean)}
                  />
                  <Label htmlFor="isFreeZone" className="cursor-pointer">
                    Operating in a Free Trade Zone
                  </Label>
                </div>

                <div>
                  <Label htmlFor="customsTerritorySalesRatio">Customs Territory Sales Ratio</Label>
                  <Input
                    id="customsTerritorySalesRatio"
                    type="number"
                    step="0.01"
                    {...register("customsTerritorySalesRatio", { valueAsNumber: true })}
                    placeholder="0.20"
                  />
                  {errors.customsTerritorySalesRatio && (
                    <p className="text-sm text-destructive mt-1">{errors.customsTerritorySalesRatio.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    Pre-2028: Exempt if ≤ 0.25 (25%). Enter as decimal (e.g., 0.20 for 20%)
                  </p>
                </div>

                <div>
                  <Label htmlFor="profitFromCustomsSales">Profit from Customs-Territory Sales (₦)</Label>
                  <Input
                    id="profitFromCustomsSales"
                    type="number"
                    {...register("profitFromCustomsSales", { valueAsNumber: true })}
                    placeholder="10000000"
                  />
                  {errors.profitFromCustomsSales && (
                    <p className="text-sm text-destructive mt-1">{errors.profitFromCustomsSales.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">Profit specifically from Nigerian customs sales</p>
                </div>

                <div>
                  <Label htmlFor="citRate">CIT Rate (optional)</Label>
                  <Input
                    id="citRate"
                    type="number"
                    step="0.01"
                    {...register("citRate", { valueAsNumber: true })}
                    placeholder="0.30"
                  />
                  {errors.citRate && <p className="text-sm text-destructive mt-1">{errors.citRate.message}</p>}
                  <p className="text-xs text-muted-foreground mt-1">Default: 30% (0.30)</p>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 text-sm">
                  <p className="font-semibold mb-2">Rule Summary:</p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>
                      <strong>Pre-2028:</strong> Exempt if FTZ + sales ≤ 25%
                    </li>
                    <li>
                      <strong>Pre-2028:</strong> If sales &gt; 25%, tax customs profits
                    </li>
                    <li>
                      <strong>2028+:</strong> All customs-territory sales are taxable
                    </li>
                  </ul>
                </div>

                <Button type="submit" className="w-full btn-hero">
                  Calculate Tax
                </Button>
              </form>
            </Card>

            {/* Results */}
            <div className="space-y-6">
              {result && (
                <>
                  <Card className="card-elevated p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold">Results</h3>
                      <div className="flex gap-2">
                        <ShareResults 
                          title="My Free Zone Tax Calculation"
                          summary={result.isExempt ? "Exempt from CIT" : `CIT Payable: ${formatCurrency(result.citTax)}`}
                        />
                        <PDFReportDownload 
                          result={{
                            grossIncome: result.taxableProfit,
                            totalTax: result.citTax,
                            effectiveRate: 0.3,
                            isExempt: result.isExempt,
                            breakdown: [
                              { bracket: "Taxable Profit", amount: result.taxableProfit },
                              { bracket: "CIT (30%)", amount: result.citTax },
                            ],
                          }} 
                          calculatorType="freezone" 
                          calculatorTitle="Free Zone Tax"
                        />
                      </div>
                    </div>

                    {result.isExempt ? (
                      <div className="bg-success-500/10 rounded-lg p-4 border border-success-500/20">
                        <p className="font-semibold text-success-500">✓ Exempt from CIT</p>
                        <p className="text-sm text-muted-foreground mt-2">{result.exemptionReason}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Taxable Profit</p>
                            <p className="text-2xl font-bold"><FormattedCurrency amount={result.taxableProfit} /></p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">CIT Rate</p>
                            <p className="text-2xl font-bold">30%</p>
                          </div>
                        </div>

                        <div className="bg-primary/10 rounded-lg p-4 border border-primary/20">
                          <p className="text-sm font-semibold">CIT Payable</p>
                          <p className="text-3xl font-bold mt-1"><FormattedCurrency amount={result.citTax} /></p>
                        </div>

                        <div className="space-y-2 text-sm">
                          <p className="font-semibold">Why this number:</p>
                          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                            {year < 2028 ? (
                              <>
                                <li>Year {year} (pre-2028 rules apply)</li>
                                {isFreeZone ? (
                                  <li>Free zone with customs sales &gt; 25%</li>
                                ) : (
                                  <li>Not in a free zone</li>
                                )}
                                <li>Customs-territory profits are taxable at 30%</li>
                              </>
                            ) : (
                              <>
                                <li>Year {year} (2028+ rules apply)</li>
                                <li>All customs-territory sales are now taxable</li>
                                <li>Free zone exemption no longer applies</li>
                              </>
                            )}
                          </ul>
                        </div>
                      </div>
                    )}
                  </Card>

                  {!result.isExempt && (
                    <Card className="card-elevated p-6">
                      <h3 className="text-lg font-bold mb-4">Tax Breakdown</h3>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                          <Legend />
                          <Bar dataKey="value" fill="hsl(var(--primary))" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Card>
                  )}

                  {/* Tax Comparison Toggle */}
                  {(() => {
                    const profit = watch("profitFromCustomsSales") || 0;
                    const oldFZ = calculateOldFreeZone(isFreeZone, profit);
                    const comparisonData = {
                      oldTax: oldFZ.citTax,
                      newTax: result.citTax,
                      oldRate: oldFZ.isExempt ? 0 : 30,
                      newRate: result.isExempt ? 0 : 30,
                      oldLabel: "Pre-NTA Rules",
                      newLabel: "NTA 2025",
                    };
                    return (
                      <TaxComparisonToggle
                        comparisonData={comparisonData}
                        formatCurrency={formatCurrency}
                        showComparison={showComparison}
                        onToggle={setShowComparison}
                        toggleLabel="Compare with Old Free Zone Rules"
                        keyChanges={[
                          "Pre-2028: Exempt if customs sales ≤25% (transition)",
                          "From 2028: All customs-territory sales taxable",
                          "Old rules: Full exemption for all free zone profits",
                          "New rules phase out blanket exemptions",
                        ]}
                      />
                    );
                  })()}

                  <Card className="card-elevated p-6 bg-muted/30">
                    <h3 className="text-lg font-bold mb-3">Transition Rules</h3>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="font-semibold">Before 2028:</p>
                        <p className="text-muted-foreground">
                          Free zone companies are exempt if customs sales ≤ 25% of total sales
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold">From 2028 onwards:</p>
                        <p className="text-muted-foreground">
                          All profits from sales into Nigerian customs territory are taxed, regardless of percentage
                        </p>
                      </div>
                    </div>
                  </Card>
                </>
              )}

              {!result && (
                <Card className="card-elevated p-6">
                  <p className="text-center text-muted-foreground">Enter details to calculate free zone tax liability</p>
                </Card>
              )}

              {/* Filing Help CTA */}
              {result && (
                <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 mt-8">
                  <div className="text-center space-y-4">
                    <h3 className="text-2xl font-bold">Need Help Filing? 📄</h3>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                      Our partner tax firms can complete your free zone tax filing with NRS in 24-48 hours.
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
      </div>
    </div>
  );
};

export default FreeZoneCalculator;
