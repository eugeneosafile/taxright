import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Receipt, Upload, CheckCircle2, ArrowRight, Plus, Trash2, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculateVAT, formatCurrency, type VATLine } from "@/utils/taxCalculations";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import logo from "@/assets/logo.png";

const DetailedVATCalculator = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [result, setResult] = useState<any>(null);

  const [outputLines, setOutputLines] = useState<VATLine[]>([
    { description: "", amountExVAT: 0, isOutput: true, relatesToTaxableSupplies: true, isZeroRatedOutput: false }
  ]);

  const [inputLines, setInputLines] = useState<VATLine[]>([
    { description: "", amountExVAT: 0, isOutput: false, relatesToTaxableSupplies: true, isZeroRatedOutput: false }
  ]);

  const addOutputLine = () => {
    setOutputLines([...outputLines, { description: "", amountExVAT: 0, isOutput: true, relatesToTaxableSupplies: true, isZeroRatedOutput: false }]);
  };

  const addInputLine = () => {
    setInputLines([...inputLines, { description: "", amountExVAT: 0, isOutput: false, relatesToTaxableSupplies: true, isZeroRatedOutput: false }]);
  };

  const updateOutputLine = (index: number, updates: Partial<VATLine>) => {
    const newLines = [...outputLines];
    newLines[index] = { ...newLines[index], ...updates };
    setOutputLines(newLines);
  };

  const updateInputLine = (index: number, updates: Partial<VATLine>) => {
    const newLines = [...inputLines];
    newLines[index] = { ...newLines[index], ...updates };
    setInputLines(newLines);
  };

  const removeOutputLine = (index: number) => {
    if (outputLines.length > 1) {
      setOutputLines(outputLines.filter((_, i) => i !== index));
    }
  };

  const removeInputLine = (index: number) => {
    if (inputLines.length > 1) {
      setInputLines(inputLines.filter((_, i) => i !== index));
    }
  };

  const handleCalculate = () => {
    setShowUploadDialog(true);
  };

  const calculateWithoutUpload = () => {
    const allLines = [...outputLines, ...inputLines];
    const calculatedResult = calculateVAT({ lines: allLines });
    setResult(calculatedResult);
    setShowUploadDialog(false);
    setStep(4);
  };

  const handleUploadForAccuracy = () => {
    // TODO: Implement file upload and save to history
    // const uploadHistory = JSON.parse(localStorage.getItem("taxright_upload_history") || "[]");
    // const newUpload = { fileName: file.name, uploadDate: new Date().toLocaleDateString(), fileType: "VAT Records" };
    // localStorage.setItem("taxright_upload_history", JSON.stringify([...uploadHistory, newUpload]));
    
    toast.info("Transaction records upload coming soon!");
    calculateWithoutUpload();
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <img src={logo} alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")}>Dashboard</Button>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {step < 4 && (
            <>
              <div className="text-center mb-8">
                <Receipt className="h-16 w-16 mx-auto mb-4 text-primary" />
                <h1 className="text-4xl font-display font-bold mb-2">VAT Calculator</h1>
                <p className="text-muted-foreground">Calculate 7.5% VAT under 2026 Tax Act</p>
              </div>

              <div className="flex justify-center mb-8">
                <div className="flex items-center gap-2">
                  {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${s <= step ? 'bg-primary text-white' : 'bg-muted'}`}>
                        {s < step ? <CheckCircle2 className="h-5 w-5" /> : s}
                      </div>
                      {s < 3 && <div className={`w-16 h-1 ${s < step ? 'bg-primary' : 'bg-muted'}`} />}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Output VAT (Sales)</h2>
                <Button onClick={addOutputLine} size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Line
                </Button>
              </div>

              <div className="space-y-4 mb-6">
                {outputLines.map((line, index) => (
                  <div key={index} className="p-4 bg-muted/50 rounded-lg space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 space-y-3">
                        <div>
                          <Label className="text-sm">Description</Label>
                          <Input
                            placeholder="e.g., Product sales"
                            value={line.description}
                            onChange={(e) => updateOutputLine(index, { description: e.target.value })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Amount (ex VAT) ₦</Label>
                          <Input
                            type="number"
                            placeholder="e.g., 100000"
                            value={line.amountExVAT || ''}
                            onChange={(e) => updateOutputLine(index, { amountExVAT: parseFloat(e.target.value) || 0 })}
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={line.isZeroRatedOutput}
                            onCheckedChange={(checked) => updateOutputLine(index, { isZeroRatedOutput: checked })}
                          />
                          <Label className="text-sm">Zero-rated supply (0%)</Label>
                        </div>
                      </div>
                      {outputLines.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeOutputLine(index)}
                          className="ml-2"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <Button onClick={() => setStep(2)} className="w-full btn-hero">
                Continue to Input VAT <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Card>
          )}

          {step === 2 && (
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Input VAT (Purchases)</h2>
                <Button onClick={addInputLine} size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Line
                </Button>
              </div>

              <div className="space-y-4 mb-6">
                {inputLines.map((line, index) => (
                  <div key={index} className="p-4 bg-muted/50 rounded-lg space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 space-y-3">
                        <div>
                          <Label className="text-sm">Description</Label>
                          <Input
                            placeholder="e.g., Inventory purchases"
                            value={line.description}
                            onChange={(e) => updateInputLine(index, { description: e.target.value })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Amount (ex VAT) ₦</Label>
                          <Input
                            type="number"
                            placeholder="e.g., 50000"
                            value={line.amountExVAT || ''}
                            onChange={(e) => updateInputLine(index, { amountExVAT: parseFloat(e.target.value) || 0 })}
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={line.relatesToTaxableSupplies}
                            onCheckedChange={(checked) => updateInputLine(index, { relatesToTaxableSupplies: checked })}
                          />
                          <Label className="text-sm">Relates to taxable supplies (recoverable)</Label>
                        </div>
                      </div>
                      {inputLines.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeInputLine(index)}
                          className="ml-2"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={() => setStep(3)} className="flex-1 btn-hero">
                  Review <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </Card>
          )}

          {step === 3 && (
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">Review & Calculate</h2>
              
              <div className="space-y-6 mb-6">
                <div>
                  <h3 className="font-semibold mb-2">Output VAT (Sales)</h3>
                  <div className="space-y-2">
                    {outputLines.map((line, i) => (
                      <div key={i} className="flex justify-between p-2 bg-green-50 rounded text-sm">
                        <span>{line.description || `Output ${i + 1}`}</span>
                        <span className="font-medium">{formatCurrency(line.amountExVAT)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Input VAT (Purchases)</h3>
                  <div className="space-y-2">
                    {inputLines.map((line, i) => (
                      <div key={i} className="flex justify-between p-2 bg-blue-50 rounded text-sm">
                        <span>{line.description || `Input ${i + 1}`}</span>
                        <span className="font-medium">{formatCurrency(line.amountExVAT)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleCalculate} className="flex-1 btn-hero">
                  Calculate VAT
                </Button>
              </div>
            </Card>
          )}

          {step === 4 && result && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <CheckCircle2 className="h-20 w-20 mx-auto mb-4 text-green-500" />
                <h1 className="text-4xl font-display font-bold mb-2">Your VAT Calculation</h1>
                <p className="text-muted-foreground">Based on 2026 Nigeria Tax Act</p>
              </div>

              <Card className="p-8 card-elevated">
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground mb-2">Net VAT Position</p>
                  <p className={`text-5xl font-bold ${result.netVATPayable >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatCurrency(Math.abs(result.netVATPayable))}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    {result.netVATPayable >= 0 ? 'Payable to FIRS' : 'Refundable from FIRS'}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between p-4 bg-green-50 rounded-lg">
                    <span>Output VAT Collected (7.5%)</span>
                    <span className="font-semibold">{formatCurrency(result.totalOutputVAT)}</span>
                  </div>
                  <div className="flex justify-between p-4 bg-blue-50 rounded-lg">
                    <span>Input VAT Paid (7.5%)</span>
                    <span className="font-semibold">{formatCurrency(result.totalInputVAT)}</span>
                  </div>
                  <div className="flex justify-between p-4 bg-orange-50 rounded-lg">
                    <span>Non-Recoverable Input VAT</span>
                    <span className="font-semibold">{formatCurrency(result.nonRecoverableInputVAT)}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
                <h3 className="font-bold text-lg mb-2">Let Us Handle Your VAT Filing</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Monthly VAT returns made easy. We ensure accurate filing and timely submissions.
                </p>
                <Button className="w-full btn-hero">
                  Get Filing Assistance
                </Button>
              </Card>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Start Over
                </Button>
                <Button variant="outline" onClick={() => navigate("/dashboard")} className="flex-1">
                  Dashboard
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-secondary" />
              Upload Transaction Records for Accuracy?
            </DialogTitle>
            <DialogDescription className="space-y-3 pt-2">
              <p className="text-base">
                Upload your sales and purchase records, invoices, or accounting software export for precise VAT calculation.
              </p>
              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="text-sm font-medium mb-2">✓ Optional — but recommended</p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Auto-categorizes transactions</li>
                  <li>• Identifies zero-rated supplies</li>
                  <li>• Validates input VAT recovery</li>
                </ul>
              </div>
              <p className="text-sm text-muted-foreground italic">
                No upload? No problem. We'll calculate based on what you've entered.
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
              Upload for Accuracy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DetailedVATCalculator;
