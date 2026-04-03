import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sparkles, Send, Upload, FileText, Calculator, Users, Mic } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthGuard } from "@/components/AuthGuard";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const AIAssistant = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hey there 👋, I'm TaxPadi — your AI tax buddy! I can help you calculate taxes, understand the 2026 Tax Act, answer questions in English or Pidgin, and guide you through deductions. How I fit help you today?",
    },
  ]);
  const [input, setInput] = useState("");

  const quickActions = [
    { label: "Calculate My Tax", icon: Calculator, action: () => navigate("/calculators") },
    { label: "Upload Statement", icon: Upload, action: () => navigate("/statement-analyzer") },
    { label: "Filing Guide", icon: FileText, action: () => navigate("/knowledge-hub") },
    { label: "Talk to Expert", icon: Users, action: () => navigate("/filing") },
  ];

  const sampleQuestions = [
    "What's the personal income tax rate for 2026?",
    "Am I exempt if I earn under ₦800k?",
    "How do I calculate VAT for my business?",
    "What deductions can I claim?",
  ];

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);

    // Simulate AI response
    setTimeout(() => {
      let response = "";
      
      if (input.toLowerCase().includes("tax rate") || input.toLowerCase().includes("rate")) {
        response = "Under the Nigeria Tax Act (NTA) 2025, personal income tax rates are:\n\n• ₦0 - ₦800k: 0% (exempt)\n• ₦800k - ₦3M: 15%\n• ₦3M - ₦12M: 18%\n• ₦12M - ₦25M: 21%\n• ₦25M - ₦50M: 23%\n• Above ₦50M: 25%\n\nWould you like me to calculate your exact tax liability?";
      } else if (input.toLowerCase().includes("exempt")) {
        response = "Under the Nigeria Tax Act (NTA) 2025, you're fully exempt from personal income tax if your annual income is ₦800,000 or below, or if you're a minimum wage earner.\n\nNote: The old Consolidated Relief Allowance (CRA) has been abolished and replaced with specific itemized reliefs like rent relief (capped at ₦500k).\n\nWant to see how this applies to your income?";
      } else if (input.toLowerCase().includes("vat")) {
        response = "VAT in Nigeria is 7.5% under the NTA 2025. It applies to most goods and services, but some items are exempt (basic food items, medical services, etc.).\n\nFor businesses, you charge VAT on sales and can claim back VAT paid on purchases. Would you like help calculating your VAT liability?";
      } else if (input.toLowerCase().includes("deduction")) {
        response = "Under the NTA 2025, common reliefs include:\n\n• Rent Relief: 20% of annual rent paid (max ₦500,000)\n• Pension contributions (up to 10% of pensionable income)\n• NHIS contributions\n• Life insurance premiums\n• National Housing Fund contributions\n• Mortgage interest\n\nNote: The old CRA has been abolished. Only specific itemized reliefs apply now.\n\nShall I help you calculate your reliefs?";
      } else {
        response = "I understand you're asking about: \"" + input + "\"\n\nI can help you with:\n• Tax calculations\n• Understanding tax brackets\n• Deductions and reliefs\n• Filing procedures\n• 2026 Tax Act changes\n\nWould you like me to calculate your tax liability, or do you have a specific question about the tax law?";
      }

      const aiMessage: Message = { role: "assistant", content: response };
      setMessages((prev) => [...prev, aiMessage]);
    }, 800);

    setInput("");
  };

  return (
    <AuthGuard featureName="TaxPadi AI">
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <Button variant="outline" onClick={() => navigate("/")}>Exit Chat</Button>
        </div>
      </nav>

      <div className="pt-24 pb-32 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Chat Area */}
            <div className="lg:col-span-2">
              <Card className="card-elevated h-[calc(100vh-16rem)] flex flex-col">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} slide-up`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-6 py-4 ${
                          msg.role === "user"
                            ? "bg-gradient-to-r from-primary to-secondary text-white"
                            : "bg-muted"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input Area */}
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Ask me anything about taxes..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSend()}
                      className="flex-1 h-12"
                    />
                    <Button size="icon" variant="outline" className="h-12 w-12">
                      <Mic className="h-5 w-5" />
                    </Button>
                    <Button size="icon" className="h-12 w-12 btn-hero" onClick={handleSend}>
                      <Send className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Side Panel */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card className="card-elevated p-6">
                <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  {quickActions.map((action, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full justify-start h-12"
                      onClick={action.action}
                    >
                      <action.icon className="mr-2 h-5 w-5" />
                      {action.label}
                    </Button>
                  ))}
                </div>
              </Card>

              {/* Sample Questions */}
              <Card className="card-elevated p-6">
                <h3 className="text-xl font-bold mb-4">Try Asking...</h3>
                <div className="space-y-2">
                  {sampleQuestions.map((question, index) => (
                    <button
                      key={index}
                      className="w-full text-left text-sm p-3 rounded-lg bg-muted hover:bg-muted/70 transition-colors"
                      onClick={() => setInput(question)}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </Card>

              {/* Pro Features CTA */}
              <Card className="card-elevated p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
                <h3 className="text-lg font-bold mb-2">Need More Help?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect with certified tax professionals for personalized guidance
                </p>
                <Button size="sm" className="w-full btn-hero" onClick={() => navigate("/filing")}>
                  Get Expert Help
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
    </AuthGuard>
  );
};

export default AIAssistant;
