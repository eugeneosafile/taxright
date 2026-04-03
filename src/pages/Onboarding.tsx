import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Mail, Lock, User, CheckCircle2, Building2, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Onboarding = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [userType, setUserType] = useState("");
  const [tin, setTin] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleStepOne = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleStepTwo = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // TODO: Replace with actual Lovable Cloud auth when enabled
    setTimeout(() => {
      localStorage.setItem("taxright_user", JSON.stringify({ 
        name, 
        email, 
        phone, 
        userType, 
        tin 
      }));
      toast.success("Account created successfully!");
      setIsLoading(false);
      navigate("/dashboard");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <Button variant="ghost" onClick={() => navigate("/")}>Back to Home</Button>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-md">
          <div className="text-center mb-8 slide-up">
            <h1 className="text-4xl md:text-5xl font-display mb-4">
              Create Your Free Account
            </h1>
            <p className="text-xl text-muted-foreground">
              Step {step} of 2 — {step === 1 ? "Account Details" : "Profile Information"}
            </p>
          </div>

          <Card className="card-elevated p-8">
            {step === 1 ? (
              <form onSubmit={handleStepOne} className="space-y-6">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative mt-2">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="e.g., Chinedu Okafor"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative mt-2">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="e.g., chinedu@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                      required
                      minLength={6}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Minimum 6 characters
                  </p>
                </div>

                <Button type="submit" size="lg" className="w-full btn-hero">
                  Continue to Profile Setup
                </Button>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-5 w-5 text-accent flex-shrink-0" />
                    <span>Upload & analyze CSV bank statements</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-5 w-5 text-accent flex-shrink-0" />
                    <span>Chat with TaxPadi AI tax expert</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-5 w-5 text-accent flex-shrink-0" />
                    <span>Personalized deduction recommendations</span>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleStepTwo} className="space-y-6">
                <div>
                  <Label htmlFor="userType">I am a...</Label>
                  <Select value={userType} onValueChange={setUserType} required>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select your profile type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="individual">Individual Taxpayer</SelectItem>
                      <SelectItem value="sme">Small & Medium Enterprise (SME)</SelectItem>
                      <SelectItem value="corporate">Corporate Entity</SelectItem>
                      <SelectItem value="freelancer">Freelancer / Self-Employed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative mt-2">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="e.g., +234 801 234 5678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="tin">Tax Identification Number (TIN)</Label>
                  <div className="relative mt-2">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="tin"
                      type="text"
                      placeholder="e.g., 12345678-0001"
                      value={tin}
                      onChange={(e) => setTin(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Optional — You can add this later
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                    Back
                  </Button>
                  <Button type="submit" size="lg" className="flex-1 btn-hero" disabled={isLoading}>
                    {isLoading ? "Creating Account..." : "Complete Signup"}
                  </Button>
                </div>
              </form>
            )}

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => navigate("/signin")}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Already have an account?{" "}
                <span className="text-primary font-semibold hover:underline">Sign in</span>
              </button>
            </div>

            <p className="text-xs text-muted-foreground text-center mt-6">
              By signing up, you agree to our Terms of Service and Privacy Policy. Your data is encrypted and secure.
            </p>
          </Card>

          <div className="mt-8 text-center">
            <Button variant="outline" onClick={() => navigate("/calculators")}>
              Continue with FREE Calculators (No Signup)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
