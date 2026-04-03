import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Users, Star, FileCheck, Send, MessageSquare, Shield, Award, Clock, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";

interface TaxExpert {
  id: string;
  name: string;
  title: string;
  specialization: string[];
  rating: number;
  reviewCount: number;
  yearsExperience: number;
  certifications: string[];
  avatar: string;
  reviews: { author: string; text: string; rating: number }[];
  available: boolean;
}

const Filing = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [selectedExpert, setSelectedExpert] = useState<string | null>(null);
  const [showConfirmationDialog, setShowConfirmationDialog] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const taxExperts: TaxExpert[] = [
    {
      id: "exp-001",
      name: "Dr. Adaobi Okonkwo",
      title: "Principal Tax Consultant",
      specialization: ["Personal Income Tax", "High Net Worth Individuals", "Expatriate Taxation"],
      rating: 4.9,
      reviewCount: 156,
      yearsExperience: 15,
      certifications: ["ICAN", "CITN", "ACCA"],
      avatar: "AO",
      reviews: [
        { author: "Chukwuma E.", text: "Exceptional service! Dr. Okonkwo handled my complex tax situation with expertise.", rating: 5 },
        { author: "Ngozi A.", text: "Very professional and thorough. Saved me significant tax through proper deductions.", rating: 5 },
      ],
      available: true,
    },
    {
      id: "exp-002",
      name: "Mr. Babatunde Afolabi",
      title: "Senior Tax Advisor",
      specialization: ["Corporate Tax", "VAT Compliance", "Transfer Pricing"],
      rating: 4.8,
      reviewCount: 98,
      yearsExperience: 12,
      certifications: ["ICAN", "CITN"],
      avatar: "BA",
      reviews: [
        { author: "Olumide K.", text: "Excellent understanding of Nigerian tax laws. Highly recommend for businesses.", rating: 5 },
        { author: "Funke O.", text: "Helped restructure our tax approach and ensured full compliance.", rating: 4 },
      ],
      available: true,
    },
    {
      id: "exp-003",
      name: "Mrs. Hauwa Ibrahim",
      title: "Tax Compliance Specialist",
      specialization: ["SME Taxation", "Tax Audits", "FIRS Representations"],
      rating: 4.7,
      reviewCount: 73,
      yearsExperience: 9,
      certifications: ["CITN", "ACA"],
      avatar: "HI",
      reviews: [
        { author: "Aminu M.", text: "Very responsive and knowledgeable. Made filing stress-free.", rating: 5 },
        { author: "Chidinma P.", text: "Great communication throughout the process.", rating: 4 },
      ],
      available: true,
    },
    {
      id: "exp-004",
      name: "Mr. Emmanuel Okafor",
      title: "International Tax Expert",
      specialization: ["Cross-Border Transactions", "Tax Treaties", "Withholding Tax"],
      rating: 4.9,
      reviewCount: 64,
      yearsExperience: 18,
      certifications: ["ICAN", "CITN", "CPA"],
      avatar: "EO",
      reviews: [
        { author: "David N.", text: "Best expert for international tax matters. Exceptional knowledge.", rating: 5 },
        { author: "Stella U.", text: "Handled our complex cross-border situation perfectly.", rating: 5 },
      ],
      available: false,
    },
  ];

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  const handleFileWithTaxRight = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to request filing assistance");
      navigate("/signin");
      return;
    }
    setShowConfirmationDialog(true);
  };

  const handleConfirmFilingAssistance = async () => {
    setIsSendingEmail(true);
    try {
      const response = await api.sendFilingAssistanceEmail();
      toast.success(response.message || "Request submitted! Our team will contact you within 24 hours to assist with your filing.");
      setShowConfirmationDialog(false);
    } catch (error) {
      console.error("Failed to send filing assistance request:", error);
      toast.error("Failed to send request. Please try again or contact support directly.");
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleSelectExpert = (expertId: string) => {
    setSelectedExpert(expertId);
    toast.info("Expert marketplace coming soon! Use 'File with TaxRight' for immediate assistance.");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
            <img src="/logo.png" alt="TaxRight.io" className="h-12 w-auto" />
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => navigate("/compliance")}>
              Compliance Center
            </Button>
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              Dashboard
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Header with File With TaxRight CTA */}
          <div className="mb-12 slide-up">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <h1 className="text-4xl md:text-5xl font-display mb-4">Tax Filing Services</h1>
                <p className="text-xl text-muted-foreground">
                  Connect with certified tax experts or let TaxRight handle your filing
                </p>
              </div>
              <Button 
                size="lg" 
                className="btn-hero h-16 px-8 text-lg whitespace-nowrap"
                onClick={handleFileWithTaxRight}
              >
                <FileCheck className="mr-2 h-6 w-6" />
                File with TaxRight
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* TaxRight Filing Service Banner */}
          <Card className="card-elevated p-8 mb-12 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center flex-shrink-0">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-2">TaxRight Managed Filing</h3>
                <p className="text-muted-foreground mb-4">
                  Don't want to choose an expert? Let our team handle everything. We'll review your tax calculations, 
                  prepare all documents, and file with NRS on your behalf within 48 hours.
                </p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <span>24-48 hour turnaround</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-primary" />
                    <span>ICAN/CITN certified partners</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-primary" />
                    <span>Dedicated support</span>
                  </div>
                </div>
              </div>
              <Button 
                size="lg" 
                className="btn-hero"
                onClick={handleFileWithTaxRight}
              >
                <Send className="mr-2 h-5 w-5" />
                Get Started
              </Button>
            </div>
          </Card>

          {/* Expert Marketplace Section */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Users className="h-6 w-6 text-primary" />
              <h2 className="text-3xl font-bold">Tax Expert Marketplace</h2>
              <span className="px-3 py-1 bg-muted rounded-full text-sm font-medium">Coming Soon</span>
            </div>
            <p className="text-muted-foreground mb-8">
              Browse our network of certified tax professionals and choose the expert that best fits your needs.
            </p>
          </div>

          {/* Expert Cards Grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {taxExperts.map((expert) => (
              <Card
                key={expert.id}
                className={`card-elevated cursor-pointer transition-all hover:border-primary/50 ${
                  selectedExpert === expert.id ? "border-primary ring-2 ring-primary/20" : ""
                } ${!expert.available ? "opacity-70" : ""}`}
                onClick={() => handleSelectExpert(expert.id)}
              >
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-lg">
                      {expert.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold">{expert.name}</h3>
                        {!expert.available && (
                          <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full">
                            Unavailable
                          </span>
                        )}
                      </div>
                      <p className="text-muted-foreground text-sm">{expert.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {renderStars(expert.rating)}
                        <span className="text-sm font-semibold">{expert.rating}</span>
                        <span className="text-sm text-muted-foreground">({expert.reviewCount} reviews)</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex flex-wrap gap-2">
                      {expert.specialization.map((spec) => (
                        <span
                          key={spec}
                          className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{expert.yearsExperience} years experience</span>
                      <span>•</span>
                      <span>{expert.certifications.join(", ")}</span>
                    </div>
                  </div>

                  {/* Latest Review */}
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <MessageSquare className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Latest Review</span>
                    </div>
                    <p className="text-sm text-muted-foreground italic">
                      "{expert.reviews[0].text}"
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">— {expert.reviews[0].author}</p>
                  </div>

                  <Button
                    className="w-full mt-4"
                    variant={expert.available ? "default" : "secondary"}
                    disabled={!expert.available}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectExpert(expert.id);
                    }}
                  >
                    {expert.available ? "Select Expert" : "Currently Unavailable"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* How It Works */}
          <Card className="card-elevated p-8 bg-muted/30">
            <h3 className="text-2xl font-bold mb-6 text-center">How Filing Works</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold text-lg">1</span>
                </div>
                <h4 className="font-semibold mb-2">Calculate Your Tax</h4>
                <p className="text-sm text-muted-foreground">
                  Use our calculators to determine your tax liability accurately
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold text-lg">2</span>
                </div>
                <h4 className="font-semibold mb-2">Choose Filing Method</h4>
                <p className="text-sm text-muted-foreground">
                  File with TaxRight directly or select a certified tax expert
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold text-lg">3</span>
                </div>
                <h4 className="font-semibold mb-2">We Handle the Rest</h4>
                <p className="text-sm text-muted-foreground">
                  Your filing is submitted to NRS and you receive confirmation
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmationDialog} onOpenChange={setShowConfirmationDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Contact Our Team for Filing Assistance?</DialogTitle>
            <DialogDescription className="pt-2">
              Would you like to proceed and have our team contact you to assist with your tax filing? 
              We'll send your request to our support team who will reach out within 24 hours.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              onClick={() => setShowConfirmationDialog(false)}
              disabled={isSendingEmail}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmFilingAssistance}
              disabled={isSendingEmail}
              className="btn-hero w-full sm:w-auto"
            >
              {isSendingEmail ? "Sending..." : "Yes, Contact Our Team"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Filing;
