import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, RefreshCw, CheckCircle2, Clock, AlertCircle, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "@/utils/taxCalculations";
import { Progress } from "@/components/ui/progress";

const Refunds = () => {
  const navigate = useNavigate();

  const refundRequests = [
    {
      id: "REF-2026-001",
      type: "VAT Input Credit",
      amount: 450000,
      status: "approved",
      requestDate: "2026-01-10",
      approvalDate: "2026-02-05",
      paymentDate: "2026-02-15",
      description: "Zero-rated export supplies - Q4 2025",
    },
    {
      id: "REF-2026-002",
      type: "WHT Excess Credit",
      amount: 125000,
      status: "processing",
      requestDate: "2026-02-01",
      description: "Excess withholding tax from contract payments",
      estimatedDays: 25,
    },
    {
      id: "REF-2026-003",
      type: "Development Levy Exemption",
      amount: 380000,
      status: "pending",
      requestDate: "2026-02-10",
      description: "Small company exemption claim - FY 2025",
      estimatedDays: 45,
    },
  ];

  const eligibleReliefs = [
    {
      type: "Economic Development Tax Credit (EDTC)",
      description: "Investment in qualifying infrastructure or economic zones",
      potentialSavings: 2500000,
      requirements: "Min. ₦50M investment in approved sectors",
    },
    {
      type: "Free Zone Exemption",
      description: "Profits from operations in designated Free Trade Zones",
      potentialSavings: 1200000,
      requirements: "≤25% customs territory sales before 2028",
    },
    {
      type: "Capital Gains Reinvestment Relief",
      description: "Gains reinvested into Nigerian companies",
      potentialSavings: 800000,
      requirements: "Reinvestment within 12 months of disposal",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return { bg: "bg-accent/10", text: "text-accent", icon: CheckCircle2 };
      case "processing":
        return { bg: "bg-blue-50", text: "text-blue-600", icon: RefreshCw };
      case "pending":
        return { bg: "bg-orange-50", text: "text-orange-600", icon: Clock };
      default:
        return { bg: "bg-muted", text: "text-muted-foreground", icon: AlertCircle };
    }
  };

  const totalApproved = refundRequests
    .filter((r) => r.status === "approved")
    .reduce((sum, r) => sum + r.amount, 0);

  const totalPending = refundRequests
    .filter((r) => r.status !== "approved")
    .reduce((sum, r) => sum + r.amount, 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => navigate("/compliance")}>
              Compliance
            </Button>
            <Button variant="outline" onClick={() => navigate("/")}>
              Home
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-12 slide-up">
            <h1 className="text-4xl md:text-5xl font-display mb-4">
              Refunds, Incentives & Relief Tracker
            </h1>
            <p className="text-xl text-muted-foreground">
              Track your refund requests and discover eligible tax reliefs under NTA 2025
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12 slide-up">
            <Card className="card-elevated p-6 bg-gradient-to-br from-accent/5 to-accent/10">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle2 className="h-8 w-8 text-accent" />
                <h3 className="text-lg font-semibold text-muted-foreground">Approved Refunds</h3>
              </div>
              <div className="text-3xl font-bold text-accent mb-2">
                {formatCurrency(totalApproved)}
              </div>
              <p className="text-sm text-muted-foreground">Paid or scheduled for payment</p>
            </Card>

            <Card className="card-elevated p-6">
              <div className="flex items-center gap-3 mb-4">
                <Clock className="h-8 w-8 text-orange-500" />
                <h3 className="text-lg font-semibold text-muted-foreground">Pending Refunds</h3>
              </div>
              <div className="text-3xl font-bold mb-2">{formatCurrency(totalPending)}</div>
              <p className="text-sm text-muted-foreground">Under review by NRS</p>
            </Card>

            <Card className="card-elevated p-6">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="h-8 w-8 text-primary" />
                <h3 className="text-lg font-semibold text-muted-foreground">
                  Potential Savings
                </h3>
              </div>
              <div className="text-3xl font-bold mb-2">
                {formatCurrency(
                  eligibleReliefs.reduce((sum, r) => sum + r.potentialSavings, 0)
                )}
              </div>
              <p className="text-sm text-muted-foreground">From eligible reliefs</p>
            </Card>
          </div>

          {/* Active Refund Requests */}
          <div className="mb-12 slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold">Refund Requests</h2>
              <Button className="btn-hero">
                <RefreshCw className="mr-2 h-5 w-5" />
                New Refund Request
              </Button>
            </div>

            <div className="space-y-6">
              {refundRequests.map((request) => {
                const statusInfo = getStatusColor(request.status);
                const StatusIcon = statusInfo.icon;

                return (
                  <Card key={request.id} className="card-elevated p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div
                          className={`w-12 h-12 ${statusInfo.bg} rounded-xl flex items-center justify-center flex-shrink-0`}
                        >
                          <StatusIcon className={`h-6 w-6 ${statusInfo.text}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold">{request.type}</h3>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.bg} ${statusInfo.text}`}
                            >
                              {request.status.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-muted-foreground mb-3">{request.description}</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Request ID</span>
                              <div className="font-mono font-semibold">{request.id}</div>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Requested</span>
                              <div className="font-semibold">{request.requestDate}</div>
                            </div>
                            {request.approvalDate && (
                              <div>
                                <span className="text-muted-foreground">Approved</span>
                                <div className="font-semibold">{request.approvalDate}</div>
                              </div>
                            )}
                            {request.paymentDate && (
                              <div>
                                <span className="text-muted-foreground">Payment</span>
                                <div className="font-semibold">{request.paymentDate}</div>
                              </div>
                            )}
                            {request.estimatedDays && (
                              <div>
                                <span className="text-muted-foreground">Est. Timeline</span>
                                <div className="font-semibold">{request.estimatedDays} days</div>
                              </div>
                            )}
                          </div>
                          {request.status === "processing" && request.estimatedDays && (
                            <div className="mt-4">
                              <Progress
                                value={((45 - request.estimatedDays) / 45) * 100}
                                className="h-2"
                              />
                              <p className="text-xs text-muted-foreground mt-2">
                                Processing: {request.estimatedDays} days remaining
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right ml-6">
                        <div className="text-3xl font-bold text-foreground mb-2">
                          {formatCurrency(request.amount)}
                        </div>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Eligible Reliefs & Incentives */}
          <div className="slide-up">
            <h2 className="text-3xl font-bold mb-6">Eligible Tax Reliefs & Incentives</h2>
            <p className="text-muted-foreground mb-8">
              Based on your profile and transactions, you may qualify for these NTA 2025 incentives
            </p>

            <div className="grid md:grid-cols-3 gap-6">
              {eligibleReliefs.map((relief, index) => (
                <Card key={index} className="card-elevated p-6 hover:border-primary/50 transition-all">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{relief.type}</h3>
                  <p className="text-muted-foreground mb-4">{relief.description}</p>
                  <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                    <div className="text-xs text-muted-foreground mb-1">Requirements</div>
                    <div className="text-sm font-semibold">{relief.requirements}</div>
                  </div>
                  <div className="mb-4">
                    <div className="text-sm text-muted-foreground mb-1">Potential Savings</div>
                    <div className="text-2xl font-bold text-accent">
                      {formatCurrency(relief.potentialSavings)}
                    </div>
                  </div>
                  <Button className="w-full btn-hero">Apply Now</Button>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Refunds;
