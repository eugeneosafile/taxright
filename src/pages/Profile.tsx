import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, User, FileText, Download, Calendar, Building2, Phone, Mail, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";

const Profile = () => {
  const navigate = useNavigate();
  const { user, loading, refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [tin, setTin] = useState("");
  const [userType, setUserType] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [profilePicture, setProfilePicture] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPicture, setIsUploadingPicture] = useState(false);
  const [savedFilings, setSavedFilings] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loadingFilings, setLoadingFilings] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/signin");
      return;
    }

    if (user && !loading) {
      // Load complete profile data from database first
      // This will populate all fields from the database
      loadProfile();
      loadFilings();
      loadDocuments();
    }
  }, [user, loading, navigate]);

  const loadProfile = async () => {
    setLoadingProfile(true);
    try {
      // First check if we have a token
      const token = api.getToken();
      if (!token) {
        console.warn("No authentication token found");
        toast.error("Please sign in to view your profile");
        navigate("/signin");
        return;
      }

      console.log("Loading profile with token:", token.substring(0, 20) + "...");
      const response = await api.getProfile();
      console.log("Profile API response:", JSON.stringify(response, null, 2));
      
      // Always update user fields from response - these come from the users table
      if (response && response.user) {
        // Update all user fields, using empty string for null/undefined values
        const userName = response.user.name ?? "";
        const userEmail = response.user.email ?? "";
        const userPhone = response.user.phone ?? "";
        const userTin = response.user.tin ?? "";
        
        setName(userName);
        setEmail(userEmail);
        setPhone(userPhone);
        setTin(userTin);
        
        console.log("User fields set:", { userName, userEmail, userPhone, userTin });
        
        // Normalize userType from enum (INDIVIDUAL, SME, CORPORATE, FREELANCER) to lowercase
        if (response.user.userType) {
          const normalizedType = response.user.userType.toLowerCase();
          setUserType(normalizedType);
          console.log("UserType set:", normalizedType);
        }
      } else {
        console.warn("No user data in profile response");
      }
      
      // Load profile data - profile can be null if not created yet
      if (response && response.profile) {
        // Profile exists - populate all profile fields
        const profileAddress = response.profile.address ?? "";
        const profileCity = response.profile.city ?? "";
        const profileState = response.profile.state ?? "";
        const profileCountry = response.profile.country ?? "Nigeria";
        const profilePic = response.profile.profilePicture ?? "";
        
        setAddress(profileAddress);
        setCity(profileCity);
        setState(profileState);
        setCountry(profileCountry);
        setProfilePicture(profilePic);
        
        console.log("Profile fields set:", {
          address: profileAddress,
          city: profileCity,
          state: profileState,
          country: profileCountry,
          hasProfilePicture: !!profilePic,
        });
      } else {
        // Profile doesn't exist yet - initialize with default values
        setAddress("");
        setCity("");
        setState("");
        setCountry("Nigeria");
        setProfilePicture("");
        console.log("No profile found, using default values");
      }
    } catch (error) {
      console.error("Failed to load profile:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      // Fallback to user data from AuthContext if API call fails
      // Only use fallback if we don't already have values set
      if (user) {
        console.log("Using fallback user data from AuthContext");
        if (!name && user.name) setName(user.name);
        if (!email && user.email) setEmail(user.email);
        if (!phone && user.phone) setPhone(user.phone);
        if (!tin && user.tin) setTin(user.tin);
        if (!userType && user.userType) {
          setUserType(user.userType.toLowerCase());
        }
      }
      
      // Show more specific error message based on error type
      if (errorMessage.includes("Cannot connect to server") || errorMessage.includes("Failed to fetch")) {
        toast.error(
          "Cannot connect to backend server. Please ensure the backend is running on port 3001.",
          { duration: 6000 }
        );
        console.error("Backend connection failed. Make sure to run: npm run dev:server");
      } else if (errorMessage === "Unauthorized") {
        toast.error("Your session has expired. Please sign in again.");
        setTimeout(() => navigate("/signin"), 2000);
      } else {
        toast.error(`Failed to load profile: ${errorMessage}`);
      }
    } finally {
      setLoadingProfile(false);
    }
  };

  const loadFilings = async () => {
    setLoadingFilings(true);
    try {
      const response = await api.getTaxCalculations();
      // Map tax calculations to filings format
      const filings = response.calculations.map((calc: any) => {
        const resultData = calc.resultData || {};
        const inputData = calc.inputData || {};
        const totalTax = resultData.totalTax || resultData.tax || resultData.netVATPayable || resultData.netVAT || 0;
        const calculatedAt = new Date(calc.createdAt);
        const year = calculatedAt.getFullYear().toString();
        
        // Determine calculation type label
        const typeMap: { [key: string]: string } = {
          PIT: "Personal Income Tax",
          CIT: "Company Income Tax",
          VAT: "Value Added Tax",
          ETR: "Effective Tax Rate",
          CGT: "Capital Gains Tax",
        };
        const type = typeMap[calc.calculationType] || calc.calculationType || "Tax Calculation";
        
        // Extract gross amount based on calculation type
        let grossAmount = 0;
        if (calc.calculationType === "PIT") {
          grossAmount = resultData.grossIncome || resultData.totalGrossIncome || inputData.annualGrossIncome || inputData.grossIncome || 0;
        } else if (calc.calculationType === "CIT") {
          grossAmount = inputData.turnover || resultData.turnover || inputData.revenue || resultData.revenue || 0;
        } else if (calc.calculationType === "VAT") {
          grossAmount = resultData.totalOutputVAT || resultData.outputVAT || inputData.totalOutputVAT || 0;
        } else {
          grossAmount = inputData.totalIncome || resultData.totalIncome || resultData.grossIncome || 0;
        }
        
        // Calculate tax percentage
        const taxPercentage = grossAmount > 0 ? (totalTax / grossAmount) * 100 : 0;
        const effectiveRate = resultData.effectiveRate || taxPercentage;
        
        return {
          id: calc.id,
          year,
          type,
          amount: totalTax,
          grossAmount,
          taxPercentage: effectiveRate,
          date: calculatedAt.toISOString().split('T')[0],
          dateTime: calculatedAt, // Store full date object for timestamp display
          calculation: calc, // Store full calculation object for access
        };
      });
      setSavedFilings(filings);
    } catch (error) {
      console.error("Failed to load filings:", error);
      setSavedFilings([]);
    } finally {
      setLoadingFilings(false);
    }
  };

  const loadDocuments = async () => {
    try {
      const response = await api.getUploads();
      // Map uploads to documents format
      const docs = response.uploads.map((upload: any) => {
        const uploadDate = new Date(upload.uploadDate || upload.createdAt);
        // Format date for display
        const formattedDate = uploadDate.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        });
        
        return {
          id: upload.id,
          name: upload.fileName,
          size: upload.fileType || "Document", // File type or default
          date: formattedDate,
          upload: upload,
        };
      });
      setDocuments(docs);
    } catch (error) {
      console.error("Failed to load documents:", error);
      setDocuments([]);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      // Prepare update data - include all fields, even if empty
      const updateData: {
        name?: string;
        phone?: string;
        address?: string;
        city?: string;
        state?: string;
        country?: string;
        userType?: string;
        tin?: string;
      } = {};
      
      // Only include fields that have been set (not undefined)
      if (name !== undefined) updateData.name = name;
      if (phone !== undefined) updateData.phone = phone;
      if (address !== undefined) updateData.address = address;
      if (city !== undefined) updateData.city = city;
      if (state !== undefined) updateData.state = state;
      if (country !== undefined) updateData.country = country;
      if (userType !== undefined && userType !== "") updateData.userType = userType;
      if (tin !== undefined) updateData.tin = tin;
      
      const response = await api.updateProfile(updateData);
      
      console.log("Profile update response:", response);
      
      // Update local state immediately from response
      if (response && response.user) {
        setName(response.user.name ?? "");
        setEmail(response.user.email ?? "");
        setPhone(response.user.phone ?? "");
        setTin(response.user.tin ?? "");
        if (response.user.userType) {
          setUserType(response.user.userType.toLowerCase());
        }
      }
      
      if (response && response.profile) {
        setAddress(response.profile.address ?? "");
        setCity(response.profile.city ?? "");
        setState(response.profile.state ?? "");
        setCountry(response.profile.country ?? "Nigeria");
        if (response.profile.profilePicture) {
          setProfilePicture(response.profile.profilePicture);
        }
      }
      
      // Refresh user data in AuthContext
      await refreshUser();
      
      // Reload profile to ensure all fields are updated from database
      await loadProfile();
      
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Error saving profile:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to update profile";
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please upload an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    setIsUploadingPicture(true);
    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const base64String = reader.result as string;
          await api.updateProfile({
            profilePicture: base64String,
          });
          // Refresh user and reload profile to get updated picture
          await refreshUser();
          setTimeout(async () => {
            await loadProfile();
            setProfilePicture(base64String); // Also update local state immediately
          }, 300);
          toast.success("Profile picture updated successfully!");
        } catch (error) {
          console.error("Failed to upload profile picture:", error);
          toast.error("Failed to upload profile picture");
        } finally {
          setIsUploadingPicture(false);
        }
      };
      reader.onerror = () => {
        toast.error("Failed to read image file");
        setIsUploadingPicture(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Failed to upload profile picture:", error);
      toast.error("Failed to upload profile picture");
      setIsUploadingPicture(false);
    }
  };

  const handleViewFiling = async (filing: any) => {
    try {
      const calculation = filing.calculation || filing;
      if (!calculation || !calculation.id) {
        toast.error("Calculation data not available");
        return;
      }

      const calcId = calculation.id;
      const userType = user?.userType?.toLowerCase() || "";

      // For Individual user type with PIT calculations, navigate to detailed-pit-calculator to view results
      if (userType === "individual" && filing.type?.includes("Personal Income Tax")) {
        navigate(`/detailed-pit-calculator?id=${calcId}`);
      } else {
        // For other types, navigate to saved calculations page
        navigate(`/saved-calculations?id=${calcId}`);
      }
    } catch (error) {
      console.error("Failed to open filing:", error);
      toast.error("Failed to open calculation");
    }
  };

  const handleEditFiling = async (filing: any) => {
    try {
      const calculation = filing.calculation || filing;
      if (!calculation || !calculation.id) {
        toast.error("Calculation data not available");
        return;
      }

      // Get full calculation details
      const response = await api.getTaxCalculation(calculation.id);
      const calc = response.calculation;

      // Store calculation data in localStorage for the calculator to pick up
      localStorage.setItem("taxright_edit_calculation", JSON.stringify({
        id: calc.id,
        calculationType: calc.calculationType,
        inputData: calc.inputData,
        resultData: calc.resultData,
      }));

      // Navigate to the appropriate calculator based on type (all go to detailed calculators)
      switch (calc.calculationType) {
        case "PIT":
          navigate(`/detailed-pit-calculator?edit=true&id=${calc.id}`);
          break;
        case "CIT":
          navigate(`/detailed-cit-calculator?edit=true&id=${calc.id}`);
          break;
        case "VAT":
          navigate(`/detailed-vat-calculator?edit=true&id=${calc.id}`);
          break;
        default:
          toast.error("Unsupported calculation type");
      }
    } catch (error) {
      console.error("Failed to edit filing:", error);
      toast.error("Failed to load calculation for editing");
    }
  };

  const handleDownloadFiling = async (filing: any) => {
    try {
      // Get the full calculation details
      const calculationId = filing.calculation?.id || filing.id;
      if (!calculationId) {
        toast.error("Calculation ID not found");
        return;
      }

      const response = await api.getTaxCalculation(calculationId);
      const calc = response.calculation;

      // Generate PDF or download as JSON
      const dataStr = JSON.stringify({
        type: calc.calculationType,
        inputData: calc.inputData,
        resultData: calc.resultData,
        calculatedAt: calc.createdAt,
        notes: calc.notes,
      }, null, 2);

      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${calc.calculationType}_${new Date(calc.createdAt).toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success("Calculation downloaded successfully!");
    } catch (error) {
      console.error("Failed to download filing:", error);
      toast.error("Failed to download calculation");
    }
  };

  const handleDeleteFiling = async (filing: any) => {
    // Confirmation dialog
    if (!confirm(`Are you sure you want to delete this ${filing.type} calculation? This action cannot be undone.`)) {
      return;
    }

    try {
      const calculationId = filing.calculation?.id || filing.id;
      if (!calculationId) {
        toast.error("Calculation ID not found");
        return;
      }

      await api.deleteTaxCalculation(calculationId);
      toast.success("Calculation deleted successfully");
      
      // Reload filings to refresh the list
      await loadFilings();
    } catch (error) {
      console.error("Failed to delete filing:", error);
      toast.error("Failed to delete calculation. Please try again.");
    }
  };


  const handleDownloadDocument = (doc: any) => {
    // TODO: Implement document download
    toast.info("Document download coming soon");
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
            <Button variant="ghost" onClick={() => navigate("/settings")}>Settings</Button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="mb-12 slide-up">
            <div className="flex items-center gap-6">
              <div className="relative">
                {profilePicture ? (
                  <img 
                    src={profilePicture} 
                    alt="Profile" 
                    className="w-24 h-24 rounded-full object-cover border-4 border-primary/20"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center border-4 border-primary/20">
                    <User className="h-12 w-12 text-white" />
                  </div>
                )}
                <label
                  htmlFor="profile-picture-upload"
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors"
                  title="Upload profile picture"
                >
                  <User className="h-4 w-4" />
                  <input
                    id="profile-picture-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleProfilePictureUpload}
                    disabled={isUploadingPicture}
                  />
                </label>
                {isUploadingPicture && (
                  <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-4xl font-display mb-2">{name || "User"}</h1>
                <p className="text-muted-foreground">{email}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-semibold">
                    Free Plan
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="profile">
                <User className="h-4 w-4 mr-2" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="filings">
                <FileText className="h-4 w-4 mr-2" />
                My Filings
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card className="card-elevated p-8">
                <h3 className="text-2xl font-bold mb-6">Personal Information</h3>
                {loadingProfile && (
                  <div className="text-center py-4 text-muted-foreground mb-6">
                    <p>Loading profile data...</p>
                  </div>
                )}
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <div className="relative mt-2">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="pl-10"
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
                        value={email}
                        disabled
                        className="pl-10 bg-muted cursor-not-allowed"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Email cannot be changed
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative mt-2">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+234 801 234 5678"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="userType">User Type</Label>
                    <Select value={userType} onValueChange={setUserType}>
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
                    <Label htmlFor="tin">Tax Identification Number (TIN)</Label>
                    <div className="relative mt-2">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        id="tin"
                        value={tin}
                        onChange={(e) => setTin(e.target.value)}
                        placeholder="12345678-0001"
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="123 Victoria Island, Lagos"
                      className="mt-2"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Lagos"
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="state">State</Label>
                      <Input
                        id="state"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="Lagos"
                        className="mt-2"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Nigeria"
                      className="mt-2"
                    />
                  </div>

                  <Button 
                    className="btn-hero" 
                    onClick={handleSaveProfile}
                    disabled={isSaving || loadingProfile}
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </Card>
            </TabsContent>

            {/* Filings Tab */}
            <TabsContent value="filings">
              <div className="space-y-6">
                <Card className="card-elevated p-8">
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold mb-2">Saved Tax Calculations</h3>
                    <p className="text-sm text-muted-foreground">
                      View and manage all your saved tax calculations. Edit, download, or delete calculations as needed.
                    </p>
                  </div>
                  {loadingFilings ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <p>Loading filings...</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4">
                        {savedFilings.map((filing) => (
                          <div
                            key={filing.id}
                            className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                          >
                            <div>
                              <div className="font-semibold">{filing.type} - {filing.year}</div>
                              <div className="text-sm text-muted-foreground space-y-1 mt-1">
                                <div>
                                  Calculated: {filing.dateTime 
                                    ? new Date(filing.dateTime).toLocaleString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })
                                    : filing.date
                                  }
                                </div>
                                <div>
                                  Gross Amount: ₦{filing.grossAmount?.toLocaleString() || '0'} • Tax Amount: ₦{filing.amount.toLocaleString()} ({filing.taxPercentage?.toFixed(2) || '0.00'}%)
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleEditFiling(filing)}
                                title="Edit & Recalculate"
                                className="h-9 w-9 hover:bg-primary/10"
                              >
                                <Pencil className="h-4 w-4 text-primary" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleViewFiling(filing)}
                                title="View Details"
                                className="h-9 w-9 hover:bg-primary/10"
                              >
                                <FileText className="h-4 w-4 text-primary" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleDownloadFiling(filing)}
                                title="Download"
                                className="h-9 w-9 hover:bg-primary/10"
                              >
                                <Download className="h-4 w-4 text-primary" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleDeleteFiling(filing)}
                                title="Delete"
                                className="h-9 w-9 hover:bg-destructive/10"
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {savedFilings.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground">
                          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>No tax calculations saved yet. Start by calculating your tax.</p>
                        </div>
                      )}
                    </>
                  )}
                </Card>

                <Card className="card-elevated p-8">
                  <h3 className="text-2xl font-bold mb-6">Uploaded Documents</h3>
                  <div className="space-y-4">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <FileText className="h-8 w-8 text-primary" />
                          <div>
                            <div className="font-semibold">{doc.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {doc.size} • Uploaded {doc.date}
                            </div>
                          </div>
                        </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleDownloadDocument(doc)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                      </div>
                    ))}
                  </div>

                  {documents.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No documents uploaded yet.</p>
                    </div>
                  )}
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Profile;
