import { AsYouType } from "libphonenumber-js/min";
import metadata from "libphonenumber-js/metadata.min.json";

export function phoneFlag(value: string) {
  const number = value.trim().replace(/^00/, "+");
  if (!number.startsWith("+")) return "";
  const parser = new AsYouType();
  parser.input(number);
  const code = parser.getCallingCode();
  if (!code) return "";
  // Shared calling codes start with their main region until more digits identify it.
  const region = parser.getCountry() ?? metadata.country_calling_codes[code]?.[0];
  if (!region || !/^[A-Z]{2}$/.test(region)) return "";
  return String.fromCodePoint(...Array.from(region, letter => 0x1f1e6 + letter.charCodeAt(0) - 65));
}

export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").replace(/^00/, "");
  const parser = new AsYouType();
  parser.input("+" + digits);
  const code = parser.getCallingCode();
  return code && digits.length > code.length
    ? "+" + code + " " + digits.slice(code.length)
    : "+" + digits;
}
