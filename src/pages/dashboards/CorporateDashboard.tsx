import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Building2, Receipt, FileText, Bot, TrendingUp, AlertCircle, Settings as SettingsIcon, User, BadgeDollarSign, Landmark } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import RecentUploadsWidget from "@/components/RecentUploadsWidget";

const CorporateDashboard = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [userType, setUserType] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("taxright_user");
    if (!storedUser) {
      navigate("/signin");
      return;
    }
    
    const user = JSON.parse(storedUser);
    setUserName(user.name || "User");
    setUserType(user.userType || "Corporate");
  }, [navigate]);

  const getUserTypeLabel = () => {
    switch (userType) {
      case "sme": return "SME";
      case "corporate": return "Corporate";
      case "freelancer": return "Freelancer";
      default: return "Corporate";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center cursor-pointer" onClick={() => navigate("/dashboard/business")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/profile")}>
              <User className="h-4 w-4 mr-2" />
              Profile
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate("/settings")}>
              <SettingsIcon className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Welcome Header */}
          <div className="mb-12 slide-up">
            <h1 className="text-4xl md:text-5xl font-display mb-2">
              Welcome back, {userName}!
            </h1>
            <p className="text-xl text-muted-foreground">
              {getUserTypeLabel()} Tax Dashboard — Business tax compliance simplified
            </p>
          </div>

          {/* Quick Actions - SME: CIT, VAT, WHT & CGT / Corporate: CIT, VAT, WHT, CGT, ETR, Free Zone */}
          <h2 className="text-2xl font-bold mb-6">Tax Calculators</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            <Card
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/detailed-cit-calculator")}
            >
              <Building2 className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="font-bold text-lg mb-2">Company Tax (CIT)</h3>
              <p className="text-sm text-muted-foreground">Corporate income tax at 30% + Development Levy</p>
            </Card>

            <Card
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/detailed-vat-calculator")}
            >
              <Receipt className="h-10 w-10 text-purple-600 mb-4" />
              <h3 className="font-bold text-lg mb-2">VAT Calculator</h3>
              <p className="text-sm text-muted-foreground">Output VAT, Input VAT at 7.5%</p>
            </Card>

            {/* WHT - Available to both SME and Corporate */}
            <Card
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/detailed-wht-calculator")}
            >
              <FileText className="h-10 w-10 text-orange-500 mb-4" />
              <h3 className="font-bold text-lg mb-2">Withholding Tax (WHT)</h3>
              <p className="text-sm text-muted-foreground">WHT with treaty relief & credit notes</p>
            </Card>

            <Card
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/calculators/cgt")}
            >
              <BadgeDollarSign className="h-10 w-10 text-purple-500 mb-4" />
              <h3 className="font-bold text-lg mb-2">Capital Gains Tax</h3>
              <p className="text-sm text-muted-foreground">CGT on asset disposals at 30%</p>
            </Card>

            {/* ETR & Free Zone - Corporate only */}
            {userType === "corporate" && (
              <>
                <Card
                  className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => navigate("/calculators/etr")}
                >
                  <TrendingUp className="h-10 w-10 text-orange-500 mb-4" />
                  <h3 className="font-bold text-lg mb-2">ETR Top-Up</h3>
                  <p className="text-sm text-muted-foreground">Minimum 15% effective tax rate for large companies</p>
                </Card>

                <Card
                  className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => navigate("/calculators/free-zone")}
                >
                  <Landmark className="h-10 w-10 text-green-600 mb-4" />
                  <h3 className="font-bold text-lg mb-2">Free Zone Profits</h3>
                  <p className="text-sm text-muted-foreground">Tax on customs-territory sales</p>
                </Card>
              </>
            )}
          </div>

          {/* Tools Section */}
          <h2 className="text-2xl font-bold mb-6">Tools & Support</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            <Card
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/ai-assistant")}
            >
              <Bot className="h-10 w-10 text-accent mb-4" />
              <h3 className="font-bold text-lg mb-2">TaxPadi</h3>
              <p className="text-sm text-muted-foreground">Get instant answers to business tax questions</p>
            </Card>

            <Card 
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/filing")}
            >
              <FileText className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Get Filing Help</h3>
              <p className="text-sm text-muted-foreground">Professional filing assistance for businesses</p>
            </Card>

            <Card 
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/statement-analyzer")}
            >
              <TrendingUp className="h-10 w-10 text-secondary mb-4" />
              <h3 className="font-bold text-lg mb-2">Statement Analyzer</h3>
              <p className="text-sm text-muted-foreground">Upload & analyze bank statements</p>
            </Card>
          </div>

          {/* Recent Uploads & Compliance Progress */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <RecentUploadsWidget />
            
            <div>
              <h2 className="text-2xl font-bold mb-6">Tax Compliance Progress</h2>
              <Card className="card-elevated p-8">
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold">Company Profile</span>
                      <span className="text-sm text-muted-foreground">60%</span>
                    </div>
                    <Progress value={60} className="h-3" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold">Financial Documents</span>
                      <span className="text-sm text-muted-foreground">30%</span>
                    </div>
                    <Progress value={30} className="h-3" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold">Tax Returns</span>
                      <span className="text-sm text-muted-foreground">0%</span>
                    </div>
                    <Progress value={0} className="h-3" />
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-border flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold mb-1">Complete your company profile</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      Add company details for accurate tax calculations
                    </p>
                    <Button variant="outline" onClick={() => navigate("/profile")}>
                      Update Profile
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Quick Links</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="card-elevated p-6">
                <TrendingUp className="h-8 w-8 text-accent mb-4" />
                <h3 className="font-bold text-lg mb-2">Knowledge Hub</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Learn about Nigeria Tax Act 2026 for businesses
                </p>
                <Button variant="outline" onClick={() => navigate("/knowledge-hub")}>
                  Explore Resources
                </Button>
              </Card>

              <Card className="card-elevated p-6">
                <FileText className="h-8 w-8 text-primary mb-4" />
                <h3 className="font-bold text-lg mb-2">Filing Support</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect with certified tax professionals for business filings
                </p>
                <Button variant="outline" onClick={() => navigate("/filing")}>
                  Get Help Now
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CorporateDashboard;
