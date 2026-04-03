import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Sparkles, Calculator, Info, Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculateCIT, formatCurrency, formatPercentage, type CITResult } from "@/utils/taxCalculations";
import { formatNumberWithCommas } from "@/utils/numberInput";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { TaxComparisonToggle, calculateOldCIT } from "@/components/TaxComparisonToggle";
import { FormattedCurrency } from "@/components/FormattedCurrency";
import { PDFReportDownload } from "@/components/PDFReportDownload";
import { ShareResults } from "@/components/ShareResults";

const citSchema = z.object({
  turnover: z.number().min(0, "Turnover must be positive"),
  fixedAssets: z.number().min(0, "Fixed assets must be positive"),
  profitBeforeTax: z.number(),
  capitalAllowanceAnnual: z.number().min(0, "Capital allowance must be positive"),
  assessableProfit: z.number().optional(),
});

type CITFormData = z.infer<typeof citSchema>;

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))'];

const CITCalculator = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState<CITResult | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const { control, handleSubmit, formState: { errors }, watch } = useForm<CITFormData>({
    resolver: zodResolver(citSchema),
    defaultValues: {
      turnover: 0,
      fixedAssets: 0,
      profitBeforeTax: 0,
      capitalAllowanceAnnual: 0,
      assessableProfit: 0,
    },
  });

  const profitBeforeTax = watch("profitBeforeTax");

  const onSubmit = (data: CITFormData) => {
    if (!data.turnover || !data.fixedAssets || data.profitBeforeTax === undefined || !data.capitalAllowanceAnnual) return;
    const calculatedResult = calculateCIT({
      turnover: data.turnover,
      fixedAssets: data.fixedAssets,
      profitBeforeTax: data.profitBeforeTax,
      capitalAllowanceAnnual: data.capitalAllowanceAnnual,
      assessableProfit: data.assessableProfit || data.profitBeforeTax,
    });
    setResult(calculatedResult);
  };

  const chartData = result ? [
    { name: 'Corporate Tax', value: result.corporateTax },
    { name: 'Development Levy', value: result.developmentLevy },
  ].filter(item => item.value > 0) : [];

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
            <Building2 className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-4xl md:text-5xl font-display mb-4">
              Company Tax Calculator
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              CIT (30%) + Development Levy (4%) for Nigerian companies
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left: Form */}
            <Card className="card-elevated p-8">
              <h3 className="text-2xl font-bold mb-6">Company Financials</h3>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="turnover">Annual Turnover (₦) *</Label>
                  <Controller
                    name="turnover"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="turnover"
                        placeholder="e.g., 120,000,000"
                        value={field.value}
                        onChange={field.onChange}
                        className="mt-2"
                      />
                    )}
                  />
                  {errors.turnover && (
                    <p className="text-sm text-destructive mt-1">{errors.turnover.message}</p>
                  )}
                  <p className="text-sm text-muted-foreground mt-1">
                    <Info className="h-3 w-3 inline mr-1" />
                    Small companies: ≤ ₦50M turnover & &lt; ₦250M assets are exempt
                  </p>
                </div>

                <div>
                  <Label htmlFor="fixedAssets">Fixed Assets (₦) *</Label>
                  <Controller
                    name="fixedAssets"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="fixedAssets"
                        placeholder="e.g., 400,000,000"
                        value={field.value}
                        onChange={field.onChange}
                        className="mt-2"
                      />
                    )}
                  />
                  {errors.fixedAssets && (
                    <p className="text-sm text-destructive mt-1">{errors.fixedAssets.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="profitBeforeTax">Profit Before Tax (₦) *</Label>
                  <Controller
                    name="profitBeforeTax"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="profitBeforeTax"
                        placeholder="e.g., 50,000,000"
                        value={field.value}
                        onChange={field.onChange}
                        className="mt-2"
                      />
                    )}
                  />
                  {errors.profitBeforeTax && (
                    <p className="text-sm text-destructive mt-1">{errors.profitBeforeTax.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="capitalAllowanceAnnual">Capital Allowance (₦) *</Label>
                  <Controller
                    name="capitalAllowanceAnnual"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="capitalAllowanceAnnual"
                        placeholder="e.g., 10,000,000"
                        value={field.value}
                        onChange={field.onChange}
                        className="mt-2"
                      />
                    )}
                  />
                  {errors.capitalAllowanceAnnual && (
                    <p className="text-sm text-destructive mt-1">{errors.capitalAllowanceAnnual.message}</p>
                  )}
                  <p className="text-sm text-muted-foreground mt-1">
                    <Info className="h-3 w-3 inline mr-1" />
                    Straight-line depreciation allowances
                  </p>
                </div>

                <div>
                  <Label htmlFor="assessableProfit">Assessable Profit (₦)</Label>
                  <Controller
                    name="assessableProfit"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="assessableProfit"
                        placeholder={`Defaults to: ${formatNumberWithCommas(profitBeforeTax || 0)}`}
                        value={field.value || 0}
                        onChange={field.onChange}
                        className="mt-2"
                      />
                    )}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    <Info className="h-3 w-3 inline mr-1" />
                    For Development Levy (4% of assessable profit)
                  </p>
                </div>

                <Button type="submit" size="lg" className="w-full btn-hero h-14">
                  <Calculator className="mr-2 h-5 w-5" />
                  Calculate Company Tax
                </Button>
              </form>
            </Card>

            {/* Right: Results */}
            <div className="space-y-6">
              {result ? (
                <>
                  {result.isSmallCompany && (
                    <Card className="card-elevated p-8 bg-accent/10 border-accent/20">
                      <div className="flex items-start gap-3">
                        <Info className="h-6 w-6 text-accent flex-shrink-0 mt-0.5" />
                        <div>
                          <h3 className="text-xl font-bold mb-2">Small Company Exemption!</h3>
                          <p className="text-muted-foreground">
                            Your company qualifies as a small company (turnover ≤ ₦50M and fixed assets &lt; ₦250M). You're exempt from both CIT and Development Levy.
                          </p>
                        </div>
                      </div>
                    </Card>
                  )}

                  <Card className="card-elevated p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold">Tax Summary</h3>
                      <div className="flex gap-2">
                        <ShareResults 
                          title="My Company Tax Calculation"
                          summary={`Total CIT: ${formatCurrency(result.totalTax)} | Effective Rate: ${formatPercentage(result.effectiveRate)}`}
                        />
                        <PDFReportDownload 
                          result={{
                            grossIncome: result.taxableProfit,
                            totalTax: result.totalTax,
                            effectiveRate: result.effectiveRate,
                            chargeableIncome: result.taxableProfit,
                            breakdown: [
                              { bracket: "Corporate Tax (30%)", amount: result.corporateTax },
                              { bracket: "Development Levy (4%)", amount: result.developmentLevy },
                            ],
                          }} 
                          calculatorType="cit" 
                          calculatorTitle="Company Income Tax (CIT)"
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between py-3 border-b">
                        <span className="text-muted-foreground">Taxable Profit</span>
                        <span className="font-bold"><FormattedCurrency amount={result.taxableProfit} /></span>
                      </div>
                      <div className="flex justify-between py-3 border-b">
                        <span className="text-muted-foreground">Corporate Tax (30%)</span>
                        <span className="font-bold text-primary"><FormattedCurrency amount={result.corporateTax} /></span>
                      </div>
                      <div className="flex justify-between py-3 border-b">
                        <span className="text-muted-foreground">Development Levy (4%)</span>
                        <span className="font-bold text-secondary"><FormattedCurrency amount={result.developmentLevy} /></span>
                      </div>
                      <div className="flex justify-between py-4 bg-primary/5 -mx-8 px-8 rounded-lg">
                        <span className="text-xl font-semibold">Total Tax</span>
                        <span className="text-2xl font-bold text-primary"><FormattedCurrency amount={result.totalTax} /></span>
                      </div>
                      <div className="flex justify-between py-3">
                        <span className="text-muted-foreground">Effective Rate</span>
                        <span className="font-bold">{formatPercentage(result.effectiveRate)}</span>
                      </div>
                    </div>
                  </Card>

                  {chartData.length > 0 && (
                    <Card className="card-elevated p-6">
                      <h4 className="text-xl font-bold mb-4">Tax Composition</h4>
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={(entry) => `${entry.name}: ${formatCurrency(entry.value)}`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => formatCurrency(value as number)} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </Card>
                  )}

                  {/* Tax Comparison Toggle */}
                  {(() => {
                    const oldResult = calculateOldCIT(result.taxableProfit * 1.5 || 50000000, result.taxableProfit);
                    return (
                      <TaxComparisonToggle
                        comparisonData={{
                          oldTax: oldResult.corporateTax,
                          newTax: result.totalTax,
                          oldRate: oldResult.effectiveRate,
                          newRate: result.effectiveRate,
                          oldLabel: "Old CITA",
                          newLabel: "NTA 2025",
                          breakdown: oldResult.breakdown ? {
                            old: oldResult.breakdown,
                            new: [
                              { label: 'Corporate Tax (30%)', value: result.corporateTax },
                              { label: 'Development Levy (4%)', value: result.developmentLevy },
                            ].filter(item => item.value > 0),
                          } : undefined,
                        }}
                        formatCurrency={formatCurrency}
                        showComparison={showComparison}
                        onToggle={setShowComparison}
                      />
                    );
                  })()}
                </>
              ) : (
                <Card className="card-elevated p-12 text-center">
                  <Building2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h4 className="text-lg font-semibold mb-2">Enter Company Details</h4>
                  <p className="text-muted-foreground">
                    Fill in your company's financial information to calculate tax
                  </p>
                </Card>
              )}
            </div>
          </div>

          {/* Info Card */}
          <Card className="card-elevated p-6 mt-8 bg-muted/30">
            <h4 className="font-bold mb-3 flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              How Company Tax Works in 2026
            </h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• Small companies (≤ ₦50M turnover & &lt; ₦250M fixed assets) are <strong>exempt</strong></li>
              <li>• Standard CIT rate: <strong>30%</strong> of taxable profit</li>
              <li>• Taxable profit = Profit Before Tax - Capital Allowance</li>
              <li>• Development Levy: <strong>4%</strong> of assessable profit (for non-small companies)</li>
              <li>• Capital allowances use straight-line depreciation method</li>
            </ul>
          </Card>

          {/* Filing Help CTA */}
          {result && (
            <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 mt-8">
              <div className="text-center space-y-4">
                <h3 className="text-2xl font-bold">Done Calculating? Let Us Handle the Filing 📄</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Our partner tax firms can complete your CIT filing with NRS in 24-48 hours.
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

export default CITCalculator;
