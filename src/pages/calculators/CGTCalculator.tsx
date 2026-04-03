import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, BadgeDollarSign, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculateCGT, formatCurrency, formatPercentage, type CGTResult } from "@/utils/taxCalculations";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { TaxComparisonToggle, calculateOldCGT } from "@/components/TaxComparisonToggle";
import { FormattedCurrency } from "@/components/FormattedCurrency";
import { PDFReportDownload } from "@/components/PDFReportDownload";
import { ShareResults } from "@/components/ShareResults";

const cgtSchema = z.object({
  isCompany: z.boolean(),
  gain: z.number().min(0, "Gain must be positive"),
  assetIsSharesInNigerianCompany: z.boolean(),
  proceeds12m: z.number().min(0).optional(),
  gain12m: z.number().min(0).optional(),
  reinvestedInNigerianCompany: z.boolean(),
  reinvestedPortion: z.number().min(0).optional(),
});

type CGTFormData = z.infer<typeof cgtSchema>;

const CGTCalculator = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState<CGTResult | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<CGTFormData>({
    resolver: zodResolver(cgtSchema),
    defaultValues: {
      isCompany: false,
      gain: 0,
      assetIsSharesInNigerianCompany: false,
      proceeds12m: 0,
      gain12m: 0,
      reinvestedInNigerianCompany: false,
      reinvestedPortion: 0,
    },
  });

  const isCompany = watch("isCompany");
  const assetIsSharesInNigerianCompany = watch("assetIsSharesInNigerianCompany");
  const reinvestedInNigerianCompany = watch("reinvestedInNigerianCompany");

  const onSubmit = (data: CGTFormData) => {
    const calculated = calculateCGT({
      isCompany: data.isCompany,
      gain: data.gain,
      assetIsSharesInNigerianCompany: data.assetIsSharesInNigerianCompany,
      proceeds12m: data.proceeds12m,
      gain12m: data.gain12m,
      reinvestedInNigerianCompany: data.reinvestedInNigerianCompany,
      reinvestedPortion: data.reinvestedPortion,
    });
    setResult(calculated);
  };

  const chartData = result
    ? [
        { name: "CGT Due", value: result.cgtTax },
        { name: "Tax-Free", value: Math.max(0, result.taxableGain - result.cgtTax) },
      ]
    : [];

  const COLORS = ["hsl(var(--primary))", "hsl(var(--success-500))"];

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
              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
                <BadgeDollarSign className="h-6 w-6 text-purple-500" />
              </div>
              <h1 className="text-4xl font-display font-bold">Capital Gains Tax Calculator</h1>
            </div>
            <p className="text-muted-foreground">
              Calculate CGT on asset disposals (30% for companies, 10% for individuals)
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form */}
            <Card className="card-elevated p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isCompany"
                    checked={isCompany}
                    onCheckedChange={(checked) => setValue("isCompany", checked as boolean)}
                  />
                  <Label htmlFor="isCompany" className="cursor-pointer">
                    Taxpayer is a Company (30% rate vs 10% for individuals)
                  </Label>
                </div>

                <div>
                  <Label htmlFor="gain">Capital Gain (₦)</Label>
                  <Input id="gain" type="number" {...register("gain", { valueAsNumber: true })} placeholder="30000000" />
                  {errors.gain && <p className="text-sm text-destructive mt-1">{errors.gain.message}</p>}
                  <p className="text-xs text-muted-foreground mt-1">The realized gain from asset disposal</p>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Share Disposal Exemption</h3>
                  <div className="flex items-center space-x-2 mb-3">
                    <Checkbox
                      id="assetIsSharesInNigerianCompany"
                      checked={assetIsSharesInNigerianCompany}
                      onCheckedChange={(checked) => setValue("assetIsSharesInNigerianCompany", checked as boolean)}
                    />
                    <Label htmlFor="assetIsSharesInNigerianCompany" className="cursor-pointer">
                      Asset is shares in a Nigerian company
                    </Label>
                  </div>

                  {assetIsSharesInNigerianCompany && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="proceeds12m">12-Month Proceeds (₦)</Label>
                        <Input
                          id="proceeds12m"
                          type="number"
                          {...register("proceeds12m", { valueAsNumber: true })}
                          placeholder="120000000"
                        />
                        {errors.proceeds12m && (
                          <p className="text-sm text-destructive mt-1">{errors.proceeds12m.message}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          Exempt if proceeds ≤ ₦150M and gain ≤ ₦10M
                        </p>
                      </div>

                      <div>
                        <Label htmlFor="gain12m">12-Month Gain (₦)</Label>
                        <Input
                          id="gain12m"
                          type="number"
                          {...register("gain12m", { valueAsNumber: true })}
                          placeholder="8000000"
                        />
                        {errors.gain12m && <p className="text-sm text-destructive mt-1">{errors.gain12m.message}</p>}
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Reinvestment Relief</h3>
                  <div className="flex items-center space-x-2 mb-3">
                    <Checkbox
                      id="reinvestedInNigerianCompany"
                      checked={reinvestedInNigerianCompany}
                      onCheckedChange={(checked) => setValue("reinvestedInNigerianCompany", checked as boolean)}
                    />
                    <Label htmlFor="reinvestedInNigerianCompany" className="cursor-pointer">
                      Reinvested in Nigerian company shares
                    </Label>
                  </div>

                  {reinvestedInNigerianCompany && (
                    <div>
                      <Label htmlFor="reinvestedPortion">Reinvested Amount (₦)</Label>
                      <Input
                        id="reinvestedPortion"
                        type="number"
                        {...register("reinvestedPortion", { valueAsNumber: true })}
                        placeholder="10000000"
                      />
                      {errors.reinvestedPortion && (
                        <p className="text-sm text-destructive mt-1">{errors.reinvestedPortion.message}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">Amount reinvested reduces taxable gain</p>
                    </div>
                  )}
                </div>

                <Button type="submit" className="w-full btn-hero">
                  Calculate CGT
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
                          title="My Capital Gains Tax Calculation"
                          summary={result.isExempt ? "Exempt from CGT" : `CGT Payable: ${formatCurrency(result.cgtTax)} | Rate: ${formatPercentage(result.taxRate)}`}
                        />
                        <PDFReportDownload 
                          result={{
                            grossIncome: result.taxableGain,
                            totalTax: result.cgtTax,
                            effectiveRate: result.taxRate,
                            isExempt: result.isExempt,
                            breakdown: [
                              { bracket: "Taxable Gain", amount: result.taxableGain },
                              { bracket: `CGT (${formatPercentage(result.taxRate)})`, amount: result.cgtTax },
                            ],
                          }} 
                          calculatorType="cgt" 
                          calculatorTitle="Capital Gains Tax (CGT)"
                        />
                      </div>
                    </div>

                    {result.isExempt ? (
                      <div className="bg-success-500/10 rounded-lg p-4 border border-success-500/20">
                        <p className="font-semibold text-success-500">✓ Exempt from CGT</p>
                        <p className="text-sm text-muted-foreground mt-2">{result.exemptionReason}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Taxable Gain</p>
                            <p className="text-2xl font-bold"><FormattedCurrency amount={result.taxableGain} /></p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Tax Rate</p>
                            <p className="text-2xl font-bold">{formatPercentage(result.taxRate)}</p>
                          </div>
                        </div>

                        <div className="bg-primary/10 rounded-lg p-4 border border-primary/20">
                          <p className="text-sm font-semibold">CGT Payable</p>
                          <p className="text-3xl font-bold mt-1"><FormattedCurrency amount={result.cgtTax} /></p>
                        </div>

                        <div className="space-y-2 text-sm">
                          <p className="font-semibold">Why this number:</p>
                          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                            <li>Rate: {formatPercentage(result.taxRate)} ({isCompany ? "Company" : "Individual"})</li>
                            <li>Taxable gain: <FormattedCurrency amount={result.taxableGain} /></li>
                            <li>CGT = Taxable gain × Rate</li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </Card>

                  {!result.isExempt && (
                    <Card className="card-elevated p-6">
                      <h3 className="text-lg font-bold mb-4">CGT Breakdown</h3>
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </Card>
                  )}

                  {/* Tax Comparison Toggle */}
                  {!result.isExempt && (() => {
                    const gainValue = watch("gain") || 0;
                    const oldCGT = calculateOldCGT(gainValue, isCompany);
                    const comparisonData = {
                      oldTax: oldCGT.cgtTax,
                      newTax: result.cgtTax,
                      oldRate: oldCGT.taxRate,
                      newRate: result.taxRate,
                      oldLabel: "Old CGT (10% flat)",
                      newLabel: "NTA 2025",
                    };
                    return (
                      <TaxComparisonToggle
                        comparisonData={comparisonData}
                        formatCurrency={formatCurrency}
                        showComparison={showComparison}
                        onToggle={setShowComparison}
                        toggleLabel="Compare with Old CGT Rules"
                        keyChanges={[
                          "Companies now pay 30% (was 10% for all)",
                          "Individuals remain at 10%",
                          "New exemptions for share disposals ≤₦150M proceeds",
                          "Reinvestment relief for Nigerian company shares",
                        ]}
                      />
                    );
                  })()}
                </>
              )}

              {!result && (
                <Card className="card-elevated p-6">
                  <p className="text-center text-muted-foreground">Enter disposal details to calculate CGT</p>
                </Card>
              )}

              {/* Filing Help CTA */}
              {result && (
                <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 mt-8">
                  <div className="text-center space-y-4">
                    <h3 className="text-2xl font-bold">Need Help Filing? 📄</h3>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                      Our partner tax firms can complete your CGT filing with NRS in 24-48 hours.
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

export default CGTCalculator;
