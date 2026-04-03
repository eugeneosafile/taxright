import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  phone: z.string().trim().min(10, "Phone number must be at least 10 digits").max(15),
});

interface TaxResultData {
  grossIncome: number;
  totalTax: number;
  effectiveRate: number;
  chargeableIncome?: number;
  rentRelief?: number;
  isExempt?: boolean;
  breakdown?: Array<{ bracket: string; amount: number }>;
}

interface PDFReportDownloadProps {
  result: TaxResultData;
  calculatorType: string;
  calculatorTitle: string;
}

const formatCurrencyForPDF = (amount: number): string => {
  return `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatPercentageForPDF = (rate: number): string => {
  return `${(rate * 100).toFixed(2)}%`;
};

const generatePDF = (result: TaxResultData, calculatorTitle: string, userName?: string) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFillColor(34, 197, 94); // Green accent
  doc.rect(0, 0, pageWidth, 40, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("TaxRight.io", 20, 25);
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(calculatorTitle + " Report", pageWidth - 20, 25, { align: "right" });
  
  // Reset text color
  doc.setTextColor(0, 0, 0);
  
  // Date and user info
  let yPosition = 55;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated: ${new Date().toLocaleDateString("en-NG", { 
    year: "numeric", 
    month: "long", 
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  })}`, 20, yPosition);
  
  if (userName) {
    yPosition += 7;
    doc.text(`Prepared for: ${userName}`, 20, yPosition);
  }
  
  // Divider
  yPosition += 15;
  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPosition, pageWidth - 20, yPosition);
  
  // Summary section
  yPosition += 15;
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Tax Summary", 20, yPosition);
  
  yPosition += 15;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  
  const summaryItems = [
    { label: "Gross Income", value: formatCurrencyForPDF(result.grossIncome) },
    ...(result.rentRelief !== undefined ? [{ label: "Rent Relief", value: `-${formatCurrencyForPDF(result.rentRelief)}` }] : []),
    ...(result.chargeableIncome !== undefined ? [{ label: "Chargeable Income", value: formatCurrencyForPDF(result.chargeableIncome) }] : []),
  ];
  
  summaryItems.forEach((item) => {
    doc.setTextColor(100, 100, 100);
    doc.text(item.label, 20, yPosition);
    doc.setTextColor(0, 0, 0);
    doc.text(item.value, pageWidth - 20, yPosition, { align: "right" });
    yPosition += 10;
  });
  
  // Total tax highlight
  yPosition += 5;
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPosition - 7, pageWidth - 30, 15, "F");
  
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(34, 197, 94);
  doc.text("Total Tax Payable", 20, yPosition);
  doc.text(formatCurrencyForPDF(result.totalTax), pageWidth - 20, yPosition, { align: "right" });
  
  yPosition += 15;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text("Effective Tax Rate", 20, yPosition);
  doc.setTextColor(0, 0, 0);
  doc.text(formatPercentageForPDF(result.effectiveRate), pageWidth - 20, yPosition, { align: "right" });
  
  // Exemption notice
  if (result.isExempt) {
    yPosition += 20;
    doc.setFillColor(34, 197, 94, 0.1);
    doc.roundedRect(15, yPosition - 5, pageWidth - 30, 20, 3, 3, "F");
    doc.setTextColor(34, 197, 94);
    doc.setFontSize(11);
    doc.text("✓ You are exempt from personal income tax under the NTA 2025", 20, yPosition + 7);
  }
  
  // Breakdown section
  if (result.breakdown && result.breakdown.length > 0) {
    yPosition += 30;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Tax Breakdown by Bracket", 20, yPosition);
    
    yPosition += 12;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    
    result.breakdown.forEach((item) => {
      doc.setTextColor(100, 100, 100);
      doc.text(item.bracket, 20, yPosition);
      doc.setTextColor(0, 0, 0);
      doc.text(formatCurrencyForPDF(item.amount), pageWidth - 20, yPosition, { align: "right" });
      yPosition += 8;
    });
  }
  
  // Monthly breakdown
  yPosition += 20;
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Monthly Equivalent", 20, yPosition);
  
  yPosition += 12;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  
  const monthlyItems = [
    { label: "Monthly Gross Income", value: formatCurrencyForPDF(result.grossIncome / 12) },
    { label: "Monthly Tax", value: formatCurrencyForPDF(result.totalTax / 12) },
    { label: "Estimated Take-Home", value: formatCurrencyForPDF((result.grossIncome - result.totalTax) / 12) },
  ];
  
  monthlyItems.forEach((item) => {
    doc.setTextColor(100, 100, 100);
    doc.text(item.label, 20, yPosition);
    doc.setTextColor(0, 0, 0);
    doc.text(item.value, pageWidth - 20, yPosition, { align: "right" });
    yPosition += 10;
  });
  
  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 20;
  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text("This is an estimate based on the Nigeria Tax Act 2025. For official filings, consult a tax professional.", 20, footerY);
  doc.text("Generated by TaxRight.io - www.taxright.io", 20, footerY + 5);
  
  return doc;
};

export const PDFReportDownload = ({ result, calculatorType, calculatorTitle }: PDFReportDownloadProps) => {
  const [showDialog, setShowDialog] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string; phone?: string }>({});
  
  // Check if user is registered
  const storedUser = localStorage.getItem("taxright_user");
  const isRegistered = !!storedUser;
  const userData = storedUser ? JSON.parse(storedUser) : null;
  
  const handleDownload = () => {
    if (isRegistered) {
      // Direct download for registered users
      downloadPDF(userData?.name);
    } else {
      // Show dialog for unregistered users
      setShowDialog(true);
    }
  };
  
  const downloadPDF = (userName?: string) => {
    setIsGenerating(true);
    
    try {
      const doc = generatePDF(result, calculatorTitle, userName);
      const filename = `${calculatorType}-tax-report-${new Date().toISOString().split("T")[0]}.pdf`;
      doc.save(filename);
      toast.success("Report downloaded successfully!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate report. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const validation = contactSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: { name?: string; email?: string; phone?: string } = {};
      validation.error.errors.forEach((err) => {
        const field = err.path[0] as keyof typeof fieldErrors;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }
    
    setErrors({});
    setShowDialog(false);
    downloadPDF(formData.name);
    
    // Store lead info for future follow-up
    const leads = JSON.parse(localStorage.getItem("taxright_leads") || "[]");
    leads.push({
      ...formData,
      calculatorType,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem("taxright_leads", JSON.stringify(leads));
    
    toast.success("Your report is being generated!");
  };
  
  return (
    <>
      <Button 
        onClick={handleDownload} 
        variant="outline" 
        className="gap-2"
        disabled={isGenerating}
      >
        {isGenerating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        Download Report (PDF)
      </Button>
      
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Download Your Tax Report
            </DialogTitle>
            <DialogDescription>
              Enter your details to download your personalized tax report. We'll also send helpful tax tips to your email.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleFormSubmit} className="space-y-4 mt-4">
            <div>
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1"
              />
              {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
            </div>
            
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1"
              />
              {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
            </div>
            
            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="08012345678"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="mt-1"
              />
              {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone}</p>}
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 btn-hero" disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Download Report
                  </>
                )}
              </Button>
            </div>
          </form>
          
          <p className="text-xs text-muted-foreground text-center mt-2">
            By downloading, you agree to receive tax updates from TaxRight.io
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
};
