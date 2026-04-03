import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileText, CheckCircle2, ArrowRight, Plus, Trash2, Download, Globe, Building2, User, Info, Printer, Share2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "@/utils/taxCalculations";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormattedCurrency } from "@/components/FormattedCurrency";
import { PDFReportDownload } from "@/components/PDFReportDownload";
import { ShareResults } from "@/components/ShareResults";
import logo from "@/assets/logo.png";

// WHT rates per NTA 2025/2026
const WHT_CATEGORIES = [
  { id: "dividends", name: "Dividends", residentRate: 0.10, nonResidentRate: 0.10 },
  { id: "interest", name: "Interest", residentRate: 0.10, nonResidentRate: 0.10 },
  { id: "royalties", name: "Royalties", residentRate: 0.10, nonResidentRate: 0.10 },
  { id: "rent", name: "Rent", residentRate: 0.10, nonResidentRate: 0.10 },
  { id: "professional_fees", name: "Professional/Consultancy Fees", residentRate: 0.10, nonResidentRate: 0.10 },
  { id: "technical_fees", name: "Technical/Management Fees", residentRate: 0.10, nonResidentRate: 0.10 },
  { id: "contracts", name: "Contracts", residentRate: 0.05, nonResidentRate: 0.10 },
  { id: "commission", name: "Commission", residentRate: 0.10, nonResidentRate: 0.10 },
  { id: "directors_fees", name: "Directors' Fees", residentRate: 0.10, nonResidentRate: 0.10 },
];

// Double Taxation Treaty countries with reduced rates
const TREATY_COUNTRIES = [
  { code: "NG", name: "Nigeria (Domestic)", dividends: null, interest: null, royalties: null },
  { code: "BE", name: "Belgium", dividends: 0.125, interest: 0.125, royalties: 0.125 },
  { code: "CA", name: "Canada", dividends: 0.125, interest: 0.125, royalties: 0.125 },
  { code: "CN", name: "China", dividends: 0.075, interest: 0.075, royalties: 0.075 },
  { code: "CZ", name: "Czech Republic", dividends: 0.125, interest: 0.10, royalties: 0.10 },
  { code: "FR", name: "France", dividends: 0.125, interest: 0.125, royalties: 0.125 },
  { code: "DE", name: "Germany", dividends: 0.10, interest: 0.10, royalties: 0.10 },
  { code: "IN", name: "India", dividends: 0.075, interest: 0.075, royalties: 0.075 },
  { code: "IT", name: "Italy", dividends: 0.125, interest: 0.125, royalties: 0.125 },
  { code: "NL", name: "Netherlands", dividends: 0.125, interest: 0.125, royalties: 0.125 },
  { code: "PK", name: "Pakistan", dividends: 0.125, interest: 0.10, royalties: 0.10 },
  { code: "PH", name: "Philippines", dividends: 0.125, interest: 0.125, royalties: 0.15 },
  { code: "PL", name: "Poland", dividends: 0.10, interest: 0.10, royalties: 0.10 },
  { code: "RO", name: "Romania", dividends: 0.125, interest: 0.125, royalties: 0.125 },
  { code: "ZA", name: "South Africa", dividends: 0.075, interest: 0.075, royalties: 0.075 },
  { code: "KR", name: "South Korea", dividends: 0.075, interest: 0.10, royalties: 0.10 },
  { code: "ES", name: "Spain", dividends: 0.075, interest: 0.075, royalties: 0.075 },
  { code: "SE", name: "Sweden", dividends: 0.10, interest: 0.10, royalties: 0.10 },
  { code: "GB", name: "United Kingdom", dividends: 0.125, interest: 0.125, royalties: 0.125 },
  { code: "OTHER", name: "Other (No Treaty)", dividends: null, interest: null, royalties: null },
];

interface WHTLine {
  id: string;
  recipientName: string;
  recipientTIN: string;
  recipientAddress: string;
  description: string;
  grossAmount: number;
  categoryId: string;
  isNonResident: boolean;
  countryCode: string;
  paymentDate: string;
}

