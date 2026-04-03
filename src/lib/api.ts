const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

// Log API URL on module load for debugging
console.log("API_URL configured as:", API_URL);
console.log("VITE_API_URL from env:", import.meta.env.VITE_API_URL);

class ApiClient {
  private token: string | null = null;

  constructor() {
    // Try to get token from localStorage on initialization
    this.getToken();
  }

  getToken(): string | null {
    try {
      // Always check localStorage as source of truth
      const stored = localStorage.getItem("taxright_token");
      if (stored) {
        this.token = stored;
        return stored;
      }
    } catch (error) {
      console.error("Error accessing localStorage:", error);
    }
    return null;
  }

  setToken(token: string | null): void {
    this.token = token;
    try {
      if (token) {
        localStorage.setItem("taxright_token", token);
      } else {
        localStorage.removeItem("taxright_token");
      }
    } catch (error) {
      console.error("Error accessing localStorage:", error);
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const url = `${API_URL}${endpoint}`;
    console.log(`API Request: ${options.method || "GET"} ${url}`, { hasToken: !!token });

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle 401/403 by clearing token
      if (response.status === 401 || response.status === 403) {
        this.setToken(null);
        throw new Error("Unauthorized");
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: `HTTP ${response.status}: ${response.statusText}` }));
        console.error(`API Error (${response.status}):`, error);
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(`API Response from ${endpoint}:`, data);
      return data;
    } catch (error) {
      // Handle network errors (failed to fetch)
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        console.error(`Network error calling ${url}. Is the backend running?`);
        throw new Error(
          `Cannot connect to server at ${API_URL.replace("/api", "")}. Please ensure the backend is running.`
        );
      }
      throw error;
    }
  }

  // Auth endpoints
  async signup(data: {
    email: string;
    password: string;
    name?: string;
    phone?: string;
    userType?: string;
    tin?: string;
  }) {
    const response = await this.request<{ user: any; token: string }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setToken(response.token);
    return response;
  }

  async signin(email: string, password: string) {
    const response = await this.request<{ user: any; token: string }>("/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    this.setToken(response.token);
    return response;
  }

  async signout() {
    try {
      await this.request("/auth/signout", { method: "POST" });
    } catch (error) {
      // Continue even if signout fails
      console.error("Signout error:", error);
    }
    this.setToken(null);
  }

  async getCurrentUser() {
    // Try profile endpoint first for complete data
    try {
      const profile = await this.request<{ user: any; profile: any }>("/user/profile");
      return profile.user;
    } catch {
      // Fallback to /auth/me
      const response = await this.request<{ user: any }>("/auth/me");
      return response.user;
    }
  }

  // User endpoints
  async getProfile() {
    return this.request<{ user: any; profile: any }>("/user/profile");
  }

  async updateProfile(data: {
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    userType?: string;
    tin?: string;
    profilePicture?: string;
  }) {
    // Send all provided values, including empty strings (to clear fields)
    // Only exclude undefined values (not provided)
    const cleanData: any = {};
    Object.keys(data).forEach((key) => {
      const value = data[key as keyof typeof data];
      // Include the value if it's not undefined (allow null and empty strings)
      if (value !== undefined) {
        cleanData[key] = value;
      }
    });
    return this.request<{ user: any; profile: any }>("/user/profile", {
      method: "PUT",
      body: JSON.stringify(cleanData),
    });
  }

  // Transaction endpoints
  async getTransactions() {
    return this.request<{ transactions: any[] }>("/transactions");
  }

  async createTransaction(data: {
    date: string;
    description: string;
    amount: number;
    type: string;
    category?: string;
    uploadId?: string;
  }) {
    return this.request<{ transaction: any }>("/transactions", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async bulkCreateTransactions(transactions: any[], uploadId?: string) {
    return this.request<{ count: number }>("/transactions/bulk", {
      method: "POST",
      body: JSON.stringify({ transactions, uploadId }),
    });
  }

  async updateTransaction(id: string, data: Partial<any>) {
    return this.request(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteTransaction(id: string) {
    return this.request(`/transactions/${id}`, {
      method: "DELETE",
    });
  }

  // Tax calculation endpoints
  async getTaxCalculations() {
    return this.request<{ calculations: any[] }>("/tax-calculations");
  }

  async getTaxCalculation(id: string) {
    return this.request<{ calculation: any }>(`/tax-calculations/${id}`);
  }

  async saveTaxCalculation(data: {
    calculationType: string;
    inputData: any;
    resultData: any;
    notes?: string;
  }) {
    return this.request<{ calculation: any }>("/tax-calculations", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateTaxCalculation(id: string, data: Partial<any>) {
    return this.request(`/tax-calculations/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteTaxCalculation(id: string) {
    return this.request(`/tax-calculations/${id}`, {
      method: "DELETE",
    });
  }

  // Upload endpoints
  async getUploads() {
    return this.request<{ uploads: any[] }>("/uploads");
  }

  async createUpload(data: { fileName: string; fileType?: string }) {
    return this.request<{ upload: any }>("/uploads", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async deleteUpload(id: string) {
    return this.request(`/uploads/${id}`, {
      method: "DELETE",
    });
  }

  // Admin address endpoints
  async getAdminAddress(purpose: string) {
    return this.request<{ adminAddress: { email: string; purpose: string } }>(`/admin-address/${purpose}`);
  }

  // Email endpoints
  async sendFilingAssistanceEmail(message?: string) {
    return this.request<{ success: boolean; message: string }>("/email/filing-assistance", {
      method: "POST",
      body: JSON.stringify({ message }),
    });
  }
}

export const api = new ApiClient();

