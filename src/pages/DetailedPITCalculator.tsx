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

const DetailedPITCalculatorContent = () => {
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
  const isEditMode = searchParams.get("edit") === "true";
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
  // Only auto-calculate when the field is empty (0) - allows users to manually edit values
  useEffect(() => {
    if (!employmentIncome || employmentIncome <= 0) return;
    
    const pensionableIncome = (employmentIncome || 0) + (housingAllowance || 0) + (transportAllowance || 0);
    const autoPension = Math.round(pensionableIncome * 0.08); // 8% employee contribution
    const autoNHIS = Math.round((employmentIncome || 0) * 0.0175); // 1.75% of basic
    const autoNHF = Math.round((employmentIncome || 0) * 0.025); // 2.5% of basic
    
    // Only auto-update if current value is 0 (empty) - don't overwrite user's manual input
    if (autoPension > 0 && (currentPension === 0 || !currentPension)) {
      form.setValue("pensionContributions", autoPension, { shouldValidate: false });
    }
    
    if (autoNHIS > 0 && (currentNHIS === 0 || !currentNHIS)) {
      form.setValue("nhisContributions", autoNHIS, { shouldValidate: false });
    }
    
    if (autoNHF > 0 && (currentNHF === 0 || !currentNHF)) {
      form.setValue("nationalHousingFund", autoNHF, { shouldValidate: false });
    }
  }, [employmentIncome, housingAllowance, transportAllowance, form]);

  // Load existing calculation if in edit mode or view mode (with id)
  useEffect(() => {
    const loadExistingCalculation = async () => {
      try {
        let calc: any = null;
        let calcId: string | null = null;
        const isViewMode = !isEditMode && calculationId; // View mode: has id but not edit=true (or share mode)

        // First, try to get calculation ID from URL parameter
        if ((isEditMode || isViewMode || isShareMode) && calculationId && isAuthenticated) {
          calcId = calculationId;
          const response = await api.getTaxCalculation(calculationId);
          calc = response.calculation;
        }
        // Fallback: Check localStorage for edit data (from Profile page navigation)
        else if (isEditMode && isAuthenticated) {
          try {
            const storedEditData = localStorage.getItem("taxright_edit_calculation");
            if (storedEditData) {
              const editData = JSON.parse(storedEditData);
              if (editData.id && editData.calculationType === "PIT") {
                calcId = editData.id;
                // Try to fetch fresh data from API
                try {
                  const response = await api.getTaxCalculation(editData.id);
                  calc = response.calculation;
                } catch (apiError) {
                  // If API fails, use stored data
                  console.warn("Failed to fetch from API, using stored data:", apiError);
                  calc = editData;
                }
                // Clear localStorage after use
                localStorage.removeItem("taxright_edit_calculation");
              }
            }
          } catch (localStorageError) {
            console.error("Error reading localStorage:", localStorageError);
          }
        }

        if (calc && calc.calculationType === "PIT") {
          // Populate form with existing input data (only in edit mode)
          if (isEditMode && calc.inputData) {
            console.log("Loading calculation data for edit:", calc.inputData);
            
            // Map all input data fields to form fields
            const inputData = calc.inputData;
            
            // Income Sources
            if (inputData.employmentIncome !== undefined) form.setValue("employmentIncome", inputData.employmentIncome || 0);
            if (inputData.businessIncome !== undefined) form.setValue("businessIncome", inputData.businessIncome || 0);
            if (inputData.rentalIncome !== undefined) form.setValue("rentalIncome", inputData.rentalIncome || 0);
            if (inputData.dividendIncome !== undefined) form.setValue("dividendIncome", inputData.dividendIncome || 0);
            if (inputData.interestIncome !== undefined) form.setValue("interestIncome", inputData.interestIncome || 0);
            if (inputData.otherIncome !== undefined) form.setValue("otherIncome", inputData.otherIncome || 0);
            
            // Allowances
            if (inputData.housingAllowance !== undefined) form.setValue("housingAllowance", inputData.housingAllowance || 0);
            if (inputData.transportAllowance !== undefined) form.setValue("transportAllowance", inputData.transportAllowance || 0);
            if (inputData.mealAllowance !== undefined) form.setValue("mealAllowance", inputData.mealAllowance || 0);
            if (inputData.utilityAllowance !== undefined) form.setValue("utilityAllowance", inputData.utilityAllowance || 0);
            if (inputData.leaveAllowance !== undefined) form.setValue("leaveAllowance", inputData.leaveAllowance || 0);
            if (inputData.furnitureAllowance !== undefined) form.setValue("furnitureAllowance", inputData.furnitureAllowance || 0);
            if (inputData.otherAllowances !== undefined) form.setValue("otherAllowances", inputData.otherAllowances || 0);
            
            // Reliefs & Deductions
            if (inputData.annualRentPaid !== undefined) form.setValue("annualRentPaid", inputData.annualRentPaid || 0);
            if (inputData.pensionContributions !== undefined) form.setValue("pensionContributions", inputData.pensionContributions || 0);
            if (inputData.nhisContributions !== undefined) form.setValue("nhisContributions", inputData.nhisContributions || 0);
            if (inputData.lifeInsurancePremiums !== undefined) form.setValue("lifeInsurancePremiums", inputData.lifeInsurancePremiums || 0);
            if (inputData.mortgageInterest !== undefined) form.setValue("mortgageInterest", inputData.mortgageInterest || 0);
            if (inputData.nationalHousingFund !== undefined) form.setValue("nationalHousingFund", inputData.nationalHousingFund || 0);
            
            // Additional Info
            if (inputData.isMinimumWageEarner !== undefined) form.setValue("isMinimumWageEarner", inputData.isMinimumWageEarner || false);
            if (inputData.numberOfDependents !== undefined) form.setValue("numberOfDependents", inputData.numberOfDependents || 0);
            if (inputData.hasDisability !== undefined) form.setValue("hasDisability", inputData.hasDisability || false);
            if (inputData.isMilitaryOrSecurity !== undefined) form.setValue("isMilitaryOrSecurity", inputData.isMilitaryOrSecurity || false);
            if (inputData.isNigerianDiplomat !== undefined) form.setValue("isNigerianDiplomat", inputData.isNigerianDiplomat || false);
            
            // Reset result so user can recalculate (only in edit mode)
            if (isEditMode) {
              setResult(null);
              setCurrentStep(1); // Start at step 1 to review/edit data
            }
          }
          
          // Set result if available (for view mode - has id but not edit)
          if (calc.resultData && isViewMode) {
            setResult(calc.resultData);
            setCurrentStep(4); // Jump to results step
          }
          
          if (calc.id) {
            setSavedCalculationId(calc.id);
          }
          
          if (isViewMode) {
            toast.success("Calculation results loaded");
          } else {
            toast.success("Calculation loaded successfully. Review and update your figures, then recalculate.");
          }
        }
      } catch (error) {
        console.error("Failed to load calculation:", error);
        toast.error("Failed to load calculation");
      }
    };
    
    if ((isEditMode || calculationId) && isAuthenticated) {
      loadExistingCalculation();
    }
  }, [isEditMode, calculationId, isAuthenticated, form]);

  const calculateComprehensivePIT = (data: DetailedPITFormData) => {
    // Helper function to format currency (full numbers, no 'k' abbreviation)
    const formatCurrencyFull = (amount: number) => {
      return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    };

    // Total Gross Income
    const grossIncome = 
      data.employmentIncome +
      data.businessIncome +
      data.rentalIncome +
      data.dividendIncome +
      data.interestIncome +
      data.otherIncome;

    // Total Allowances (taxable)
    const totalAllowances =
      data.housingAllowance +
      data.transportAllowance +
      data.mealAllowance +
      data.utilityAllowance +
      data.leaveAllowance +
      data.furnitureAllowance +
      data.otherAllowances;

    const totalGrossIncome = grossIncome + totalAllowances;

    // Check exemptions: minimum wage, military/security personnel, diplomats
    // NTA 2025 exempts: Armed Forces, Police, Customs, Immigration, Prison Service, etc.
    if (data.isMinimumWageEarner || totalGrossIncome <= 800000) {
      return {
        grossIncome: totalGrossIncome,
        totalDeductions: 0,
        chargeableIncome: 0,
        totalTax: 0,
        effectiveRate: 0,
        isExempt: true,
        exemptionReason: data.isMinimumWageEarner 
          ? "Minimum wage earner exemption under NTA 2025"
          : "Income below ₦800,000 threshold",
        breakdown: {
          incomes: { grossIncome, totalAllowances, totalGrossIncome },
          deductions: {},
          reliefs: {},
        },
      };
    }

    // Military/Security Personnel exemption (NTA 2025 Schedule 3)
    if (data.isMilitaryOrSecurity) {
      return {
        grossIncome: totalGrossIncome,
        totalDeductions: 0,
        chargeableIncome: 0,
        totalTax: 0,
        effectiveRate: 0,
        isExempt: true,
        exemptionReason: "Military/Security personnel exemption under NTA 2025 (Armed Forces, Police, Customs, Immigration, Prison Service, Civil Defence, NDLEA, DSS, NIA)",
        breakdown: {
          incomes: { grossIncome, totalAllowances, totalGrossIncome },
          deductions: {},
          reliefs: {},
        },
      };
    }

    // Nigerian diplomats serving abroad exemption
    if (data.isNigerianDiplomat) {
      return {
        grossIncome: totalGrossIncome,
        totalDeductions: 0,
        chargeableIncome: 0,
        totalTax: 0,
        effectiveRate: 0,
        isExempt: true,
        exemptionReason: "Nigerian diplomat serving abroad exemption under NTA 2025",
        breakdown: {
          incomes: { grossIncome, totalAllowances, totalGrossIncome },
          deductions: {},
          reliefs: {},
        },
      };
    }

    // NTA 2025: CRA is abolished - now using specific itemized reliefs only

    // Rent Relief - 20% of annual rent paid, max ₦500,000
    const rentRelief = Math.min(data.annualRentPaid * 0.2, 500000);

    // Pension relief - actual contributions (up to 10% of annual basic + housing + transport)
    const pensionableIncome = data.employmentIncome + data.housingAllowance + data.transportAllowance;
    const maxPensionRelief = pensionableIncome * 0.1;
    const pensionRelief = Math.min(data.pensionContributions, maxPensionRelief);

    // NHIS relief - actual contributions
    const nhisRelief = data.nhisContributions;

    // Life insurance relief - premiums paid
    const lifeInsuranceRelief = data.lifeInsurancePremiums;

    // Mortgage interest relief
    const mortgageRelief = data.mortgageInterest;

    // National Housing Fund relief
    const nhfRelief = data.nationalHousingFund;

    // Additional relief for disability (if applicable)
    const disabilityRelief = data.hasDisability ? 50000 : 0;

    // Dependent relief (₦20,000 per dependent, max 4 dependents)
    const dependentRelief = Math.min(data.numberOfDependents, 4) * 20000;

    // Total deductions (NTA 2025: No CRA - only specific reliefs)
    const totalDeductions =
      rentRelief +
      pensionRelief +
      nhisRelief +
      lifeInsuranceRelief +
      mortgageRelief +
      nhfRelief +
      disabilityRelief +
      dependentRelief;

    // Chargeable income
    const chargeableIncome = Math.max(0, totalGrossIncome - totalDeductions);

    // Calculate tax using PIT bands
    const PIT_BANDS = [
      { min: 0, max: 800000, rate: 0 },
      { min: 800000, max: 3000000, rate: 15 },
      { min: 3000000, max: 12000000, rate: 18 },
      { min: 12000000, max: 25000000, rate: 21 },
      { min: 25000000, max: 50000000, rate: 23 },
      { min: 50000000, max: Infinity, rate: 25 },
    ];

    let totalTax = 0;
    const taxBreakdown: { bracket: string; amount: number }[] = [];

    for (let i = 0; i < PIT_BANDS.length; i++) {
      const band = PIT_BANDS[i];
      if (chargeableIncome <= band.min) break;

      const taxableInBand = Math.min(chargeableIncome, band.max) - band.min;
      if (taxableInBand > 0) {
        const taxForBand = (taxableInBand * band.rate) / 100;
        totalTax += taxForBand;

        // Include all bands (including 0% band) in the breakdown
        // Format bracket text with full currency values (no 'k' abbreviation)
        let bracketText = "";
        if (band.min === 0) {
          bracketText = `₦0 – ${formatCurrencyFull(band.max)}`;
        } else if (band.max === Infinity) {
          bracketText = `Over ${formatCurrencyFull(band.min)}`;
        } else {
          bracketText = `${formatCurrencyFull(band.min)} – ${formatCurrencyFull(band.max)}`;
        }
        bracketText += ` (${band.rate}%)`;
        
        taxBreakdown.push({
          bracket: bracketText,
          amount: taxForBand,
        });
      }
    }

    return {
      grossIncome: totalGrossIncome,
      totalDeductions,
      chargeableIncome,
      totalTax,
      effectiveRate: (totalTax / totalGrossIncome) * 100,
      isExempt: false,
      breakdown: {
        incomes: {
          employmentIncome: data.employmentIncome,
          businessIncome: data.businessIncome,
          rentalIncome: data.rentalIncome,
          dividendIncome: data.dividendIncome,
          interestIncome: data.interestIncome,
          otherIncome: data.otherIncome,
          totalAllowances,
          totalGrossIncome,
        },
        deductions: {
          rentRelief,
          pensionRelief,
          nhisRelief,
          lifeInsuranceRelief,
          mortgageRelief,
          nhfRelief,
          disabilityRelief,
          dependentRelief,
          totalDeductions,
        },
        taxBreakdown,
      },
    };
  };

  const handleFormSubmit = (data: DetailedPITFormData) => {
    // Store form data
    setPendingFormData(data);
    
    // In edit mode, directly calculate without showing upload dialog
    if (isEditMode) {
      const calculatedResult = calculateComprehensivePIT(data);
      setResult(calculatedResult);
      setCurrentStep(4); // Navigate to results step
      
      // Save to localStorage for dashboard
      localStorage.setItem("taxright_detailed_pit_result", JSON.stringify({
        ...calculatedResult,
        calculatedAt: new Date().toISOString(),
        formData: data,
      }));
      
      // Keep calculation ID for updating
      if (calculationId) {
        setSavedCalculationId(calculationId);
      }
      
      toast.success("Tax recalculated successfully!");
    } else {
      // In normal mode, show upload dialog
      setShowUploadDialog(true);
    }
  };

  const calculateWithoutUpload = () => {
    if (!pendingFormData) return;
    
    const calculatedResult = calculateComprehensivePIT(pendingFormData);
    setResult(calculatedResult);
    
    // Save to localStorage for dashboard
    localStorage.setItem("taxright_detailed_pit_result", JSON.stringify({
      ...calculatedResult,
      calculatedAt: new Date().toISOString(),
      formData: pendingFormData,
    }));
    
    // If in edit mode and we have a calculation ID, keep it for updating
    if (isEditMode && calculationId) {
      setSavedCalculationId(calculationId);
    }
    
    setShowUploadDialog(false);
    toast.success("Tax calculation completed successfully!");
  };

  const handleSaveCalculation = async () => {
    if (!result || !pendingFormData) {
      toast.error("Please calculate your tax first before saving");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Please sign in to save your calculation");
      navigate("/signin");
      return;
    }

    setIsSaving(true);
    try {
      const calculationData = {
        calculationType: "PIT",
        inputData: pendingFormData,
        resultData: result,
        notes: `PIT calculation - Annual Tax: ₦${result.totalTax?.toLocaleString() || 0}`,
      };

      if (savedCalculationId) {
        // Update existing calculation
        await api.updateTaxCalculation(savedCalculationId, {
          inputData: calculationData.inputData,
          resultData: calculationData.resultData,
          notes: calculationData.notes,
        });
        toast.success("Calculation updated successfully!");
      } else {
        // Create new calculation
        const response = await api.saveTaxCalculation(calculationData);
        setSavedCalculationId(response.calculation.id);
        toast.success("Calculation saved successfully!");
      }
    } catch (error) {
      console.error("Failed to save calculation:", error);
      toast.error("Failed to save calculation. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadForAccuracy = () => {
    if (!pendingFormData) return;
    
    // Save form data to continue after upload
    localStorage.setItem("taxright_pit_form_draft", JSON.stringify(pendingFormData));
    
    // Navigate to statement analyzer
    navigate("/statement-analyzer");
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const progress = (currentStep / 4) * 100;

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
          <Button variant="outline" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Determine if we should show form or results */}
          {!result ? (
            /* Show form if no result */
            <>
              {/* Progress Header */}
              <div className="mb-8 slide-up">
                <h1 className="text-3xl md:text-4xl font-display mb-4">
                  Detailed PIT Calculator
                </h1>
                <p className="text-lg text-muted-foreground mb-6">
                  Complete questionnaire for accurate tax calculation under NTA 2025
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Step {currentStep} of 4</span>
                    <span>{Math.round(progress)}% Complete</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              </div>

              {/* Form Steps */}
              <Card className="card-elevated p-8">
                <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
                  {/* Step 1: Income Sources */}
                  {currentStep === 1 && (
                    <div className="space-y-6 fade-in">
                      <div className="mb-6">
                        <h2 className="text-2xl font-bold mb-2">Step 1: Income Sources</h2>
                        <p className="text-muted-foreground">
                          Enter all sources of annual income (employment, business, rental, etc.)
                        </p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="employmentIncome">Employment Income (Salary)</Label>
                          <Controller
                            name="employmentIncome"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="employmentIncome"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="businessIncome">Business/Professional Income</Label>
                          <Controller
                            name="businessIncome"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="businessIncome"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="rentalIncome">Rental Income</Label>
                          <Controller
                            name="rentalIncome"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="rentalIncome"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="dividendIncome">Dividend Income</Label>
                          <Controller
                            name="dividendIncome"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="dividendIncome"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="interestIncome">Interest Income</Label>
                          <Controller
                            name="interestIncome"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="interestIncome"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="otherIncome">Other Income</Label>
                          <Controller
                            name="otherIncome"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="otherIncome"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button type="button" onClick={nextStep}>
                          Next Step <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Allowances */}
                  {currentStep === 2 && (
                    <div className="space-y-6 fade-in">
                      <div className="mb-6">
                        <h2 className="text-2xl font-bold mb-2">Step 2: Allowances</h2>
                        <p className="text-muted-foreground">
                          Enter annual allowances received (these are taxable)
                        </p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="housingAllowance">Housing Allowance</Label>
                          <Controller
                            name="housingAllowance"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="housingAllowance"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="transportAllowance">Transport Allowance</Label>
                          <Controller
                            name="transportAllowance"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="transportAllowance"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="mealAllowance">Meal Allowance</Label>
                          <Controller
                            name="mealAllowance"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="mealAllowance"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="utilityAllowance">Utility Allowance</Label>
                          <Controller
                            name="utilityAllowance"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="utilityAllowance"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="leaveAllowance">Leave Allowance</Label>
                          <Controller
                            name="leaveAllowance"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="leaveAllowance"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="furnitureAllowance">Furniture Allowance</Label>
                          <Controller
                            name="furnitureAllowance"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="furnitureAllowance"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="otherAllowances">Other Allowances</Label>
                          <Controller
                            name="otherAllowances"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="otherAllowances"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <Button type="button" variant="outline" onClick={prevStep}>
                          <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                        </Button>
                        <Button type="button" onClick={nextStep}>
                          Next Step <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Reliefs & Deductions */}
                  {currentStep === 3 && (
                    <div className="space-y-6 fade-in">
                      <div className="mb-6">
                        <h2 className="text-2xl font-bold mb-2">Step 3: Reliefs & Deductions</h2>
                        <p className="text-muted-foreground">
                          Enter eligible deductions under NTA 2025
                        </p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="annualRentPaid">Annual Rent Paid</Label>
                          <Controller
                            name="annualRentPaid"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="annualRentPaid"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                          <p className="text-xs text-muted-foreground mt-1">20% relief, max ₦500k</p>
                        </div>
                        <div>
                          <Label htmlFor="pensionContributions">Pension Contributions</Label>
                          <div className="relative">
                            <Controller
                              name="pensionContributions"
                              control={form.control}
                              render={({ field }) => (
                                <NumberInput
                              id="pensionContributions"
                                  value={field.value}
                                  onChange={field.onChange}
                              placeholder="0"
                                />
                              )}
                            />
                            {employmentIncome > 0 && (
                              <p className="text-xs text-primary mt-1">
                                Auto: ₦{((employmentIncome + housingAllowance + transportAllowance) * 0.08).toLocaleString()} (8% of pensionable income)
                              </p>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">Up to 10% relief allowed</p>
                        </div>
                        <div>
                          <Label htmlFor="nhisContributions">NHIS Contributions</Label>
                          <div className="relative">
                            <Controller
                              name="nhisContributions"
                              control={form.control}
                              render={({ field }) => (
                                <NumberInput
                              id="nhisContributions"
                                  value={field.value}
                                  onChange={field.onChange}
                              placeholder="0"
                                />
                              )}
                            />
                            {employmentIncome > 0 && (
                              <p className="text-xs text-primary mt-1">
                                Auto: ₦{(employmentIncome * 0.0175).toLocaleString()} (1.75% of basic)
                              </p>
                            )}
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="lifeInsurancePremiums">Life Insurance Premiums</Label>
                          <Controller
                            name="lifeInsurancePremiums"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="lifeInsurancePremiums"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="mortgageInterest">Mortgage Interest Paid</Label>
                          <Controller
                            name="mortgageInterest"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="mortgageInterest"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                              />
                            )}
                          />
                        </div>
                        <div>
                          <Label htmlFor="nationalHousingFund">National Housing Fund (NHF)</Label>
                          <div className="relative">
                            <Controller
                              name="nationalHousingFund"
                              control={form.control}
                              render={({ field }) => (
                                <NumberInput
                              id="nationalHousingFund"
                                  value={field.value}
                                  onChange={field.onChange}
                              placeholder="0"
                                />
                              )}
                            />
                            {employmentIncome > 0 && (
                              <p className="text-xs text-primary mt-1">
                                Auto: ₦{(employmentIncome * 0.025).toLocaleString()} (2.5% of basic)
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <Button type="button" variant="outline" onClick={prevStep}>
                          <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                        </Button>
                        <Button type="button" onClick={nextStep}>
                          Next Step <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Additional Information */}
                  {currentStep === 4 && (
                    <div className="space-y-6 fade-in">
                      <div className="mb-6">
                        <h2 className="text-2xl font-bold mb-2">Step 4: Additional Information</h2>
                        <p className="text-muted-foreground">
                          Final details for accurate calculation
                        </p>
                      </div>

                      <div className="space-y-6">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <Label htmlFor="isMilitaryOrSecurity">Military/Security Personnel</Label>
                            <p className="text-sm text-muted-foreground">Armed Forces, Police, Customs, Immigration, Prison, Civil Defence, NDLEA, DSS, NIA</p>
                          </div>
                          <Switch
                            id="isMilitaryOrSecurity"
                            {...form.register("isMilitaryOrSecurity")}
                          />
                        </div>

                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <Label htmlFor="isNigerianDiplomat">Nigerian Diplomat Serving Abroad</Label>
                            <p className="text-sm text-muted-foreground">Nigerian diplomats stationed outside Nigeria</p>
                          </div>
                          <Switch
                            id="isNigerianDiplomat"
                            {...form.register("isNigerianDiplomat")}
                          />
                        </div>

                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <Label htmlFor="hasDisability">Have a Disability</Label>
                            <p className="text-sm text-muted-foreground">Eligible for ₦50,000 relief</p>
                          </div>
                          <Switch
                            id="hasDisability"
                            {...form.register("hasDisability")}
                          />
                        </div>

                        <div>
                          <Label htmlFor="numberOfDependents">Number of Dependents</Label>
                          <Controller
                            name="numberOfDependents"
                            control={form.control}
                            render={({ field }) => (
                              <NumberInput
                            id="numberOfDependents"
                                value={field.value}
                                onChange={field.onChange}
                            placeholder="0"
                                allowDecimals={false}
                              />
                            )}
                          />
                          <p className="text-xs text-muted-foreground mt-1">₦20,000 per dependent (max 4)</p>
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <Button type="button" variant="outline" onClick={prevStep}>
                          <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                        </Button>
                        <Button type="submit" className="btn-hero">
                          {isEditMode ? "Recalculate Tax" : "Calculate Tax"} <CheckCircle2 className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </form>
              </Card>
            </>
          ) : (
            /* Results View */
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

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="btn-hero flex-1" onClick={() => navigate("/filing")}>
                  Get Filing Help — Partner with Tax Experts
                </Button>
                {isAuthenticated && (
                  <Button
                    variant="outline"
                    onClick={handleSaveCalculation}
                    disabled={isSaving}
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    {isSaving ? "Saving..." : savedCalculationId ? "Update Calculation" : "Save Calculation"}
                  </Button>
                )}
                <Button variant="outline" onClick={() => {
                  setResult(null);
                  setCurrentStep(1);
                  form.reset();
                  setSavedCalculationId(null);
                }}>
                  Calculate Again
                </Button>
                <Button variant="outline" onClick={() => navigate("/dashboard")}>
                  Back to Dashboard
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Optional Statement Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="sm:max-w-[575px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-secondary" />
              Enhance Accuracy with Bank Statement
            </DialogTitle>
            <DialogDescription className="space-y-3 pt-2">
              <p>
                Your tax calculation is ready! For even more accurate results, you can optionally upload your bank statement (CSV format).
              </p>
              <div className="bg-secondary/10 p-4 rounded-lg space-y-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Analyzes your actual income and expenses</p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Identifies additional deductions you may have missed</p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Provides a more comprehensive tax assessment</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                This is completely optional — you can view your results now or upload for enhanced accuracy.
              </p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-3 w-full">
            <Button
              variant="outline"
              onClick={calculateWithoutUpload}
              className="w-full sm:flex-1"
            >
              Skip — View Results Now
            </Button>
            <Button
              onClick={handleUploadForAccuracy}
              className="btn-hero w-full sm:flex-1"
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload Statement for Accuracy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const DetailedPITCalculator = () => {
  return (
    <AuthGuard featureName="Detailed PIT Calculator">
      <DetailedPITCalculatorContent />
    </AuthGuard>
  );
};

export default DetailedPITCalculator;
