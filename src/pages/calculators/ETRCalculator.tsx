import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, TrendingUp, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculateETR, formatCurrency, formatPercentage, type ETRResult } from "@/utils/taxCalculations";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TaxComparisonToggle, calculateOldETR } from "@/components/TaxComparisonToggle";
import { FormattedCurrency } from "@/components/FormattedCurrency";
import { PDFReportDownload } from "@/components/PDFReportDownload";
import { ShareResults } from "@/components/ShareResults";

const etrSchema = z.object({
  turnover: z.number().min(0, "Turnover must be positive"),
  isMNEConstituent: z.boolean(),
  profitBeforeTax: z.number(),
  depreciation: z.number().min(0, "Depreciation must be positive"),
  personnelCost: z.number().min(0, "Personnel cost must be positive"),
  coveredTaxPaid: z.number().min(0, "Covered tax paid must be positive"),
});

type ETRFormData = z.infer<typeof etrSchema>;

const ETRCalculator = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState<ETRResult | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<ETRFormData>({
    resolver: zodResolver(etrSchema),
    defaultValues: {
      turnover: 0,
      isMNEConstituent: false,
      profitBeforeTax: 0,
      depreciation: 0,
      personnelCost: 0,
      coveredTaxPaid: 0,
    },
  });

  const isMNEConstituent = watch("isMNEConstituent");

  const onSubmit = (data: ETRFormData) => {
    const calculated = calculateETR({
      turnover: data.turnover,
      isMNEConstituent: data.isMNEConstituent,
      profitBeforeTax: data.profitBeforeTax,
      depreciation: data.depreciation,
      personnelCost: data.personnelCost,
      coveredTaxPaid: data.coveredTaxPaid,
    });
    setResult(calculated);
  };

  const chartData = result?.isSubjectToETR
    ? [
        { name: "Actual ETR", value: result.actualETR },
        { name: "Minimum ETR", value: result.minimumETR },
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
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-orange-500" />
              </div>
              <h1 className="text-4xl font-display font-bold">ETR Top-Up Calculator</h1>
            </div>
            <p className="text-muted-foreground">
              Calculate the minimum 15% effective tax rate top-up for large companies and MNE constituents
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form */}
            <Card className="card-elevated p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="turnover">Annual Turnover (₦)</Label>
                  <Input
                    id="turnover"
                    type="number"
                    {...register("turnover", { valueAsNumber: true })}
                    placeholder="25000000000"
                  />
                  {errors.turnover && <p className="text-sm text-destructive mt-1">{errors.turnover.message}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    ETR applies if turnover ≥ ₦20 billion or if you're an MNE constituent
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isMNEConstituent"
                    checked={isMNEConstituent}
                    onCheckedChange={(checked) => setValue("isMNEConstituent", checked as boolean)}
                  />
                  <Label htmlFor="isMNEConstituent" className="cursor-pointer">
                    Part of Multinational Enterprise (MNE) group
                  </Label>
                </div>

                <div>
                  <Label htmlFor="profitBeforeTax">Profit Before Tax (₦)</Label>
                  <Input
                    id="profitBeforeTax"
                    type="number"
                    {...register("profitBeforeTax", { valueAsNumber: true })}
                    placeholder="20000000000"
                  />
                  {errors.profitBeforeTax && (
                    <p className="text-sm text-destructive mt-1">{errors.profitBeforeTax.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="depreciation">Depreciation (₦)</Label>
                  <Input
                    id="depreciation"
                    type="number"
                    {...register("depreciation", { valueAsNumber: true })}
                    placeholder="2000000000"
                  />
                  {errors.depreciation && <p className="text-sm text-destructive mt-1">{errors.depreciation.message}</p>}
                  <p className="text-xs text-muted-foreground mt-1">5% of depreciation is excluded from ETR base</p>
                </div>

                <div>
                  <Label htmlFor="personnelCost">Personnel Cost (₦)</Label>
                  <Input
                    id="personnelCost"
                    type="number"
                    {...register("personnelCost", { valueAsNumber: true })}
                    placeholder="3000000000"
                  />
                  {errors.personnelCost && (
                    <p className="text-sm text-destructive mt-1">{errors.personnelCost.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">5% of personnel cost is excluded from ETR base</p>
                </div>

                <div>
                  <Label htmlFor="coveredTaxPaid">Covered Tax Paid (₦)</Label>
                  <Input
                    id="coveredTaxPaid"
                    type="number"
                    {...register("coveredTaxPaid", { valueAsNumber: true })}
                    placeholder="2500000000"
                  />
                  {errors.coveredTaxPaid && (
                    <p className="text-sm text-destructive mt-1">{errors.coveredTaxPaid.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">Total covered taxes already paid</p>
                </div>

                <Button type="submit" className="w-full btn-hero">
                  Calculate ETR Top-Up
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
                          title="My ETR Calculation"
                          summary={!result.isSubjectToETR ? "Not Subject to ETR" : `Top-Up Tax: ${formatCurrency(result.topUpTax)} | Actual ETR: ${formatPercentage(result.actualETR)}`}
                        />
                        <PDFReportDownload 
                          result={{
                            grossIncome: result.profitsForETR,
                            totalTax: result.topUpTax,
                            effectiveRate: result.actualETR,
                            breakdown: [
                              { bracket: "Profits for ETR", amount: result.profitsForETR },
                              { bracket: `Actual ETR (${formatPercentage(result.actualETR)})`, amount: result.actualETR * result.profitsForETR },
                              { bracket: "Top-Up Tax Due", amount: result.topUpTax },
                            ],
                          }} 
                          calculatorType="etr" 
                          calculatorTitle="Effective Tax Rate (ETR)"
                        />
                      </div>
                    </div>

                    {!result.isSubjectToETR ? (
                      <div className="bg-muted/50 rounded-lg p-4">
                        <p className="font-semibold text-success-500">✓ Not Subject to ETR</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          Your company does not meet the threshold for ETR (turnover &lt; ₦20bn and not an MNE
                          constituent)
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Profits for ETR</p>
                            <p className="text-2xl font-bold"><FormattedCurrency amount={result.profitsForETR} /></p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Actual ETR</p>
                            <p className="text-2xl font-bold">{formatPercentage(result.actualETR)}</p>
                          </div>
                        </div>

                        <div className="bg-muted/50 rounded-lg p-4">
                          <p className="text-sm text-muted-foreground">Minimum ETR Required</p>
                          <p className="text-xl font-bold">{formatPercentage(result.minimumETR)}</p>
                        </div>

                        <div
                          className={`rounded-lg p-4 ${
                            result.topUpTax > 0 ? "bg-warning-500/10 border border-warning-500/20" : "bg-success-500/10"
                          }`}
                        >
                          <p className="text-sm font-semibold">
                            {result.topUpTax > 0 ? "Top-Up Tax Due" : "No Top-Up Required"}
                          </p>
                          <p className="text-3xl font-bold mt-1"><FormattedCurrency amount={result.topUpTax} /></p>
                        </div>

                        <div className="space-y-2 text-sm">
                          <p className="font-semibold">Why this number:</p>
                          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                            <li>
                              Profits for ETR = PBT - 5% × (Depreciation + Personnel) = <FormattedCurrency amount={result.profitsForETR} />
                            </li>
                            <li>Your actual ETR is {formatPercentage(result.actualETR)}</li>
                            {result.topUpTax > 0 ? (
                              <li>Since actual ETR &lt; 15%, top-up = 15% × Profits - Covered Tax Paid</li>
                            ) : (
                              <li>Your actual ETR meets or exceeds the 15% minimum, so no top-up is required</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    )}
                  </Card>

                  {result.isSubjectToETR && (
                    <Card className="card-elevated p-6">
                      <h3 className="text-lg font-bold mb-4">ETR Comparison</h3>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />
                          <Legend />
                          <Bar dataKey="value" fill="hsl(var(--primary))" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Card>
                  )}

                  {/* Tax Comparison Toggle */}
                  {result.isSubjectToETR && (() => {
                    const oldETR = calculateOldETR();
                    const comparisonData = {
                      oldTax: oldETR.topUpTax,
                      newTax: result.topUpTax,
                      oldRate: oldETR.minimumETR,
                      newRate: result.minimumETR,
                      oldLabel: "Pre-NTA (No ETR)",
                      newLabel: "NTA 2025 ETR",
                    };
                    return (
                      <TaxComparisonToggle
                        comparisonData={comparisonData}
                        formatCurrency={formatCurrency}
                        showComparison={showComparison}
                        onToggle={setShowComparison}
                        toggleLabel="Compare with Pre-NTA Rules"
                        keyChanges={[
                          "ETR is a NEW requirement under NTA 2025",
                          "15% minimum effective tax rate for large companies",
                          "Applies to turnover ≥₦20bn or MNE constituents",
                          "Substance exclusions for depreciation and personnel",
                        ]}
                      />
                    );
                  })()}
                </>
              )}

              {!result && (
                <Card className="card-elevated p-6">
                  <p className="text-center text-muted-foreground">Enter your details to see ETR calculation</p>
                </Card>
              )}

              {/* Filing Help CTA */}
              {result && (
                <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 mt-8">
                  <div className="text-center space-y-4">
                    <h3 className="text-2xl font-bold">Need Help Filing? 📄</h3>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                      Our partner tax firms can complete your ETR filing with NRS in 24-48 hours.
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

export default ETRCalculator;
