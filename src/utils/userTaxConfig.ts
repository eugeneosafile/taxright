// Individual: PIT & CGT
// SME: CIT, VAT, WHT & CGT
// Corporate: CIT, VAT, WHT, CGT, ETR, Free Zone
// Freelancer: PIT, VAT, WHT & CGT

export type StoredUserType = "individual" | "sme" | "corporate" | "freelancer";
export type DisplayUserType = "individual" | "sme" | "corporate" | "freelancer";

export interface TaxType {
  id: string;
  name: string;
  shortName: string;
  frequency: string;
  userTypes: StoredUserType[];
}

export const TAX_TYPES: TaxType[] = [
  { id: "pit", name: "Personal Income Tax (PIT)", shortName: "PIT", frequency: "Quarterly/Annual", userTypes: ["individual", "freelancer"] },
  { id: "cit", name: "Company Income Tax (CIT)", shortName: "CIT", frequency: "Annual", userTypes: ["sme", "corporate"] },
  { id: "vat", name: "Value Added Tax (VAT)", shortName: "VAT", frequency: "Monthly", userTypes: ["sme", "corporate", "freelancer"] },
  { id: "wht", name: "Withholding Tax (WHT)", shortName: "WHT", frequency: "Monthly", userTypes: ["sme", "corporate", "freelancer"] },
  { id: "cgt", name: "Capital Gains Tax (CGT)", shortName: "CGT", frequency: "Per Transaction", userTypes: ["individual", "sme", "corporate", "freelancer"] },
  { id: "etr", name: "Effective Tax Rate (ETR)", shortName: "ETR", frequency: "Annual", userTypes: ["corporate"] },
  { id: "freezone", name: "Free Zone Tax", shortName: "Free Zone", frequency: "Annual", userTypes: ["corporate"] },
];

export const getUserTaxTypes = (userType: StoredUserType): TaxType[] => {
  return TAX_TYPES.filter(tax => tax.userTypes.includes(userType));
};

export const getUserTypeLabel = (userType: StoredUserType): string => {
  switch (userType) {
    case "individual": return "Individual";
    case "sme": return "SME";
    case "corporate": return "Corporate";
    case "freelancer": return "Freelancer";
    default: return "Individual";
  }
};

export const getStoredUserType = (): StoredUserType => {
  const userData = localStorage.getItem("taxright_user");
  if (userData) {
    try {
      const parsed = JSON.parse(userData);
      const userType = parsed.userType;
      
      if (userType) {
        // Normalize to lowercase since backend returns uppercase enum values (INDIVIDUAL, SME, etc.)
        const normalized = userType.toLowerCase().trim();
        
        // Handle both "sme" and "business" (in case backend sends "business" for SME)
        if (normalized === "business") {
          return "sme";
        }
        
        // Ensure it's a valid StoredUserType
        if (["individual", "sme", "corporate", "freelancer"].includes(normalized)) {
          return normalized as StoredUserType;
        }
      }
    } catch (error) {
      console.error("Error parsing user data from localStorage:", error);
    }
  }
  // Default fallback
  return "individual";
};

export const hasTaxAccess = (userType: StoredUserType, taxId: string): boolean => {
  const tax = TAX_TYPES.find(t => t.id === taxId);
  return tax ? tax.userTypes.includes(userType) : false;
};