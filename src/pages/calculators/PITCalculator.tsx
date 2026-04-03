import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";

import { Sparkles, Calculator, Info, Calendar, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculatePIT, formatCurrency, formatPercentage, type PITResult } from "@/utils/taxCalculations";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TaxComparisonToggle, calculateOldPITA } from "@/components/TaxComparisonToggle";
import { FormattedCurrency } from "@/components/FormattedCurrency";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PDFReportDownload } from "@/components/PDFReportDownload";
import { ShareResults } from "@/components/ShareResults";
import { toast } from "sonner";

const pitSchema = z.object({
  annualGrossIncome: z.number().min(0, "Income must be positive"),
  annualRentPaid: z.number().min(0, "Rent must be positive").optional(),
  isMinimumWageEarner: z.boolean().optional(),
});

type PITFormData = z.infer<typeof pitSchema>;

const PITCalculator = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState<PITResult | null>(null);
  
  const [showComparison, setShowComparison] = useState(false);
  const [viewMode, setViewMode] = useState<"annual" | "monthly">("annual");

  const { control, handleSubmit, formState: { errors }, setValue } = useForm<PITFormData>({
    resolver: zodResolver(pitSchema),
    defaultValues: {
      annualGrossIncome: 0,
      isMinimumWageEarner: false,
      annualRentPaid: 0,
    },
  });

  // Load edit data from localStorage if available
  useEffect(() => {
    try {
      const storedData = localStorage.getItem("taxright_edit_pit_calculation");
      if (storedData) {
        const editData = JSON.parse(storedData);
        if (editData.editMode && editData.calculationId) {
          // Populate form with edit data
          if (editData.annualGrossIncome) {
            setValue("annualGrossIncome", editData.annualGrossIncome);
          }
          if (editData.annualRentPaid !== undefined) {
            setValue("annualRentPaid", editData.annualRentPaid);
          }
          if (editData.isMinimumWageEarner !== undefined) {
            setValue("isMinimumWageEarner", editData.isMinimumWageEarner);
          }
          // Clear localStorage after use
          localStorage.removeItem("taxright_edit_pit_calculation");
          toast.success("Calculation data loaded. Update your values and recalculate.");
        }
      }
    } catch (error) {
      console.error("Failed to load edit data:", error);
    }
  }, [setValue]);

  const onSubmit = (data: PITFormData) => {
    if (!data.annualGrossIncome) return;
    const calculatedResult = calculatePIT({
      annualGrossIncome: data.annualGrossIncome,
      annualRentPaid: data.annualRentPaid,
    });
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
            <h1 className="text-4xl md:text-5xl font-display mb-4">
              Personal Income Tax Calculator
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Calculate your 2026 personal income tax based on the new Nigeria Tax Act
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left: Form */}
            <Card className="card-elevated p-8">
              <h3 className="text-2xl font-bold mb-6">Your Details</h3>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="annualGrossIncome">Annual Gross Income (₦) *</Label>
                  <Controller
                    name="annualGrossIncome"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="annualGrossIncome"
                        placeholder="e.g., 3,000,000"
                        value={field.value}
                        onChange={field.onChange}
                        className="mt-2"
                      />
                    )}
                  />
                  {errors.annualGrossIncome && (
                    <p className="text-sm text-destructive mt-1">{errors.annualGrossIncome.message}</p>
                  )}
                  <p className="text-sm text-muted-foreground mt-1">
                    <Info className="h-3 w-3 inline mr-1" />
                    Your total income before any deductions
                  </p>
                </div>

                <div>
                  <Label htmlFor="annualRentPaid">Annual Rent Paid (₦)</Label>
                  <Controller
                    name="annualRentPaid"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="annualRentPaid"
                        placeholder="e.g., 1,000,000"
                        value={field.value || 0}
                        onChange={field.onChange}
                        className="mt-2"
                      />
                    )}
                  />
                  {errors.annualRentPaid && (
                    <p className="text-sm text-destructive mt-1">{errors.annualRentPaid.message}</p>
                  )}
                  <p className="text-sm text-muted-foreground mt-1">
                    <Info className="h-3 w-3 inline mr-1" />
                    You may get a relief of up to ₦500,000
                  </p>
                </div>


                <Button type="submit" size="lg" className="w-full btn-hero h-14">
                  <Calculator className="mr-2 h-5 w-5" />
                  Calculate Tax
                </Button>
              </form>
            </Card>

            {/* Right: Results */}
            <div className="space-y-6">
              {result ? (
                <>
                  <Card className="card-elevated p-8">
                    <div className="flex flex-col gap-4 mb-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-bold">Your Tax Summary</h3>
                        <div className="flex gap-2">
                          <ShareResults 
                            title="My PIT Calculation"
                            summary={`Total Tax: ${formatCurrency(result.totalTax)} | Effective Rate: ${formatPercentage(result.effectiveRate)}`}
                          />
                          <PDFReportDownload 
                            result={result} 
                            calculatorType="pit" 
                            calculatorTitle="Personal Income Tax (PIT)"
                          />
                        </div>
                      </div>
                      <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "annual" | "monthly")}>
                        <TabsList className="grid grid-cols-2 w-[200px]">
                          <TabsTrigger value="annual" className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Annual
                          </TabsTrigger>
                          <TabsTrigger value="monthly" className="flex items-center gap-1">
                            <CalendarDays className="h-4 w-4" />
                            Monthly
                          </TabsTrigger>
                        </TabsList>
                      </Tabs>
                    </div>

                    {/* Period indicator */}
                    <div className="mb-4 p-2 bg-muted/50 rounded-lg text-center">
                      <span className="text-sm font-medium">
                        {viewMode === "annual" ? "📅 Annual View" : "📆 Monthly View (÷12)"}
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between py-3 border-b">
                        <span className="text-muted-foreground">Gross Income</span>
                        <span className="font-bold">
                          <FormattedCurrency amount={viewMode === "annual" ? result.grossIncome : result.grossIncome / 12} />
                          {viewMode === "monthly" && <span className="text-xs text-muted-foreground">/mo</span>}
                        </span>
                      </div>
                      <div className="flex justify-between py-3 border-b">
                        <span className="text-muted-foreground">Rent Relief</span>
                        <span className="font-bold text-accent">
                          -<FormattedCurrency amount={viewMode === "annual" ? result.rentRelief : result.rentRelief / 12} />
                          {viewMode === "monthly" && <span className="text-xs text-muted-foreground">/mo</span>}
                        </span>
                      </div>
                      <div className="flex justify-between py-3 border-b">
                        <span className="text-muted-foreground">Chargeable Income</span>
                        <span className="font-bold">
                          <FormattedCurrency amount={viewMode === "annual" ? result.chargeableIncome : result.chargeableIncome / 12} />
                          {viewMode === "monthly" && <span className="text-xs text-muted-foreground">/mo</span>}
                        </span>
                      </div>
                      <div className="flex justify-between py-4 bg-primary/5 -mx-8 px-8 rounded-lg">
                        <span className="text-xl font-semibold">
                          {viewMode === "annual" ? "Total Tax (Year)" : "Tax Per Month"}
                        </span>
                        <span className="text-2xl font-bold text-primary">
                          <FormattedCurrency amount={viewMode === "annual" ? result.totalTax : result.totalTax / 12} />
                          {viewMode === "monthly" && <span className="text-xs text-muted-foreground">/mo</span>}
                        </span>
                      </div>
                      <div className="flex justify-between py-3">
                        <span className="text-muted-foreground">Effective Rate</span>
                        <span className="font-bold">{formatPercentage(result.effectiveRate)}</span>
                      </div>

                      {/* Monthly breakdown insight */}
                      {viewMode === "monthly" && (
                        <div className="mt-4 p-4 bg-muted/30 rounded-lg border">
                          <h4 className="font-semibold mb-2 text-sm">Monthly Deduction Summary</h4>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Monthly Gross</span>
                              <p className="font-bold"><FormattedCurrency amount={result.grossIncome / 12} /></p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Monthly Tax</span>
                              <p className="font-bold text-primary"><FormattedCurrency amount={result.totalTax / 12} /></p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Take-Home (Est.)</span>
                              <p className="font-bold text-accent"><FormattedCurrency amount={(result.grossIncome - result.totalTax) / 12} /></p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Tax as % of Gross</span>
                              <p className="font-bold">{formatPercentage(result.effectiveRate)}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>

                  {result.isExempt && (
                    <Card className="card-elevated p-6 bg-accent/10 border-accent/20">
                      <div className="flex items-start gap-3">
                        <Info className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-bold mb-1">You're Exempt!</h4>
                          <p className="text-sm text-muted-foreground">
                            Your income is below ₦800,000, so you don't owe any personal income tax under the 2026 Act.
                          </p>
                        </div>
                      </div>
                    </Card>
                  )}

                  {result.breakdown.length > 0 && (
                    <Card className="card-elevated p-8">
                      <h4 className="text-xl font-bold mb-4">Tax Breakdown</h4>
                      <div className="space-y-3">
                        {result.breakdown.map((item, index) => (
                          <div key={index} className="flex justify-between py-2 border-b last:border-0">
                            <span className="text-sm text-muted-foreground">{item.bracket}</span>
                            <span className="font-semibold"><FormattedCurrency amount={item.amount} /></span>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}

                  {result.breakdown.length > 0 && (
                    <Card className="card-elevated p-6">
                      <h4 className="text-xl font-bold mb-4">Visual Breakdown</h4>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={result.breakdown}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="bracket" fontSize={10} angle={-45} textAnchor="end" height={80} />
                          <YAxis fontSize={12} />
                          <Tooltip formatter={(value) => formatCurrency(value as number)} />
                          <Bar dataKey="amount" fill="hsl(var(--primary))" />
                        </BarChart>
                      </ResponsiveContainer>
                    </Card>
                  )}

                  {/* Tax Comparison Toggle */}
                  {(() => {
                    const oldResult = calculateOldPITA(result.grossIncome, result.rentRelief);
                    return (
                      <TaxComparisonToggle
                        comparisonData={{
                          oldTax: oldResult.totalTax,
                          newTax: result.totalTax,
                          oldRate: oldResult.effectiveRate,
                          newRate: result.effectiveRate,
                          oldLabel: "Old PITA",
                          newLabel: "NTA 2025",
                          breakdown: {
                            old: oldResult.breakdown,
                            new: result.breakdown.map((item) => ({
                              label: item.bracket,
                              value: item.amount,
                            })),
                          },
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
                  <Calculator className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h4 className="text-lg font-semibold mb-2">Enter Your Details</h4>
                  <p className="text-muted-foreground">
                    Fill in the form to calculate your personal income tax
                  </p>
                </Card>
              )}
            </div>
          </div>

          {/* Why This Number */}
          <Card className="card-elevated p-6 mt-8 bg-muted/30">
            <h4 className="font-bold mb-3 flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              How PIT Works in 2026
            </h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• First ₦800,000 of income is tax-free (0% rate)</li>
              <li>• Next ₦2.2M taxed at 15%</li>
              <li>• Income from ₦3M to ₦12M taxed at 18%</li>
              <li>• Rent relief: 20% of rent paid (max ₦500,000)</li>
              <li>• Minimum wage earners are fully exempt</li>
            </ul>
          </Card>

          {/* Filing Help CTA - Only show when result is calculated */}
          {result && (
            <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 mt-8">
              <div className="text-center space-y-4">
                <h3 className="text-2xl font-bold">Done Calculating? Let Us Handle the Filing 📄</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Our partner tax firms can complete your filing with NRS in 24-48 hours. Get expert support from ICAN/CITN certified professionals.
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

export default PITCalculator;
