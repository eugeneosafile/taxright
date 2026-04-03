import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sparkles, Search, FileText, ChevronRight, BookOpen, HelpCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const KnowledgeHub = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const categories = [
    {
      title: "Personal Income Tax",
      icon: FileText,
      articles: [
        "Understanding the 2026 Tax Brackets",
        "Relief Allowances and Deductions",
        "How to File Your Personal Tax Returns",
        "Tax Exemptions for Low-Income Earners",
      ],
    },
    {
      title: "Corporate Tax",
      icon: BookOpen,
      articles: [
        "Corporate Tax Rate Changes in 2026",
        "Tax Planning for Small Businesses",
        "Claiming Business Expense Deductions",
        "Quarterly Tax Payment Schedule",
      ],
    },
    {
      title: "VAT & Withholding Tax",
      icon: HelpCircle,
      articles: [
        "VAT Registration Requirements",
        "Withholding Tax Rates by Category",
        "Filing VAT Returns Online",
        "VAT on Digital Services",
      ],
    },
  ];

  const faqs = [
    {
      question: "What's new in the Nigeria Tax Act (NTA) 2025?",
      answer: "The NTA 2025 introduces a ₦800,000 annual income exemption threshold, abolishes the Consolidated Relief Allowance (CRA), and replaces it with specific itemized reliefs. Progressive tax bands now range from 0% (up to ₦800k) to 25% (above ₦50M). Key changes include revised corporate tax rates for SMEs and new provisions for digital business taxation.",
    },
    {
      question: "Am I required to file taxes if I earn below ₦800,000?",
      answer: "No. Under the NTA 2025, individuals earning ₦800,000 or below annually are fully exempt from personal income tax. Minimum wage earners are also exempt. However, you may still need to register with FIRS if you're running a business, regardless of income level.",
    },
    {
      question: "How do I calculate my taxable income under NTA 2025?",
      answer: "Your taxable (chargeable) income is calculated by: 1) Check if you're exempt (income ≤ ₦800k or minimum wage earner), 2) Apply specific reliefs like rent relief (20% of annual rent, max ₦500k), pension contributions, NHIS, NHF, and life insurance premiums, 3) Apply the progressive PIT bands to your chargeable income. Note: CRA no longer applies.",
    },
    {
      question: "What documents do I need to file my tax returns?",
      answer: "For individuals: Bank statements, salary slips, evidence of other income sources, TIN certificate, and records of deductible expenses. For businesses: Audited financial statements, VAT records, payroll records, receipts for business expenses, and incorporation documents.",
    },
    {
      question: "Can I file taxes for previous years?",
      answer: "Yes, you can file back taxes for previous years. However, penalties may apply for late filing. It's recommended to consult with a tax expert to understand your specific situation and minimize penalties.",
    },
    {
      question: "How long does tax refund processing take?",
      answer: "Tax refunds in Nigeria typically take 30-90 days after filing, depending on the complexity of your return and FIRS processing times. You can track your refund status on the FIRS portal using your TIN.",
    },
  ];

  const stateGuides = [
    "Lagos State", "Abuja (FCT)", "Rivers", "Kano", "Oyo", "Edo",
    "Delta", "Kaduna", "Ogun", "Enugu", "Anambra", "Imo"
  ];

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
        <div className="container mx-auto max-w-6xl">
          {/* Header */}
          <div className="text-center mb-12 slide-up">
            <h1 className="text-4xl md:text-5xl font-display mb-4">
              Knowledge Hub
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to know about Nigerian taxes, simplified
            </p>
          </div>

          {/* Search */}
          <Card className="card-elevated p-6 mb-12">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search for tax topics, guides, or filing procedures..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12"
              />
            </div>
          </Card>

          {/* Categories */}
          <div className="mb-16">
            <h2 className="text-3xl font-display mb-6">Browse by Topic</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {categories.map((category, index) => (
                <Card key={index} className="card-elevated p-6 hover:border-primary/50 transition-all">
                  <category.icon className="h-12 w-12 text-primary mb-4" />
                  <h3 className="text-xl font-bold mb-4">{category.title}</h3>
                  <ul className="space-y-3">
                    {category.articles.map((article, idx) => (
                      <li key={idx}>
                        <a href="#" className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                          <ChevronRight className="h-4 w-4 mr-2 flex-shrink-0" />
                          {article}
                        </a>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div className="mb-16">
            <h2 className="text-3xl font-display mb-6">Frequently Asked Questions</h2>
            <Card className="card-elevated p-8">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left">
                      <span className="font-semibold">{faq.question}</span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>
          </div>

          {/* State-by-State Guides */}
          <div className="mb-16">
            <h2 className="text-3xl font-display mb-6">State-by-State Filing Guides</h2>
            <Card className="card-elevated p-8">
              <p className="text-muted-foreground mb-6">
                Select your state to view specific filing requirements, deadlines, and contact information
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stateGuides.map((state, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="justify-start h-auto py-3"
                  >
                    {state}
                    <ChevronRight className="ml-auto h-4 w-4" />
                  </Button>
                ))}
              </div>
            </Card>
          </div>

          {/* CTA */}
          <Card className="card-elevated p-8 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20 text-center">
            <h3 className="text-2xl font-bold mb-3">Still Have Questions?</h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Chat with our AI assistant or book a session with a certified tax expert
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="btn-hero h-14" onClick={() => navigate("/ai-assistant")}>
                Ask AI Assistant
              </Button>
              <Button size="lg" variant="outline" className="h-14" onClick={() => navigate("/filing")}>
                Talk to Expert
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeHub;
