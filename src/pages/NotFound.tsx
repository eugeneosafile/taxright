import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft, Calculator, Sparkles } from "lucide-react";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="card-elevated max-w-2xl p-12 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
          <Sparkles className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-8xl font-bold text-primary mb-4">404</h1>
        <h2 className="text-3xl font-bold mb-4">Page Not Found</h2>
        <p className="text-muted-foreground mb-8 text-lg">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" onClick={() => navigate(-1)} variant="outline" className="h-12">
            <ArrowLeft className="mr-2 h-5 w-5" />
            Go Back
          </Button>
          <Button size="lg" onClick={() => navigate("/")} className="btn-hero h-12">
            <Home className="mr-2 h-5 w-5" />
            Go Home
          </Button>
          <Button size="lg" onClick={() => navigate("/calculators")} variant="outline" className="h-12">
            <Calculator className="mr-2 h-5 w-5" />
            Try Calculators
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default NotFound;
