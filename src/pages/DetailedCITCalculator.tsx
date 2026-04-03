import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Building2, Upload, CheckCircle2, ArrowRight, FileText, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { calculateCIT, formatCurrency, formatPercentage } from "@/utils/taxCalculations";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

const DetailedCITCalculator = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    turnover: 0,
    fixedAssets: 0,
    profitBeforeTax: 0,
    capitalAllowanceAnnual: 0,
    assessableProfit: 0,
  });

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCalculate = () => {
    setShowUploadDialog(true);
  };

  const calculateWithoutUpload = () => {
    const calculatedResult = calculateCIT(formData);
    setResult(calculatedResult);
    setShowUploadDialog(false);
    setStep(4);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setUploadedFiles(prev => [...prev, ...filesArray]);
      toast.success(`${filesArray.length} file(s) added`);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUploadForAccuracy = () => {
    if (uploadedFiles.length > 0) {
      // Save upload history
      const uploadHistory = JSON.parse(localStorage.getItem("taxright_upload_history") || "[]");
      const newUploads = uploadedFiles.map(file => ({
        fileName: file.name,
        uploadDate: new Date().toLocaleDateString(),
        fileType: "CIT Document"
      }));
      localStorage.setItem("taxright_upload_history", JSON.stringify([...uploadHistory, ...newUploads]));
      
      toast.success(`${uploadedFiles.length} document(s) uploaded successfully!`);
    }
    calculateWithoutUpload();
  };

  const isSmallCompany = formData.turnover < 100000000 && formData.fixedAssets < 250000000;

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
        <div className="container mx-auto max-w-3xl">
          {step < 4 && (
            <>
              <div className="text-center mb-8">
                <Building2 className="h-16 w-16 mx-auto mb-4 text-primary" />
                <h1 className="text-4xl font-display font-bold mb-2">Company Income Tax Calculator</h1>
                <p className="text-muted-foreground">30% CIT + 4% Development Levy under 2026 Tax Act</p>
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
              <h2 className="text-2xl font-bold mb-6">Company Profile</h2>
              <div className="space-y-6">
                <div>
                  <Label htmlFor="turnover">Annual Turnover (₦) *</Label>
                  <NumberInput
                    id="turnover"
                    placeholder="e.g., 120,000,000"
                    value={formData.turnover}
                    onChange={(value) => updateField('turnover', value)}
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-1">Total revenue for the tax year</p>
                </div>

                <div>
                  <Label htmlFor="fixedAssets">Fixed Assets Value (₦) *</Label>
                  <NumberInput
                    id="fixedAssets"
                    placeholder="e.g., 30,000,000"
                    value={formData.fixedAssets}
                    onChange={(value) => updateField('fixedAssets', value)}
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-1">Property, equipment, and long-term assets</p>
                </div>

                {isSmallCompany && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800 font-medium">✓ You qualify as a Small Company</p>
                    <p className="text-xs text-green-600 mt-1">Turnover &lt; ₦100M and Fixed Assets &lt; ₦250M</p>
                  </div>
                )}

                <Button onClick={() => setStep(2)} className="w-full btn-hero">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </Card>
          )}

          {step === 2 && (
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">Financial Details</h2>
              <div className="space-y-6">
                <div>
                  <Label htmlFor="profitBeforeTax">Profit Before Tax (₦) *</Label>
                  <NumberInput
                    id="profitBeforeTax"
                    placeholder="e.g., 25,000,000"
                    value={formData.profitBeforeTax}
                    onChange={(value) => updateField('profitBeforeTax', value)}
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-1">Net profit before tax deductions</p>
                </div>

                <div>
                  <Label htmlFor="capitalAllowance">Capital Allowance (Annual) (₦)</Label>
                  <NumberInput
                    id="capitalAllowance"
                    placeholder="e.g., 2,000,000"
                    value={formData.capitalAllowanceAnnual}
                    onChange={(value) => updateField('capitalAllowanceAnnual', value)}
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-1">Tax depreciation on qualifying assets</p>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                    Back
                  </Button>
                  <Button onClick={() => setStep(3)} className="flex-1 btn-hero">
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {step === 3 && (
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">Review & Calculate</h2>
              <div className="space-y-4 mb-6">
                <div className="flex justify-between p-3 bg-muted rounded">
                  <span className="text-muted-foreground">Annual Turnover</span>
                  <span className="font-semibold">{formatCurrency(formData.turnover)}</span>
                </div>
                <div className="flex justify-between p-3 bg-muted rounded">
                  <span className="text-muted-foreground">Fixed Assets</span>
                  <span className="font-semibold">{formatCurrency(formData.fixedAssets)}</span>
                </div>
                <div className="flex justify-between p-3 bg-muted rounded">
                  <span className="text-muted-foreground">Profit Before Tax</span>
                  <span className="font-semibold">{formatCurrency(formData.profitBeforeTax)}</span>
                </div>
                <div className="flex justify-between p-3 bg-muted rounded">
                  <span className="text-muted-foreground">Capital Allowance</span>
                  <span className="font-semibold">{formatCurrency(formData.capitalAllowanceAnnual)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleCalculate} className="flex-1 btn-hero">
                  Calculate Tax
                </Button>
              </div>
            </Card>
          )}

          {step === 4 && result && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <CheckCircle2 className="h-20 w-20 mx-auto mb-4 text-green-500" />
                <h1 className="text-4xl font-display font-bold mb-2">Your Tax Calculation</h1>
                <p className="text-muted-foreground">Based on 2026 Nigeria Tax Act</p>
              </div>

              <Card className="p-8 card-elevated">
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground mb-2">Total Tax Payable</p>
                  <p className="text-5xl font-bold gradient-text">{formatCurrency(result.totalTax)}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between p-4 bg-muted rounded-lg">
                    <span>Corporate Tax (30%)</span>
                    <span className="font-semibold">{formatCurrency(result.corporateTax)}</span>
                  </div>
                  {result.developmentLevy > 0 && (
                    <div className="flex justify-between p-4 bg-muted rounded-lg">
                      <span>Development Levy (4%)</span>
                      <span className="font-semibold">{formatCurrency(result.developmentLevy)}</span>
                    </div>
                  )}
                  <div className="flex justify-between p-4 bg-blue-50 rounded-lg">
                    <span>Assessable Profit</span>
                    <span className="font-semibold">{formatCurrency(result.assessableProfit)}</span>
                  </div>
                  {result.effectiveRate && (
                    <div className="flex justify-between p-4 bg-green-50 rounded-lg">
                      <span>Effective Tax Rate</span>
                      <span className="font-semibold">{formatPercentage(result.effectiveRate)}</span>
                    </div>
                  )}
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
                <h3 className="font-bold text-lg mb-2">Let Us Handle Your Filing</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Save time and avoid penalties. Our experts ensure accurate, on-time filing with the FIRS.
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload Financial Documents (Optional)</DialogTitle>
            <DialogDescription>
              Upload bank statements, financial reports, or other documents for more accurate calculations.
              This step is optional but recommended for precision.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-4">
                Drag and drop files here, or click to browse
              </p>
              <input
                type="file"
                multiple
                accept=".pdf,.xlsx,.xls,.csv,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <Button variant="outline" onClick={() => document.getElementById('file-upload')?.click()}>
                <Upload className="h-4 w-4 mr-2" />
                Choose Files
              </Button>
            </div>
            
            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Uploaded Files ({uploadedFiles.length}):</p>
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm truncate flex-1">{file.name}</span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => removeFile(index)}
                      className="ml-2"
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </div>
            )}
            
            <div className="text-xs text-muted-foreground">
              Supported: PDF, Excel, CSV, Images (Max 10MB per file)
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={calculateWithoutUpload} className="w-full sm:w-auto">
              Skip & Calculate
            </Button>
            <Button onClick={handleUploadForAccuracy} className="w-full sm:w-auto">
              {uploadedFiles.length > 0 ? 'Upload & Calculate' : 'Calculate Without Upload'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DetailedCITCalculator;
