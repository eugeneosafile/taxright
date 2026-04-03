import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Mail, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // TODO: Replace with actual Lovable Cloud auth when enabled
    setTimeout(() => {
      setEmailSent(true);
      toast.success("Password reset link sent! Check your email.");
      setIsLoading(false);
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
          <Button variant="ghost" onClick={() => navigate("/signin")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Sign In
          </Button>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-md">
          <div className="text-center mb-8 slide-up">
            <h1 className="text-4xl md:text-5xl font-display mb-4">
              Reset Password
            </h1>
            <p className="text-xl text-muted-foreground">
              Enter your email and we'll send you a reset link
            </p>
          </div>

          <Card className="card-elevated p-8">
            {!emailSent ? (
              <form onSubmit={handleSubmit} className="space-y-6">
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

                <Button type="submit" size="lg" className="w-full btn-hero" disabled={isLoading}>
                  {isLoading ? "Sending..." : "Send Reset Link"}
                </Button>
              </form>
            ) : (
              <div className="text-center space-y-6">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
                  <Mail className="h-8 w-8 text-accent" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Check Your Email</h3>
                  <p className="text-muted-foreground">
                    We've sent a password reset link to <strong>{email}</strong>
                  </p>
                </div>
                <Button onClick={() => navigate("/signin")} className="w-full">
                  Back to Sign In
                </Button>
              </div>
            )}

            {!emailSent && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => navigate("/signin")}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Remember your password?{" "}
                  <span className="text-primary font-semibold hover:underline">Sign in</span>
                </button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
