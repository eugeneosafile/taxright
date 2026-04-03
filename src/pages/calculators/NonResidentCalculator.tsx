import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, Globe, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculateNonResident, formatCurrency, type NonResidentResult } from "@/utils/taxCalculations";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TaxComparisonToggle, calculateOldNonResident } from "@/components/TaxComparisonToggle";
import { FormattedCurrency } from "@/components/FormattedCurrency";
import { PDFReportDownload } from "@/components/PDFReportDownload";
import { ShareResults } from "@/components/ShareResults";

const nonResidentSchema = z.object({
  totalIncomeFromNG: z.number().min(0, "Income must be positive"),
  profitsDetermined: z.number().optional(),
  ebitMargin: z.number().min(0).max(1).optional(),
  whtDue: z.number().min(0),
  whtLiable: z.boolean(),
});

type NonResidentFormData = z.infer<typeof nonResidentSchema>;

const NonResidentCalculator = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState<NonResidentResult | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<NonResidentFormData>({
    resolver: zodResolver(nonResidentSchema),
    defaultValues: {
      totalIncomeFromNG: 0,
      profitsDetermined: undefined,
      ebitMargin: 0.15,
      whtDue: 0,
      whtLiable: false,
    },
  });

  const whtLiable = watch("whtLiable");
  const profitsDetermined = watch("profitsDetermined");

  const onSubmit = (data: NonResidentFormData) => {
    const calculated = calculateNonResident({
      totalIncomeFromNG: data.totalIncomeFromNG,
      profitsDetermined: data.profitsDetermined,
      ebitMargin: data.ebitMargin,
      whtDue: data.whtDue,
      whtLiable: data.whtLiable,
    });
    setResult(calculated);
  };

  const chartData = result
    ? [
        { name: "Base CIT (30%)", value: result.baseTax },
        { name: "Min by WHT", value: result.minByWHT },
        { name: "Min by 4%", value: result.minBy4Percent },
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
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                <Globe className="h-6 w-6 text-blue-500" />
              </div>
              <h1 className="text-4xl font-display font-bold">Non-Resident Tax Calculator</h1>
            </div>
            <p className="text-muted-foreground">
              Calculate PE/SEP taxation for foreign companies with Nigerian income (WHT and 4% backstops)
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form */}
            <Card className="card-elevated p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="totalIncomeFromNG">Total Income from Nigeria (₦)</Label>
                  <Input
                    id="totalIncomeFromNG"
                    type="number"
                    {...register("totalIncomeFromNG", { valueAsNumber: true })}
                    placeholder="1000000000"
                  />
                  {errors.totalIncomeFromNG && (
                    <p className="text-sm text-destructive mt-1">{errors.totalIncomeFromNG.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    Gross revenue/receipts from Nigerian operations
                  </p>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Profit Determination</h3>
                  <div>
                    <Label htmlFor="profitsDetermined">Profits (if determinable) (₦)</Label>
                    <Input
                      id="profitsDetermined"
                      type="number"
                      {...register("profitsDetermined", { valueAsNumber: true })}
                      placeholder="Leave empty if not determinable"
                    />
                    {errors.profitsDetermined && (
                      <p className="text-sm text-destructive mt-1">{errors.profitsDetermined.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      If left empty, EBIT margin method will be used
                    </p>
                  </div>

                  {!profitsDetermined && (
                    <div className="mt-4">
                      <Label htmlFor="ebitMargin">EBIT Margin (fallback)</Label>
                      <Input
                        id="ebitMargin"
                        type="number"
                        step="0.01"
                        {...register("ebitMargin", { valueAsNumber: true })}
                        placeholder="0.15"
                      />
                      {errors.ebitMargin && (
                        <p className="text-sm text-destructive mt-1">{errors.ebitMargin.message}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">Default: 15% (0.15)</p>
                    </div>
                  )}
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Withholding Tax</h3>
                  <div className="flex items-center space-x-2 mb-3">
                    <Checkbox
                      id="whtLiable"
                      checked={whtLiable}
                      onCheckedChange={(checked) => setValue("whtLiable", checked as boolean)}
                    />
                    <Label htmlFor="whtLiable" className="cursor-pointer">
                      Subject to Withholding Tax
                    </Label>
                  </div>

                  {whtLiable && (
                    <div>
                      <Label htmlFor="whtDue">WHT Due (₦)</Label>
                      <Input
                        id="whtDue"
                        type="number"
                        {...register("whtDue", { valueAsNumber: true })}
                        placeholder="30000000"
                      />
                      {errors.whtDue && <p className="text-sm text-destructive mt-1">{errors.whtDue.message}</p>}
                      <p className="text-xs text-muted-foreground mt-1">WHT acts as a minimum tax floor</p>
                    </div>
                  )}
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
                          title="My Non-Resident Tax Calculation"
                          summary={`Tax Payable: ${formatCurrency(result.taxPayable)} | Profits: ${formatCurrency(result.profits)}`}
                        />
                        <PDFReportDownload 
                          result={{
                            grossIncome: result.profits,
                            totalTax: result.taxPayable,
                            effectiveRate: 0.3,
                            breakdown: [
                              { bracket: "Base CIT (30%)", amount: result.baseTax },
                              { bracket: "Min by WHT", amount: result.minByWHT },
                              { bracket: "Min by 4% Rule", amount: result.minBy4Percent },
                            ],
                          }} 
                          calculatorType="nonresident" 
                          calculatorTitle="Non-Resident Tax"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Determined Profits</p>
                          <p className="text-2xl font-bold"><FormattedCurrency amount={result.profits} /></p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Base CIT (30%)</p>
                          <p className="text-2xl font-bold"><FormattedCurrency amount={result.baseTax} /></p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-muted/50 rounded-lg p-3">
                          <p className="text-xs text-muted-foreground">Min by WHT</p>
                          <p className="text-lg font-bold"><FormattedCurrency amount={result.minByWHT} /></p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3">
                          <p className="text-xs text-muted-foreground">Min by 4% Rule</p>
                          <p className="text-lg font-bold"><FormattedCurrency amount={result.minBy4Percent} /></p>
                        </div>
                      </div>

                      <div className="bg-primary/10 rounded-lg p-4 border border-primary/20">
                        <p className="text-sm font-semibold">Tax Payable</p>
                        <p className="text-3xl font-bold mt-1"><FormattedCurrency amount={result.taxPayable} /></p>
                        <p className="text-xs text-muted-foreground mt-2">
                          = max(Base CIT, WHT minimum, 4% minimum)
                        </p>
                      </div>

                      <div className="space-y-2 text-sm">
                        <p className="font-semibold">Why this number:</p>
                        <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                          <li>
                            {profitsDetermined !== undefined
                              ? "Profits explicitly determined"
                              : "Profits estimated using EBIT margin"}
                          </li>
                          <li>Base CIT = 30% × Profits = <FormattedCurrency amount={result.baseTax} /></li>
                          <li>
                            {whtLiable
                              ? <>WHT minimum: <FormattedCurrency amount={result.minByWHT} /></>
                              : <>4% minimum: <FormattedCurrency amount={result.minBy4Percent} /></>}
                          </li>
                          <li>Tax payable is the highest of all three amounts</li>
                        </ul>
                      </div>
                    </div>
                  </Card>

                  <Card className="card-elevated p-6">
                    <h3 className="text-lg font-bold mb-4">Tax Backstops Comparison</h3>
                    <ResponsiveContainer width="100%" height={250}>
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

                  {/* Tax Comparison Toggle */}
                  {(() => {
                    const totalIncome = watch("totalIncomeFromNG") || 0;
                    const whtDue = watch("whtDue") || 0;
                    const oldNR = calculateOldNonResident(totalIncome, result.profits, whtDue);
                    const comparisonData = {
                      oldTax: oldNR.taxPayable,
                      newTax: result.taxPayable,
                      oldRate: result.profits > 0 ? (oldNR.taxPayable / result.profits) * 100 : 0,
                      newRate: result.profits > 0 ? (result.taxPayable / result.profits) * 100 : 0,
                      oldLabel: "Pre-NTA Rules",
                      newLabel: "NTA 2025",
                    };
                    return (
                      <TaxComparisonToggle
                        comparisonData={comparisonData}
                        formatCurrency={formatCurrency}
                        showComparison={showComparison}
                        onToggle={setShowComparison}
                        toggleLabel="Compare with Old Non-Resident Rules"
                        keyChanges={[
                          "New 4% minimum tax backstop on gross income",
                          "Significant Economic Presence (SEP) rules expanded",
                          "EBIT margin fallback for profit determination",
                          "WHT remains as minimum floor",
                        ]}
                      />
                    );
                  })()}
                </>
              )}

              {!result && (
                <Card className="card-elevated p-6">
                  <p className="text-center text-muted-foreground">Enter income details to calculate tax liability</p>
                </Card>
              )}

              {/* Filing Help CTA */}
              {result && (
                <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 mt-8">
                  <div className="text-center space-y-4">
                    <h3 className="text-2xl font-bold">Need Help Filing? 📄</h3>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                      Our partner tax firms can complete your non-resident tax filing with NRS in 24-48 hours.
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

export default NonResidentCalculator;
