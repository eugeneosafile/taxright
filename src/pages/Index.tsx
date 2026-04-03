import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MessageSquare, Calculator, FileCheck, Users, TrendingUp, Shield, ChevronRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-image.jpg";
import aiAssistantIcon from "@/assets/ai-assistant-icon.png";
import dashboardIcon from "@/assets/dashboard-icon.png";
import expertIcon from "@/assets/expert-icon.png";
import logo from "@/assets/logo.png";

const Index = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <img src={logo} alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-foreground/70 hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="text-foreground/70 hover:text-foreground transition-colors">How It Works</a>
            <button onClick={() => navigate('/knowledge-hub')} className="text-foreground/70 hover:text-foreground transition-colors">Resources</button>
            <Button variant="outline" className="rounded-full" onClick={() => navigate('/signin')}>Sign In</Button>
            <Button className="rounded-full bg-gradient-to-r from-primary to-secondary hover:opacity-90" onClick={() => navigate('/signup')}>Get Started</Button>
          </div>
          <Button className="md:hidden" variant="outline" size="icon">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 slide-up">
              <div className="inline-block px-4 py-2 bg-accent/10 text-accent rounded-full text-sm font-semibold">
                2026 Tax Reform Ready
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-display leading-tight">
                Know Your Exact Tax Bill <br />
                in <span className="gradient-text">Seconds</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Get FREE & INSTANT clarity on PIT, VAT, and CIT under the 2026 tax regime.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="btn-hero text-lg h-14" onClick={() => navigate('/calculators')}>
                  <Calculator className="mr-2 h-5 w-5" />
                  Try FREE Calculators
                </Button>
                <Button size="lg" variant="outline" className="btn-secondary-hero text-lg h-14" onClick={() => navigate('/signup')}>
                  Sign Up Free
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
              <div className="flex items-center gap-8 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-accent" />
                  <span>NDPR Compliant</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5 text-accent" />
                  <span>2026 Act Ready</span>
                </div>
              </div>
            </div>
            <div className="relative fade-in">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 rounded-3xl blur-3xl"></div>
              <img 
                src={heroImage} 
                alt="TaxRight.io Platform" 
                className="relative rounded-3xl shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Why TaxRight.io */}
      <section id="features" className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display mb-4">Start Free & Stay in Control.</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Use our instant tax calculators to understand what you owe. When you're ready to file, we'll guide you personally, without stress, confusion, or guesswork.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="card-elevated group hover:border-secondary/50">
              <div className="mb-6 w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Calculator className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-2xl font-bold mb-3">FREE Tax Calculators</h3>
              <p className="text-muted-foreground leading-relaxed">
                Try our PIT, VAT, CIT, and 4 other calculators. No signup required. Calculate your taxes instantly under the 2026 Tax Act.
              </p>
            </Card>

            <Card className="card-elevated group hover:border-accent/50">
              <div className="mb-6 w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <TrendingUp className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Bank Statement Analyzer</h3>
              <p className="text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">Sign up free</span> to upload CSV statements. AI auto-categorizes transactions, finds deductions, and computes your exact tax liability.
              </p>
            </Card>

            <Card className="card-elevated group hover:border-primary/50">
              <div className="mb-6 w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <MessageSquare className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-3">TaxPadi AI Expert</h3>
              <p className="text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">Sign up free</span> to chat with our AI tax expert trained on the 2026 Tax Act. Ask questions in English or Pidgin. Get instant answers.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to tax compliance
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 max-w-5xl mx-auto">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold shadow-primary">
                1
              </div>
              <img src={aiAssistantIcon} alt="AI Assistant" className="w-32 h-32 mx-auto" />
              <h3 className="text-2xl font-bold">Tell Us About You</h3>
              <p className="text-muted-foreground">
                Select your profile (Individual, SME, Corporate) and share your income details or upload bank statements
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-secondary to-accent flex items-center justify-center text-white text-2xl font-bold shadow-primary">
                2
              </div>
              <img src={dashboardIcon} alt="Dashboard" className="w-32 h-32 mx-auto" />
              <h3 className="text-2xl font-bold">AI Analyzes</h3>
              <p className="text-muted-foreground">
                Our AI categorizes transactions, applies deductions, and calculates your exact tax liability
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-white text-2xl font-bold shadow-primary">
                3
              </div>
              <img src={expertIcon} alt="Expert" className="w-32 h-32 mx-auto" />
              <h3 className="text-2xl font-bold">File & Relax</h3>
              <p className="text-muted-foreground">
                Review your summary, file directly, or consult an expert. We handle the rest
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-primary via-secondary to-primary">
        <div className="container mx-auto text-center text-white">
          <h2 className="text-4xl md:text-5xl font-display mb-6">
            Ready to Simplify Your Taxes?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of Nigerians who trust TaxRight.io for smart, compliant tax management
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-primary hover:bg-accent hover:text-white text-lg h-14 px-8 transition-colors" onClick={() => navigate('/signup')}>
              Start Free Trial
              <Sparkles className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="border-2 border-white text-white bg-white/10 hover:bg-accent hover:border-accent backdrop-blur-sm text-lg h-14 px-8 transition-colors" onClick={() => navigate('/filing')}>
              Get Filing Help
              <Users className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src={logo} alt="TaxRight.io" className="h-8 w-auto" />
              </div>
              <p className="text-sm text-muted-foreground">
                Smart tax compliance for modern Nigeria
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                <li><button onClick={() => navigate('/calculators')} className="hover:text-foreground transition-colors">Free Calculators</button></li>
                <li><button onClick={() => navigate('/knowledge-hub')} className="hover:text-foreground transition-colors">Knowledge Hub</button></li>
                <li><button onClick={() => navigate('/ai-assistant')} className="hover:text-foreground transition-colors">AI Assistant</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><button onClick={() => navigate('/filing')} className="hover:text-foreground transition-colors">Filing Help</button></li>
                <li><button onClick={() => navigate('/compliance')} className="hover:text-foreground transition-colors">Compliance Center</button></li>
                <li><button onClick={() => navigate('/refunds')} className="hover:text-foreground transition-colors">Refunds & Incentives</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><span className="text-muted-foreground/60 cursor-default">Privacy Policy</span></li>
                <li><span className="text-muted-foreground/60 cursor-default">Terms of Service</span></li>
                <li><span className="text-muted-foreground/60 cursor-default">NDPR Compliance</span></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
            <p>&copy; 2025 TaxRight.io. All rights reserved. Built for the 2026 Nigeria Tax Act.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
