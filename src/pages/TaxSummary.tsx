import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Download, MessageSquare, Users, CheckCircle, ChevronRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { formatCurrency } from "@/utils/taxCalculations";

const TaxSummary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { result, userType } = location.state || {};

  useEffect(() => {
    if (!result) {
      navigate("/signup");
    }
  }, [result, navigate]);

  if (!result) {
    return null;
  }

  const isPersonal = userType === "individual";

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <Button variant="outline" onClick={() => navigate("/")}>Home</Button>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Success Banner */}
          <div className="text-center mb-12 slide-up">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent/10 mb-6">
              <CheckCircle className="h-10 w-10 text-accent" />
            </div>
            <h1 className="text-4xl md:text-5xl font-display mb-4">
              Your Tax Summary is Ready!
            </h1>
            <p className="text-xl text-muted-foreground">
              Here's your estimated tax liability for 2026
            </p>
          </div>

          {/* Main Summary Card */}
          <Card className="card-elevated p-8 mb-8">
            <div className="space-y-6">
              {isPersonal ? (
                <>
                  <div className="flex items-center justify-between py-4 border-b">
                    <span className="text-muted-foreground text-lg">Gross Income</span>
                    <span className="text-2xl font-bold">{formatCurrency(result.grossIncome)}</span>
                  </div>
                  <div className="flex items-center justify-between py-4 border-b">
                    <span className="text-muted-foreground text-lg">Relief Allowance</span>
                    <span className="text-2xl font-bold text-accent">
                      -{formatCurrency(result.grossIncome - result.taxableIncome)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-4 border-b">
                    <span className="text-muted-foreground text-lg">Taxable Income</span>
                    <span className="text-2xl font-bold">{formatCurrency(result.taxableIncome)}</span>
                  </div>
                  <div className="flex items-center justify-between py-6 bg-primary/5 -mx-8 px-8 rounded-lg">
                    <span className="text-xl font-semibold">Total Tax Liability</span>
                    <span className="text-3xl font-bold text-primary">{formatCurrency(result.totalTax)}</span>
                  </div>
                  <div className="flex items-center justify-between py-4">
                    <span className="text-muted-foreground text-lg">Effective Tax Rate</span>
                    <span className="text-2xl font-bold">{result.effectiveRate.toFixed(2)}%</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between py-4 border-b">
                    <span className="text-muted-foreground text-lg">Revenue</span>
                    <span className="text-2xl font-bold">{formatCurrency(result.revenue)}</span>
                  </div>
                  <div className="flex items-center justify-between py-4 border-b">
                    <span className="text-muted-foreground text-lg">Expenses</span>
                    <span className="text-2xl font-bold text-red-500">
                      -{formatCurrency(result.expenses)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-4 border-b">
                    <span className="text-muted-foreground text-lg">Taxable Profit</span>
                    <span className="text-2xl font-bold">{formatCurrency(result.taxableProfit)}</span>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4 py-4">
                    <div className="bg-secondary/5 p-4 rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">Corporate Tax</div>
                      <div className="text-2xl font-bold text-secondary">
                        {formatCurrency(result.corporateTax)}
                      </div>
                    </div>
                    <div className="bg-accent/5 p-4 rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">VAT (7.5%)</div>
                      <div className="text-2xl font-bold text-accent">
                        {formatCurrency(result.vat)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-6 bg-primary/5 -mx-8 px-8 rounded-lg">
                    <span className="text-xl font-semibold">Total Tax Liability</span>
                    <span className="text-3xl font-bold text-primary">{formatCurrency(result.totalTax)}</span>
                  </div>
                </>
              )}
            </div>
          </Card>

          {/* Tax Breakdown */}
          {isPersonal && result.breakdown && (
            <Card className="card-elevated p-8 mb-8">
              <h3 className="text-2xl font-bold mb-6">Tax Breakdown by Bracket</h3>
              <div className="space-y-4">
                {result.breakdown.map((item: any, index: number) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b last:border-0">
                    <span className="text-muted-foreground">{item.bracket}</span>
                    <span className="font-bold">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <Button size="lg" className="h-14 btn-hero" onClick={() => navigate("/filing")}>
              <Download className="mr-2 h-5 w-5" />
              Get Filing Help
            </Button>
            <Button size="lg" variant="outline" className="h-14" onClick={() => navigate("/ai-assistant")}>
              <MessageSquare className="mr-2 h-5 w-5" />
              Ask AI Questions
            </Button>
            <Button size="lg" variant="outline" className="h-14" onClick={() => navigate("/filing")}>
              <Users className="mr-2 h-5 w-5" />
              Consult Expert
            </Button>
          </div>

          {/* Upgrade CTA */}
          <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-3">Need Help With Your Taxes?</h3>
              <p className="text-muted-foreground mb-6">
                Let our certified experts handle your tax filing. Professional assistance for accurate, timely submissions.
              </p>
              <Button size="lg" className="btn-hero h-14" onClick={() => navigate("/filing")}>
                Get Professional Help
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TaxSummary;
