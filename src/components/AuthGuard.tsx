import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, Sparkles } from "lucide-react";

interface AuthGuardProps {
  children: React.ReactNode;
  featureName: string;
}

export const AuthGuard = ({ children, featureName }: AuthGuardProps) => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    // TODO: Replace with actual auth check when Lovable Cloud is enabled
    // For MVP, everyone needs to sign up
    const checkAuth = () => {
      // Simulate auth check - replace with actual Supabase auth
      const hasAccount = localStorage.getItem("taxright_user");
      setIsAuthenticated(!!hasAccount);
    };
    
    checkAuth();
  }, []);

  if (isAuthenticated === null) {
    // Loading state
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
              <Sparkles className="h-6 w-6 text-secondary" />
              <span className="text-2xl font-display font-bold gradient-text">TaxRight.io</span>
            </div>
            <Button variant="outline" onClick={() => navigate("/")}>Home</Button>
          </div>
        </nav>

        <div className="pt-32 pb-20 px-4">
          <div className="container mx-auto max-w-2xl">
            <Card className="card-elevated p-12 text-center">
              <div className="mb-8">
                <div className="w-24 h-24 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-6">
                  <Lock className="h-12 w-12 text-primary" />
                </div>
                <h1 className="text-3xl md:text-4xl font-display mb-4">
                  Sign Up Free to Unlock {featureName}
                </h1>
                <p className="text-xl text-muted-foreground mb-8">
                  Our FREE calculators are available to everyone. But to access premium features like bank statement analysis and TaxPadi AI, you need a free account.
                </p>
              </div>

              <div className="space-y-4 text-left mb-8 max-w-md mx-auto">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-accent text-sm">✓</span>
                  </div>
                  <p className="text-muted-foreground">Upload and analyze CSV bank statements</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-accent text-sm">✓</span>
                  </div>
                  <p className="text-muted-foreground">Chat with TaxPadi AI in English or Pidgin</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-accent text-sm">✓</span>
                  </div>
                  <p className="text-muted-foreground">Get personalized deduction recommendations</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-accent text-sm">✓</span>
                  </div>
                  <p className="text-muted-foreground">Save and track multiple calculations</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="btn-hero text-lg h-14" onClick={() => navigate("/signup")}>
                  Sign Up Free — No Credit Card
                </Button>
                <Button size="lg" variant="outline" className="text-lg h-14" onClick={() => navigate("/signin")}>
                  Already Have Account? Sign In
                </Button>
              </div>

              <p className="text-sm text-muted-foreground mt-6">
                Continue without signup? <button onClick={() => navigate("/calculators")} className="text-primary hover:underline font-semibold">Try Free Calculators</button>
              </p>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
