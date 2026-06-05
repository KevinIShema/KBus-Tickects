export type SupportedCountryCode = "RW" | "KE" | "UG" | "TZ" | "BI" | "CD";

type PhoneValidationResult = {
  isValid: boolean;
  normalizedPhone: string;
  localPhone: string;
  countryCode: SupportedCountryCode;
  message?: string;
};

const COUNTRY_RULES: Record<
  SupportedCountryCode,
  {
    dialCode: string;
    localRegex: RegExp;
    example: string;
  }
> = {
  RW: {
    dialCode: "+250",
    localRegex: /^07\d{8}$/,
    example: "0781234567 or +250781234567",
  },
  KE: {
    dialCode: "+254",
    localRegex: /^07\d{8}$/,
    example: "0712345678 or +254712345678",
  },
  UG: {
    dialCode: "+256",
    localRegex: /^07\d{8}$/,
    example: "0712345678 or +256712345678",
  },
  TZ: {
    dialCode: "+255",
    localRegex: /^0[67]\d{8}$/,
    example: "0712345678 or +255712345678",
  },
  BI: {
    dialCode: "+257",
    localRegex: /^7\d{7}$/,
    example: "71234567 or +25771234567",
  },
  CD: {
    dialCode: "+243",
    localRegex: /^0[89]\d{8}$/,
    example: "0812345678 or +243812345678",
  },
};

export const DEFAULT_COUNTRY_CODE: SupportedCountryCode = "RW";

export function cleanPhoneInput(phone: string): string {
  return phone.replace(/[^\d+]/g, "").trim();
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
      message: "Enter your phone number.",
    };
  }

  let localPhone = cleaned;

  if (cleaned.startsWith(rule.dialCode)) {
    const withoutDialCode = cleaned.slice(rule.dialCode.length);

    if (countryCode === "RW") {
      localPhone = `0${withoutDialCode}`;
    } else if (countryCode === "KE") {
      localPhone = `0${withoutDialCode}`;
    } else if (countryCode === "UG") {
      localPhone = `0${withoutDialCode}`;
    } else if (countryCode === "TZ") {
      localPhone = `0${withoutDialCode}`;
    } else if (countryCode === "CD") {
      localPhone = `0${withoutDialCode}`;
    } else {
      localPhone = withoutDialCode;
    }
  }

  if (cleaned.startsWith("250") && countryCode === "RW") {
    localPhone = `0${cleaned.slice(3)}`;
  }

  if (cleaned.startsWith("254") && countryCode === "KE") {
    localPhone = `0${cleaned.slice(3)}`;
  }

  if (cleaned.startsWith("256") && countryCode === "UG") {
    localPhone = `0${cleaned.slice(3)}`;
  }

  if (cleaned.startsWith("255") && countryCode === "TZ") {
    localPhone = `0${cleaned.slice(3)}`;
  }

  if (cleaned.startsWith("243") && countryCode === "CD") {
    localPhone = `0${cleaned.slice(3)}`;
  }

  if (cleaned.startsWith("257") && countryCode === "BI") {
    localPhone = cleaned.slice(3);
  }

  const isValid = rule.localRegex.test(localPhone);

  if (!isValid) {
    return {
      isValid: false,
      normalizedPhone: "",
      localPhone,
      countryCode,
      message: `Enter a valid phone number. Example: ${rule.example}`,
    };
  }

  let normalizedPhone = localPhone;

  if (localPhone.startsWith("0")) {
    normalizedPhone = `${rule.dialCode}${localPhone.slice(1)}`;
  } else {
    normalizedPhone = `${rule.dialCode}${localPhone}`;
  }

  return {
    isValid: true,
    normalizedPhone,
    localPhone,
    countryCode,
  };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidName(name: string): boolean {
  return /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{3,}$/.test(name.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8;
}

export function validatePassengerCount(
  passengerCount: number,
  availableSeats: number
): string | null {
  if (!Number.isFinite(passengerCount)) {
    return "Enter a valid passenger count.";
  }

  if (passengerCount < 1) {
    return "Passenger count must be at least 1.";
  }

  if (passengerCount > availableSeats) {
    return `Only ${availableSeats} seat(s) available.`;
  }

  return null;
}