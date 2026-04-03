import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { User } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Calculators = () => {
  const navigate = useNavigate();

  const calculators = [
    {
      title: "Personal Income Tax",
      description: "Calculate PIT based on 2026 progressive brackets (0%-25%)",
      icon: User,
      color: "text-primary",
      bgColor: "bg-primary/10",
      path: "/calculators/pit",
      example: "Example: ₦3M income → ₦300k tax",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate("/knowledge-hub")}>
              Knowledge Hub
            </Button>
            <Button variant="outline" onClick={() => navigate("/")}>
              Home
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-12 slide-up">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display mb-4">
              Free PIT Calculator
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Estimate your personal income tax under the Nigeria Tax Act 2026. 100% FREE. No signup required.
            </p>
          </div>

          <div className="max-w-md mx-auto mb-12">
            {calculators.map((calc, index) => (
              <Card
                key={index}
                className="card-elevated p-6 hover:border-primary/50 transition-all cursor-pointer"
                onClick={() => navigate(calc.path)}
              >
                <div className={`w-14 h-14 rounded-xl ${calc.bgColor} flex items-center justify-center mb-4`}>
                  <calc.icon className={`h-7 w-7 ${calc.color}`} />
                </div>
                <h3 className="text-xl font-bold mb-2">{calc.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{calc.description}</p>
                <div className="text-xs bg-muted/50 rounded-lg p-2">
                  <span className="font-semibold">Quick Tip:</span> {calc.example}
                </div>
                <Button className="w-full mt-4" variant="outline">
                  Calculate Now →
                </Button>
              </Card>
            ))}
          </div>

          {/* Accuracy Note */}
          <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
            <h3 className="text-2xl font-bold mb-4">About These Calculators</h3>
            <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
              <div>
                <h4 className="font-semibold text-foreground mb-2">✓ Fully Compliant</h4>
                <p>All calculations follow the Nigeria Tax Act 2026 specifications exactly as published by FIRS.</p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">✓ Client-Side Only</h4>
                <p>Everything runs in your browser. Your data never leaves your device.</p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">✓ Validated Logic</h4>
                <p>Each calculator has been tested with acceptance examples provided by tax authorities.</p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">✓ No Backend Required</h4>
                <p>Pure TypeScript functions with strong type safety and validation using Zod.</p>
              </div>
            </div>
          </Card>

          {/* Signup CTA */}
          <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 mt-8 text-center">
            <h3 className="text-2xl font-bold mb-3">Want More Features?</h3>
            <p className="text-muted-foreground max-w-xl mx-auto mb-6">
              Sign up for FREE to unlock bank statement uploads, CIT & VAT calculators, AI assistant, and personalized tax guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="btn-hero" onClick={() => navigate("/signup")}>
                Sign Up Free
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate("/signin")}>
                Already have an account? Sign In
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Calculators;
