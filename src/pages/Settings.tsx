import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Bell, Lock, CreditCard, LogOut, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const Settings = () => {
  const navigate = useNavigate();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [taxReminders, setTaxReminders] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem("taxright_user");
    localStorage.removeItem("taxright_pit_result");
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center cursor-pointer" onClick={() => navigate("/dashboard")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => navigate("/dashboard")}>Dashboard</Button>
            <Button variant="ghost" onClick={() => navigate("/profile")}>
              <User className="h-4 w-4 mr-2" />
              Profile
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-12 slide-up">
            <h1 className="text-4xl md:text-5xl font-display mb-4">Settings</h1>
            <p className="text-xl text-muted-foreground">
              Manage your account preferences and notifications
            </p>
          </div>

          <div className="space-y-6">
            {/* Notifications */}
            <Card className="card-elevated p-8">
              <div className="flex items-center gap-3 mb-6">
                <Bell className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold">Notifications</h2>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email-notif" className="text-base font-semibold">
                      Email Notifications
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Receive updates and alerts via email
                    </p>
                  </div>
                  <Switch
                    id="email-notif"
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="sms-notif" className="text-base font-semibold">
                      SMS Notifications
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Get text messages for important updates
                    </p>
                  </div>
                  <Switch
                    id="sms-notif"
                    checked={smsNotifications}
                    onCheckedChange={setSmsNotifications}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="tax-reminders" className="text-base font-semibold">
                      Tax Deadline Reminders
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Never miss a filing deadline
                    </p>
                  </div>
                  <Switch
                    id="tax-reminders"
                    checked={taxReminders}
                    onCheckedChange={setTaxReminders}
                  />
                </div>
              </div>
            </Card>

            {/* Security */}
            <Card className="card-elevated p-8">
              <div className="flex items-center gap-3 mb-6">
                <Lock className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold">Security</h2>
              </div>

              <div className="space-y-4">
                <Button variant="outline" className="w-full justify-start" onClick={() => navigate("/forgot-password")}>
                  <Lock className="h-4 w-4 mr-3" />
                  Change Password
                </Button>

                <div className="pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-3">
                    Two-factor authentication adds an extra layer of security
                  </p>
                  <Button variant="outline" disabled>
                    Enable 2FA (Coming Soon)
                  </Button>
                </div>
              </div>
            </Card>

            {/* Billing */}
            <Card className="card-elevated p-8">
              <div className="flex items-center gap-3 mb-6">
                <CreditCard className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold">Plan & Billing</h2>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <p className="font-semibold">Current Plan</p>
                    <p className="text-sm text-muted-foreground">Free Plan</p>
                  </div>
                  <span className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-semibold">
                    Active
                  </span>
                </div>

                <p className="text-sm text-muted-foreground">
                  Enjoy unlimited access to calculators, AI assistant, and statement analyzer. Premium plans coming soon.
                </p>
              </div>
            </Card>

            {/* Danger Zone */}
            <Card className="card-elevated p-8 border-destructive/20">
              <div className="flex items-center gap-3 mb-6">
                <LogOut className="h-6 w-6 text-destructive" />
                <h2 className="text-2xl font-bold text-destructive">Danger Zone</h2>
              </div>

              <div className="space-y-4">
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Log Out
                </Button>

                <p className="text-sm text-muted-foreground text-center">
                  Need to delete your account? Contact support@taxright.io
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
