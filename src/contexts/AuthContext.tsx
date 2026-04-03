import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  userType?: string;
  tin?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  signin: (email: string, password: string) => Promise<void>;
  signup: (data: {
    email: string;
    password: string;
    name?: string;
    phone?: string;
    userType?: string;
    tin?: string;
  }) => Promise<void>;
  signout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const checkAuth = async () => {
    try {
      const token = api.getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      const userData = await api.getCurrentUser();
      setUser(userData);
      // Store user in localStorage for dashboard access
      try {
        localStorage.setItem("taxright_user", JSON.stringify(userData));
      } catch (error) {
        console.error("Error storing user in localStorage:", error);
      }
    } catch (error) {
      // Token is invalid or expired, clear it
      api.setToken(null);
      localStorage.removeItem("taxright_user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  // Helper function to get dashboard route based on userType
  const getDashboardRoute = (userType?: string | null): string => {
    if (!userType) {
      console.warn("No userType provided, defaulting to individual dashboard");
      return "/dashboard/individual";
    }
    
    // Backend returns userType in uppercase (INDIVIDUAL, SME, CORPORATE, FREELANCER)
    const normalized = userType.toLowerCase().trim();
    console.log("Getting dashboard route for userType:", userType, "normalized:", normalized);
    
    switch (normalized) {
      case "individual":
        return "/dashboard/individual";
      case "sme":
        return "/dashboard/sme";
      case "corporate":
        return "/dashboard/corporate";
      case "freelancer":
        return "/dashboard/freelancer";
      default:
        console.warn("Unknown userType:", userType, "defaulting to individual dashboard");
        return "/dashboard/individual";
    }
  };

  const signin = async (email: string, password: string) => {
    try {
      const response = await api.signin(email, password);
      setUser(response.user);
      // Store user in localStorage for dashboard access
      try {
        localStorage.setItem("taxright_user", JSON.stringify(response.user));
      } catch (error) {
        console.error("Error storing user in localStorage:", error);
      }
      toast.success("Welcome back! 👋");
      const dashboardRoute = getDashboardRoute(response.user.userType);
      navigate(dashboardRoute, { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to sign in";
      toast.error(message);
      throw error;
    }
  };

  const signup = async (data: {
    email: string;
    password: string;
    name?: string;
    phone?: string;
    userType?: string;
    tin?: string;
  }) => {
    try {
      const response = await api.signup(data);
      setUser(response.user);
      // Store user in localStorage for dashboard access
      try {
        localStorage.setItem("taxright_user", JSON.stringify(response.user));
      } catch (error) {
        console.error("Error storing user in localStorage:", error);
      }
      
      toast.success("Account created successfully! 🎉");
      
      // Get the dashboard route based on userType
      // Backend returns userType in uppercase (INDIVIDUAL, SME, CORPORATE, FREELANCER)
      const dashboardRoute = getDashboardRoute(response.user.userType);
      console.log("Signup successful, redirecting to:", dashboardRoute, "userType:", response.user.userType);
      
      // Navigate to the appropriate dashboard immediately
      navigate(dashboardRoute, { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create account";
      toast.error(message);
      throw error;
    }
  };

  const signout = async () => {
    try {
      await api.signout();
    } catch (error) {
      console.error("Signout error:", error);
    }
    setUser(null);
    localStorage.removeItem("taxright_user");
    navigate("/signin", { replace: true });
  };

  const refreshUser = async () => {
    try {
      const userData = await api.getCurrentUser();
      setUser(userData);
      // Store user in localStorage for dashboard access
      try {
        localStorage.setItem("taxright_user", JSON.stringify(userData));
      } catch (error) {
        console.error("Error storing user in localStorage:", error);
      }
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        signin,
        signup,
        signout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

