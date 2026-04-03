import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Trash2, FileText, Calendar, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { formatCurrency } from "@/utils/taxCalculations";
import { useAuth } from "@/contexts/AuthContext";
import { AuthGuard } from "@/components/AuthGuard";

const SavedCalculations = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();
  const [calculations, setCalculations] = useState<any[]>([]);
  const [loadingCalculations, setLoadingCalculations] = useState(true);
  const [selectedCalculation, setSelectedCalculation] = useState<any | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      loadCalculations();
      
      // Check if there's a calculation ID in the URL (from Profile page navigation)
      const urlParams = new URLSearchParams(window.location.search);
      const calculationId = urlParams.get('id');
      if (calculationId) {
        handleViewDetails(calculationId);
      }
    }
  }, [isAuthenticated, loading]);

  const loadCalculations = async () => {
    try {
      setLoadingCalculations(true);
      const response = await api.getTaxCalculations();
      setCalculations(response.calculations || []);
    } catch (error) {
      console.error("Failed to load calculations:", error);
      toast.error("Failed to load saved calculations");
    } finally {
      setLoadingCalculations(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this calculation?")) {
      return;
    }

    try {
      await api.deleteTaxCalculation(id);
      toast.success("Calculation deleted");
      loadCalculations();
    } catch (error) {
      toast.error("Failed to delete calculation");
    }
  };

  const handleViewDetails = async (id: string) => {
    try {
      const response = await api.getTaxCalculation(id);
      setSelectedCalculation(response.calculation);
      setShowDetails(true);
    } catch (error) {
      toast.error("Failed to load calculation details");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getCalculationSummary = (calc: any) => {
    const result = calc.resultData || {};
    const type = calc.calculationType || "";

    if (type === "PIT") {
      return {
        title: "Personal Income Tax",
        amount: result.totalTax || result.tax || 0,
        subtitle: `Chargeable Income: ${formatCurrency(result.chargeableIncome || 0)}`,
      };
    } else if (type === "CIT") {
      return {
        title: "Company Income Tax",
        amount: result.totalTax || result.cit || 0,
        subtitle: `Profit: ${formatCurrency(result.profitBeforeTax || result.assessableProfit || 0)}`,
      };
    } else if (type === "VAT") {
      return {
        title: "Value Added Tax",
        amount: result.netVATPayable || result.netVAT || 0,
        subtitle: `Output VAT: ${formatCurrency(result.totalOutputVAT || result.outputVAT || 0)}`,
      };
    }

    return {
      title: type || "Tax Calculation",
      amount: result.totalTax || result.tax || 0,
      subtitle: "View details for more information",
    };
  };

  if (loading || loadingCalculations) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <AuthGuard featureName="Saved Calculations">
      <div className="min-h-screen bg-background">
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
              <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
            </div>
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </Button>
          </div>
        </nav>

        <div className="pt-32 pb-20 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl font-display mb-4">Saved Calculations</h1>
              <p className="text-xl text-muted-foreground">
                View and manage your saved tax calculations
              </p>
            </div>

            {calculations.length === 0 ? (
              <Card className="card-elevated p-12 text-center">
                <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-bold mb-2">No saved calculations</h3>
                <p className="text-muted-foreground mb-6">
                  Your saved tax calculations will appear here
                </p>
                <Button onClick={() => navigate("/calculators")}>
                  Go to Calculators
                </Button>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {calculations.map((calc) => {
                  const summary = getCalculationSummary(calc);
                  return (
                    <Card key={calc.id} className="card-elevated p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-bold mb-1">{summary.title}</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(calc.createdAt)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(calc.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="mb-4">
                        <p className="text-2xl font-bold text-primary mb-1">
                          {formatCurrency(summary.amount)}
                        </p>
                        <p className="text-sm text-muted-foreground">{summary.subtitle}</p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => handleViewDetails(calc.id)}
                        >
                          View Details
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Details Modal */}
        <Dialog open={showDetails} onOpenChange={setShowDetails}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedCalculation?.calculationType || "Calculation"} Details
              </DialogTitle>
              <DialogDescription>
                Created on {selectedCalculation ? formatDate(selectedCalculation.createdAt) : ""}
              </DialogDescription>
            </DialogHeader>

            {selectedCalculation && (
              <div className="space-y-6 mt-4">
                {/* Input Data */}
                <div>
                  <h3 className="text-lg font-bold mb-3">Input Data</h3>
                  <Card className="p-4">
                    <pre className="text-sm whitespace-pre-wrap">
                      {JSON.stringify(selectedCalculation.inputData, null, 2)}
                    </pre>
                  </Card>
                </div>

                {/* Result Data */}
                <div>
                  <h3 className="text-lg font-bold mb-3">Calculation Results</h3>
                  <Card className="p-4">
                    {selectedCalculation.calculationType === "PIT" && (
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Gross Income:</span>
                          <strong>
                            {formatCurrency(
                              selectedCalculation.resultData?.grossIncome ||
                                selectedCalculation.resultData?.totalGrossIncome ||
                                0
                            )}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Deductions:</span>
                          <strong>
                            {formatCurrency(
                              selectedCalculation.resultData?.totalDeductions || 0
                            )}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Chargeable Income:</span>
                          <strong>
                            {formatCurrency(
                              selectedCalculation.resultData?.chargeableIncome || 0
                            )}
                          </strong>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-primary">
                          <span>Total Tax:</span>
                          <span>
                            {formatCurrency(
                              selectedCalculation.resultData?.totalTax ||
                                selectedCalculation.resultData?.tax ||
                                0
                            )}
                          </span>
                        </div>
                        {selectedCalculation.resultData?.effectiveRate && (
                          <div className="flex justify-between">
                            <span>Effective Rate:</span>
                            <strong>
                              {selectedCalculation.resultData.effectiveRate.toFixed(2)}%
                            </strong>
                          </div>
                        )}
                      </div>
                    )}

                    {selectedCalculation.calculationType === "CIT" && (
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Turnover:</span>
                          <strong>
                            {formatCurrency(selectedCalculation.resultData?.turnover || 0)}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Profit Before Tax:</span>
                          <strong>
                            {formatCurrency(
                              selectedCalculation.resultData?.profitBeforeTax ||
                                selectedCalculation.resultData?.assessableProfit ||
                                0
                            )}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>CIT (30%):</span>
                          <strong>
                            {formatCurrency(
                              selectedCalculation.resultData?.cit ||
                                selectedCalculation.resultData?.companyIncomeTax ||
                                0
                            )}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Development Levy (4%):</span>
                          <strong>
                            {formatCurrency(
                              selectedCalculation.resultData?.developmentLevy || 0
                            )}
                          </strong>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-primary">
                          <span>Total Tax:</span>
                          <span>
                            {formatCurrency(
                              selectedCalculation.resultData?.totalTax || 0
                            )}
                          </span>
                        </div>
                      </div>
                    )}

                    {selectedCalculation.calculationType === "VAT" && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold mb-2">Output VAT</h4>
                          <div className="space-y-2">
                            {selectedCalculation.inputData?.outputLines?.map(
                              (line: any, idx: number) => (
                                <div key={idx} className="flex justify-between text-sm">
                                  <span>{line.description || `Line ${idx + 1}`}</span>
                                  <span>
                                    {formatCurrency(
                                      (line.amountExVAT || 0) * 0.075
                                    )}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                          <div className="flex justify-between font-bold mt-2 border-t pt-2">
                            <span>Total Output VAT:</span>
                            <span>
                              {formatCurrency(
                                selectedCalculation.resultData?.totalOutputVAT ||
                                  selectedCalculation.resultData?.outputVAT ||
                                  0
                              )}
                            </span>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-2">Input VAT</h4>
                          <div className="space-y-2">
                            {selectedCalculation.inputData?.inputLines?.map(
                              (line: any, idx: number) => (
                                <div key={idx} className="flex justify-between text-sm">
                                  <span>{line.description || `Line ${idx + 1}`}</span>
                                  <span>
                                    {formatCurrency(
                                      (line.amountExVAT || 0) * 0.075
                                    )}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                          <div className="flex justify-between font-bold mt-2 border-t pt-2">
                            <span>Total Input VAT:</span>
                            <span>
                              {formatCurrency(
                                selectedCalculation.resultData?.totalInputVAT ||
                                  selectedCalculation.resultData?.inputVAT ||
                                  0
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="flex justify-between text-lg font-bold text-primary border-t pt-2">
                          <span>Net VAT Payable:</span>
                          <span>
                            {formatCurrency(
                              selectedCalculation.resultData?.netVATPayable ||
                                selectedCalculation.resultData?.netVAT ||
                                0
                            )}
                          </span>
                        </div>
                      </div>
                    )}

                    {!["PIT", "CIT", "VAT"].includes(
                      selectedCalculation.calculationType || ""
                    ) && (
                      <pre className="text-sm whitespace-pre-wrap">
                        {JSON.stringify(selectedCalculation.resultData, null, 2)}
                      </pre>
                    )}
                  </Card>
                </div>

                {/* Notes */}
                {selectedCalculation.notes && (
                  <div>
                    <h3 className="text-lg font-bold mb-3">Notes</h3>
                    <Card className="p-4">
                      <p className="text-sm">{selectedCalculation.notes}</p>
                    </Card>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AuthGuard>
  );
};

export default SavedCalculations;

