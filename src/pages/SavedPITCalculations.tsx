import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle2, User, Upload, TrendingUp, Calendar, CalendarDays, Save } from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { TaxComparisonToggle, calculateOldPITA } from "@/components/TaxComparisonToggle";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormattedCurrency } from "@/components/FormattedCurrency";
import { PDFReportDownload } from "@/components/PDFReportDownload";
import { ShareResults } from "@/components/ShareResults";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

// Comprehensive schema covering all NTA 2025 deductions
const detailedPITSchema = z.object({
  // Income Sources (Step 1)
  employmentIncome: z.number().min(0),
  businessIncome: z.number().min(0),
  rentalIncome: z.number().min(0),
  dividendIncome: z.number().min(0),
  interestIncome: z.number().min(0),
  otherIncome: z.number().min(0),
  
  // Allowances (Step 2)
  housingAllowance: z.number().min(0),
  transportAllowance: z.number().min(0),
  mealAllowance: z.number().min(0),
  utilityAllowance: z.number().min(0),
  leaveAllowance: z.number().min(0),
  furnitureAllowance: z.number().min(0),
  otherAllowances: z.number().min(0),
  
  // Reliefs & Deductions (Step 3)
  annualRentPaid: z.number().min(0),
  pensionContributions: z.number().min(0),
  nhisContributions: z.number().min(0),
  lifeInsurancePremiums: z.number().min(0),
  mortgageInterest: z.number().min(0),
  nationalHousingFund: z.number().min(0),
  
  // Additional Info (Step 4)
  isMinimumWageEarner: z.boolean(),
  numberOfDependents: z.number().min(0),
  hasDisability: z.boolean(),
  isMilitaryOrSecurity: z.boolean(), // Armed Forces, Police, Customs, Immigration, etc.
  isNigerianDiplomat: z.boolean(), // Nigerian diplomats serving abroad
});

type DetailedPITFormData = z.infer<typeof detailedPITSchema>;

