export type SupportedCountryCode = "RW" | "KE" | "UG" | "TZ" | "BI" | "CD";

export type PhoneValidationResult = {
  isValid: boolean;
  normalizedPhone: string; // Example: +250781234567
  localPhone: string; // Example: 0781234567
  countryCode: SupportedCountryCode;
  message?: string;
};

const COUNTRY_RULES: Record<
  SupportedCountryCode,
  {
    dialCode: string;
    localRegex: RegExp;
    example: string;
    convertInternationalToLocal: (withoutDialCode: string) => string;
  }
> = {
  RW: {
    dialCode: "+250",
    localRegex: /^07\d{8}$/,
    example: "0781234567 or +250781234567",
    convertInternationalToLocal: (withoutDialCode) => `0${withoutDialCode}`
  },
  KE: {
    dialCode: "+254",
    localRegex: /^07\d{8}$/,
    example: "0712345678 or +254712345678",
    convertInternationalToLocal: (withoutDialCode) => `0${withoutDialCode}`
  },
  UG: {
    dialCode: "+256",
    localRegex: /^07\d{8}$/,
    example: "0712345678 or +256712345678",
    convertInternationalToLocal: (withoutDialCode) => `0${withoutDialCode}`
  },
  TZ: {
    dialCode: "+255",
    localRegex: /^0[67]\d{8}$/,
    example: "0712345678 or +255712345678",
    convertInternationalToLocal: (withoutDialCode) => `0${withoutDialCode}`
  },
  BI: {
    dialCode: "+257",
    localRegex: /^7\d{7}$/,
    example: "71234567 or +25771234567",
    convertInternationalToLocal: (withoutDialCode) => withoutDialCode
  },
  CD: {
    dialCode: "+243",
    localRegex: /^0[89]\d{8}$/,
    example: "0812345678 or +243812345678",
    convertInternationalToLocal: (withoutDialCode) => `0${withoutDialCode}`
  }
};

export const DEFAULT_COUNTRY_CODE: SupportedCountryCode = "RW";

function getDialCodeWithoutPlus(countryCode: SupportedCountryCode) {
  return COUNTRY_RULES[countryCode].dialCode.replace("+", "");
}

export function cleanSpaces(value: string) {
  return value.replace(/\s+/g, " ").trimStart();
}

export function cleanName(value: string) {
  return value
    .replace(/[<>"/\\{}[\]$%^*=|~`]/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 80);
}

export function cleanEmail(value: string) {
  return value.trim().toLowerCase().replace(/\s/g, "").slice(0, 120);
}

export function cleanPassword(value: string) {
  return value.slice(0, 72);
}

export function cleanPhoneInput(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");

  if (!cleaned) return "";

  const hasPlusAtStart = cleaned.startsWith("+");

  return `${hasPlusAtStart ? "+" : ""}${cleaned
    .replace(/\+/g, "")
    //length of phone numbers 
    .slice(0, 10)}`;
}

export function cleanLocalPhoneInput(
  phone: string,
  countryCode: SupportedCountryCode = DEFAULT_COUNTRY_CODE
): string {
  const result = validatePhoneNumber(phone, countryCode);

  if (result.localPhone) {
    return result.localPhone;
  }

  return phone.replace(/\D/g, "").slice(0, countryCode === "BI" ? 8 : 10);
}

export function cleanLoginIdentifier(value: string) {
  const cleaned = value.trim();

  if (cleaned.includes("@")) {
    return cleanEmail(cleaned);
  }

  return cleanPhoneInput(cleaned);
}

export function cleanPassengerCount(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 2);

  if (!digits) return "";

  const numberValue = Number(digits);

  if (!Number.isFinite(numberValue)) return "";

  return String(Math.min(numberValue, 6));
}

export function cleanTicketNumber(value: string) {
  return value.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 30).toUpperCase();
}

export function validatePhoneNumber(
  phone: string,
  countryCode: SupportedCountryCode = DEFAULT_COUNTRY_CODE
): PhoneValidationResult {
  const rule = COUNTRY_RULES[countryCode];
  const cleaned = cleanPhoneInput(phone);

  if (!cleaned) {
    return {
      isValid: false,
      normalizedPhone: "",
      localPhone: "",
      countryCode,
      message: "Enter your phone number."
    };
  }

  let localPhone = cleaned;

  if (cleaned.startsWith(rule.dialCode)) {
    const withoutDialCode = cleaned.slice(rule.dialCode.length);
    localPhone = rule.convertInternationalToLocal(withoutDialCode);
  } else {
    const dialCodeWithoutPlus = getDialCodeWithoutPlus(countryCode);

    if (cleaned.startsWith(dialCodeWithoutPlus)) {
      const withoutDialCode = cleaned.slice(dialCodeWithoutPlus.length);
      localPhone = rule.convertInternationalToLocal(withoutDialCode);
    }
  }

  const isValid = rule.localRegex.test(localPhone);

  if (!isValid) {
    return {
      isValid: false,
      normalizedPhone: "",
      localPhone,
      countryCode,
      message: `Enter a valid phone number. Example: ${rule.example}`
    };
  }

  const normalizedPhone = localPhone.startsWith("0")
    ? `${rule.dialCode}${localPhone.slice(1)}`
    : `${rule.dialCode}${localPhone}`;

  return {
    isValid: true,
    normalizedPhone,
    localPhone,
    countryCode
  };
}

export function isValidEmail(email: string): boolean {
  const cleanedEmail = cleanEmail(email);

  if (!cleanedEmail) return true;

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail);
}

export function isValidName(name: string): boolean {
  const cleanedName = cleanName(name).trim();

  return /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{3,}$/.test(cleanedName);
}

export function isValidPassword(password: string): boolean {
  return cleanPassword(password).length >= 8;
}

export function validatePassengerCount(
  passengerCount: number,
  availableSeats: number,
  maxPerBooking = 6
): string | null {
  if (!Number.isFinite(passengerCount)) {
    return "Enter a valid passenger count.";
  }

  if (passengerCount < 1) {
    return "Passenger count must be at least 1.";
  }

  if (passengerCount > maxPerBooking) {
    return `You can book a maximum of ${maxPerBooking} seat(s) at once.`;
  }

  if (passengerCount > availableSeats) {
    return `Only ${availableSeats} seat(s) available.`;
  }

  return null;
}