import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Share2, MessageCircle, Link2, Twitter, Facebook, Linkedin, Check } from "lucide-react";
import { toast } from "sonner";

interface ShareResultsProps {
  title: string;
  summary: string;
  url?: string;
}

export const ShareResults = ({ title, summary, url }: ShareResultsProps) => {
  const [copied, setCopied] = useState(false);
  
  const shareUrl = url || window.location.href;
  const encodedTitle = encodeURIComponent(title);
  const encodedSummary = encodeURIComponent(summary);
  const encodedUrl = encodeURIComponent(shareUrl);
  
  const whatsappMessage = encodeURIComponent(`${title}\n\n${summary}\n\nCalculate yours: ${shareUrl}`);
  
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${title}\n\n${summary}\n\nCalculate yours: ${shareUrl}`);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy link");
    }
  };
  
  const shareOptions = [
    {
      label: "WhatsApp",
      icon: MessageCircle,
      href: `https://wa.me/?text=${whatsappMessage}`,
      color: "text-green-600",
    },
    {
      label: "Twitter / X",
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?text=${encodedSummary}&url=${encodedUrl}`,
      color: "text-sky-500",
    },
    {
      label: "Facebook",
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedSummary}`,
      color: "text-blue-600",
    },
    {
      label: "LinkedIn",
      icon: Linkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      color: "text-blue-700",
    },
  ];
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleCopyLink} className="cursor-pointer">
          {copied ? (
            <Check className="mr-2 h-4 w-4 text-green-600" />
          ) : (
            <Link2 className="mr-2 h-4 w-4" />
          )}
          {copied ? "Copied!" : "Copy Link"}
        </DropdownMenuItem>
        
        {shareOptions.map((option) => (
          <DropdownMenuItem key={option.label} asChild className="cursor-pointer">
            <a
              href={option.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center"
            >
              <option.icon className={`mr-2 h-4 w-4 ${option.color}`} />
              {option.label}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
