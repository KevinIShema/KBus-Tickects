
    import {
      // DistrictPicker,
      PrimaryButton,
      TextField
    } from "./src/components";


    import {
      StopSearchField,
      type StopOption
    } from "./src/components/StopSearchField";


    import {
      cleanEmail,
      cleanLocalPhoneInput,
      cleanLoginIdentifier,
      cleanName,
      cleanPassengerCount,
      cleanPassword,
      cleanTicketNumber,
      isValidEmail,
      isValidName,
      isValidPassword,
      validatePassengerCount,
      validatePhoneNumber
    } from "./src/utils/validators";



    import * as SecureStore from "expo-secure-store";
    import { useEffect, useState } from "react";
    import DateTimePicker from "@react-native-community/datetimepicker";
    import { Picker } from "@react-native-picker/picker";
    // import { RWANDA_DISTRICTS } from "./src/constants/rwandaDistricts";
    import {
      ActivityIndicator,
      Alert,
      SafeAreaView,
      ScrollView,
      StatusBar,
      StyleSheet,
      Text,
      TouchableOpacity,
      View
    } from "react-native";
    import QRCode from "react-native-qrcode-svg";

    const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "http://10.242.73.234:4000";



    const PASSENGER_TOKEN_KEY = "kbus_passenger_token";
    const PASSENGER_USER_KEY = "kbus_passenger_user";

    type AppStep = "SEARCH" | "CHECKOUT" | "TICKET";

    type TripSearchResult = {
      id: string;
      operator: {
        id: string;
        tradingName: string;
        legalName?: string | null;
        phoneNumber?: string | null;
      };
      route: {
        id?: string;
        origin: string;
        destination: string;
        boardingPoint: string;
        dropoffPoint: string;
        estimatedMinutes?: number | null;
      };
      bus: {
        id: string;
        plateNumber?: string | null;
        busType?: string | null;
        amenities: string[];
      };
      departureTime: string;
      bookingClosesAt: string;
      priceRwf: number;
      capacity: number;
      availableSeats: number;
      status: string;
      canBook: boolean;
    };

    type PassengerTicket = {
      ticketNumber?: string | null;
      bookingNumber?: string | null;
      passengerName: string;
      phoneNumber: string;
      email?: string | null;
      passengerCount: number;
      totalAmountRwf: number;
      qrPayload: string;
      status: string;
      route: {
        origin: string;
        destination: string;
        boardingPoint: string;
        dropoffPoint: string;
      };
      trip: {
        departureTime: string;
        bookingClosesAt: string;
        busPlateNumber?: string | null;
        busType?: string | null;
      };
      operator: {
        id: string;
        tradingName: string;
        legalName?: string | null;
        phoneNumber?: string | null;
      };
      operatorReceipt?: {
        receiptNumber: string;
        verificationCode: string;
        sellerName: string;
        sellerTin: string;
        amountRwf: number;
        taxCategory: string;
        ebmReceiptNumber?: string | null;
        ebmIssuedAt?: string | null;  
      } | null;
      smsFallback: {
        phoneNumber: string;
        message: string;
      };
    };

    type CheckoutResponse = {
      booking: {
        id: string;
        bookingNumber?: string | null;
        passengerName: string;
        phoneNumber: string;
        passengerCount: number;
        totalAmountRwf: number;
        status: string;
      };
      payment?: {
        id: string;
        provider: string;
        providerRef?: string | null;
        amountRwf: number;
        status: string;
      };
      ticket: {
        id: string;
        ticketNumber?: string | null;
        qrPayload: string;
        status: string;
      };
      passengerReceipt?: {
        invoiceNumber: string;
        verificationCode: string;
        sellerName: string;
        sellerTin: string;
        amountRwf: number;
        taxCategory: string;
        ebmReceiptNumber?: string | null;
        ebmIssuedAt?: string | null;
        officialReceiptNumber?: string;
        issuedAt?: string;

      } | null;
      passengerTicket?: PassengerTicket;
      message: string;
    };

    type PassengerUser = {
      id: string;
      fullName?: string | null;
      phoneNumber: string;
      email?: string | null;
      role: string;
      isActive: boolean;
    };

    type PassengerAuthResponse = {
      accessToken: string;
      user: PassengerUser;
    };

    type MyTicketBooking = {
      id: string;
      bookingRef: string;
      bookingNumber?: string | null;
      passengerName: string;
      phoneNumber: string;
      email?: string | null;
      passengerCount: number;
      totalAmountRwf: number;
      status: string;
      createdAt: string;
      ticket: {
        id: string;
        ticketRef: string;
        ticketNumber?: string | null;
        qrPayload: string;
        status: string;
        usedAt?: string | null;
      } | null;
      trip: {
        id: string;
        departureTime: string;
        bookingClosesAt: string;
        priceRwf: number;
        status: string;
        route: {
          origin: string;
          destination: string;
          boardingPoint: string;
          dropoffPoint: string;
        };
        bus: {
          plateNumber?: string | null;
          busType?: string | null;
        };
        operator: {
          id: string;
          tradingName: string;
          legalName?: string | null;
          phoneNumber?: string | null;
        };
      };
      payment?: {
        id: string;
        provider: string;
        providerRef?: string | null;
        amountRwf: number;
        status: string;
      } | null;
    };



    function formatRwf(value: number) {
      return `${Number(value || 0).toLocaleString()} RWF`;
    }

    function formatDateTime(value?: string | null) {
      if (!value) {
        return "N/A";
      }

      return new Date(value).toLocaleString();
    }

    function formatPublicNumber(value?: string | null) {
      if (!value) {
        return "Pending";
      }

      const clean = value.replace(/\D/g, "");

      if (clean.length === 8) {
        return `${clean.slice(0, 4)} ${clean.slice(4)}`;
      }

      return value;
    }

    function getReadableApiError(data: unknown) {
      if (!data || typeof data !== "object") {
        return "Something went wrong. Please try again.";
      }

      const record = data as {
        message?: unknown;
        error?: {
          message?: unknown;
        };
      };

      const message = record.error?.message || record.message;

      if (Array.isArray(message)) {
        return message.join(", ");
      }

      if (typeof message === "string") {
        return message;
      }

      return "Something went wrong. Please try again.";
    }

    function getTicketNumber(result: CheckoutResponse | null) {
      return (
        result?.passengerTicket?.ticketNumber ||
        result?.ticket?.ticketNumber ||
        "Pending"
      );
    }

    function getBookingNumber(result: CheckoutResponse | null) {
      return (
        result?.passengerTicket?.bookingNumber ||
        result?.booking?.bookingNumber ||
        "Pending"
      );
    }

    function getReceiptNumber(result: CheckoutResponse | null) {
      return (
        result?.passengerTicket?.operatorReceipt?.receiptNumber ||
        result?.passengerReceipt?.invoiceNumber ||
        "Pending"
      );
    }

    function getQrPayload(result: CheckoutResponse | null) {
      return result?.passengerTicket?.qrPayload || result?.ticket?.qrPayload || "";
    }

    export default function App() {
      const [step, setStep] = useState<AppStep>("SEARCH");

      const [origin, setOrigin] = useState("");
      const [originStopId, setOriginStopId] = useState("");

      const [destination, setDestination] = useState("");
      const [destinationStopId, setDestinationStopId] = useState("");



      const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
      const [passengers, setPassengers] = useState("1");

      const passengerCount = Math.max(Number(passengers) || 1, 1);

      const [trips, setTrips] = useState<TripSearchResult[]>([]);
      const [selectedTrip, setSelectedTrip] = useState<TripSearchResult | null>(
        null
      );

      const [passengerName, setPassengerName] = useState("Test Passenger");
      const [phoneNumber, setPhoneNumber] = useState("0788000000");
      const [email, setEmail] = useState("");

      const [lookupPhoneNumber, setLookupPhoneNumber] = useState("");
      const [lookupTicketNumber, setLookupTicketNumber] = useState("");

      const [checkoutResult, setCheckoutResult] =
        useState<CheckoutResponse | null>(null);

      const [searching, setSearching] = useState(false);
      const [checkingOut, setCheckingOut] = useState(false);
      const [lookingUpTicket, setLookingUpTicket] = useState(false);


      const [searchMessage, setSearchMessage] = useState("");
      const [searchMessageType, setSearchMessageType] = useState<
        "INFO" | "SUCCESS" | "ERROR"
      >("INFO");

      const [showDatePicker, setShowDatePicker] = useState(false);


      const [restoringPassengerSession, setRestoringPassengerSession] = useState(true);
      const [passengerToken, setPassengerToken] = useState("");
      const [passengerUser, setPassengerUser] = useState<PassengerUser | null>(null);
      const [authMode, setAuthMode] = useState<
        "LOGIN" | "REGISTER" | "FORGOT_PASSWORD"
      >("LOGIN");

      const [loginForm, setLoginForm] = useState({
        identifier: "",
        password: ""
      });


      const [forgotPasswordForm, setForgotPasswordForm] = useState({
        phoneNumber: "",
        code: "",
        newPassword: "",
        confirmPassword: ""
      });

      const [activeSeatHold, setActiveSeatHold] = useState<{
        id: string;
        tripId: string;
        phoneNumber: string;
        passengerCount: number;
        expiresAt: string;
        expiresInSeconds?: number;
      } | null>(null);



      const [registerForm, setRegisterForm] = useState({
        fullName: "",
        phoneNumber: "",
        email: "",
        password: "",
        confirmPassword: ""
      });

      const [profileForm, setProfileForm] = useState({
        fullName: "",
        phoneNumber: "",
        email: ""
      });

      const [editingProfile, setEditingProfile] = useState(false);
      const [myTickets, setMyTickets] = useState<MyTicketBooking[]>([]);


      const cleanedFullName = cleanName(registerForm.fullName).trim();
      const cleanedPhoneNumber = cleanLocalPhoneInput(registerForm.phoneNumber, "RW");
      const phoneValidation = validatePhoneNumber(cleanedPhoneNumber, "RW");
      const cleanedEmail = cleanEmail(registerForm.email);
      const cleanedPassword = cleanPassword(registerForm.password);
      const cleanedConfirmPassword = cleanPassword(registerForm.confirmPassword);











      async function fetchTripsFromEndpoint(path: string) {
        const response = await fetch(`${API_BASE_URL}${path}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(getReadableApiError(data));
        }

        return Array.isArray(data) ? data : data.trips || data.results || [];
      }

      async function searchTrips() {
        if (searching) return;

        const passengerTotal = Number(passengers || "1");
        const finalOrigin = origin.trim();
        const finalDestination = destination.trim();

        if (!finalOrigin || !finalDestination || !date) {
          setSearchMessageType("ERROR");
          setSearchMessage("Choose origin, destination and travel date.");
          return;
        }

        if (!originStopId || !destinationStopId) {
          setSearchMessageType("ERROR");
          setSearchMessage("Please choose From and To from the suggestions.");
          return;
        }

        if (originStopId === destinationStopId) {
          setSearchMessageType("ERROR");
          setSearchMessage("From and To cannot be the same.");
          return;
        }

        if (finalOrigin.toLowerCase() === finalDestination.toLowerCase()) {
          setSearchMessageType("ERROR");
          setSearchMessage("From and To cannot be the same.");
          return;
        }

        if (!Number.isFinite(passengerTotal) || passengerTotal <= 0) {
          setSearchMessageType("ERROR");
          setSearchMessage("Enter a valid passenger count.");
          return;
        }


        const passengerCountError = validatePassengerCount(passengerTotal, 999);

        if (passengerCountError) {
          setSearchMessageType("ERROR");
          setSearchMessage(passengerCountError);
          return;
        }

        setSearching(true);
        setTrips([]);
        setSearchMessageType("INFO");
        setSearchMessage("Searching...");

        try {
          const params = new URLSearchParams({
            origin: finalOrigin,
            originStopId,
            destination: finalDestination,
            destinationStopId,
            date,
            passengers: String(passengerTotal)
          });

          const url = `${API_BASE_URL}/api/search/trips?${params.toString()}`;

          const response = await fetch(url);
          const responseText = await response.text();

          let data: any = null;

          try {
            data = responseText ? JSON.parse(responseText) : null;
          } catch {
            data = null;
          }

          if (!response.ok) {
            console.log("Trip search failed:", {
              status: response.status,
              body: responseText
            });

            setTrips([]);

            if (response.status >= 500) {
              setSearchMessageType("ERROR");
              setSearchMessage("Could not search trips. Please try again.");
            } else {
              setSearchMessageType("INFO");
              setSearchMessage(
                data?.message || data?.error?.message || "No trips found"
              );
            }

            return;
          }

          const foundTrips = Array.isArray(data) ? data : data?.trips || [];

          setTrips(foundTrips);

          if (foundTrips.length === 0) {
            setSearchMessageType("INFO");
            setSearchMessage("No trips found");
            return;
          }

          setSearchMessageType("SUCCESS");
          setSearchMessage(
            `${foundTrips.length} trip${foundTrips.length === 1 ? "" : "s"} found`
          );
        } catch (error) {
          console.log("Trip search connection error:", error);

          setTrips([]);
          setSearchMessageType("ERROR");
          setSearchMessage("Could not connect to the server. Check your network.");
        } finally {
          setSearching(false);
        }
      }


      function selectTrip(trip: TripSearchResult) {
        if (!passengerToken) {
          setSearchMessageType("ERROR");
          setSearchMessage("Please login or create an account before booking.");
          return;
        }

        setSelectedTrip(trip);
        setCheckoutResult(null);
        setActiveSeatHold(null);
        setStep("CHECKOUT");
      }



        async function waitForPaymentVerification(paymentId: string) {
        // Show a simple waiting message
          setSearchMessageType("INFO");
          setSearchMessage("Processing payment... Please approve the MoMo prompt.");

          let attempts = 0;

          while (attempts < 10) { // e.g. try for ~30–40 seconds
            attempts += 1;

            try {
              const response = await fetch(
                // `${API_BASE_URL}/api/payments/${paymentId}/verify`,
                `${API_BASE_URL}/api/payments/${paymentId}/status`,
                {
                  method: "GET",
                  // method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${passengerToken}`
                  }
                }
              );

              const data = await response.json();

              if (!response.ok) {
                // Don’t show technical error, just a generic one
                setSearchMessageType("ERROR");
                setSearchMessage("Could not verify payment. Please try again.");
                return;
              }

              // Payment still pending → keep waiting
              if (data.payment?.status === "PENDING") {
                await new Promise((resolve) => setTimeout(resolve, 3000));
                continue;
              }

              // Payment failed
              if (data.payment?.status === "FAILED") {
                Alert.alert(
                  "Payment not approved",
                  "Your MoMo payment was not approved. Please try again."
                );
                return;
              }

              // Payment successful → ticket issued
              setCheckoutResult(data);
              await loadMyTickets();

              Alert.alert(
                "Payment Successful",
                "Your ticket has been confirmed."
              );

              setStep("TICKET");
              return;
            } catch {
              setSearchMessageType("ERROR");
              setSearchMessage("Could not verify payment. Please try again.");
              return;
            }
          }

          // Timeout
          setSearchMessageType("ERROR");
          setSearchMessage("Payment is taking too long. Please try again.");
        }
        async function releaseSeatHold(seatHoldId?: string | null) {
          if (!seatHoldId) return;

          try {
            await fetch(`${API_BASE_URL}/api/seat-holds/${seatHoldId}/release`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              }
            });
          } catch {
            // Do not block the user because cleanup cron will still release it later.
          }
        }







    async function completeCheckout() {
      if (checkingOut) return;

      // 1. TRIP MUST BE SELECTED
      if (!selectedTrip) {
        Alert.alert("No trip selected", "Select a trip first.");
        return;
      }

      // 2. USER MUST BE LOGGED IN BEFORE ANY HOLD IS CREATED
      if (!passengerToken || !passengerUser) {
        setSearchMessageType("ERROR");
        setSearchMessage("Please login or create an account before booking.");
        setAuthMode("LOGIN");
        return;
      }


      const cleanedPassengerName = cleanName(passengerName).trim();
      const cleanedPhoneNumber = cleanLocalPhoneInput(phoneNumber, "RW");
      const checkoutPhoneValidation = validatePhoneNumber(cleanedPhoneNumber, "RW");
      const cleanedEmail = cleanEmail(email);

      // 3. PASSENGER INFO VALIDATION
      if (!isValidName(cleanedPassengerName)) {
        Alert.alert("Invalid passenger name", "Enter a valid passenger name.");
        return;
      }

      if (!checkoutPhoneValidation.isValid) {
        Alert.alert(
          "Invalid phone number",
          checkoutPhoneValidation.message || "Enter a valid phone number."
        );
        return;
      }

      if (!isValidEmail(cleanedEmail)) {
        Alert.alert("Invalid email", "Enter a valid email address.");
        return;
      }

      // 4. PASSENGER COUNT BASIC VALIDATION
      if (!Number.isFinite(passengerCount) || passengerCount < 1) {
        Alert.alert("Invalid passenger count", "Passenger count must be at least 1.");
        return;
      }


      const passengerCountError = validatePassengerCount(
        passengerCount,
        selectedTrip.availableSeats
      );

      if (passengerCountError) {
        Alert.alert("Invalid passenger count", passengerCountError);
        return;
      }

      setCheckingOut(true);

      try {
        // 5. USE EXISTING HOLD IF STILL VALID
        let seatHoldData = activeSeatHold;

        const activeHoldIsStillUsable =
          seatHoldData &&
          seatHoldData.tripId === selectedTrip.id &&
          seatHoldData.passengerCount === passengerCount &&
          new Date(seatHoldData.expiresAt).getTime() > Date.now();

        // 6. OTHERWISE CREATE A NEW HOLD
        if (!activeHoldIsStillUsable) {
          const seatHoldResponse = await fetch(`${API_BASE_URL}/api/seat-holds`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tripId: selectedTrip.id,
              phoneNumber: checkoutPhoneValidation.localPhone,
              passengerCount
            })
          });

          console.log("BEFORE SEAT HOLD", {
            apiBaseUrl: API_BASE_URL,
            selectedTripId: selectedTrip.id,
            passengerCount,
            selectedTripAvailableSeats: selectedTrip.availableSeats,
            activeSeatHold
          });

          const newSeatHoldData = await seatHoldResponse.json();

          // FIX 4 — CLEAN SEAT HOLD FAILURE BLOCK
          if (!seatHoldResponse.ok) {
            const message = getReadableApiError(newSeatHoldData);

            console.log("SEAT HOLD FAILED", {
              status: seatHoldResponse.status,
              message,
              selectedTripId: selectedTrip.id,
              passengerCount,
              selectedTripAvailableSeats: selectedTrip.availableSeats,
              response: newSeatHoldData
            });

            setActiveSeatHold(null);
            await searchTrips();

            Alert.alert("Could not hold seats", message);
            return;
          }

          seatHoldData = newSeatHoldData;
          setActiveSeatHold(newSeatHoldData);
        }

        if (!seatHoldData) {
          Alert.alert("Could not hold seats", "Please try again.");
          return;
        }

        // 7. CHECKOUT
        const checkoutResponse = await fetch(
          `${API_BASE_URL}/api/checkout/confirm`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${passengerToken}`
            },
            body: JSON.stringify({
              seatHoldId: seatHoldData.id,
              passengerName: passengerUser.fullName || cleanedPassengerName,
              phoneNumber: passengerUser.phoneNumber,
              email: passengerUser.email || cleanedEmail || undefined
            })
          }
        );

        const checkoutData = await checkoutResponse.json();

        console.log("CHECKOUT RESPONSE", {
          ok: checkoutResponse.ok,
          status: checkoutResponse.status,
          data: checkoutData
        });

        // FIX 3 — RELEASE HOLD WHEN CHECKOUT FAILS
        if (!checkoutResponse.ok) {
          const message = getReadableApiError(checkoutData);

          console.log("CHECKOUT FAILED", {
            message,
            seatHoldId: seatHoldData.id,
            tripId: seatHoldData.tripId,
            passengerCount: seatHoldData.passengerCount
          });

          await releaseSeatHold(seatHoldData.id);
          setActiveSeatHold(null);
          await searchTrips();

          if (
            message.toLowerCase().includes("expired") ||
            message.toLowerCase().includes("not found") ||
            message.toLowerCase().includes("released") ||
            message.toLowerCase().includes("already been used")
          ) {
            Alert.alert(
              "Seat hold expired",
              "Your temporary seat hold expired. Please select the trip again."
            );
            setStep("SEARCH");
            return;
          }

          Alert.alert("Checkout failed", message);
          return;
        }

        // 9. PAYMENT SUCCESSFUL IMMEDIATELY
        if (checkoutData.payment?.status === "SUCCESSFUL") {
          setCheckoutResult(checkoutData);
          setActiveSeatHold(null);
          await loadMyTickets();

          Alert.alert("Payment Successful", "Your ticket has been confirmed.");
          setStep("TICKET");
          return;
        }

        // 10. PAYMENT PENDING (MTN MOMO)
        if (checkoutData.payment?.status === "PENDING") {
          setCheckoutResult(checkoutData);
          setStep("CHECKOUT");
          await waitForPaymentVerification(checkoutData.payment.id);
          return;
        }

        // 11. UNKNOWN STATUS
        Alert.alert("Payment status unknown", "Please try again.");

      } catch {
        Alert.alert(
          "Connection error",
          "Could not complete checkout. Check API server and Wi-Fi connection."
        );
      } finally {
        setCheckingOut(false);
      }
    }



      async function lookupTicket() {
        if (lookingUpTicket) {
          return;
        }


        const cleanedLookupPhone = cleanLocalPhoneInput(lookupPhoneNumber, "RW");
        const lookupPhoneValidation = validatePhoneNumber(cleanedLookupPhone, "RW");
        const cleanedLookupTicketNumber = cleanTicketNumber(lookupTicketNumber);

        if (!lookupPhoneValidation.isValid || !cleanedLookupTicketNumber) {
          Alert.alert(
            "Missing details",
            lookupPhoneValidation.message ||
              "Enter the phone number and ticket number used for the booking."
          );
          return;
        }

        setLookingUpTicket(true);

        try {
          const params = new URLSearchParams({
            phoneNumber: lookupPhoneValidation.localPhone,
            ticketNumber: cleanedLookupTicketNumber
          });

          const response = await fetch(`${API_BASE_URL}/api/tickets/lookup?${params}`);
          const data = await response.json();

          if (!response.ok) {
            Alert.alert("Ticket not found", getReadableApiError(data));
            return;
          }

          const passengerTicket = data.passengerTicket as PassengerTicket;

          setSelectedTrip(null);

          setCheckoutResult({
            booking: {
              id: "",
              bookingNumber: passengerTicket.bookingNumber,
              passengerName: passengerTicket.passengerName,
              phoneNumber: passengerTicket.phoneNumber,
              passengerCount: passengerTicket.passengerCount,
              totalAmountRwf: passengerTicket.totalAmountRwf,
              status: passengerTicket.status
            },
            ticket: {
              id: "",
              ticketNumber: passengerTicket.ticketNumber,
              qrPayload: passengerTicket.qrPayload,
              status: passengerTicket.status
            },
            passengerReceipt: passengerTicket.operatorReceipt
              ? {
                  invoiceNumber: passengerTicket.operatorReceipt.receiptNumber,
                  verificationCode:
                    passengerTicket.operatorReceipt.verificationCode,
                  sellerName: passengerTicket.operatorReceipt.sellerName,
                  sellerTin: passengerTicket.operatorReceipt.sellerTin,
                  amountRwf: passengerTicket.operatorReceipt.amountRwf,
                  taxCategory: passengerTicket.operatorReceipt.taxCategory
                }
              : {
                  invoiceNumber: "N/A",
                  verificationCode: "N/A",
                  sellerName: passengerTicket.operator.tradingName,
                  sellerTin: "N/A",
                  amountRwf: passengerTicket.totalAmountRwf,
                  taxCategory: "N/A"
                },
            passengerTicket,
            message: data.message || "Ticket found"
          });

          setStep("TICKET");
        } catch {
          Alert.alert(
            "Connection error",
            "Could not look up ticket. Check API server and internet connection."
          );
        } finally {
          setLookingUpTicket(false);
        }
      }

      async function passengerRequest<T>(
        path: string,
        init?: RequestInit,
        token = passengerToken
      ): Promise<T> {
        const response = await fetch(`${API_BASE_URL}${path}`, {
          ...init,
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(init?.headers || {})
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(getReadableApiError(data));
        }

        return data as T;
      }


      function getReadableApiError(data: unknown) {
        if (!data || typeof data !== "object") {
          return "Something went wrong.";
        }

        const record = data as {
          message?: unknown;
          error?: {
            message?: unknown;
          };
        };

        const message = record.error?.message || record.message;

        if (Array.isArray(message)) {
          return message.join(", ");
        }

        if (typeof message === "string") {
          return message;
        }

        return "Something went wrong. Check your Network and try Again";
      }

      async function loginPassenger() {
        const cleanedIdentifier = cleanLoginIdentifier(loginForm.identifier);
        const cleanedPassword = cleanPassword(loginForm.password);

        if (!cleanedIdentifier || !cleanedPassword) {
          setSearchMessageType("ERROR");
          setSearchMessage("Enter phone/email and password.");
          return;
        }

        // 1. START THE SPINNER HERE
        setSearching(true); 

        try {
          const result = await passengerRequest<PassengerAuthResponse>(
            "/api/passengers/login",
            {
              method: "POST",
              body: JSON.stringify({
                identifier: cleanedIdentifier,
                password: cleanedPassword
              })
            },
            ""
          );

          setPassengerToken(result.accessToken);
          setPassengerUser(result.user);

          await SecureStore.setItemAsync(PASSENGER_TOKEN_KEY, result.accessToken);
          await SecureStore.setItemAsync(PASSENGER_USER_KEY, JSON.stringify(result.user));

          setProfileForm({
            fullName: result.user.fullName || "",
            phoneNumber: result.user.phoneNumber,
            email: result.user.email || ""
          });

          setSearchMessageType("SUCCESS");
          setSearchMessage("Logged in successfully.");
          await loadMyTickets(result.accessToken);
        } catch (error) {
          setSearchMessageType("ERROR");
          setSearchMessage(error instanceof Error ? error.message : "Login failed.");
        } finally {
          // 2. STOP THE SPINNER HERE 
          // This runs no matter what (success or error) so the button resets perfectly.
          setSearching(false); 
        }
      }

      async function restorePassengerSession() {
        try {
          const savedToken = await SecureStore.getItemAsync(PASSENGER_TOKEN_KEY);
          const savedUserJson = await SecureStore.getItemAsync(PASSENGER_USER_KEY);

          if (!savedToken || !savedUserJson) {
            return;
          }

          const savedUser = JSON.parse(savedUserJson) as PassengerUser;

          const currentUser = await passengerRequest<PassengerUser>(
            "/api/passengers/me",
            undefined,
            savedToken
          );

          setPassengerToken(savedToken);
          setPassengerUser(currentUser);
          setProfileForm({
            fullName: currentUser.fullName || "",
            phoneNumber: currentUser.phoneNumber,
            email: currentUser.email || ""
          });

          await loadMyTickets(savedToken);
        } catch {
            await SecureStore.deleteItemAsync(PASSENGER_TOKEN_KEY);
            await SecureStore.deleteItemAsync(PASSENGER_USER_KEY);
            setPassengerToken("");
            setPassengerUser(null);
            setMyTickets([]);
        } finally {
          setRestoringPassengerSession(false);
        }
      }


      async function forgotPasswordRequest() {
        try {
          setSearching(true);



          const response = await fetch(
            `${API_BASE_URL}/api/auth/forgot-password`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                phoneNumber: forgotPasswordForm.phoneNumber
              })
            }
          );

          const data = await response.json();


          if (!response.ok) {
            throw new Error(data.message || "Failed to send OTP");
          }

          setSearchMessageType("SUCCESS");
          setSearchMessage("OTP sent successfully");
        } catch (error) {
          console.error("EXACT FETCH ERROR:", error);
          setSearchMessageType("ERROR");
          setSearchMessage(
            error instanceof Error ? error.message : "Failed to send OTP"
          );
        } finally {
          setSearching(false);
        }
      }



                    //   async function verifyOtpOnly() {
                    //   try {
                    //     setSearching(true);
                    //     const response = await fetch(`${API_BASE_URL}/api/verification/verify-reset-otp`, {
                    //       method: "POST",
                    //       headers: { "Content-Type": "application/json" },
                    //       body: JSON.stringify({
                    //         phoneNumber: forgotPasswordForm.phoneNumber,
                    //         code: forgotPasswordForm.code
                    //       })
                    //     });

                    //     if (!response.ok) {
                    //       const data = await response.json();
                    //       throw new Error(data.message || "Invalid OTP");
                    //     }

                    //     // OTP is valid! Send them to the next page and carry over the phone/code state
                    //     router.push("/auth/new-password-page"); 
                        
                    //   } catch (error) {
                    //     setSearchMessage(error instanceof Error ? error.message : "Verification failed");
                    //   } finally {
                    //     setSearching(false);
                    //   }
                    // }



                    // This runs on Page 2 to finalize everything!
                      // const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
                      //   method: "POST",
                      //   headers: { "Content-Type": "application/json" },
                      //   body: JSON.stringify({
                      //     phoneNumber: forgotPasswordForm.phoneNumber, // passed from page 1
                      //     code: forgotPasswordForm.code,               // passed from page 1
                      //     newPassword: forgotPasswordForm.newPassword
                      //   })
                      // });

      async function completeForgotPassword() {
      try {
        setSearching(true);

        // 1. Verify the endpoint path matches your backend @Post("reset-password")
        const response = await fetch(
          `${API_BASE_URL}/api/auth/reset-password`, 
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            // 2. Format the body keys to match your backend ResetPasswordDto exactly
            body: JSON.stringify({
              phoneNumber: forgotPasswordForm.phoneNumber,
              code: forgotPasswordForm.code,
              newPassword: forgotPasswordForm.newPassword
              // Note: Do not send confirmPassword if your backend DTO doesn't explicitly declare it!
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Password reset failed");
        }

        setSearchMessageType("SUCCESS");
        setSearchMessage("Password changed successfully!");
        setAuthMode("LOGIN"); // Send them back to login screen
      } catch (error) {
        console.error("RESET PASSWORD ERROR:", error);
        setSearchMessageType("ERROR");
        setSearchMessage(
          error instanceof Error ? error.message : "Password reset failed"
        );
      } finally {
        setSearching(false);
      }
    }


      async function registerPassenger() {
        if (
          !cleanedFullName ||
          !cleanedPhoneNumber ||
          !cleanedEmail ||
          !cleanedPassword ||
          !cleanedConfirmPassword
        ) {
          setSearchMessageType("ERROR");
          setSearchMessage("Fill all registration fields.");
          return;
        }

        if (!isValidName(cleanedFullName)) {
          setSearchMessageType("ERROR");
          setSearchMessage("Enter a valid full name.");
          return;
        }

        if (!phoneValidation.isValid) {
          setSearchMessageType("ERROR");
          setSearchMessage(phoneValidation.message || "Enter a valid phone number.");
          return;
        }

        if (!isValidEmail(cleanedEmail)) {
          setSearchMessageType("ERROR");
          setSearchMessage("Enter a valid email address.");
          return;
        }

        if (!isValidPassword(cleanedPassword)) {
          setSearchMessageType("ERROR");
          setSearchMessage("Password must be at least 8 characters.");
          return;
        }

        if (cleanedPassword !== cleanedConfirmPassword) {
          setSearchMessageType("ERROR");
          setSearchMessage("Passwords do not match.");
          return;
        }

        try {
          const result = await passengerRequest<PassengerAuthResponse>(
            "/api/passengers/register",
            {
              method: "POST",
              body: JSON.stringify({
                fullName: cleanedFullName,
                phoneNumber: phoneValidation.localPhone,
                email: cleanedEmail,
                password: cleanedPassword,
                confirmPassword: cleanedConfirmPassword
              })
            },
            ""
          );

          setPassengerToken(result.accessToken);
          setPassengerUser(result.user);

          await SecureStore.setItemAsync(PASSENGER_TOKEN_KEY, result.accessToken);
          await SecureStore.setItemAsync(PASSENGER_USER_KEY, JSON.stringify(result.user));
          
          setProfileForm({
            fullName: result.user.fullName || "",
            phoneNumber: result.user.phoneNumber,
            email: result.user.email || ""
          });

          setSearchMessageType("SUCCESS");
          setSearchMessage("Account created successfully.");
          await loadMyTickets(result.accessToken);
        } catch (error) {
          setSearchMessageType("ERROR");
          setSearchMessage(
            error instanceof Error ? error.message : "Could not create account."
          );
        }
      }

      useEffect(() => {
        restorePassengerSession();
      }, []);


      useEffect(() => {
        if (!searchMessage) {
          return;
        }


        const timeout = setTimeout(() => {
          setSearchMessage("");
        }, 4500);

      return () => clearTimeout(timeout);
    }, [searchMessage]);

    
      async function verifyOtpAndResetPassword() {
        // 1. FRONT-END VALIDATION (The Gatekeeper)
        // Check if any of the required fields are missing or just empty spaces
        if (
          !forgotPasswordForm.phoneNumber?.trim() ||
          !forgotPasswordForm.code?.trim() ||
          !forgotPasswordForm.newPassword?.trim()
        ) {
          setSearchMessageType("ERROR");
          setSearchMessage("Please fill out all fields before submitting.");
          return; // 🛑 STOP the execution here. Do not hit the API.
        }

        try {
          setSearching(true);

          // 2. First, hit the verification endpoint to change 'used' to true
          const verifyResponse = await fetch(
            `${API_BASE_URL}/api/verification/verify-reset-otp`, 
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                phoneNumber: forgotPasswordForm.phoneNumber,
                code: forgotPasswordForm.code
              })
            }
          );

          const verifyData = await verifyResponse.json();

          if (!verifyResponse.ok) {
            throw new Error(verifyData.message || "Invalid OTP code entered.");
          }

          // 3. Since Step 1 passed, now immediately call the final password reset
          const resetResponse = await fetch(
            `${API_BASE_URL}/api/auth/reset-password`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                phoneNumber: forgotPasswordForm.phoneNumber,
                code: forgotPasswordForm.code,
                newPassword: forgotPasswordForm.newPassword
              })
            }
          );

          const resetData = await resetResponse.json();

          if (!resetResponse.ok) {
            throw new Error(resetData.message || "Failed to finalize new password.");
          }

          setSearchMessageType("SUCCESS");
          setSearchMessage("Password changed successfully!");
          setAuthMode("LOGIN");
        } catch (error) {
          console.error("FLOW ERROR:", error);
          setSearchMessageType("ERROR");
          setSearchMessage(error instanceof Error ? error.message : "Reset process failed");
        } finally {
          setSearching(false);
        }
      }






    

      async function updatePassengerProfile() {
        if (!passengerToken) return;

        const cleanedFullName = cleanName(profileForm.fullName).trim();
        const cleanedPhoneNumber = cleanLocalPhoneInput(profileForm.phoneNumber, "RW");
        const phoneValidation = validatePhoneNumber(cleanedPhoneNumber, "RW");
        const cleanedEmail = cleanEmail(profileForm.email);

        if (!isValidName(cleanedFullName)) {
          setSearchMessageType("ERROR");
          setSearchMessage("Enter a valid full name.");
          return;
        }

        if (!phoneValidation.isValid) {
          setSearchMessageType("ERROR");
          setSearchMessage(phoneValidation.message || "Enter a valid phone number.");
          return;
        }

        if (!isValidEmail(cleanedEmail)) {
          setSearchMessageType("ERROR");
          setSearchMessage("Enter a valid email address.");
          return;
        }

        try {
          const updatedUser = await passengerRequest<PassengerUser>(
            "/api/passengers/me",
            {
              method: "PATCH",
              body: JSON.stringify({
                fullName: cleanedFullName,
                phoneNumber: phoneValidation.localPhone,
                email: cleanedEmail
              })

            }
          );

          setPassengerUser(updatedUser);
          await SecureStore.setItemAsync(PASSENGER_USER_KEY, JSON.stringify(updatedUser));

        
          setProfileForm({
            fullName: updatedUser.fullName || "",
            phoneNumber: updatedUser.phoneNumber,
            email: updatedUser.email || ""
          });

          setEditingProfile(false);
          setSearchMessageType("SUCCESS");
          setSearchMessage("Profile updated.");
        } catch (error) {
          setSearchMessageType("ERROR");
          setSearchMessage(
            error instanceof Error ? error.message : "Could not update profile."
          );
        }
      }

      async function loadMyTickets(token = passengerToken) {
        if (!token) return;

        try {
          const tickets = await passengerRequest<MyTicketBooking[]>(
            "/api/passengers/me/tickets",
            undefined,
            token
          );

          setMyTickets(tickets);
        } catch (error) {
          setSearchMessageType("ERROR");
          setSearchMessage(
            error instanceof Error ? error.message : "Could not load tickets."
          );
        }
      }


      function openMyTicket(booking: MyTicketBooking) {
        if (!booking.ticket) {
          setSearchMessageType("ERROR");
          setSearchMessage("This booking does not have a ticket yet.");
          return;
        }

        const ticketResult: CheckoutResponse = {
          booking: {
            id: booking.id,
            bookingNumber: booking.bookingNumber,
            passengerName: booking.passengerName,
            phoneNumber: booking.phoneNumber,
            passengerCount: booking.passengerCount,
            totalAmountRwf: booking.totalAmountRwf,
            status: booking.status
          },
          payment: booking.payment || undefined,
          ticket: {
            id: booking.ticket.id,
            ticketNumber: booking.ticket.ticketNumber,
            qrPayload: booking.ticket.qrPayload,
            status: booking.ticket.status
          },
          passengerReceipt: null,
          passengerTicket: {
            ticketNumber: booking.ticket.ticketNumber,
            bookingNumber: booking.bookingNumber,
            passengerName: booking.passengerName,
            phoneNumber: booking.phoneNumber,
            email: booking.email,
            passengerCount: booking.passengerCount,
            totalAmountRwf: booking.totalAmountRwf,
            qrPayload: booking.ticket.qrPayload,
            status: booking.ticket.status,
            route: {
              origin: booking.trip.route.origin,
              destination: booking.trip.route.destination,
              boardingPoint: booking.trip.route.boardingPoint,
              dropoffPoint: booking.trip.route.dropoffPoint
            },
            trip: {
              departureTime: booking.trip.departureTime,
              bookingClosesAt: booking.trip.bookingClosesAt,
              busPlateNumber: booking.trip.bus?.plateNumber,
              busType: booking.trip.bus?.busType
            },
            operator: {
              id: booking.trip.operator.id,
              tradingName: booking.trip.operator.tradingName,
              legalName: booking.trip.operator.legalName,
              phoneNumber: booking.trip.operator.phoneNumber
            },
            operatorReceipt: null,
            smsFallback: {
              phoneNumber: booking.phoneNumber,
              message: "Ticket available in My Tickets."
            }
          },
          message: "Ticket loaded from My Tickets."
        };

        setCheckoutResult(ticketResult);
        setStep("TICKET");
      }

      async function logoutPassenger() {

        await SecureStore.deleteItemAsync(PASSENGER_TOKEN_KEY);
        await SecureStore.deleteItemAsync(PASSENGER_USER_KEY);


        setPassengerToken("");
        setPassengerUser(null);
        setMyTickets([]);
        setEditingProfile(false);
        setSearchMessageType("INFO");
        setSearchMessage("Logged out.");
      }

      function resetFlow() {
        setStep("SEARCH");
        setSelectedTrip(null);
        setCheckoutResult(null);
        setActiveSeatHold(null);
        setTrips([]);
      }

      return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        {searchMessage && (
          <View
            style={[
              styles.floatingToast,
              searchMessageType === "SUCCESS" && styles.floatingToastSuccess,
              searchMessageType === "ERROR" && styles.floatingToastError,
              searchMessageType === "INFO" && styles.floatingToastInfo
            ]}
          >
            <Text style={styles.floatingToastText}>{searchMessage}</Text>

            <TouchableOpacity onPress={() => setSearchMessage("")}>
              <Text style={styles.floatingToastClose}>×</Text>
            </TouchableOpacity>
          </View>
        )}

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.appTitle}>K-BUS Tickets</Text>

          <Text style={styles.subtitle}>
            Book bus tickets before reaching the station
          </Text>

          {!passengerUser ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                {authMode === "LOGIN"
                  ? "Passenger Login"
                  : "Create Passenger Account"}
              </Text>

              {authMode === "LOGIN" ? (
                <>
                  <TextField
                    label="Phone Number"
                    keyboardType="phone-pad"
                    value={loginForm.identifier}
                    onChangeText={(value: string) =>
                      setLoginForm({
                        ...loginForm,
                        identifier: cleanLoginIdentifier(value)
                      })
                    }
                    placeholder="0788001236"
                  />

                  <TextField
                    label="Password"
                    value={loginForm.password}
                    onChangeText={(value: string) =>
                      setLoginForm({
                        ...loginForm,
                        password: cleanPassword(value)
                      })
                    }
                    placeholder="Enter password"
                    secureTextEntry
                  />

                  <PrimaryButton 
                    label="Login" 
                    onPress={loginPassenger}
                    loading={searching}
                    disabled={searching} 
                  />

                  <Text
                    style={styles.switchText}
                    onPress={() => setAuthMode("FORGOT_PASSWORD")}
                  >
                    Forgot Password?
                  </Text>

                  <Text
                    style={styles.switchText}
                    onPress={() => setAuthMode("REGISTER")}
                  >
                    New passenger? Create account
                  </Text>
                </>
              ) : authMode === "REGISTER" ? (
                <>
                  <TextField
                    label="Full Name"
                    value={registerForm.fullName}
                    onChangeText={(value: string) =>
                      setRegisterForm({
                        ...registerForm,
                        fullName: cleanName(value)
                      })
                    }
                    placeholder="Your full name"
                  />

                  <TextField
                    label="Phone Number"
                    value={registerForm.phoneNumber}
                    onChangeText={(value: string) =>
                      setRegisterForm({
                        ...registerForm,
                        phoneNumber: cleanLocalPhoneInput(value, "RW")
                      })
                    }
                    placeholder="0788001236"
                    keyboardType="phone-pad"
                  />

                  <TextField
                    label="Email"
                    value={registerForm.email}
                    onChangeText={(value: string) =>
                      setRegisterForm({
                        ...registerForm,
                        email: cleanEmail(value)
                      })
                    }
                    placeholder="email@example.com"
                    keyboardType="email-address"
                  />

                  <TextField
                    label="Password"
                    value={registerForm.password}
                    onChangeText={(value: string) =>
                      setRegisterForm({ ...registerForm, password: value })
                    }
                    placeholder="Minimum 8 characters"
                    secureTextEntry
                  />

                  <TextField
                    label="Confirm Password"
                    value={registerForm.confirmPassword}
                    onChangeText={(value: string) =>
                      setRegisterForm({
                        ...registerForm,
                        confirmPassword: cleanPassword(value)
                      })
                    }
                    placeholder="Confirm password"
                    secureTextEntry
                  />


                  <PrimaryButton
                    label="Create Account"
                    onPress={registerPassenger}
                  />

                  <Text
                    style={styles.switchText}
                    onPress={() => setAuthMode("LOGIN")}
                  >
                    Already have an account? Login
                  </Text>
                </>
                ) : authMode === "FORGOT_PASSWORD" ? (
                  <>
                    <TextField
                      label="Phone Number"
                      value={forgotPasswordForm.phoneNumber}
                      onChangeText={(value: string) =>
                        setForgotPasswordForm({
                          ...forgotPasswordForm,
                          phoneNumber: cleanLocalPhoneInput(value, "RW")
                        })
                      }
                      placeholder="0788001236"
                      keyboardType="phone-pad"
                    />

                    <PrimaryButton
                      label="Send OTP"
                      onPress={forgotPasswordRequest}
                      loading={searching}
                      disabled={searching}
                    />

                    <TextField
                      label="OTP Code"
                      value={forgotPasswordForm.code}
                      onChangeText={(value: string) =>
                        setForgotPasswordForm({
                          ...forgotPasswordForm,
                          code: value
                        })
                      }
                      placeholder="123456"
                      keyboardType="phone-pad"
                    />

                    <TextField
                      label="New Password"
                      value={forgotPasswordForm.newPassword}
                      onChangeText={(value: string) =>
                        setForgotPasswordForm({
                          ...forgotPasswordForm,
                          newPassword: value
                        })
                      }
                      secureTextEntry
                    />

                    <TextField
                      label="Confirm Password"
                      value={forgotPasswordForm.confirmPassword}
                      onChangeText={(value: string) =>
                        setForgotPasswordForm({
                          ...forgotPasswordForm,
                          confirmPassword: value
                        })
                      }
                      secureTextEntry
                    />

                    <PrimaryButton
                      label="Change Password"
                      onPress={verifyOtpAndResetPassword}
                      loading={searching}
                      disabled={searching}
                    />

                    <Text
                      style={styles.switchText}
                      onPress={() => setAuthMode("LOGIN")}
                    >
                      Back to Login
                    </Text>
                  </>
              ) : null}
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Welcome, {passengerUser.fullName || passengerUser.phoneNumber}
              </Text>

              <Text style={styles.mutedText}>
                Payment prompts will use: {passengerUser.phoneNumber}
              </Text>

              <View style={styles.rowGap}>
                <PrimaryButton label="My Tickets" onPress={() => loadMyTickets()} />

                <PrimaryButton
                  label={editingProfile ? "Cancel Edit" : "Edit Profile"}
                  onPress={() => {
                    setEditingProfile(!editingProfile);
                    setProfileForm({
                      fullName: passengerUser.fullName || "",
                      phoneNumber: passengerUser.phoneNumber,
                      email: passengerUser.email || ""
                    });
                  }}
                />

                <PrimaryButton label="Logout" onPress={logoutPassenger} />
              </View>

              {editingProfile && (
                <View style={styles.profileEditBox}>
                  <TextField
                    label="Full Name"
                    value={profileForm.fullName}
                    onChangeText={(value: string) =>
                      setProfileForm({
                        ...profileForm,
                        fullName: cleanName(value)
                      })
                    }
                  />

                  <TextField
                    label="Phone Number"
                    value={profileForm.phoneNumber}
                    onChangeText={(value: string) =>
                      setProfileForm({
                        ...profileForm,
                        phoneNumber: cleanLocalPhoneInput(value, "RW")
                      })
                    }
                    keyboardType="phone-pad"
                  />

                  <TextField
                    label="Email"
                    value={profileForm.email}
                    onChangeText={(value: string) =>
                      setProfileForm({
                        ...profileForm,
                        email: cleanEmail(value)
                      })
                    }
                    keyboardType="email-address"
                  />

                  <PrimaryButton
                    label="Save Profile"
                    onPress={updatePassengerProfile}
                  />
                </View>
              )}
            </View>
          )}

          {passengerUser && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>My Tickets</Text>

              {myTickets.length === 0 ? (
                <Text style={styles.mutedText}>No tickets booked yet.</Text>
              ) : (
                myTickets.map((booking) => (
                  <TouchableOpacity
                    key={booking.id}
                    style={styles.ticketHistoryCard}
                    onPress={() => openMyTicket(booking)}
                  >
                    <Text style={styles.ticketHistoryTitle}>
                      {booking.trip?.route?.origin || "N/A"} →{" "}
                      {booking.trip?.route?.destination || "N/A"}
                    </Text>

                    <Text style={styles.mutedText}>
                      Departure:{" "}
                      {booking.trip?.departureTime
                        ? formatDateTime(booking.trip.departureTime)
                        : "N/A"}
                    </Text>

                    <Text style={styles.mutedText}>
                      Booking No: {booking.bookingNumber || booking.bookingRef || "N/A"}
                    </Text>

                    <Text style={styles.mutedText}>
                      Ticket No: {booking.ticket?.ticketNumber || booking.ticket?.ticketRef || "N/A"}
                    </Text>

                    <Text style={styles.mutedText}>Status: {booking.status || "N/A"}</Text>

                    <Text style={styles.ticketHistoryHint}>
                      Tap to open full ticket and QR code
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

          {step === "SEARCH" && (
            <>
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Search Trips</Text>

                <StopSearchField
                  label="From"
                  value={origin}
                  selectedStopId={originStopId}
                  apiBaseUrl={API_BASE_URL}
                  placeholder="Example: Kigali"
                  helperText="Search by town, terminal"
                  onChange={(value: string, stop: StopOption | null) => {
                    setOrigin(value);
                    setOriginStopId(stop?.id || "");
                  }}
                  // HIGHLIGHT: Smooth UX Improvements
                  onFocus={() => {
                    // Clear the stop ID immediately so the dropdown shows fresh search results
                    setOriginStopId(""); 
                    // Optional: if you want to clear the text immediately when they click, uncomment below:
                    // setOrigin(""); 
                  }}
                />

                <StopSearchField
                  label="To"
                  value={destination}
                  selectedStopId={destinationStopId}
                  apiBaseUrl={API_BASE_URL}
                  placeholder="Example: Musanze, Rubavu"
                  helperText="Choose where you want to go."
                  onChange={(value: string, stop: StopOption | null) => {
                    setDestination(value);
                    setDestinationStopId(stop?.id || "");
                  }}
                  // HIGHLIGHT: Smooth UX Improvements
                  onFocus={() => {
                    // Clear the stop ID immediately so the dropdown shows fresh search results
                    setDestinationStopId(""); 
                    // Optional: if you want to clear the text immediately when they click, uncomment below:
                    // setDestination(""); 
                  }}
                />

              
                

                <Text style={styles.label}>Travel Date</Text>

                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.dateButtonText}>{date}</Text>
                </TouchableOpacity>

                {showDatePicker && (
                  <DateTimePicker
                    value={new Date(`${date}T12:00:00`)}
                    mode="date"
                    minimumDate={new Date()}
                    onChange={(_, selectedDate) => {
                      setShowDatePicker(false);

                      if (selectedDate) {
                        setDate(selectedDate.toISOString().slice(0, 10));
                      }
                    }}
                  />
                )}

                <TextField
                  label="Passengers"
                  value={passengers}
                  onChangeText={(value: string) => setPassengers(cleanPassengerCount(value))}
                  keyboardType="number-pad"
                />

                <PrimaryButton
                  label="Search Available Buses"
                  onPress={searchTrips}
                  loading={searching}
                  disabled={searching}
                />

                {searchMessage && (
                  <View
                    style={[
                      styles.searchMessage,
                      searchMessageType === "SUCCESS" &&
                        styles.searchMessageSuccess,
                      searchMessageType === "ERROR" && styles.searchMessageError
                    ]}
                  >
                    <Text style={styles.searchMessageText}>{searchMessage}</Text>
                  </View>
                )}
              </View>

              {trips.length > 0 && (
                <View style={styles.resultsContainer}>
                  <Text style={styles.resultsTitle}>
                    {trips.length} trip(s) found
                  </Text>

                  {trips.map((trip) => (
                    <TouchableOpacity
                      key={trip.id}
                      style={[
                        styles.tripCard,
                        trip.canBook === false && styles.tripCardDisabled
                      ]}
                      onPress={() => {
                        if (trip.canBook === false) {
                          Alert.alert(
                            "Trip full",
                            "This trip is full and cannot be booked."
                          );
                          return;
                        }

                        selectTrip(trip);
                      }}
                      disabled={trip.canBook === false}
                    >
                      <View style={styles.tripHeader}>
                        <Text style={styles.tripTitle}>
                          {trip.route.origin} → {trip.route.destination}
                        </Text>

                        <Text style={styles.price}>{formatRwf(trip.priceRwf)}</Text>
                      </View>

                      {trip.canBook === false && (
                        <Text style={styles.fullBadge}>FULL</Text>
                      )}

                      <Text style={styles.tripText}>
                        Operator: {trip.operator.tradingName}
                      </Text>

                      <Text style={styles.tripText}>
                        Departure: {formatDateTime(trip.departureTime)}
                      </Text>

                      <Text style={styles.tripText}>
                        Boarding: {trip.route.boardingPoint}
                      </Text>

                      <Text style={styles.tripText}>
                        Drop-off: {trip.route.dropoffPoint}
                      </Text>

                      <Text style={styles.tripText}>
                        Seats left: {trip.availableSeats}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {!searching && trips.length === 0 && (
                <Text style={styles.emptyText}>
                  Search for trips posted by operators.
                </Text>
              )}
            </>
          )}

            {step === "CHECKOUT" && selectedTrip && (
              <>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => setStep("SEARCH")}
                >
                  <Text style={styles.backButtonText}>← Back to search</Text>
                </TouchableOpacity>

                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>Confirm Booking</Text>

                  <View style={styles.summaryBox}>
                    <Text style={styles.summaryTitle}>
                      {selectedTrip.route.origin} → {selectedTrip.route.destination}
                    </Text>

                    <Text style={styles.summaryText}>
                      {formatDateTime(selectedTrip.departureTime)}
                    </Text>

                    <Text style={styles.summaryText}>
                      {selectedTrip.operator.tradingName}
                    </Text>

                    <Text style={styles.summaryText}>
                      {passengerCount} passenger(s) ×{" "}
                      {formatRwf(selectedTrip.priceRwf)}
                    </Text>

                    <Text style={styles.totalText}>
                      Total: {formatRwf(selectedTrip.priceRwf * passengerCount)}
                    </Text>
                  </View>

                  <TextField
                    label="Passenger Name"
                    value={passengerName}
                    onChangeText={(value: string) => setPassengerName(cleanName(value))}
                    placeholder="Enter passenger name"
                  />

                  <TextField
                    label="Phone Number"
                    value={phoneNumber}
                    onChangeText={(value: string) =>
                      setPhoneNumber(cleanLocalPhoneInput(value, "RW"))
                    }
                    placeholder="07XXXXXXXX"
                    keyboardType="phone-pad"
                  />

                  <TextField
                    label="Email Optional"
                    value={email}
                    onChangeText={(value: string) => setEmail(cleanEmail(value))}
                    placeholder="name@example.com"
                    keyboardType="email-address"
                  />

                  <PrimaryButton
                    label={`Mock Pay ${formatRwf(selectedTrip.priceRwf * passengerCount)} with MoMo & Get Ticket`}
                    onPress={completeCheckout}
                    loading={checkingOut}
                    disabled={checkingOut}
                  />

                  <Text style={styles.smallNote}>
                    In production, this button will trigger the MoMo PIN prompt.
                  </Text>
                </View>
              </>
            )}

            {step === "TICKET" && checkoutResult && (
              <View style={styles.ticketCard}>
                <Text style={styles.ticketTitle}>K-BUS Ticket</Text>
                <Text style={styles.ticketSubtitle}>
                  Booking confirmed. Keep this ticket for boarding.
                </Text>

                <View style={styles.ticketNumberBox}>
                  <View style={styles.ticketNumberItem}>
                    <Text style={styles.ticketNumberLabel}>Ticket No.</Text>
                    <Text style={styles.ticketNumberValue}>
                      {formatPublicNumber(getTicketNumber(checkoutResult))}
                    </Text>
                  </View>

                  <View style={styles.ticketNumberDivider} />

                  <View style={styles.ticketNumberItem}>
                    <Text style={styles.ticketNumberLabel}>Booking No.</Text>
                    <Text style={styles.ticketNumberValue}>
                      {formatPublicNumber(getBookingNumber(checkoutResult))}
                    </Text>
                  </View>
                </View>

              <View style={styles.qrBox}>
                {(
                  checkoutResult?.passengerTicket?.qrPayload ||
                  checkoutResult?.ticket?.qrPayload
                  ) ? (
                    <>
                      <QRCode
                        value={
                          checkoutResult?.passengerTicket?.qrPayload ||
                          checkoutResult?.ticket?.qrPayload ||
                          "WAITING_FOR_PAYMENT"
                        }
                        size={220}
                      />
                      <Text style={styles.scanHint}>Show this QR code to the driver</Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.scanHint}>
                        QR code will appear after payment is confirmed.
                      </Text>

                      <Text style={styles.tripText}>
                        Your booking is still pending payment.
                      </Text>
                    </>
                  )}
                </View>

                <View style={styles.details}>
                  <Text style={styles.detailLabel}>Passenger</Text>
                  <Text style={styles.detailValue}>
                    {checkoutResult.passengerTicket?.passengerName ||
                      checkoutResult.booking?.passengerName ||
                      "N/A"}
                  </Text>

                  <Text style={styles.detailLabel}>Phone Number</Text>
                  <Text style={styles.detailValue}>
                    {checkoutResult.passengerTicket?.phoneNumber ||
                      checkoutResult.booking?.phoneNumber ||
                      "N/A"}
                  </Text>

                  <Text style={styles.detailLabel}>Route</Text>
                  <Text style={styles.detailValue}>
                    {checkoutResult.passengerTicket?.route?.origin ||
                      selectedTrip?.route.origin ||
                      "N/A"}{" "}
                    →{" "}
                    {checkoutResult.passengerTicket?.route?.destination ||
                      selectedTrip?.route.destination ||
                      "N/A"}
                  </Text>

                  <Text style={styles.detailLabel}>Boarding Point</Text>
                  <Text style={styles.detailValue}>
                    {checkoutResult.passengerTicket?.route?.boardingPoint ||
                      selectedTrip?.route.boardingPoint ||
                      "N/A"}
                  </Text>

                  <Text style={styles.detailLabel}>Drop-off Point</Text>
                  <Text style={styles.detailValue}>
                    {checkoutResult.passengerTicket?.route?.dropoffPoint ||
                      selectedTrip?.route.dropoffPoint ||
                      "N/A"}
                  </Text>

                  <Text style={styles.detailLabel}>Departure</Text>
                  <Text style={styles.detailValue}>
                    {formatDateTime(
                      checkoutResult.passengerTicket?.trip?.departureTime ||
                        selectedTrip?.departureTime ||
                        ""
                    )}
                  </Text>

                  <Text style={styles.detailLabel}>Bus</Text>
                  <Text style={styles.detailValue}>
                    {checkoutResult.passengerTicket?.trip?.busPlateNumber ||
                      selectedTrip?.bus?.plateNumber ||
                      "N/A"}
                    {checkoutResult.passengerTicket?.trip?.busType ||
                    selectedTrip?.bus?.busType
                      ? ` · ${
                          checkoutResult.passengerTicket?.trip?.busType ||
                          selectedTrip?.bus?.busType
                        }`
                      : ""}
                  </Text>

                  <Text style={styles.detailLabel}>Passenger Count</Text>
                  <Text style={styles.detailValue}>
                    {checkoutResult.passengerTicket?.passengerCount ||
                      checkoutResult.booking?.passengerCount ||
                      1}
                  </Text>

                  <Text style={styles.detailLabel}>Total Fare Paid</Text>
                  <Text style={styles.detailValue}>
                    {formatRwf(
                      checkoutResult.passengerTicket?.totalAmountRwf ||
                        checkoutResult.booking?.totalAmountRwf ||
                        0
                    )}
                  </Text>

                  <Text style={styles.detailLabel}>Operator</Text>
                  <Text style={styles.detailValue}>
                    {checkoutResult.passengerReceipt?.sellerName ||
                      checkoutResult.passengerTicket?.operator?.tradingName ||
                      selectedTrip?.operator.tradingName ||
                      "N/A"}
                  </Text>

                  {(checkoutResult.passengerReceipt?.officialReceiptNumber ||
                    checkoutResult.passengerReceipt?.invoiceNumber ||
                    checkoutResult.passengerReceipt?.ebmReceiptNumber) && (
                    <View style={styles.receiptInfoBox}>
                      <Text style={styles.receiptInfoLabel}>EBM Receipt No.</Text>
                      <Text style={styles.receiptInfoValue}>
                        {checkoutResult.passengerReceipt?.officialReceiptNumber ||
                          checkoutResult.passengerReceipt?.invoiceNumber ||
                          checkoutResult.passengerReceipt?.ebmReceiptNumber}
                      </Text>

                      {(checkoutResult.passengerReceipt?.issuedAt ||
                        checkoutResult.passengerReceipt?.ebmIssuedAt) && (
                        <Text style={styles.receiptInfoHint}>
                          Issued on{" "}
                          {formatDateTime(
                            checkoutResult.passengerReceipt?.issuedAt ||
                              checkoutResult.passengerReceipt?.ebmIssuedAt ||
                              ""
                          )}
                        </Text>
                      )}
                    </View>
                  )}

                  {checkoutResult.passengerTicket?.smsFallback && (
                    <>
                      <Text style={styles.detailLabel}>SMS Backup</Text>
                      <Text style={styles.detailValue}>
                        Sent to {checkoutResult.passengerTicket.smsFallback.phoneNumber}
                      </Text>
                    </>
                  )}
                </View>

                <PrimaryButton label="Book Another Ticket" onPress={resetFlow} />
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      );
    }

    const styles = StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor: "#0f172a"
      },
      content: {
        padding: 20,
        paddingBottom: 40
      },
      appTitle: {
        color: "#ffffff",
        fontSize: 30,
        fontWeight: "900",
        marginTop: 16
      },
      subtitle: {
        color: "#cbd5e1",
        marginTop: 6,
        marginBottom: 24
      },
      card: {
        backgroundColor: "#ffffff",
        borderRadius: 22,
        padding: 18,
        marginBottom: 18
      },
      cardHint: {
        color: "#64748b",
        fontSize: 13,
        marginBottom: 8
      },
      sectionTitle: {
        color: "#0f172a",
        fontSize: 22,
        fontWeight: "900",
        marginBottom: 14
      },
      label: {
        color: "#0f172a",
        fontSize: 14,
        fontWeight: "700",
        marginBottom: 6,
        marginTop: 10
      },
      input: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 12,
        padding: 14,
        fontSize: 16
      },
      button: {
        backgroundColor: "#2563eb",
        padding: 15,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 16
      },
      payButton: {
        backgroundColor: "#16a34a",
        padding: 15,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 16
      },
      buttonDisabled: {
        opacity: 0.65
      },
      buttonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "800"
      },
      resultsContainer: {
        marginTop: 4
      },
      resultsTitle: {
        color: "#ffffff",
        fontSize: 18,
        fontWeight: "800",
        marginBottom: 10
      },
      tripCard: {
        backgroundColor: "#ffffff",
        borderRadius: 18,
        padding: 16,
        marginBottom: 12
      },
      tripHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12
      },
      tripTitle: {
        color: "#0f172a",
        fontSize: 18,
        fontWeight: "900",
        flex: 1
      },
      price: {
        color: "#16a34a",
        fontSize: 16,
        fontWeight: "900"
      },
      tripText: {
        color: "#334155",
        marginTop: 6
      },
      emptyText: {
        color: "#94a3b8",
        marginTop: 20,
        textAlign: "center"
      },
      backButton: {
        marginBottom: 14
      },
      backButtonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "700"
      },
      summaryBox: {
        backgroundColor: "#f8fafc",
        borderRadius: 16,
        padding: 14,
        marginBottom: 8
      },
      summaryTitle: {
        color: "#0f172a",
        fontSize: 18,
        fontWeight: "900"
      },
      summaryText: {
        color: "#475569",
        marginTop: 5
      },
      totalText: {
        color: "#0f172a",
        fontSize: 18,
        fontWeight: "900",
        marginTop: 8
      },
      smallNote: {
        color: "#64748b",
        fontSize: 12,
        marginTop: 10,
        textAlign: "center"
      },
      ticketCard: {
        backgroundColor: "#ffffff",
        borderRadius: 24,
        padding: 18
      },
      ticketTitle: {
        color: "#0f172a",
        fontSize: 26,
        fontWeight: "900"
      },
      ticketSubtitle: {
        color: "#64748b",
        marginTop: 5,
        marginBottom: 18
      },
      ticketNumberBox: {
        backgroundColor: "#020617",
        borderRadius: 22,
        paddingVertical: 22,
        paddingHorizontal: 18,
        marginBottom: 18,
        borderWidth: 1,
        borderColor: "#1e293b"
      },
      ticketNumberItem: {
        alignItems: "center"
      },
      ticketNumberDivider: {
        height: 1,
        backgroundColor: "#334155",
        marginVertical: 16
      },
      ticketNumberLabel: {
        color: "#CBD5E1",
        fontSize: 13,
        fontWeight: "900",
        textTransform: "uppercase",
        letterSpacing: 1,
        marginBottom: 8
      },
      ticketNumberValue: {
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "900",
        letterSpacing: 2,
        textAlign: "center"
      },

      ticketNumberHint: {
        color: "#cbd5e1",
        fontSize: 12,
        textAlign: "center",
        marginTop: 6
      },
      qrBox: {
        alignItems: "center",
        backgroundColor: "#f8fafc",
        borderRadius: 18,
        padding: 20,
        marginBottom: 18
      },
      scanHint: {
        color: "#475569",
        marginTop: 12,
        fontWeight: "700"
      },
      ticketSection: {
        borderTopWidth: 1,
        borderTopColor: "#e2e8f0",
        paddingTop: 14,
        marginTop: 14
      },
      ticketLine: {
        color: "#334155",
        fontSize: 15,
        marginBottom: 6
      },
      smsText: {
        backgroundColor: "#f8fafc",
        color: "#0f172a",
        borderRadius: 14,
        padding: 12,
        fontSize: 14,
        lineHeight: 20
      },
      ticketFooter: {
        borderTopWidth: 1,
        borderTopColor: "#e2e8f0",
        paddingTop: 14,
        marginTop: 14
      },
      ticketFooterText: {
        color: "#64748b",
        fontSize: 13,
        textAlign: "center",
        marginTop: 4
      },

      ticketLabel: {
        color: "#CBD5E1",
        fontSize: 14,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 6
      },

      ticketValue: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "900",
        textAlign: "center",
        letterSpacing: 1
      },


      warningText: {
        color: "#b91c1c",
        fontSize: 14,
        textAlign: "center",
        marginBottom: 12
      },
      footer: {
        color: "#94a3b8",
        fontSize: 12,
        marginTop: 24,
        textAlign: "center"
      },

      pickerBox: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#ffffff"
      },
      picker: {
        color: "#0f172a"
      },
      dateButton: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 12,
        padding: 14,
        backgroundColor: "#ffffff"
      },
      dateButtonText: {
        color: "#0f172a",
        fontSize: 16,
        fontWeight: "700"
      },

      details: {
        marginTop: 20,
        borderTopWidth: 1,
        borderTopColor: "#e2e8f0",
        paddingTop: 16
      },
      detailLabel: {
        color: "#64748b",
        fontSize: 13,
        fontWeight: "900",
        marginTop: 12
      },
      detailValue: {
        color: "#0f172a",
        fontSize: 16,
        fontWeight: "800",
        marginTop: 4
      },
      searchMessage: {
        marginTop: 14,
        borderRadius: 14,
        padding: 12,
        backgroundColor: "#e0f2fe"
      },
      searchMessageSuccess: {
        backgroundColor: "#dcfce7"
      },
      searchMessageError: {
        backgroundColor: "#fee2e2"
      },
      searchMessageText: {
        color: "#0f172a",
        fontSize: 14,
        fontWeight: "800",
        textAlign: "center"
      },

      tripCardDisabled: {
        opacity: 0.65
      },
      fullBadge: {
        marginTop: 8,
        alignSelf: "flex-start",
        backgroundColor: "#fee2e2",
        color: "#991b1b",
        fontWeight: "900",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999
      },

      switchText: {
      color: "#2563EB",
      fontSize: 14,
      fontWeight: "900",
      textAlign: "center",
      marginTop: 14
    },

    rowGap: {
      gap: 10,
      marginTop: 14
    },

    profileEditBox: {
      marginTop: 16
    },

    ticketHistoryCard: {
      backgroundColor: "#F8FAFC",
      borderRadius: 18,
      padding: 14,
      marginTop: 12,
      borderWidth: 1,
      borderColor: "#E2E8F0"
    },

    ticketHistoryTitle: {
      color: "#020617",
      fontSize: 16,
      fontWeight: "900",
      marginBottom: 6
    },
    mutedText: {
      color: "#475569",
      fontSize: 14,
      fontWeight: "600",
      marginTop: 4
    },

    floatingToast: {
      position: "absolute",
      top: 42,
      left: 16,
      right: 16,
      zIndex: 999,
      elevation: 999,
      minHeight: 56,
      borderRadius: 18,
      paddingVertical: 12,
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 12
    },

    floatingToastSuccess: {
      backgroundColor: "#DCFCE7",
      borderWidth: 1,
      borderColor: "#22C55E"
    },

    floatingToastError: {
      backgroundColor: "#FEE2E2",
      borderWidth: 1,
      borderColor: "#EF4444"
    },

    floatingToastInfo: {
      backgroundColor: "#DBEAFE",
      borderWidth: 1,
      borderColor: "#3B82F6"
    },

    floatingToastText: {
      flex: 1,
      color: "#020617",
      fontSize: 14,
      fontWeight: "900",
      paddingRight: 10
    },

    floatingToastClose: {
      color: "#020617",
      fontSize: 24,
      fontWeight: "900"
    },

    ticketHistoryHint: {
      color: "#2563EB",
      fontSize: 13,
      fontWeight: "900",
      marginTop: 10
    },

    receiptInfoBox: {
      backgroundColor: "#F8FAFC",
      borderWidth: 1,
      borderColor: "#E2E8F0",
      borderRadius: 16,
      padding: 14,
      marginTop: 12
    },

    receiptInfoLabel: {
      color: "#64748B",
      fontSize: 12,
      fontWeight: "900",
      textTransform: "uppercase"
    },

    receiptInfoValue: {
      color: "#020617",
      fontSize: 16,
      fontWeight: "900",
      marginTop: 4
    },

    receiptInfoHint: {
      color: "#475569",
      fontSize: 12,
      fontWeight: "700",
      marginTop: 4
    },

    });