const SavedPITCalculationsContent = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [result, setResult] = useState<any>(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<DetailedPITFormData | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [viewMode, setViewMode] = useState<"annual" | "monthly">("annual");
  const [savedCalculationId, setSavedCalculationId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const calculationId = searchParams.get("id");
  const isShareMode = searchParams.get("share") === "true";
  
  const form = useForm<DetailedPITFormData>({
    resolver: zodResolver(detailedPITSchema),
    defaultValues: {
      employmentIncome: 0,
      businessIncome: 0,
      rentalIncome: 0,
      dividendIncome: 0,
      interestIncome: 0,
      otherIncome: 0,
      housingAllowance: 0,
      transportAllowance: 0,
      mealAllowance: 0,
      utilityAllowance: 0,
      leaveAllowance: 0,
      furnitureAllowance: 0,
      otherAllowances: 0,
      annualRentPaid: 0,
      pensionContributions: 0,
      nhisContributions: 0,
      lifeInsurancePremiums: 0,
      mortgageInterest: 0,
      nationalHousingFund: 0,
      isMinimumWageEarner: false,
      numberOfDependents: 0,
      hasDisability: false,
      isMilitaryOrSecurity: false,
      isNigerianDiplomat: false,
    },
  });

  // Watch income fields to auto-calculate statutory deductions
  const employmentIncome = form.watch("employmentIncome");
  const housingAllowance = form.watch("housingAllowance");
  const transportAllowance = form.watch("transportAllowance");
  const currentPension = form.watch("pensionContributions");
  const currentNHIS = form.watch("nhisContributions");
  const currentNHF = form.watch("nationalHousingFund");

  // Auto-calculate statutory deductions based on legal percentages
  // Pension: 8% of basic + housing + transport (employee contribution)
  // NHIS: 1.75% of basic salary (employee contribution under NTA)
  // NHF: 2.5% of basic salary
  useEffect(() => {
    if (!employmentIncome || employmentIncome <= 0) return;
    
    const pensionableIncome = (employmentIncome || 0) + (housingAllowance || 0) + (transportAllowance || 0);
    const autoPension = Math.round(pensionableIncome * 0.08); // 8% employee contribution
    const autoNHIS = Math.round((employmentIncome || 0) * 0.0175); // 1.75% of basic
    const autoNHF = Math.round((employmentIncome || 0) * 0.025); // 2.5% of basic
    
    // Auto-update if:
    // 1. Current value is 0 (empty), OR
    // 2. Current value is significantly different from calculated value (likely a mistake/typo)
    // Update if the values differ by more than 5% to catch obvious errors
    const updateThreshold = 0.05; // 5% threshold
    
    if (autoPension > 0) {
      const pensionValue = currentPension || 0;
      const difference = Math.abs(pensionValue - autoPension);
      const shouldUpdate = pensionValue === 0 || difference > autoPension * updateThreshold;
      
      if (shouldUpdate) {
        form.setValue("pensionContributions", autoPension, { shouldValidate: false });
      }
    }
    
    if (autoNHIS > 0) {
      const nhisValue = currentNHIS || 0;
      const difference = Math.abs(nhisValue - autoNHIS);
      const shouldUpdate = nhisValue === 0 || difference > autoNHIS * updateThreshold;
      
      if (shouldUpdate) {
        form.setValue("nhisContributions", autoNHIS, { shouldValidate: false });
      }
    }
    
    if (autoNHF > 0) {
      const nhfValue = currentNHF || 0;
      const difference = Math.abs(nhfValue - autoNHF);
      const shouldUpdate = nhfValue === 0 || difference > autoNHF * updateThreshold;
      
      if (shouldUpdate) {
        form.setValue("nationalHousingFund", autoNHF, { shouldValidate: false });
      }
    }
  }, [employmentIncome, housingAllowance, transportAllowance, currentPension, currentNHIS, currentNHF, form]);

  // Load existing calculation if in view mode (with id)
  useEffect(() => {
    const loadExistingCalculation = async () => {
      try {
        let calc: any = null;
        let calcId: string | null = null;
        const isViewMode = calculationId; // View mode: has id

        // First, try to get calculation ID from URL parameter
        if ((isViewMode || isShareMode) && calculationId && isAuthenticated) {
          calcId = calculationId;
          const response = await api.getTaxCalculation(calculationId);
          calc = response.calculation;
        }

        if (calc && calc.calculationType === "PIT") {
          // Set result if available (for view mode - has id)
          if (calc.resultData && isViewMode) {
            setResult(calc.resultData);
            setCurrentStep(4); // Jump to results step
          }
          
          if (calc.id) {
            setSavedCalculationId(calc.id);
          }
          
          if (isViewMode) {
            toast.success("Calculation results loaded");
          }
        }
      } catch (error) {
        console.error("Failed to load calculation:", error);
        toast.error("Failed to load calculation");
      }
    };
    
    if (calculationId && isAuthenticated) {
      loadExistingCalculation();
    }
  }, [calculationId, isAuthenticated]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/dashboard")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Results View - only show results */}
          {result ? (
            <div className="space-y-6 fade-in">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-display mb-2">
                    Your Tax Calculation Results
                  </h1>
                  <p className="text-lg text-muted-foreground">
                    Comprehensive analysis under Nigeria Tax Act 2025
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <ShareResults 
                    title="My Detailed PIT Calculation"
                    summary={result.isExempt ? "Exempt from PIT" : `Total Tax: ${formatCurrency(result.totalTax)} | Effective Rate: ${result.effectiveRate.toFixed(2)}%`}
                  />
                  <PDFReportDownload 
                    result={{
                      grossIncome: result.grossIncome,
                      totalTax: result.totalTax,
                      effectiveRate: result.effectiveRate / 100,
                      chargeableIncome: result.chargeableIncome,
                      isExempt: result.isExempt,
                      breakdown: result.taxBands || [],
                    }} 
                    calculatorType="detailed-pit" 
                    calculatorTitle="Detailed Personal Income Tax (PIT)"
                  />
                  <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "annual" | "monthly")}>
                    <TabsList className="grid grid-cols-2 w-[220px]">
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
              </div>

              {/* Period indicator */}
              <div className="p-3 bg-muted/50 rounded-lg text-center border">
                <span className="font-medium">
                  {viewMode === "annual" ? "📅 Viewing Annual Figures" : "📆 Viewing Monthly Figures (Annual ÷ 12)"}
                </span>
              </div>

              {/* Summary Card */}
              <Card className="card-elevated p-8">
                {result.isExempt ? (
                  <div className="text-center py-8">
                    <CheckCircle2 className="h-16 w-16 text-accent mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">You Are Tax Exempt!</h2>
                    <p className="text-muted-foreground max-w-lg mx-auto">
                      {result.exemptionReason || "Your income is below the taxable threshold (₦800,000) or you qualify for an exemption under NTA 2025."}
                    </p>
                    {result.grossIncome > 0 && (
                      <p className="text-sm text-muted-foreground mt-4">
                        Gross Income: <FormattedCurrency amount={result.grossIncome} /> — Tax Payable: ₦0
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="text-center p-6 bg-secondary/10 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-2">
                          {viewMode === "annual" ? "Annual Gross Income" : "Monthly Gross Income"}
                        </p>
                        <p className="text-2xl font-bold">
                          <FormattedCurrency amount={viewMode === "annual" ? result.grossIncome : result.grossIncome / 12} />
                        </p>
                      </div>
                      <div className="text-center p-6 bg-accent/10 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-2">
                          {viewMode === "annual" ? "Total Deductions" : "Monthly Deductions"}
                        </p>
                        <p className="text-2xl font-bold text-accent">
                          <FormattedCurrency amount={viewMode === "annual" ? result.totalDeductions : result.totalDeductions / 12} />
                        </p>
                      </div>
                      <div className="text-center p-6 bg-primary/10 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-2">
                          {viewMode === "annual" ? "Annual Tax Payable" : "Monthly Tax Payable"}
                        </p>
                        <p className="text-2xl font-bold text-primary">
                          <FormattedCurrency amount={viewMode === "annual" ? result.totalTax : result.totalTax / 12} />
                        </p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Effective Tax Rate</p>
                        <p className="text-3xl font-bold">{result.effectiveRate.toFixed(2)}%</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg bg-accent/5">
                        <p className="text-sm text-muted-foreground mb-1">
                          {viewMode === "annual" ? "Annual Take-Home (Est.)" : "Monthly Take-Home (Est.)"}
                        </p>
                        <p className="text-3xl font-bold text-accent">
                          <FormattedCurrency amount={viewMode === "annual" ? (result.grossIncome - result.totalTax) : (result.grossIncome - result.totalTax) / 12} />
                        </p>
                      </div>
                    </div>

                    {/* Monthly breakdown summary for quick reference */}
                    {viewMode === "monthly" && (
                      <Card className="p-4 bg-muted/30 border">
                        <h4 className="font-semibold mb-3">Monthly Payslip Summary</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Gross Salary</span>
                            <p className="font-bold"><FormattedCurrency amount={result.grossIncome / 12} /></p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">PAYE Tax</span>
                            <p className="font-bold text-primary"><FormattedCurrency amount={result.totalTax / 12} /></p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Pension (8%)</span>
                            <p className="font-bold"><FormattedCurrency amount={(result.breakdown?.deductions?.pensionRelief || 0) / 12} /></p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">NHIS (1.75%)</span>
                            <p className="font-bold"><FormattedCurrency amount={(result.breakdown?.deductions?.nhisRelief || 0) / 12} /></p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">NHF (2.5%)</span>
                            <p className="font-bold"><FormattedCurrency amount={(result.breakdown?.deductions?.nhfRelief || 0) / 12} /></p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Net Pay</span>
                            <p className="font-bold text-accent"><FormattedCurrency amount={(result.grossIncome - result.totalTax - (result.breakdown?.deductions?.pensionRelief || 0) - (result.breakdown?.deductions?.nhisRelief || 0) - (result.breakdown?.deductions?.nhfRelief || 0)) / 12} /></p>
                          </div>
                        </div>
                      </Card>
                    )}

                    {/* Salary Breakdown Chart */}
                    {(() => {
                      const tax = result.totalTax;
                      const pension = result.breakdown?.deductions?.pensionRelief || 0;
                      const nhis = result.breakdown?.deductions?.nhisRelief || 0;
                      const nhf = result.breakdown?.deductions?.nhfRelief || 0;
                      const netPay = result.grossIncome - tax - pension - nhis - nhf;
                      
                      const salaryBreakdownData = [
                        { name: "Net Pay", value: netPay, color: "hsl(var(--accent))" },
                        { name: "PAYE Tax", value: tax, color: "hsl(var(--primary))" },
                        { name: "Pension", value: pension, color: "hsl(var(--chart-3))" },
                        { name: "NHIS", value: nhis, color: "hsl(var(--chart-4))" },
                        { name: "NHF", value: nhf, color: "hsl(var(--chart-5))" },
                      ].filter(item => item.value > 0);

                      const formatCurrencyValue = (value: number) => {
                        return new Intl.NumberFormat('en-NG', {
                          style: 'currency',
                          currency: 'NGN',
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0,
                        }).format(viewMode === "annual" ? value : value / 12);
                      };

                      return (
                        <Card className="p-6 border">
                          <h4 className="font-semibold mb-4">
                            Salary Breakdown ({viewMode === "annual" ? "Annual" : "Monthly"})
                          </h4>
                          <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={salaryBreakdownData}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={60}
                                  outerRadius={100}
                                  paddingAngle={2}
                                  dataKey="value"
                                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                                  labelLine={true}
                                >
                                  {salaryBreakdownData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))}
                                </Pie>
                                <Tooltip
                                  formatter={(value: number) => formatCurrencyValue(value)}
                                  contentStyle={{
                                    backgroundColor: 'hsl(var(--background))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '8px',
                                  }}
                                />
                                <Legend />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                            {salaryBreakdownData.map((item) => (
                              <div key={item.name} className="flex items-center gap-2">
                                <div 
                                  className="w-3 h-3 rounded-full" 
                                  style={{ backgroundColor: item.color }}
                                />
                                <div>
                                  <p className="text-muted-foreground text-xs">{item.name}</p>
                                  <p className="font-semibold text-xs">{formatCurrencyValue(item.value)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </Card>
                      );
                    })()}
                  </div>
                )}
              </Card>

              {/* Detailed Breakdown */}
              {!result.isExempt && (
                <>
                  <Card className="card-elevated p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold">Income Breakdown</h3>
                      <span className="text-sm text-muted-foreground">{viewMode === "annual" ? "Annual" : "Monthly"}</span>
                    </div>
                    <div className="space-y-3">
                      {result.breakdown.incomes.employmentIncome > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Employment Income</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.incomes.employmentIncome : result.breakdown.incomes.employmentIncome / 12} />
                          </span>
                        </div>
                      )}
                      {result.breakdown.incomes.businessIncome > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Business Income</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.incomes.businessIncome : result.breakdown.incomes.businessIncome / 12} />
                          </span>
                        </div>
                      )}
                      {result.breakdown.incomes.totalAllowances > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Allowances</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.incomes.totalAllowances : result.breakdown.incomes.totalAllowances / 12} />
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between pt-3 border-t font-bold">
                        <span>Total Gross Income</span>
                        <span>
                          <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.incomes.totalGrossIncome : result.breakdown.incomes.totalGrossIncome / 12} />
                        </span>
                      </div>
                    </div>
                  </Card>

                  <Card className="card-elevated p-6">
                    <h3 className="text-xl font-bold mb-4">Deductions & Reliefs</h3>
                    <div className="space-y-3">
                      {/* NTA 2025: CRA abolished - showing specific reliefs only */}
                      {result.breakdown.deductions.rentRelief > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Rent Relief (20%, max ₦500k)</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.deductions.rentRelief : result.breakdown.deductions.rentRelief / 12} />
                          </span>
                        </div>
                      )}
                      
                      {result.breakdown.deductions.pensionRelief > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Pension Contributions</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.deductions.pensionRelief : result.breakdown.deductions.pensionRelief / 12} />
                          </span>
                        </div>
                      )}
                      
                      {result.breakdown.deductions.nhisRelief > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">NHIS (National Health Insurance)</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.deductions.nhisRelief : result.breakdown.deductions.nhisRelief / 12} />
                          </span>
                        </div>
                      )}
                      
                      {result.breakdown.deductions.nhfRelief > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">NHF (National Housing Fund)</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.deductions.nhfRelief : result.breakdown.deductions.nhfRelief / 12} />
                          </span>
                        </div>
                      )}
                      
                      {result.breakdown.deductions.lifeInsuranceRelief > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Life Insurance Premiums</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.deductions.lifeInsuranceRelief : result.breakdown.deductions.lifeInsuranceRelief / 12} />
                          </span>
                        </div>
                      )}
                      
                      {result.breakdown.deductions.mortgageRelief > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Mortgage Interest</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.deductions.mortgageRelief : result.breakdown.deductions.mortgageRelief / 12} />
                          </span>
                        </div>
                      )}
                      
                      {result.breakdown.deductions.disabilityRelief > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Disability Relief</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.deductions.disabilityRelief : result.breakdown.deductions.disabilityRelief / 12} />
                          </span>
                        </div>
                      )}
                      
                      {result.breakdown.deductions.dependentRelief > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Dependent Relief</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.deductions.dependentRelief : result.breakdown.deductions.dependentRelief / 12} />
                          </span>
                        </div>
                      )}
                      
                      <div className="flex justify-between pt-3 border-t font-bold text-accent">
                        <span>Total Deductions</span>
                        <span>
                          <FormattedCurrency amount={viewMode === "annual" ? result.breakdown.deductions.totalDeductions : result.breakdown.deductions.totalDeductions / 12} />
                        </span>
                      </div>
                    </div>
                  </Card>

                  <Card className="card-elevated p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold">Tax Computation by Band</h3>
                      <span className="text-sm text-muted-foreground">{viewMode === "annual" ? "Annual" : "Monthly"}</span>
                    </div>
                    <div className="space-y-3">
                      {result.breakdown.taxBreakdown.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between">
                          <span className="text-muted-foreground">{item.bracket}</span>
                          <span className="font-semibold">
                            <FormattedCurrency amount={viewMode === "annual" ? item.amount : item.amount / 12} />
                          </span>
                        </div>
                      ))}
                      <div className="flex justify-between pt-3 border-t font-bold text-primary">
                        <span>{viewMode === "annual" ? "Total Tax Payable (Annual)" : "Total Tax Payable (Monthly)"}</span>
                        <span>
                          <FormattedCurrency amount={viewMode === "annual" ? result.totalTax : result.totalTax / 12} />
                        </span>
                      </div>
                    </div>
                  </Card>

                  {/* Tax Comparison Toggle */}
                  {result.grossIncome > 0 && (() => {
                    const oldResult = calculateOldPITA(result.grossIncome, result.breakdown?.deductions?.totalDeductions || 0);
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
                            new: result.breakdown.taxBreakdown.map((item: any) => ({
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
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading calculation...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SavedPITCalculations = () => {
  return (
    <AuthGuard featureName="Saved PIT Calculations">
      <SavedPITCalculationsContent />
    </AuthGuard>
  );
};

export default SavedPITCalculations;