interface WHTCalculatedLine extends WHTLine {
  standardRate: number;
  treatyRate: number | null;
  effectiveRate: number;
  whtAmount: number;
  treatySavings: number;
  netPayment: number;
}

interface WHTResult {
  lines: WHTCalculatedLine[];
  totalGross: number;
  totalWHT: number;
  totalTreatySavings: number;
  totalNetPayment: number;
  creditNotes: CreditNote[];
}

interface CreditNote {
  noteNumber: string;
  recipientName: string;
  recipientTIN: string;
  recipientAddress: string;
  grossAmount: number;
  whtAmount: number;
  whtRate: number;
  paymentDate: string;
  paymentType: string;
  issueDate: string;
}

function generateCreditNoteNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `WHT-${year}${month}-${random}`;
}

function calculateWHTDetailed(lines: WHTLine[]): WHTResult {
  const calculatedLines: WHTCalculatedLine[] = lines.map(line => {
    const category = WHT_CATEGORIES.find(c => c.id === line.categoryId);
    const standardRate = line.isNonResident 
      ? (category?.nonResidentRate || 0.10) 
      : (category?.residentRate || 0.10);
    
    // Apply treaty rate if applicable
    let treatyRate: number | null = null;
    if (line.isNonResident && line.countryCode !== "NG" && line.countryCode !== "OTHER") {
      const treaty = TREATY_COUNTRIES.find(t => t.code === line.countryCode);
      if (treaty) {
        // Map category to treaty rate type
        if (["dividends"].includes(line.categoryId)) {
          treatyRate = treaty.dividends;
        } else if (["interest"].includes(line.categoryId)) {
          treatyRate = treaty.interest;
        } else if (["royalties", "technical_fees"].includes(line.categoryId)) {
          treatyRate = treaty.royalties;
        }
      }
    }

    const effectiveRate = treatyRate !== null ? Math.min(standardRate, treatyRate) : standardRate;
    const whtAmount = line.grossAmount * effectiveRate;
    const standardWht = line.grossAmount * standardRate;
    const treatySavings = standardWht - whtAmount;

    return {
      ...line,
      standardRate,
      treatyRate,
      effectiveRate,
      whtAmount,
      treatySavings,
      netPayment: line.grossAmount - whtAmount,
    };
  });

  // Generate credit notes
  const creditNotes: CreditNote[] = calculatedLines.map(line => ({
    noteNumber: generateCreditNoteNumber(),
    recipientName: line.recipientName || "Unnamed Recipient",
    recipientTIN: line.recipientTIN || "N/A",
    recipientAddress: line.recipientAddress || "N/A",
    grossAmount: line.grossAmount,
    whtAmount: line.whtAmount,
    whtRate: line.effectiveRate,
    paymentDate: line.paymentDate || new Date().toISOString().split('T')[0],
    paymentType: WHT_CATEGORIES.find(c => c.id === line.categoryId)?.name || "Other",
    issueDate: new Date().toISOString().split('T')[0],
  }));

  return {
    lines: calculatedLines,
    totalGross: calculatedLines.reduce((sum, l) => sum + l.grossAmount, 0),
    totalWHT: calculatedLines.reduce((sum, l) => sum + l.whtAmount, 0),
    totalTreatySavings: calculatedLines.reduce((sum, l) => sum + l.treatySavings, 0),
    totalNetPayment: calculatedLines.reduce((sum, l) => sum + l.netPayment, 0),
    creditNotes,
  };
}

