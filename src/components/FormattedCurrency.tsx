import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface FormattedCurrencyProps {
  amount: number;
  className?: string;
}

// Format with abbreviations (K, M, B)
function formatShort(amount: number): string {
  if (isNaN(amount) || !isFinite(amount)) {
    return '₦0';
  }

  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (absAmount >= 1_000_000_000) {
    const value = absAmount / 1_000_000_000;
    return `${sign}₦${value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)}B`;
  }
  if (absAmount >= 1_000_000) {
    const value = absAmount / 1_000_000;
    return `${sign}₦${value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)}M`;
  }
  if (absAmount >= 1_000) {
    const value = absAmount / 1_000;
    return `${sign}₦${value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value.toFixed(2)}K`;
  }

  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format with full number
function formatFull(amount: number): string {
  if (isNaN(amount) || !isFinite(amount)) {
    return '₦0';
  }

  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export const FormattedCurrency = ({ amount, className }: FormattedCurrencyProps) => {
  const shortValue = formatShort(amount);
  const fullValue = formatFull(amount);
  
  // Only show tooltip if the values are different (i.e., number can be abbreviated)
  const needsTooltip = shortValue !== fullValue;

  if (!needsTooltip) {
    return <span className={className}>{fullValue}</span>;
  }

  return (
    <TooltipProvider>
      <Tooltip delayDuration={200}>
        <TooltipTrigger asChild>
          <span className={`cursor-help ${className || ''}`}>
            {fullValue}
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-mono text-sm">{shortValue}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default FormattedCurrency;
