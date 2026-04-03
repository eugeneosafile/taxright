import React from "react";
import { Input } from "@/components/ui/input";
import { formatNumberWithCommas, parseFormattedNumber } from "@/utils/numberInput";

interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: number;
  onChange: (value: number) => void;
  allowDecimals?: boolean;
}

/**
 * NumberInput component that formats numbers with commas as user types
 * and replaces 0 instead of appending to it
 */
export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ value, onChange, allowDecimals = true, onFocus, onBlur, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState<string>("");

    // Update display value when prop value changes
    React.useEffect(() => {
      if (value === 0) {
        setDisplayValue("");
      } else {
        setDisplayValue(formatNumberWithCommas(value));
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      
      // Allow empty input
      if (inputValue === "") {
        setDisplayValue("");
        onChange(0);
        return;
      }

      // Remove all non-numeric characters except decimal point (if allowed)
      const cleaned = allowDecimals 
        ? inputValue.replace(/[^\d.]/g, "")
        : inputValue.replace(/[^\d]/g, "");

      // Prevent multiple decimal points - keep only the first one
      const parts = cleaned.split(".");
      let sanitized: string;
      if (parts.length > 2) {
        // Multiple decimal points - keep first one and combine rest
        sanitized = parts[0] + "." + parts.slice(1).join("");
      } else if (parts.length === 2) {
        // One decimal point - preserve it
        sanitized = cleaned;
      } else {
        // No decimal point
        sanitized = cleaned;
      }

      // Allow "." or values ending with "." to be displayed while typing
      // This allows user to type "0." or "123." and continue typing decimals
      if (sanitized === "." || (sanitized.endsWith(".") && sanitized.length > 1)) {
        // Format the part before the decimal point
        const beforeDecimal = sanitized.replace(/\.$/, "");
        if (beforeDecimal === "") {
          setDisplayValue(".");
        } else {
          const formatted = formatNumberWithCommas(beforeDecimal);
          setDisplayValue(formatted + ".");
        }
        // Don't call onChange yet - wait for user to type digits after decimal
        // But if it's just ".", we can set to 0
        if (sanitized === ".") {
          onChange(0);
        } else {
          const parsed = parseFormattedNumber(sanitized.replace(/\.$/, ""));
          onChange(parsed);
        }
        return;
      }

      // If sanitized is empty after cleaning, set to 0
      if (sanitized === "") {
        setDisplayValue("");
        onChange(0);
        return;
      }

      // Handle case where input starts with decimal point (e.g., ".5" -> "0.5")
      let displaySanitized = sanitized;
      if (sanitized.startsWith(".") && sanitized.length > 1) {
        // Convert ".5" to "0.5" for display, but keep original for parsing
        displaySanitized = "0" + sanitized;
      } else if (sanitized === ".") {
        displaySanitized = "0.";
      }

      // Format the display value (preserving decimal point and formatting integer part)
      const formatted = formatNumberWithCommas(displaySanitized);
      setDisplayValue(formatted);
      
      // Parse and update the actual value (use original sanitized for parsing)
      const parsed = parseFormattedNumber(sanitized);
      onChange(parsed);
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      // Select all text when focused if value is 0 or empty
      if (value === 0 || displayValue === "") {
        e.target.select();
      }
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      // Format the value on blur
      const parsed = parseFormattedNumber(displayValue);
      if (parsed === 0) {
        setDisplayValue("");
      } else {
        setDisplayValue(formatNumberWithCommas(parsed));
      }
      onChange(parsed);
      onBlur?.(e);
    };

    return (
      <Input
        {...props}
        ref={ref}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
    );
  }
);

NumberInput.displayName = "NumberInput";

