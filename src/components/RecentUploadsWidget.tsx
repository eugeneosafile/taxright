import { Card } from "@/components/ui/card";
import { FileText, Calendar } from "lucide-react";
import { useEffect, useState } from "react";

interface UploadRecord {
  fileName: string;
  uploadDate: string;
  fileType: string;
}

const RecentUploadsWidget = () => {
  const [uploads, setUploads] = useState<UploadRecord[]>([]);

  useEffect(() => {
    // Retrieve upload history from localStorage
    const storedUploads = localStorage.getItem("taxright_upload_history");
    if (storedUploads) {
      try {
        const parsedUploads = JSON.parse(storedUploads);
        // Get the last 5 uploads
        setUploads(parsedUploads.slice(-5).reverse());
      } catch (error) {
        console.error("Error parsing upload history:", error);
      }
    }
  }, []);

  if (uploads.length === 0) {
    return null;
  }

  return (
    <Card className="card-elevated p-6">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="h-5 w-5 text-primary" />
        <h3 className="font-bold text-lg">Recent Document Uploads</h3>
      </div>
      <div className="space-y-3">
        {uploads.map((upload, index) => (
          <div 
            key={index} 
            className="flex items-start justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
          >
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <FileText className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{upload.fileName}</p>
                <p className="text-xs text-muted-foreground">{upload.fileType}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0 ml-2">
              <Calendar className="h-3 w-3" />
              <span>{upload.uploadDate}</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default RecentUploadsWidget;
