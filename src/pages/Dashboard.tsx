import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("taxright_user");
    if (!storedUser) {
      navigate("/signin");
      return;
    }

    const user = JSON.parse(storedUser);
    const userType = user.userType || "individual";

    // Route to the appropriate dashboard based on user type
    switch (userType.toLowerCase()) {
      case "individual":
        navigate("/dashboard/individual", { replace: true });
        break;
      case "sme":
      case "corporate":
        navigate("/dashboard/business", { replace: true });
        break;
      case "freelancer":
        navigate("/dashboard/freelancer", { replace: true });
        break;
      default:
        navigate("/dashboard/individual", { replace: true });
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <p className="text-muted-foreground">Redirecting to your dashboard...</p>
    </div>
  );
};

export default Dashboard;