const DetailedWHTCalculator = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [result, setResult] = useState<WHTResult | null>(null);
  const [selectedCreditNote, setSelectedCreditNote] = useState<CreditNote | null>(null);
  const [showCreditNoteDialog, setShowCreditNoteDialog] = useState(false);
  const creditNoteRef = useRef<HTMLDivElement>(null);

  const [lines, setLines] = useState<WHTLine[]>([
    { 
      id: crypto.randomUUID(),
      recipientName: "", 
      recipientTIN: "",
      recipientAddress: "",
      description: "", 
      grossAmount: 0, 
      categoryId: "professional_fees", 
      isNonResident: false,
      countryCode: "NG",
      paymentDate: new Date().toISOString().split('T')[0],
    }
  ]);

  const addLine = () => {
    setLines([...lines, { 
      id: crypto.randomUUID(),
      recipientName: "", 
      recipientTIN: "",
      recipientAddress: "",
      description: "", 
      grossAmount: 0, 
      categoryId: "professional_fees", 
      isNonResident: false,
      countryCode: "NG",
      paymentDate: new Date().toISOString().split('T')[0],
    }]);
  };

  const removeLine = (id: string) => {
    if (lines.length > 1) {
      setLines(lines.filter(l => l.id !== id));
    }
  };

  const updateLine = (id: string, updates: Partial<WHTLine>) => {
    setLines(lines.map(line => {
      if (line.id === id) {
        const updated = { ...line, ...updates };
        // Reset country if switching to resident
        if (updates.isNonResident === false) {
          updated.countryCode = "NG";
        }
        return updated;
      }
      return line;
    }));
  };

  const handleCalculate = () => {
    const calculatedResult = calculateWHTDetailed(lines);
    setResult(calculatedResult);
    setStep(3);
  };

  const handlePrintCreditNote = () => {
    if (creditNoteRef.current) {
      const printContents = creditNoteRef.current.innerHTML;
      const originalContents = document.body.innerHTML;
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload();
    }
  };

  const handleDownloadCreditNote = (note: CreditNote) => {
    const content = `
WITHHOLDING TAX CREDIT NOTE
============================
Note Number: ${note.noteNumber}
Issue Date: ${note.issueDate}

PAYER DETAILS
-------------
Company: [Your Company Name]
TIN: [Your TIN]
Address: [Your Address]

RECIPIENT DETAILS
-----------------
Name: ${note.recipientName}
TIN: ${note.recipientTIN}
Address: ${note.recipientAddress}

PAYMENT DETAILS
---------------
Payment Type: ${note.paymentType}
Payment Date: ${note.paymentDate}
Gross Amount: ${formatCurrency(note.grossAmount)}
WHT Rate: ${(note.whtRate * 100).toFixed(1)}%
WHT Deducted: ${formatCurrency(note.whtAmount)}
Net Payment: ${formatCurrency(note.grossAmount - note.whtAmount)}

This credit note certifies that withholding tax of ${formatCurrency(note.whtAmount)}
has been deducted and will be remitted to the Federal Inland Revenue Service (FIRS).

Generated by TaxRight.io
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.noteNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Credit note downloaded!");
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
        <div className="container mx-auto max-w-5xl">
          {step < 3 && (
            <>
              <div className="text-center mb-8">
                <FileText className="h-16 w-16 mx-auto mb-4 text-primary" />
                <h1 className="text-4xl font-display font-bold mb-2">Withholding Tax Calculator</h1>
                <p className="text-muted-foreground">Calculate WHT with treaty relief & generate credit notes</p>
              </div>

              <div className="flex justify-center mb-8">
                <div className="flex items-center gap-2">
                  {[1, 2].map((s) => (
                    <div key={s} className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${s <= step ? 'bg-primary text-white' : 'bg-muted'}`}>
                        {s < step ? <CheckCircle2 className="h-5 w-5" /> : s}
                      </div>
                      {s < 2 && <div className={`w-16 h-1 ${s < step ? 'bg-primary' : 'bg-muted'}`} />}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Payment Transactions</h2>
                <Button onClick={addLine} size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Payment
                </Button>
              </div>

              <div className="space-y-6">
                {lines.map((line, index) => (
                  <div key={line.id} className="p-6 bg-muted/50 rounded-lg space-y-4 relative">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-muted-foreground">Payment #{index + 1}</span>
                      {lines.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeLine(line.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm">Payment Type</Label>
                        <Select
                          value={line.categoryId}
                          onValueChange={(value) => updateLine(line.id, { categoryId: value })}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            {WHT_CATEGORIES.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-sm">Gross Amount ₦</Label>
                        <Input
                          type="number"
                          placeholder="e.g., 1000000"
                          value={line.grossAmount || ""}
                          onChange={(e) => updateLine(line.id, { grossAmount: parseFloat(e.target.value) || 0 })}
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-sm">Recipient Name</Label>
                        <Input
                          placeholder="e.g., ABC Consulting Ltd"
                          value={line.recipientName}
                          onChange={(e) => updateLine(line.id, { recipientName: e.target.value })}
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-sm">Recipient TIN</Label>
                        <Input
                          placeholder="e.g., 12345678-0001"
                          value={line.recipientTIN}
                          onChange={(e) => updateLine(line.id, { recipientTIN: e.target.value })}
                          className="mt-1"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <Label className="text-sm">Recipient Address</Label>
                        <Input
                          placeholder="e.g., 123 Business Road, Lagos"
                          value={line.recipientAddress}
                          onChange={(e) => updateLine(line.id, { recipientAddress: e.target.value })}
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-sm">Payment Date</Label>
                        <Input
                          type="date"
                          value={line.paymentDate}
                          onChange={(e) => updateLine(line.id, { paymentDate: e.target.value })}
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-sm">Description (Optional)</Label>
                        <Input
                          placeholder="e.g., Q1 2026 consulting services"
                          value={line.description}
                          onChange={(e) => updateLine(line.id, { description: e.target.value })}
                          className="mt-1"
                        />
                      </div>
                    </div>

                    {/* Residency Toggle */}
                    <div className="pt-4 border-t border-border/50">
                      <div className="flex items-center gap-3 mb-4">
                        <Switch
                          checked={line.isNonResident}
                          onCheckedChange={(checked) => updateLine(line.id, { isNonResident: checked })}
                        />
                        <div className="flex items-center gap-2">
                          {line.isNonResident ? (
                            <Globe className="h-4 w-4 text-blue-500" />
                          ) : (
                            <Building2 className="h-4 w-4 text-green-500" />
                          )}
                          <Label className="text-sm">
                            {line.isNonResident ? "Non-Resident Recipient" : "Nigerian Resident"}
                          </Label>
                        </div>
                      </div>

                      {line.isNonResident && (
                        <div>
                          <Label className="text-sm">Recipient Country (for Treaty Relief)</Label>
                          <Select
                            value={line.countryCode}
                            onValueChange={(value) => updateLine(line.id, { countryCode: value })}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select country" />
                            </SelectTrigger>
                            <SelectContent>
                              {TREATY_COUNTRIES.filter(c => c.code !== "NG").map((country) => (
                                <SelectItem key={country.code} value={country.code}>
                                  {country.name}
                                  {country.dividends !== null && " ✓ Treaty"}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {line.countryCode !== "OTHER" && line.countryCode !== "NG" && (
                            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Double Taxation Treaty applies - reduced rates may apply
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <Button onClick={() => setStep(2)} className="w-full mt-6 btn-hero">
                Review Calculations <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Card>
          )}

          {step === 2 && (
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">Review & Calculate</h2>
              
              <div className="space-y-4 mb-6">
                {lines.map((line, i) => {
                  const category = WHT_CATEGORIES.find(c => c.id === line.categoryId);
                  const rate = line.isNonResident ? category?.nonResidentRate : category?.residentRate;
                  return (
                    <div key={line.id} className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">{line.recipientName || `Payment ${i + 1}`}</p>
                        <p className="text-sm text-muted-foreground">
                          {category?.name} • {line.isNonResident ? `Non-Resident (${line.countryCode})` : "Resident"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(line.grossAmount)}</p>
                        <p className="text-sm text-muted-foreground">
                          @ {((rate || 0.10) * 100).toFixed(0)}% WHT
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Card className="p-4 bg-blue-50 border-blue-200 mb-6">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-blue-800 mb-1">Treaty Relief Applied</p>
                    <p className="text-blue-700">
                      For non-resident payments to treaty countries, reduced rates will be applied automatically based on Nigeria's Double Taxation Agreements.
                    </p>
                  </div>
                </div>
              </Card>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleCalculate} className="flex-1 btn-hero">
                  Calculate WHT & Generate Credit Notes
                </Button>
              </div>
            </Card>
          )}

          {step === 3 && result && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <CheckCircle2 className="h-20 w-20 mx-auto mb-4 text-green-500" />
                <h1 className="text-4xl font-display font-bold mb-2">WHT Calculation Complete</h1>
                <p className="text-muted-foreground">Credit notes generated for each payment</p>
              </div>

              {/* Summary Card */}
              <Card className="p-8 card-elevated">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold">WHT Summary</h3>
                  <div className="flex gap-2">
                    <ShareResults 
                      title="My WHT Calculation"
                      summary={`Total WHT: ${formatCurrency(result.totalWHT)}`}
                    />
                    <PDFReportDownload 
                      result={{
                        grossIncome: result.totalGross,
                        totalTax: result.totalWHT,
                        effectiveRate: result.totalGross > 0 ? result.totalWHT / result.totalGross : 0,
                        breakdown: result.lines.map(l => ({
                          bracket: `${l.recipientName || 'Payment'} (${(l.effectiveRate * 100).toFixed(0)}%)`,
                          amount: l.whtAmount,
                        })),
                      }} 
                      calculatorType="wht" 
                      calculatorTitle="Withholding Tax (WHT)"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">Total Gross</p>
                    <p className="text-2xl font-bold"><FormattedCurrency amount={result.totalGross} /></p>
                  </div>
                  <div className="p-4 bg-primary/10 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">Total WHT</p>
                    <p className="text-2xl font-bold text-primary"><FormattedCurrency amount={result.totalWHT} /></p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">Treaty Savings</p>
                    <p className="text-2xl font-bold text-green-600"><FormattedCurrency amount={result.totalTreatySavings} /></p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">Net Payments</p>
                    <p className="text-2xl font-bold text-blue-600"><FormattedCurrency amount={result.totalNetPayment} /></p>
                  </div>
                </div>

                {/* Breakdown Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Recipient</th>
                        <th className="text-left py-2">Type</th>
                        <th className="text-right py-2">Gross</th>
                        <th className="text-center py-2">Rate</th>
                        <th className="text-right py-2">WHT</th>
                        <th className="text-right py-2">Net</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.lines.map((line, i) => (
                        <tr key={i} className="border-b">
                          <td className="py-3">
                            <p className="font-medium">{line.recipientName || `Payment ${i + 1}`}</p>
                            <p className="text-xs text-muted-foreground">{line.isNonResident ? `Non-Resident (${line.countryCode})` : "Resident"}</p>
                          </td>
                          <td className="py-3">{WHT_CATEGORIES.find(c => c.id === line.categoryId)?.name}</td>
                          <td className="py-3 text-right"><FormattedCurrency amount={line.grossAmount} /></td>
                          <td className="py-3 text-center">
                            <span className={line.treatyRate !== null ? "text-green-600" : ""}>
                              {(line.effectiveRate * 100).toFixed(0)}%
                            </span>
                            {line.treatyRate !== null && (
                              <span className="text-xs text-green-600 block">Treaty</span>
                            )}
                          </td>
                          <td className="py-3 text-right font-semibold"><FormattedCurrency amount={line.whtAmount} /></td>
                          <td className="py-3 text-right"><FormattedCurrency amount={line.netPayment} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Credit Notes Section */}
              <Card className="p-8 card-elevated">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <FileText className="h-6 w-6 text-primary" />
                  WHT Credit Notes
                </h3>
                <p className="text-muted-foreground mb-6">
                  Download or print credit notes for each recipient. These serve as proof of WHT deduction.
                </p>

                <div className="grid md:grid-cols-2 gap-4">
                  {result.creditNotes.map((note, i) => (
                    <Card key={i} className="p-4 border-2 border-dashed hover:border-primary transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-mono text-xs text-muted-foreground">{note.noteNumber}</p>
                          <p className="font-semibold">{note.recipientName}</p>
                          <p className="text-xs text-muted-foreground">{note.paymentType}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-primary"><FormattedCurrency amount={note.whtAmount} /></p>
                          <p className="text-xs text-muted-foreground">{(note.whtRate * 100).toFixed(0)}% of {formatCurrency(note.grossAmount)}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => {
                            setSelectedCreditNote(note);
                            setShowCreditNoteDialog(true);
                          }}
                        >
                          <User className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleDownloadCreditNote(note)}
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </Card>

              {/* Filing Reminder */}
              <Card className="p-6 bg-orange-50 border-orange-200">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold mb-1 text-orange-800">Remittance Deadline</h4>
                    <p className="text-sm text-orange-700">
                      WHT of <strong>{formatCurrency(result.totalWHT)}</strong> must be remitted to FIRS within <strong>21 days</strong> of deduction. 
                      File via FIRS TaxProMax or through our filing assistance.
                    </p>
                  </div>
                </div>
              </Card>

              {/* Filing Help CTA */}
              <Card className="p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
                <div className="text-center space-y-4">
                  <h3 className="text-2xl font-bold">Need Help With WHT Remittance? 📄</h3>
                  <p className="text-muted-foreground max-w-2xl mx-auto">
                    Our partner tax firms can help you file WHT returns, remit to FIRS, and obtain official credit notes.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button size="lg" className="btn-hero" onClick={() => navigate("/filing")}>
                      Get Filing Help
                    </Button>
                    <Button size="lg" variant="outline" onClick={() => setStep(1)}>
                      Calculate Again
                    </Button>
                  </div>
                </div>
              </Card>

              <Button variant="outline" onClick={() => navigate("/dashboard")} className="w-full">
                Back to Dashboard
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Credit Note Preview Dialog */}
      <Dialog open={showCreditNoteDialog} onOpenChange={setShowCreditNoteDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>WHT Credit Note</DialogTitle>
            <DialogDescription>
              Preview and download the credit note
            </DialogDescription>
          </DialogHeader>
          
          {selectedCreditNote && (
            <div ref={creditNoteRef} className="p-6 bg-white border rounded-lg">
              <div className="text-center mb-6 pb-4 border-b">
                <h2 className="text-xl font-bold">WITHHOLDING TAX CREDIT NOTE</h2>
                <p className="text-sm text-muted-foreground mt-1">Note No: {selectedCreditNote.noteNumber}</p>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">PAYER DETAILS</h4>
                  <p className="font-medium">[Your Company Name]</p>
                  <p className="text-sm text-muted-foreground">TIN: [Your TIN]</p>
                  <p className="text-sm text-muted-foreground">[Your Address]</p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">RECIPIENT DETAILS</h4>
                  <p className="font-medium">{selectedCreditNote.recipientName}</p>
                  <p className="text-sm text-muted-foreground">TIN: {selectedCreditNote.recipientTIN}</p>
                  <p className="text-sm text-muted-foreground">{selectedCreditNote.recipientAddress}</p>
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg mb-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Payment Type:</span>
                    <p className="font-medium">{selectedCreditNote.paymentType}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Payment Date:</span>
                    <p className="font-medium">{selectedCreditNote.paymentDate}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Gross Amount:</span>
                    <p className="font-medium">{formatCurrency(selectedCreditNote.grossAmount)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">WHT Rate:</span>
                    <p className="font-medium">{(selectedCreditNote.whtRate * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </div>

              <div className="text-center p-4 bg-primary/10 rounded-lg mb-6">
                <p className="text-sm text-muted-foreground">WHT DEDUCTED</p>
                <p className="text-3xl font-bold text-primary">{formatCurrency(selectedCreditNote.whtAmount)}</p>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                This credit note certifies that withholding tax has been deducted and will be remitted to FIRS.
                <br />Issue Date: {selectedCreditNote.issueDate} | Generated by TaxRight.io
              </p>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowCreditNoteDialog(false)}>
              Close
            </Button>
            <Button variant="outline" onClick={handlePrintCreditNote}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button onClick={() => selectedCreditNote && handleDownloadCreditNote(selectedCreditNote)}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DetailedWHTCalculator;
