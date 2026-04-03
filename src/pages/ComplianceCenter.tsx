import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  FileText, 
  Calendar, 
  CheckCircle2, 
  Download, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Building2,
  User,
  Receipt,
  ArrowRight,
  History,
  Bell,
  Landmark
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "@/utils/taxCalculations";
import { StoredUserType, getUserTypeLabel, getStoredUserType, hasTaxAccess } from "@/utils/userTaxConfig";

const ComplianceCenter = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"upcoming" | "history" | "all">("upcoming");
  const [userType, setUserType] = useState<StoredUserType>("individual");

  useEffect(() => {
    const storedType = getStoredUserType();
    console.log("ComplianceCenter: Loaded userType:", storedType);
    setUserType(storedType);
  }, []);

  // All upcoming taxes with userType filters based on centralized config
  // Individual: PIT & CGT
  // SME: CIT, VAT, WHT & CGT
  // Corporate: CIT, VAT, WHT, CGT, ETR, Free Zone
  // Freelancer: PIT, VAT, WHT & CGT
  const allUpcomingTaxes = [
    {
      id: "pit-01",
      taxId: "pit",
      type: "Personal Income Tax",
      category: "Direct Tax",
      period: "Q1 2026",
      dueDate: "2026-04-30",
      status: "draft",
      amount: 450000,
      icon: User,
    },
    {
      id: "cit-01",
      taxId: "cit",
      type: "Company Income Tax",
      category: "Direct Tax",
      period: "FY 2025",
      dueDate: "2026-06-30",
      status: "not-started",
      amount: 2500000,
      icon: Building2,
    },
    {
      id: "vat-01",
      taxId: "vat",
      type: "VAT Return",
      category: "Indirect Tax",
      period: "January 2026",
      dueDate: "2026-02-21",
      status: "pending",
      amount: 125000,
      icon: Receipt,
    },
    {
      id: "wht-01",
      taxId: "wht",
      type: "Withholding Tax",
      category: "Direct Tax",
      period: "January 2026",
      dueDate: "2026-02-21",
      status: "pending",
      amount: 85000,
      icon: FileText,
    },
    {
      id: "cgt-01",
      taxId: "cgt",
      type: "Capital Gains Tax",
      category: "Direct Tax",
      period: "Q1 2026",
      dueDate: "2026-03-31",
      status: "not-started",
      amount: 150000,
      icon: TrendingUp,
    },
    {
      id: "etr-01",
      taxId: "etr",
      type: "ETR Top-Up Tax",
      category: "Corporate Tax",
      period: "FY 2025",
      dueDate: "2026-06-30",
      status: "not-started",
      amount: 500000,
      icon: TrendingUp,
    },
    {
      id: "freezone-01",
      taxId: "freezone",
      type: "Free Zone Tax",
      category: "Corporate Tax",
      period: "FY 2025",
      dueDate: "2026-06-30",
      status: "not-started",
      amount: 350000,
      icon: Landmark,
    },
  ];

  const upcomingTaxes = allUpcomingTaxes.filter(tax => hasTaxAccess(userType, tax.taxId));

  // All tax history with userType filters
  const allTaxHistory = [
    {
      id: "pit-q4",
      taxId: "pit",
      type: "Personal Income Tax",
      category: "Direct Tax",
      period: "Q4 2025",
      filedDate: "2026-01-25",
      amount: 425000,
      confirmationNo: "NRS-PIT-2025-Q4-005678",
      status: "filed",
    },
    {
      id: "cit-2024",
      taxId: "cit",
      type: "Company Income Tax",
      category: "Direct Tax",
      period: "FY 2024",
      filedDate: "2025-06-28",
      amount: 2150000,
      confirmationNo: "NRS-CIT-2024-FY-003421",
      status: "filed",
    },
    {
      id: "vat-dec",
      taxId: "vat",
      type: "VAT Return",
      category: "Indirect Tax",
      period: "December 2025",
      filedDate: "2026-01-18",
      amount: 118000,
      confirmationNo: "NRS-VAT-2025-12-001234",
      status: "filed",
    },
    {
      id: "vat-nov",
      taxId: "vat",
      type: "VAT Return",
      category: "Indirect Tax",
      period: "November 2025",
      filedDate: "2025-12-19",
      amount: 112000,
      confirmationNo: "NRS-VAT-2025-11-001198",
      status: "filed",
    },
    {
      id: "wht-dec",
      taxId: "wht",
      type: "Withholding Tax",
      category: "Direct Tax",
      period: "December 2025",
      filedDate: "2026-01-10",
      amount: 75000,
      confirmationNo: "NRS-WHT-2025-12-002341",
      status: "filed",
    },
    {
      id: "cgt-q3",
      taxId: "cgt",
      type: "Capital Gains Tax",
      category: "Direct Tax",
      period: "Q3 2025",
      filedDate: "2025-10-15",
      amount: 200000,
      confirmationNo: "NRS-CGT-2025-Q3-001122",
      status: "filed",
    },
  ];

  const taxHistory = allTaxHistory.filter(tax => hasTaxAccess(userType, tax.taxId));

  // All tax types based on centralized config
  const allTaxTypesData = [
    { taxId: "pit", name: "Personal Income Tax (PIT)", frequency: "Quarterly/Annual", nextDue: "April 30, 2026", status: "active" },
    { taxId: "cit", name: "Company Income Tax (CIT)", frequency: "Annual", nextDue: "June 30, 2026", status: "active" },
    { taxId: "vat", name: "Value Added Tax (VAT)", frequency: "Monthly", nextDue: "February 21, 2026", status: "active" },
    { taxId: "wht", name: "Withholding Tax (WHT)", frequency: "Monthly", nextDue: "February 21, 2026", status: "active" },
    { taxId: "cgt", name: "Capital Gains Tax (CGT)", frequency: "Per Transaction", nextDue: "As applicable", status: "inactive" },
    { taxId: "etr", name: "Effective Tax Rate (ETR)", frequency: "Annual", nextDue: "June 30, 2026", status: "active" },
    { taxId: "freezone", name: "Free Zone Tax", frequency: "Annual", nextDue: "June 30, 2026", status: "active" },
  ];

  const allTaxTypes = allTaxTypesData.filter(tax => hasTaxAccess(userType, tax.taxId));

  // Debug logging
  useEffect(() => {
    console.log("ComplianceCenter State:", {
      userType,
      upcomingTaxesCount: upcomingTaxes.length,
      taxHistoryCount: taxHistory.length,
      allTaxTypesCount: allTaxTypes.length,
    });
  }, [userType, upcomingTaxes.length, taxHistory.length, allTaxTypes.length]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "text-orange-500 bg-orange-50";
      case "draft":
        return "text-blue-500 bg-blue-50";
      case "filed":
        return "text-green-500 bg-green-50";
      case "overdue":
        return "text-red-500 bg-red-50";
      default:
        return "text-muted-foreground bg-muted";
    }
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Calculate summary stats
  const totalUpcoming = upcomingTaxes.reduce((sum, tax) => sum + tax.amount, 0);
  const pendingCount = upcomingTaxes.filter(t => t.status === "pending" || t.status === "draft").length;
  const nextDeadline = upcomingTaxes.length > 0 
    ? upcomingTaxes.reduce((earliest, tax) => {
        const days = getDaysUntilDue(tax.dueDate);
        return days < earliest ? days : earliest;
      }, Infinity)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => navigate("/filing")}>
              Filing Services
            </Button>
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              Dashboard
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8 slide-up">
            <div className="flex items-center gap-3 mb-4">
              <h1 className="text-4xl md:text-5xl font-display">Compliance Center</h1>
              <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                {getUserTypeLabel(userType)}
              </span>
            </div>
            <p className="text-xl text-muted-foreground">
              Your personalized hub for {getUserTypeLabel(userType).toLowerCase()} tax compliance, history, and upcoming obligations
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid md:grid-cols-4 gap-4 mb-8 slide-up">
            <Card className="p-4 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Upcoming</p>
                  <p className="text-xl font-bold">{formatCurrency(totalUpcoming)}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending Actions</p>
                  <p className="text-xl font-bold">{pendingCount}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Next Deadline</p>
                  <p className="text-xl font-bold">{nextDeadline !== Infinity ? `${nextDeadline} days` : "N/A"}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Filed This Year</p>
                  <p className="text-xl font-bold">{taxHistory.length}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 mb-6">
            <Button
              variant={activeTab === "upcoming" ? "default" : "outline"}
              onClick={() => setActiveTab("upcoming")}
            >
              <Calendar className="mr-2 h-4 w-4" />
              Upcoming Taxes
            </Button>
            <Button
              variant={activeTab === "history" ? "default" : "outline"}
              onClick={() => setActiveTab("history")}
            >
              <History className="mr-2 h-4 w-4" />
              Tax History
            </Button>
            <Button
              variant={activeTab === "all" ? "default" : "outline"}
              onClick={() => setActiveTab("all")}
            >
              <FileText className="mr-2 h-4 w-4" />
              All Tax Types
            </Button>
          </div>

          {/* Upcoming Taxes Tab */}
          {activeTab === "upcoming" && (
            <div className="space-y-4 slide-up">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Upcoming Tax Obligations</h2>
                <Button className="btn-hero" onClick={() => navigate("/filing")}>
                  <FileText className="mr-2 h-5 w-5" />
                  Get Filing Help
                </Button>
              </div>

              {upcomingTaxes.length === 0 ? (
                <Card className="card-elevated p-8 text-center">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-semibold mb-2">No Upcoming Tax Obligations</p>
                  <p className="text-muted-foreground">
                    No upcoming tax obligations found for {getUserTypeLabel(userType)} accounts.
                  </p>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {upcomingTaxes.map((tax) => {
                    const daysUntil = getDaysUntilDue(tax.dueDate);
                    const IconComponent = tax.icon;
                    return (
                      <Card
                        key={tax.id}
                        className="card-elevated cursor-pointer hover:border-primary/50"
                      >
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                <IconComponent className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <h3 className="font-bold">{tax.type}</h3>
                                <p className="text-sm text-muted-foreground">{tax.category}</p>
                              </div>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                                tax.status
                              )}`}
                            >
                              {tax.status.replace("-", " ").toUpperCase()}
                            </span>
                          </div>

                          <div className="space-y-2 mb-4">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Period:</span>
                              <span className="font-medium">{tax.period}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Due Date:</span>
                              <span className="font-medium">{tax.dueDate}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Days Left:</span>
                              <span className={`font-medium ${daysUntil <= 14 ? "text-red-500" : ""}`}>
                                {daysUntil} days
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t">
                            <span className="text-xl font-bold text-primary">
                              {formatCurrency(tax.amount)}
                            </span>
                            <Button size="sm" onClick={() => navigate("/filing")}>
                              File Now <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tax History Tab */}
          {activeTab === "history" && (
            <div className="space-y-4 slide-up">
              <h2 className="text-2xl font-bold mb-4">Tax Filing History</h2>
              
              {taxHistory.length === 0 ? (
                <Card className="card-elevated p-8 text-center">
                  <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-semibold mb-2">No Tax Filing History</p>
                  <p className="text-muted-foreground">
                    You haven't filed any taxes yet. Start filing your taxes to see your history here.
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {taxHistory.map((tax) => (
                    <Card key={tax.id} className="card-elevated p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                          </div>
                          <div>
                            <h3 className="font-bold">{tax.type}</h3>
                            <p className="text-sm text-muted-foreground">{tax.period} • Filed: {tax.filedDate}</p>
                            <p className="text-xs font-mono text-muted-foreground mt-1">{tax.confirmationNo}</p>
                          </div>
                        </div>
                        <div className="text-right flex items-center gap-4">
                          <span className="text-lg font-bold">{formatCurrency(tax.amount)}</span>
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* All Tax Types Tab */}
          {activeTab === "all" && (
            <div className="space-y-4 slide-up">
              <h2 className="text-2xl font-bold mb-4">All Tax Types</h2>
              
              {allTaxTypes.length === 0 ? (
                <Card className="card-elevated p-8 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-semibold mb-2">No Tax Types Available</p>
                  <p className="text-muted-foreground">
                    No tax types are available for {getUserTypeLabel(userType)} accounts.
                  </p>
                </Card>
              ) : (
                <Card className="card-elevated overflow-hidden">
                  <div className="divide-y">
                    {allTaxTypes.map((tax) => (
                      <div key={tax.name} className="p-4 flex items-center justify-between hover:bg-muted/50">
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${tax.status === "active" ? "bg-green-500" : "bg-gray-300"}`} />
                          <div>
                            <h4 className="font-semibold">{tax.name}</h4>
                            <p className="text-sm text-muted-foreground">Frequency: {tax.frequency}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">Next Due: {tax.nextDue}</p>
                          <p className="text-xs text-muted-foreground capitalize">{tax.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* NRS Integration Banner */}
          <Card className="card-elevated p-8 mt-8 bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center flex-shrink-0">
                <Bell className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-2xl font-bold">NRS Direct Integration</h3>
                  <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full">Coming Soon</span>
                </div>
                <p className="text-muted-foreground mb-4">
                  We're working on direct integration with the Nigeria Revenue Service (NRS) to enable 
                  real-time filing status updates, automated compliance checks, and seamless tax payments.
                </p>
                <Button variant="outline">
                  Get Notified When Available
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ComplianceCenter;