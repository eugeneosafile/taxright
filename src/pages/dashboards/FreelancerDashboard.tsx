import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Receipt, FileText, Bot, TrendingUp, AlertCircle, Settings as SettingsIcon, User, BadgeDollarSign } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import RecentUploadsWidget from "@/components/RecentUploadsWidget";

const FreelancerDashboard = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("taxright_user");
    if (!storedUser) {
      navigate("/signin");
      return;
    }
    
    const user = JSON.parse(storedUser);
    setUserName(user.name || "User");
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center cursor-pointer" onClick={() => navigate("/dashboard/freelancer")}>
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
              Freelancer Tax Dashboard — Self-employment taxes made simple
            </p>
          </div>

          {/* Quick Actions - Freelancer: PIT, VAT, WHT & CGT */}
          <h2 className="text-2xl font-bold mb-6">Tax Calculators</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            <Card
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/detailed-pit-calculator")}
            >
              <User className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Personal Income Tax (PIT)</h3>
              <p className="text-sm text-muted-foreground">Calculate tax on your freelance income</p>
            </Card>

            <Card
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/detailed-vat-calculator")}
            >
              <Receipt className="h-10 w-10 text-purple-600 mb-4" />
              <h3 className="font-bold text-lg mb-2">VAT Calculator</h3>
              <p className="text-sm text-muted-foreground">Track VAT on your freelance services at 7.5%</p>
            </Card>

            {/* WHT - Available for Freelancers */}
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
              <p className="text-sm text-muted-foreground">CGT on asset sales at 10%</p>
            </Card>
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
              <p className="text-sm text-muted-foreground">Get answers to freelancer tax questions</p>
            </Card>

            <Card 
              className="card-elevated p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => navigate("/filing")}
            >
              <FileText className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Get Filing Help</h3>
              <p className="text-sm text-muted-foreground">Professional filing assistance</p>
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
                      <span className="font-semibold">Profile Completion</span>
                      <span className="text-sm text-muted-foreground">60%</span>
                    </div>
                    <Progress value={60} className="h-3" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold">Income Documentation</span>
                      <span className="text-sm text-muted-foreground">30%</span>
                    </div>
                    <Progress value={30} className="h-3" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold">Tax Filing</span>
                      <span className="text-sm text-muted-foreground">0%</span>
                    </div>
                    <Progress value={0} className="h-3" />
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-border flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold mb-1">Track your freelance income</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      Upload invoices and bank statements for accurate records
                    </p>
                    <Button variant="outline" onClick={() => navigate("/statement-analyzer")}>
                      Upload Statements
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
                  Tax guides for freelancers and self-employed
                </p>
                <Button variant="outline" onClick={() => navigate("/knowledge-hub")}>
                  Explore Resources
                </Button>
              </Card>

              <Card className="card-elevated p-6">
                <FileText className="h-8 w-8 text-primary mb-4" />
                <h3 className="font-bold text-lg mb-2">Filing Support</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect with tax professionals who understand freelancers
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

export default FreelancerDashboard;
