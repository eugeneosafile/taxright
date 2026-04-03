import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Upload, FileText, TrendingUp, PieChart, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, analyzeStatementTransactions, Transaction } from "@/utils/taxCalculations";
import { AuthGuard } from "@/components/AuthGuard";

const StatementAnalyzer = () => {
  const navigate = useNavigate();
  const [hasStatement, setHasStatement] = useState(false);

  // Demo data
  const demoTransactions: Transaction[] = [
    { date: "2026-01-15", description: "Salary Payment", amount: 500000, type: "income", category: "Salary/Wages" },
    { date: "2026-01-20", description: "Freelance Project", amount: 150000, type: "income", category: "Business Income" },
    { date: "2026-01-25", description: "Rent Payment", amount: -120000, type: "expense", category: "Rent/Lease" },
    { date: "2026-02-10", description: "Office Supplies", amount: -25000, type: "expense", category: "Office Expenses" },
    { date: "2026-02-15", description: "Salary Payment", amount: 500000, type: "income", category: "Salary/Wages" },
    { date: "2026-02-20", description: "Electricity Bill", amount: -15000, type: "expense", category: "Utilities" },
    { date: "2026-03-05", description: "Client Payment", amount: 200000, type: "income", category: "Business Income" },
    { date: "2026-03-15", description: "Salary Payment", amount: 500000, type: "income", category: "Salary/Wages" },
  ];

  // Add confidence scores to transactions
  const transactionsWithConfidence = demoTransactions.map((tx) => ({
    ...tx,
    confidence: tx.category === "Salary/Wages" ? 98 : tx.category === "Business Income" ? 85 : 92,
  }));

  const analysis = analyzeStatementTransactions(demoTransactions);

  const handleUpload = () => {
    // Save upload history
    const uploadHistory = JSON.parse(localStorage.getItem("taxright_upload_history") || "[]");
    const newUpload = {
      fileName: "Bank Statement.pdf",
      uploadDate: new Date().toLocaleDateString(),
      fileType: "PIT Bank Statement"
    };
    localStorage.setItem("taxright_upload_history", JSON.stringify([...uploadHistory, newUpload]));
    
    setHasStatement(true);
  };

  return (
    <AuthGuard featureName="Bank Statement Analyzer">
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
          {!hasStatement ? (
            // Upload Screen
            <div className="space-y-8 slide-up">
              <div className="text-center">
                <h1 className="text-4xl md:text-5xl font-display mb-4">
                  Smart Statement Analyzer
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  Upload your bank statement and let AI auto-categorize transactions and compute your tax liability
                </p>
              </div>

              <Card className="card-elevated max-w-2xl mx-auto p-12 text-center">
                <div className="mb-8">
                  <div className="w-24 h-24 mx-auto bg-secondary/10 rounded-full flex items-center justify-center mb-6">
                    <Upload className="h-12 w-12 text-secondary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">Upload Your Bank Statement</h3>
                  <p className="text-muted-foreground mb-6">
                    We support PDF and Excel formats. Your data is encrypted and secure.
                  </p>
                </div>

                <Button
                  size="lg"
                  className="h-14 text-lg btn-hero mb-4"
                  onClick={handleUpload}
                >
                  <Upload className="mr-2 h-5 w-5" />
                  Choose File to Upload
                </Button>

                <p className="text-sm text-muted-foreground">
                  Or drag and drop your file here
                </p>

                <div className="mt-8 pt-8 border-t">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setHasStatement(true);
                    }}
                  >
                    View Demo Analysis
                  </Button>
                </div>
              </Card>

              <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <Card className="card-elevated p-6 text-center">
                <FileText className="h-10 w-10 text-primary mx-auto mb-3" />
                <h4 className="font-bold mb-2">AI Classification</h4>
                <p className="text-sm text-muted-foreground">
                  Confidence-scored categorization with NTA 2025 compliance
                </p>
              </Card>
                <Card className="card-elevated p-6 text-center">
                  <TrendingUp className="h-10 w-10 text-secondary mx-auto mb-3" />
                  <h4 className="font-bold mb-2">Tax Calculation</h4>
                  <p className="text-sm text-muted-foreground">
                    Instant tax liability computation
                  </p>
                </Card>
                <Card className="card-elevated p-6 text-center">
                  <PieChart className="h-10 w-10 text-accent mx-auto mb-3" />
                  <h4 className="font-bold mb-2">Visual Reports</h4>
                  <p className="text-sm text-muted-foreground">
                    Beautiful charts and breakdowns
                  </p>
                </Card>
              </div>
            </div>
          ) : (
            // Analysis Dashboard
            <div className="space-y-8 slide-up">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-display mb-2">Statement Analysis</h1>
                  <p className="text-muted-foreground">January - March 2026</p>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline">
                    <Download className="mr-2 h-5 w-5" />
                    Export Report
                  </Button>
                  <Button className="btn-hero" onClick={() => navigate("/filing")}>
                    File Tax Return
                  </Button>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="card-elevated p-6">
                  <div className="text-sm text-muted-foreground mb-2">Total Income</div>
                  <div className="text-3xl font-bold text-accent mb-1">
                    {formatCurrency(analysis.totalIncome)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    From {Object.values(analysis.categorySummary).filter(c => c.income > 0).length} income sources
                  </div>
                </Card>

                <Card className="card-elevated p-6">
                  <div className="text-sm text-muted-foreground mb-2">Total Expenses</div>
                  <div className="text-3xl font-bold text-red-500 mb-1">
                    {formatCurrency(analysis.totalExpenses)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Across {Object.values(analysis.categorySummary).filter(c => c.expense > 0).length} categories
                  </div>
                </Card>

                <Card className="card-elevated p-6">
                  <div className="text-sm text-muted-foreground mb-2">Net Income</div>
                  <div className="text-3xl font-bold text-primary mb-1">
                    {formatCurrency(analysis.netIncome)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {analysis.transactionCount} transactions analyzed
                  </div>
                </Card>
              </div>

              {/* Detailed View */}
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="transactions">Transactions</TabsTrigger>
                  <TabsTrigger value="categories">Categories</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-6">
                  <Card className="card-elevated p-8">
                    <h3 className="text-2xl font-bold mb-6">Financial Overview</h3>
                    <div className="space-y-4">
                      {Object.entries(analysis.categorySummary).map(([category, data]) => (
                        <div key={category} className="p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold">{category}</span>
                            <span className="text-sm text-muted-foreground">{data.count} transactions</span>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            {data.income > 0 && (
                              <div>
                                <div className="text-xs text-muted-foreground">Income</div>
                                <div className="text-lg font-bold text-accent">
                                  {formatCurrency(data.income)}
                                </div>
                              </div>
                            )}
                            {data.expense > 0 && (
                              <div>
                                <div className="text-xs text-muted-foreground">Expenses</div>
                                <div className="text-lg font-bold text-red-500">
                                  {formatCurrency(data.expense)}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </TabsContent>

                <TabsContent value="transactions" className="mt-6">
                  <Card className="card-elevated p-8">
                    <h3 className="text-2xl font-bold mb-6">All Transactions</h3>
                    <div className="space-y-3">
                      {transactionsWithConfidence.map((tx, index) => {
                        const confidenceColor =
                          tx.confidence >= 95
                            ? "text-accent"
                            : tx.confidence >= 85
                            ? "text-blue-500"
                            : "text-orange-500";
                        return (
                          <div key={index} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-1">
                                <span className="font-semibold">{tx.description}</span>
                                <span
                                  className={`text-xs font-bold px-2 py-1 rounded-full ${confidenceColor} bg-current/10`}
                                >
                                  {tx.confidence}% confidence
                                </span>
                              </div>
                              <div className="text-sm text-muted-foreground">{tx.date} • {tx.category}</div>
                            </div>
                            <div className={`text-lg font-bold ${tx.type === 'income' ? 'text-accent' : 'text-red-500'}`}>
                              {tx.type === 'income' ? '+' : ''}{formatCurrency(tx.amount)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </TabsContent>

                <TabsContent value="categories" className="mt-6">
                  <Card className="card-elevated p-8">
                    <h3 className="text-2xl font-bold mb-6">Category Breakdown</h3>
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-lg font-semibold mb-4">Income Categories</h4>
                        {Object.entries(analysis.categorySummary)
                          .filter(([_, data]) => data.income > 0)
                          .map(([category, data]) => (
                            <div key={category} className="mb-4">
                              <div className="flex justify-between mb-2">
                                <span>{category}</span>
                                <span className="font-bold">{formatCurrency(data.income)}</span>
                              </div>
                              <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-accent"
                                  style={{
                                    width: `${(data.income / analysis.totalIncome) * 100}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold mb-4">Expense Categories</h4>
                        {Object.entries(analysis.categorySummary)
                          .filter(([_, data]) => data.expense > 0)
                          .map(([category, data]) => (
                            <div key={category} className="mb-4">
                              <div className="flex justify-between mb-2">
                                <span>{category}</span>
                                <span className="font-bold">{formatCurrency(data.expense)}</span>
                              </div>
                              <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-red-500"
                                  style={{
                                    width: `${(data.expense / analysis.totalExpenses) * 100}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </div>
    </div>
    </AuthGuard>
  );
};

export default StatementAnalyzer;
