/**
 * Utility functions for handling number inputs with comma formatting
 */

/**
 * Formats a number with commas (e.g., 1000000 -> "1,000,000")
 * Preserves decimal points and trailing decimal points (e.g., "0." or "123.")
 */
export function formatNumberWithCommas(value: number | string): string {
  if (value === null || value === undefined || value === "") return "";
  
  const stringValue = String(value);
  
  // Handle special case: if value is just "." or ends with ".", preserve it
  if (stringValue === "." || stringValue.endsWith(".") && stringValue.length > 1) {
    // Format the part before the decimal
    const beforeDecimal = stringValue.replace(/\.$/, "");
    if (beforeDecimal === "" || beforeDecimal === "0") {
      return stringValue; // Return "0." or "."
    }
    const formatted = beforeDecimal.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return formatted + ".";
  }
  
  // Remove any existing commas and non-numeric characters except decimal point
  const numericString = stringValue.replace(/[^\d.]/g, "");
  
  // Split by decimal point
  const parts = numericString.split(".");
  const integerPart = parts[0] || "";
  const decimalPart = parts[1] ? `.${parts[1]}` : "";
  
  // Add commas to integer part (only if it has digits)
  if (integerPart === "") {
    return decimalPart || "";
  }
  
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  
  return formattedInteger + decimalPart;
}

/**
 * Parses a formatted number string (with commas) to a number
 */
export function parseFormattedNumber(value: string): number {
  if (!value || value === "") return 0;
  
  // Remove commas and parse
  const numericString = value.replace(/,/g, "");
  const parsed = parseFloat(numericString);
  
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Handles input change for number fields with comma formatting
 * Replaces 0 instead of appending to it
 */
export function handleNumberInputChange(
  value: string,
  currentValue: number | string,
  onChange: (value: number) => void
): void {
  // If the field is empty or 0, and user starts typing, replace the value
  const currentNumeric = typeof currentValue === "number" ? currentValue : parseFormattedNumber(String(currentValue));
  
  // Remove all non-numeric characters except decimal point
  const cleaned = value.replace(/[^\d.]/g, "");
  
  // Handle empty input
  if (cleaned === "" || cleaned === ".") {
    onChange(0);
    return;
  }
  
  // If current value is 0 and user types a digit, replace it
  if (currentNumeric === 0 && /^\d/.test(cleaned)) {
    const newValue = parseFormattedNumber(cleaned);
    onChange(newValue);
    return;
  }
  
  // Otherwise, parse and set the new value
  const newValue = parseFormattedNumber(cleaned);
  onChange(newValue);
}

/**
 * Custom hook-like handler for number inputs with formatting
 * Returns onChange and onFocus handlers
 */
export function useNumberInput(
  value: number,
  onChange: (value: number) => void
) {
  return {
    value: value === 0 ? "" : formatNumberWithCommas(value),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      handleNumberInputChange(inputValue, value, onChange);
    },
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      // Select all text when focused if value is 0
      if (value === 0) {
        e.target.select();
      }
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
      // Format the value on blur
      const parsed = parseFormattedNumber(e.target.value);
      onChange(parsed);
    },
  };
}

