// import { useMemo, useState } from "react";
// import {
//   ActivityIndicator,
//   Alert,
//   SafeAreaView,
//   ScrollView,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View
// } from "react-native";
// import QRCode from "react-native-qrcode-svg";

// const API_BASE_URL =
//   process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:4000";

// type TripSearchResult = {
//   id: string;
//   operator: {
//     id: string;
//     tradingName: string;
//   };
//   route: {
//     id: string;
//     origin: string;
//     destination: string;
//     boardingPoint: string;
//     dropoffPoint: string;
//     estimatedMinutes?: number | null;
//   };
  
//   bus: {
//     id: string;
//     plateNumber?: string;
//     busType?: string | null;
//     amenities: string[];
//   };

//   departureTime: string;
//   bookingClosesAt: string;
//   priceRwf: number;
//   capacity: number;
//   availableSeats: number;
//   status: string;
// };

// // passenger tickect validation response

// type PassengerTicket = {
//   ticketNumber?: string | null;
//   bookingNumber?: string | null;
//   passengerName: string;
//   phoneNumber: string;
//   email?: string | null;
//   passengerCount: number;
//   totalAmountRwf: number;
//   qrPayload: string;
//   status: string;
//   route: {
//     origin: string;
//     destination: string;
//     boardingPoint: string;
//     dropoffPoint: string;
//   };
//   trip: {
//     departureTime: string;
//     bookingClosesAt: string;
//     busPlateNumber: string;
//     busType?: string | null;
//   };
//   operator: {
//     id: string;
//     tradingName: string;
//     legalName: string;
//     phoneNumber?: string | null;
//   };
//   operatorReceipt: {
//     receiptNumber: string;
//     verificationCode: string;
//     sellerName: string;
//     sellerTin: string;
//     amountRwf: number;
//     taxCategory: string;
//   };
//   smsFallback: {
//     phoneNumber: string;
//     message: string;
//   };
// };

// type Trip = {
//   id: string;
//   operatorId: string;
//   routeId: string;
//   busId: string;
//   departureTime: string;
//   bookingClosesAt: string;
//   priceRwf: number;
//   capacity: number;
//   reservedCount: number;
//   confirmedCount: number;
//   status: string;
//   operator: {
//     id: string;
//     tradingName: string;
//     legalName: string;
//     phoneNumber?: string | null;
//   };
//   route: {
//     origin: string;
//     destination: string;
//     boardingPoint: string;
//     dropoffPoint: string;
//   };
//   bus: {
//     id: string;
//     plateNumber?: string | null;
//     busType?: string | null;
//     amenities: string[];
//   };
// };



// type CheckoutResponse = {
//   booking: {
//     id: string;
//     bookingNumber?: string | null;
//     bookingRef?: string;
//     passengerName: string;
//     phoneNumber: string;
//     passengerCount: number;
//     totalAmountRwf: number;
//     status: string;
//   };
//   payment: {
//     id: string;
//     provider: string;
//     providerRef: string;
//     amountRwf: number;
//     status: string;
//   };
//   ticket: {
//     id: string;
//     ticketNumber?: string | null;
//     ticketRef?: string;
//     qrPayload: string;
//     status: string;
//   };
//   passengerReceipt?: {
//     invoiceNumber: string;
//     verificationCode: string;
//     sellerName: string;
//     sellerTin: string;
//     amountRwf: number;
//     taxCategory: string;
//   };
//   passengerTicket?: PassengerTicket;
//   message: string;
// };

// type Step = "SEARCH" | "CHECKOUT" | "TICKET";

// function formatRwf(amount: number) {
//   return `${amount.toLocaleString()} RWF`;
// }

// function formatPublicNumber(value?: string | null) {
//   if (!value) {
//     return "Pending";
//   }

//   if (value.length === 8) {
//     return `${value.slice(0, 4)} ${value.slice(4)}`;
//   }

//   return value;
// }

// // Helper functions 


// function formatDateTime(value?: string | null) {
//   if (!value) {
//     return "N/A";
//   }

//   return new Date(value).toLocaleString();
// }

// function getTicketNumber(result: CheckoutResponse | null) {
//   return (
//     result?.passengerTicket?.ticketNumber ||
//     result?.ticket?.ticketNumber ||
//     "Pending"
//   );
// }

// function getBookingNumber(result: CheckoutResponse | null) {
//   return (
//     result?.passengerTicket?.bookingNumber ||
//     result?.booking?.bookingNumber ||
//     "Pending"
//   );
// }

// function getReceiptNumber(result: CheckoutResponse | null) {
//   return (
//     result?.passengerTicket?.operatorReceipt?.receiptNumber ||
//     result?.passengerReceipt?.invoiceNumber ||
//     "Pending"
//   );
// }


// function getQrPayload(result: CheckoutResponse | null) {
//   return (
//     result?.passengerTicket?.qrPayload ||
//     result?.ticket?.qrPayload ||
//     ""
//   );
// }

// function getReadableApiError(data: unknown) {
//   if (!data || typeof data !== "object") {
//     return "Something went wrong. Please try again.";
//   }

//   const record = data as {
//     message?: unknown;
//     error?: {
//       message?: unknown;
//     };
//   };

//   const message = record.error?.message || record.message;

//   if (Array.isArray(message)) {
//     return message.join(", ");
//   }

//   if (typeof message === "string") {
//     return message;
//   }

//   return "Something went wrong. Please try again.";
// }


// export default function App() {
//   const [step, setStep] = useState<Step>("SEARCH");

//   const [origin, setOrigin] = useState("Kigali");
//   const [destination, setDestination] = useState("Musanze");
//   const [date, setDate] = useState("2026-06-01");
//   const [passengers, setPassengers] = useState("1");

//   const [searching, setSearching] = useState(false);
//   const [trips, setTrips] = useState<TripSearchResult[]>([]);
//   const [selectedTrip, setSelectedTrip] = useState<TripSearchResult | null>(null);

//   const [passengerName, setPassengerName] = useState("Test Passenger");
//   const [phoneNumber, setPhoneNumber] = useState("0788000000");
//   const [email, setEmail] = useState("passenger@example.test");
//   const [checkingOut, setCheckingOut] = useState(false);
//   const [checkoutResult, setCheckoutResult] = useState<CheckoutResponse | null>(null);

//   const [lookupPhoneNumber, setLookupPhoneNumber] = useState("");
//   const [lookupTicketNumber, setLookupTicketNumber] = useState("");
//   const [lookingUpTicket, setLookingUpTicket] = useState(false);
//   const [lookupResult, setLookupResult] = useState<PassengerTicket | null>(null);

  
//   const passengerCount = useMemo(() => {
//     const parsed = Number(passengers);
//     return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
//   }, [passengers]);

//   async function searchTrips() {
//     if (!origin.trim() || !destination.trim() || !date.trim()) {
//       Alert.alert("Missing search info", "Enter origin, destination, and date.");
//       return;
//     }

//     setSearching(true);
//     setTrips([]);
//     setSelectedTrip(null);
//     setCheckoutResult(null);

//     try {
//       const query = new URLSearchParams({
//         origin: origin.trim(),
//         destination: destination.trim(),
//         date: date.trim(),
//         passengers: String(passengerCount)
//       });

//       const response = await fetch(`${API_BASE_URL}/api/search/trips?${query.toString()}`);
//       const data = await response.json();

//       if (!response.ok) {
//         Alert.alert("Search failed", JSON.stringify(data));
//         return;
//       }

//       setTrips(data);
//     } catch {
//       Alert.alert(
//         "Connection error",
//         "Could not connect to the API. Make sure API is running and your phone is on the same Wi-Fi."
//       );
//     } finally {
//       setSearching(false);
//     }
//   }

//   function selectTrip(trip: TripSearchResult) {
//     setSelectedTrip(trip);
//     setStep("CHECKOUT");
//   }

//   async function completeCheckout() {
//     if (checkingOut) {
//       return;
//     }

//     if (!selectedTrip) {
//       Alert.alert("No trip selected", "Select a trip first.");
//       return;
//     }

//     if (!passengerName.trim() || !phoneNumber.trim()) {
//       Alert.alert("Missing passenger info", "Enter passenger name and phone number.");
//       return;
//     }

//     setCheckingOut(true);

//     try {
//       const seatHoldResponse = await fetch(`${API_BASE_URL}/api/seat-holds`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify({
//           tripId: selectedTrip.id,
//           phoneNumber: phoneNumber.trim(),
//           passengerCount
//         })
//       });

//       const seatHoldData = await seatHoldResponse.json();

//       if (!seatHoldResponse.ok) {
//         Alert.alert("Could not hold seats", getReadableApiError(seatHoldData));
//         return;
//       }

//       const checkoutResponse = await fetch(`${API_BASE_URL}/api/checkout/confirm`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify({
//           seatHoldId: seatHoldData.id,
//           passengerName: passengerName.trim(),
//           phoneNumber: phoneNumber.trim(),
//           email: email.trim() || undefined
//         })
//       });

//       const checkoutData = await checkoutResponse.json();

//       if (!checkoutResponse.ok) {
//         const message = getReadableApiError(checkoutData);

//         if (
//           message.toLowerCase().includes("expired") ||
//           message.toLowerCase().includes("not found")
//         ) {
//           Alert.alert(
//             "Seat hold expired",
//             "Your temporary seat hold expired. Please select the trip again."
//           );

//           setStep("SEARCH");
//           await searchTrips();
//           return;
//         }

//         Alert.alert("Checkout failed", message);
//         return;
//       }

//     setCheckoutResult(checkoutData);
//     setStep("TICKET");
//     await searchTrips();
//   } catch {
//     Alert.alert(
//       "Connection error",
//       "Could not complete checkout. Check API server and Wi-Fi connection."
//     );
//   } finally {
//     setCheckingOut(false);
//   }

//   async function lookupTicket() {
//     if (lookingUpTicket) {
//       return;
//     }

//     if (!lookupPhoneNumber.trim() || !lookupTicketNumber.trim()) {
//       Alert.alert(
//         "Missing details",
//         "Enter the phone number and ticket number used for the booking."
//       );
//       return;
//     }

//     setLookingUpTicket(true);

//     try {
//       const params = new URLSearchParams({
//         phoneNumber: lookupPhoneNumber.trim(),
//         ticketNumber: lookupTicketNumber.replace(/\s+/g, "").trim()
//       });

//       const response = await fetch(`${API_BASE_URL}/api/tickets/lookup?${params}`);

//       const data = await response.json();

//       if (!response.ok) {
//         Alert.alert("Ticket not found", getReadableApiError(data));
//         return;
//       }

//       setCheckoutResult({
//         booking: {
//           id: "",
//           bookingNumber: data.passengerTicket.bookingNumber,
//           passengerName: data.passengerTicket.passengerName,
//           phoneNumber: data.passengerTicket.phoneNumber,
//           passengerCount: data.passengerTicket.passengerCount,
//           totalAmountRwf: data.passengerTicket.totalAmountRwf,
//           status: data.passengerTicket.status
//         },
//         payment: {
//           id: "",
//           provider: "N/A",
//           providerRef: "N/A",
//           amountRwf: data.passengerTicket.totalAmountRwf,
//           status: "FOUND"
//         },
//         ticket: {
//           id: "",
//           ticketNumber: data.passengerTicket.ticketNumber,
//           qrPayload: data.passengerTicket.qrPayload,
//           status: data.passengerTicket.status
//         },
//         passengerReceipt: data.passengerTicket.operatorReceipt
//           ? {
//               invoiceNumber: data.passengerTicket.operatorReceipt.receiptNumber,
//               verificationCode:
//                 data.passengerTicket.operatorReceipt.verificationCode,
//               sellerName: data.passengerTicket.operatorReceipt.sellerName,
//               sellerTin: data.passengerTicket.operatorReceipt.sellerTin,
//               amountRwf: data.passengerTicket.operatorReceipt.amountRwf,
//               taxCategory: data.passengerTicket.operatorReceipt.taxCategory
//             }
//           : {
//               invoiceNumber: "N/A",
//               verificationCode: "N/A",
//               sellerName: data.passengerTicket.operator.tradingName,
//               sellerTin: "N/A",
//               amountRwf: data.passengerTicket.totalAmountRwf,
//               taxCategory: "N/A"
//             },
//         passengerTicket: data.passengerTicket,
//         message: data.message || "Ticket found"
//       });

//       setSelectedTrip({
//         id: "",
//         departureTime: data.passengerTicket.trip.departureTime,
//         bookingClosesAt: data.passengerTicket.trip.bookingClosesAt,
//         priceRwf:
//           data.passengerTicket.totalAmountRwf /
//           Math.max(data.passengerTicket.passengerCount, 1),
//         capacity: data.passengerTicket.passengerCount,
//         // reservedCount: 0,
//         // confirmedCount: data.passengerTicket.passengerCount,
//         status: data.passengerTicket.status,
//         operator: data.passengerTicket.operator,
//         route: data.passengerTicket.route,
//         bus: {
//           id: "",
//           plateNumber: data.passengerTicket.trip.busPlateNumber,
//           busType: data.passengerTicket.trip.busType,
//           amenities: []
//         }
//       });

//       setStep("TICKET");
//     } catch {
//       Alert.alert(
//         "Connection error",
//         "Could not look up ticket. Check API server and internet connection."
//       );
//     } finally {
//       setLookingUpTicket(false);
//     }
//   }
// }



//   function resetFlow() {
//     setStep("SEARCH");
//     setSelectedTrip(null);
//     setCheckoutResult(null);
//     setTrips([]);
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="light-content" />

//       <ScrollView contentContainerStyle={styles.content}>
//         <Text style={styles.appTitle}>K-BUS Tickets</Text>
//         <Text style={styles.subtitle}>Book bus tickets before reaching the station</Text>

//         {step === "SEARCH" && (
//           <>
//             <View style={styles.card}>
//               <Text style={styles.sectionTitle}>Search Trips</Text>

//               <Text style={styles.label}>From</Text>
//               <TextInput value={origin} onChangeText={setOrigin} style={styles.input} />

//               <Text style={styles.label}>To</Text>
//               <TextInput value={destination} onChangeText={setDestination} style={styles.input} />

//               <Text style={styles.label}>Date</Text>
//               <TextInput
//                 value={date}
//                 onChangeText={setDate}
//                 placeholder="YYYY-MM-DD"
//                 style={styles.input}
//               />

//               <Text style={styles.label}>Passengers</Text>
//               <TextInput
//                 value={passengers}
//                 onChangeText={setPassengers}
//                 keyboardType="number-pad"
//                 style={styles.input}
//               />

//               <TouchableOpacity
//                 style={[styles.button, searching && styles.buttonDisabled]}
//                 onPress={searchTrips}
//                 disabled={searching}
//               >
//                 {searching ? (
//                   <ActivityIndicator color="#ffffff" />
//                 ) : (
//                   <Text style={styles.buttonText}>Search Available Buses</Text>
//                 )}
//               </TouchableOpacity>
//             </View>

//             {trips.length > 0 && (
//               <View style={styles.resultsContainer}>
//                 <Text style={styles.resultsTitle}>{trips.length} trip(s) found</Text>

//                 {trips.map((trip) => (
//                   <TouchableOpacity
//                     key={trip.id}
//                     style={styles.tripCard}
//                     onPress={() => selectTrip(trip)}
//                   >
//                     <View style={styles.tripHeader}>
//                       <Text style={styles.tripTitle}>
//                         {trip.route.origin} → {trip.route.destination}
//                       </Text>
//                       <Text style={styles.price}>{formatRwf(trip.priceRwf)}</Text>
//                     </View>

//                     <Text style={styles.tripText}>Operator: {trip.operator.tradingName}</Text>
//                     <Text style={styles.tripText}>
//                       Departure: {new Date(trip.departureTime).toLocaleString()}
//                     </Text>
//                     <Text style={styles.tripText}>Boarding: {trip.route.boardingPoint}</Text>
//                     <Text style={styles.tripText}>Drop-off: {trip.route.dropoffPoint}</Text>
//                     <Text style={styles.tripText}>Seats left: {trip.availableSeats}</Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             )}

//             {!searching && trips.length === 0 && (
//               <Text style={styles.emptyText}>Search for trips posted by operators.</Text>
//             )}
//           </>
//         )}

//         {step === "CHECKOUT" && selectedTrip && (
//           <>
//             <TouchableOpacity style={styles.backButton} onPress={() => setStep("SEARCH")}>
//               <Text style={styles.backButtonText}>← Back to search</Text>
//             </TouchableOpacity>

//             <View style={styles.card}>
//               <Text style={styles.sectionTitle}>Confirm Booking</Text>

//               <View style={styles.summaryBox}>
//                 <Text style={styles.summaryTitle}>
//                   {selectedTrip.route.origin} → {selectedTrip.route.destination}
//                 </Text>
//                 <Text style={styles.summaryText}>
//                   {new Date(selectedTrip.departureTime).toLocaleString()}
//                 </Text>
//                 <Text style={styles.summaryText}>{selectedTrip.operator.tradingName}</Text>
//                 <Text style={styles.summaryText}>
//                   {passengerCount} passenger(s) × {formatRwf(selectedTrip.priceRwf)}
//                 </Text>
//                 <Text style={styles.totalText}>
//                   Total: {formatRwf(selectedTrip.priceRwf * passengerCount)}
//                 </Text>
//               </View>

//               <Text style={styles.label}>Passenger Name</Text>
//               <TextInput
//                 value={passengerName}
//                 onChangeText={setPassengerName}
//                 style={styles.input}
//               />

//               <Text style={styles.label}>Phone Number</Text>
//               <TextInput
//                 value={phoneNumber}
//                 onChangeText={setPhoneNumber}
//                 keyboardType="phone-pad"
//                 style={styles.input}
//               />

//               <Text style={styles.label}>Email Optional</Text>
//               <TextInput
//                 value={email}
//                 onChangeText={setEmail}
//                 keyboardType="email-address"
//                 autoCapitalize="none"
//                 style={styles.input}
//               />

//               <TouchableOpacity
//                 style={[styles.payButton, checkingOut && styles.buttonDisabled]}
//                 onPress={completeCheckout}
//                 disabled={checkingOut}
//               >
//                 {checkingOut ? (
//                   <ActivityIndicator color="#ffffff" />
//                 ) : (
//                   <Text style={styles.buttonText}>Mock Pay with MoMo & Get Ticket</Text>
//                 )}
//               </TouchableOpacity>

//               <Text style={styles.smallNote}>
//                 In production, this button will trigger the MoMo PIN prompt.
//               </Text>
//             </View>
//           </>
//         )}

//         {step === "TICKET" && checkoutResult && (
//           <>
//             <View style={styles.ticketCard}>
//               <Text style={styles.ticketTitle}>K-BUS Ticket</Text>
//               <Text style={styles.ticketSubtitle}>
//                 Booking confirmed. Keep this ticket for boarding.
//               </Text>

//               <View style={styles.ticketNumberBox}>
//                 <Text style={styles.ticketNumberLabel}>Ticket No.</Text>
//                 <Text style={styles.ticketNumberValue}>
//                   {formatPublicNumber(getTicketNumber(checkoutResult))}
//                 </Text>
//                 <Text style={styles.ticketNumberHint}>
//                   If QR scanning fails, show this number to the driver.
//                 </Text>
//               </View>

//               {getQrPayload(checkoutResult) ? (
//                 <View style={styles.qrBox}>
//                   <QRCode value={getQrPayload(checkoutResult)} size={220} />
//                   <Text style={styles.scanHint}>Show this QR code to the driver</Text>
//                 </View>
//               ) : (
//                 <Text style={styles.warningText}>QR code unavailable.</Text>
//               )}

//               <View style={styles.ticketSection}>
//                 <Text style={styles.sectionTitle}>Trip Details</Text>

//                 <Text style={styles.ticketLine}>
//                   Route:{" "}
//                   {checkoutResult.passengerTicket?.route.origin ||
//                     selectedTrip.route.origin}{" "}
//                   →{" "}
//                   {checkoutResult.passengerTicket?.route.destination ||
//                     selectedTrip.route.destination}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Boarding:{" "}
//                   {checkoutResult.passengerTicket?.route.boardingPoint ||
//                     selectedTrip.route.boardingPoint}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Drop-off:{" "}
//                   {checkoutResult.passengerTicket?.route.dropoffPoint ||
//                     selectedTrip.route.dropoffPoint}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Departure:{" "}
//                   {formatDateTime(
//                     checkoutResult.passengerTicket?.trip.departureTime ||
//                       selectedTrip.departureTime
//                   )}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Bus:{" "}
//                   {checkoutResult.passengerTicket?.trip.busPlateNumber ||
//                     selectedTrip.bus.plateNumber ||
//                     "N/A"}
//                   {checkoutResult.passengerTicket?.trip.busType
//                     ? ` · ${checkoutResult.passengerTicket.trip.busType}`
//                     : selectedTrip.bus.busType
//                       ? ` · ${selectedTrip.bus.busType}`
//                       : ""}
//                 </Text>
//               </View>

//               <View style={styles.ticketSection}>
//                 <Text style={styles.sectionTitle}>Passenger</Text>

//                 <Text style={styles.ticketLine}>
//                   Name:{" "}
//                   {checkoutResult.passengerTicket?.passengerName ||
//                     checkoutResult.booking.passengerName}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Phone:{" "}
//                   {checkoutResult.passengerTicket?.phoneNumber ||
//                     checkoutResult.booking.phoneNumber}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Passengers:{" "}
//                   {checkoutResult.passengerTicket?.passengerCount ||
//                     checkoutResult.booking.passengerCount}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Amount:{" "}
//                   {formatRwf(
//                     checkoutResult.passengerTicket?.totalAmountRwf ||
//                       checkoutResult.booking.totalAmountRwf
//                   )}
//                 </Text>
//               </View>

//               <View style={styles.ticketSection}>
//                 <Text style={styles.sectionTitle}>Operator Receipt</Text>

//                 <Text style={styles.ticketLine}>
//                   Seller:{" "}
//                   {checkoutResult.passengerTicket?.operatorReceipt.sellerName ||
//                     checkoutResult.passengerReceipt?.sellerName ||
//                     selectedTrip.operator.tradingName}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Seller TIN:{" "}
//                   {checkoutResult.passengerTicket?.operatorReceipt.sellerTin ||
//                     checkoutResult.passengerReceipt?.sellerTin ||
//                     "N/A"}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Receipt No: {getReceiptNumber(checkoutResult)}
//                 </Text>

//                 <Text style={styles.ticketLine}>
//                   Tax Category:{" "}
//                   {checkoutResult.passengerTicket?.operatorReceipt.taxCategory ||
//                     checkoutResult.passengerReceipt?.taxCategory ||
//                     "N/A"}
//                 </Text>
//               </View>

//               <View style={styles.ticketSection}>
//                 <Text style={styles.sectionTitle}>SMS Fallback</Text>
//                 <Text style={styles.smsText}>
//                   {checkoutResult.passengerTicket?.smsFallback.message ||
//                     `K-BUS Ticket ${formatPublicNumber(
//                       getTicketNumber(checkoutResult)
//                     )}. Show this number to the driver if QR is unavailable.`}
//                 </Text>
//               </View>

//               <View style={styles.ticketFooter}>
//                 <Text style={styles.ticketFooterText}>
//                   Booking No: {formatPublicNumber(getBookingNumber(checkoutResult))}
//                 </Text>
//                 <Text style={styles.ticketFooterText}>
//                   Status: {checkoutResult.ticket.status}
//                 </Text>
//               </View>

//               <TouchableOpacity style={styles.button} onPress={resetFlow}>
//                 <Text style={styles.buttonText}>Book Another Ticket</Text>
//               </TouchableOpacity>
//             </View>
//           </>
//         )}

//         <Text style={styles.footer}>API: {API_BASE_URL}</Text>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#0f172a"
//   },
//   content: {
//     padding: 20,
//     paddingBottom: 40
//   },
//   appTitle: {
//     color: "#ffffff",
//     fontSize: 30,
//     fontWeight: "900",
//     marginTop: 16
//   },
//   subtitle: {
//     color: "#cbd5e1",
//     marginTop: 6,
//     marginBottom: 24
//   },
//   card: {
//     backgroundColor: "#ffffff",
//     borderRadius: 22,
//     padding: 18
//   },
//   sectionTitle: {
//     color: "#0f172a",
//     fontSize: 22,
//     fontWeight: "900",
//     marginBottom: 14
//   },
//   label: {
//     color: "#0f172a",
//     fontSize: 14,
//     fontWeight: "700",
//     marginBottom: 6,
//     marginTop: 10
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#cbd5e1",
//     borderRadius: 12,
//     padding: 14,
//     fontSize: 16
//   },
//   button: {
//     backgroundColor: "#2563eb",
//     padding: 15,
//     borderRadius: 12,
//     alignItems: "center",
//     marginTop: 16
//   },
//   payButton: {
//     backgroundColor: "#16a34a",
//     padding: 15,
//     borderRadius: 12,
//     alignItems: "center",
//     marginTop: 16
//   },
//   buttonDisabled: {
//     opacity: 0.65
//   },
//   buttonText: {
//     color: "#ffffff",
//     fontSize: 16,
//     fontWeight: "800"
//   },
//   resultsContainer: {
//     marginTop: 20
//   },
//   resultsTitle: {
//     color: "#ffffff",
//     fontSize: 18,
//     fontWeight: "800",
//     marginBottom: 10
//   },
//   tripCard: {
//     backgroundColor: "#ffffff",
//     borderRadius: 18,
//     padding: 16,
//     marginBottom: 12
//   },
//   tripHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     gap: 12
//   },
//   tripTitle: {
//     color: "#0f172a",
//     fontSize: 18,
//     fontWeight: "900",
//     flex: 1
//   },
//   price: {
//     color: "#16a34a",
//     fontSize: 16,
//     fontWeight: "900"
//   },
//   tripText: {
//     color: "#334155",
//     marginTop: 6
//   },
//   emptyText: {
//     color: "#94a3b8",
//     marginTop: 20,
//     textAlign: "center"
//   },
//   backButton: {
//     marginBottom: 14
//   },
//   backButtonText: {
//     color: "#ffffff",
//     fontSize: 16,
//     fontWeight: "700"
//   },
//   summaryBox: {
//     backgroundColor: "#f8fafc",
//     borderRadius: 16,
//     padding: 14,
//     marginBottom: 8
//   },
//   summaryTitle: {
//     color: "#0f172a",
//     fontSize: 18,
//     fontWeight: "900"
//   },
//   summaryText: {
//     color: "#475569",
//     marginTop: 5
//   },
//   totalText: {
//     color: "#0f172a",
//     fontSize: 18,
//     fontWeight: "900",
//     marginTop: 8
//   },
//   smallNote: {
//     color: "#64748b",
//     fontSize: 12,
//     marginTop: 10,
//     textAlign: "center"
//   },
//   ticketCard: {
//     backgroundColor: "#ffffff",
//     borderRadius: 24,
//     padding: 18
//   },
//   ticketTitle: {
//     color: "#0f172a",
//     fontSize: 26,
//     fontWeight: "900"
//   },
//   ticketSubtitle: {
//     color: "#64748b",
//     marginTop: 5,
//     marginBottom: 18
//   },
//   qrBox: {
//     alignItems: "center",
//     backgroundColor: "#f8fafc",
//     borderRadius: 18,
//     padding: 20,
//     marginBottom: 18
//   },
//   scanHint: {
//     color: "#475569",
//     marginTop: 12,
//     fontWeight: "700"
//   },
//   details: {
//     borderTopWidth: 1,
//     borderTopColor: "#e2e8f0",
//     paddingTop: 12
//   },
//   detailLabel: {
//     color: "#64748b",
//     fontSize: 12,
//     fontWeight: "800",
//     textTransform: "uppercase",
//     marginTop: 10
//   },
//   detailValue: {
//     color: "#0f172a",
//     fontSize: 16,
//     marginTop: 3
//   },
//   footer: {
//     color: "#94a3b8",
//     fontSize: 12,
//     marginTop: 24,
//     textAlign: "center"
//   },


//   ticketNumberBox: {
//   backgroundColor: "#0f172a",
//   borderRadius: 18,
//   padding: 16,
//   alignItems: "center",
//   marginBottom: 18
// },
// ticketNumberLabel: {
//   color: "#cbd5e1",
//   fontSize: 13,
//   fontWeight: "700",
//   textTransform: "uppercase"
// },
// ticketNumberValue: {
//   color: "#ffffff",
//   fontSize: 34,
//   fontWeight: "900",
//   letterSpacing: 2,
//   marginTop: 4
// },
// ticketNumberHint: {
//   color: "#cbd5e1",
//   fontSize: 12,
//   textAlign: "center",
//   marginTop: 6
// },
// ticketSection: {
//   borderTopWidth: 1,
//   borderTopColor: "#e2e8f0",
//   paddingTop: 14,
//   marginTop: 14
// },

// ticketLine: {
//   color: "#334155",
//   fontSize: 15,
//   marginBottom: 6
// },
// smsText: {
//   backgroundColor: "#f8fafc",
//   color: "#0f172a",
//   borderRadius: 14,
//   padding: 12,
//   fontSize: 14,
//   lineHeight: 20
// },
// ticketFooter: {
//   borderTopWidth: 1,
//   borderTopColor: "#e2e8f0",
//   paddingTop: 14,
//   marginTop: 14
// },
// ticketFooterText: {
//   color: "#64748b",
//   fontSize: 13,
//   textAlign: "center",
//   marginTop: 4
// },
// warningText: {
//   color: "#b91c1c",
//   fontSize: 14,
//   textAlign: "center",
//   marginBottom: 12
// },


// });




import { useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { RWANDA_DISTRICTS } from "./src/constants/rwandaDistricts";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import QRCode from "react-native-qrcode-svg";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:4000";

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
  } | null;
  passengerTicket?: PassengerTicket;
  message: string;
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

  const [origin, setOrigin] = useState("Nyarugenge");
  const [destination, setDestination] = useState("Musanze");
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

  const [showDatePicker, setShowDatePicker] = useState(false);

  async function fetchTripsFromEndpoint(path: string) {
    const response = await fetch(`${API_BASE_URL}${path}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(getReadableApiError(data));
    }

    return Array.isArray(data) ? data : data.trips || data.results || [];
  }

  async function searchTrips() {
    setSearching(true);
    setTrips([]);
    setSelectedTrip(null);

    try {
      const params = new URLSearchParams({
        origin: origin.trim(),
        destination: destination.trim(),
        date: date.trim()
      });

      let result: TripSearchResult[] = [];

      try {
        result = await fetchTripsFromEndpoint(`/api/search/trips?${params}`);
      } catch {
        try {
          result = await fetchTripsFromEndpoint(`/api/trips/search?${params}`);
        } catch {
          result = await fetchTripsFromEndpoint(`/api/search?${params}`);
        }
      }

      setTrips(result);
    } catch (err) {
      Alert.alert(
        "Search failed",
        err instanceof Error ? err.message : "Could not search trips."
      );
    } finally {
      setSearching(false);
    }
  }

  function selectTrip(trip: TripSearchResult) {
    setSelectedTrip(trip);
    setCheckoutResult(null);
    setStep("CHECKOUT");
  }

  async function completeCheckout() {
    if (checkingOut) {
      return;
    }

    if (!selectedTrip) {
      Alert.alert("No trip selected", "Select a trip first.");
      return;
    }

    if (!passengerName.trim() || !phoneNumber.trim()) {
      Alert.alert(
        "Missing passenger info",
        "Enter passenger name and phone number."
      );
      return;
    }

    setCheckingOut(true);

    try {
      const seatHoldResponse = await fetch(`${API_BASE_URL}/api/seat-holds`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          tripId: selectedTrip.id,
          phoneNumber: phoneNumber.trim(),
          passengerCount
        })
      });

      const seatHoldData = await seatHoldResponse.json();

      if (!seatHoldResponse.ok) {
        Alert.alert("Could not hold seats", getReadableApiError(seatHoldData));
        return;
      }

      const checkoutResponse = await fetch(
        `${API_BASE_URL}/api/checkout/confirm`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            seatHoldId: seatHoldData.id,
            passengerName: passengerName.trim(),
            phoneNumber: phoneNumber.trim(),
            email: email.trim() || undefined
          })
        }
      );

      const checkoutData = await checkoutResponse.json();

      if (!checkoutResponse.ok) {
        const message = getReadableApiError(checkoutData);

        if (
          message.toLowerCase().includes("expired") ||
          message.toLowerCase().includes("not found")
        ) {
          Alert.alert(
            "Seat hold expired",
            "Your temporary seat hold expired. Please select the trip again."
          );

          setStep("SEARCH");
          await searchTrips();
          return;
        }

        Alert.alert("Checkout failed", message);
        return;
      }

      setCheckoutResult(checkoutData);
      setStep("TICKET");
      await searchTrips();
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

    if (!lookupPhoneNumber.trim() || !lookupTicketNumber.trim()) {
      Alert.alert(
        "Missing details",
        "Enter the phone number and ticket number used for the booking."
      );
      return;
    }

    setLookingUpTicket(true);

    try {
      const params = new URLSearchParams({
        phoneNumber: lookupPhoneNumber.trim(),
        ticketNumber: lookupTicketNumber.replace(/\s+/g, "").trim()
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

  function resetFlow() {
    setStep("SEARCH");
    setSelectedTrip(null);
    setCheckoutResult(null);
    setTrips([]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.appTitle}>K-BUS Tickets</Text>
        <Text style={styles.subtitle}>
          Book bus tickets before reaching the station
        </Text>

        {step === "SEARCH" && (
          <>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Search Trips</Text>

              <Text style={styles.label}>From District</Text>
              <View style={styles.pickerBox}>
                <Picker
                  selectedValue={origin}
                  onValueChange={(value) => setOrigin(value)}
                  style={styles.picker}
                >
                  {RWANDA_DISTRICTS.map((district) => (
                    <Picker.Item key={district} label={district} value={district} />
                  ))}
                </Picker>
              </View>

              <Text style={styles.label}>To District</Text>
              <View style={styles.pickerBox}>
                <Picker
                  selectedValue={destination}
                  onValueChange={(value) => setDestination(value)}
                  style={styles.picker}
                >
                  {RWANDA_DISTRICTS.map((district) => (
                    <Picker.Item key={district} label={district} value={district} />
                  ))}
                </Picker>
              </View>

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

              <Text style={styles.label}>Passengers</Text>
              <TextInput
                value={passengers}
                onChangeText={setPassengers}
                keyboardType="number-pad"
                style={styles.input}
              />

              <TouchableOpacity
                style={[styles.button, searching && styles.buttonDisabled]}
                onPress={searchTrips}
                disabled={searching}
              >
                {searching ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.buttonText}>Search Available Buses</Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Find My Ticket</Text>
              <Text style={styles.cardHint}>
                Already booked? Enter your phone number and ticket number to
                recover your ticket.
              </Text>

              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                value={lookupPhoneNumber}
                onChangeText={setLookupPhoneNumber}
                placeholder="078..."
                keyboardType="phone-pad"
                style={styles.input}
              />

              <Text style={styles.label}>Ticket Number</Text>
              <TextInput
                value={lookupTicketNumber}
                onChangeText={setLookupTicketNumber}
                placeholder="19545438"
                keyboardType="number-pad"
                style={styles.input}
              />

              <TouchableOpacity
                style={[styles.button, lookingUpTicket && styles.buttonDisabled]}
                onPress={lookupTicket}
                disabled={lookingUpTicket}
              >
                {lookingUpTicket ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.buttonText}>Find My Ticket</Text>
                )}
              </TouchableOpacity>
            </View>

            {trips.length > 0 && (
              <View style={styles.resultsContainer}>
                <Text style={styles.resultsTitle}>
                  {trips.length} trip(s) found
                </Text>

                {trips.map((trip) => (
                  <TouchableOpacity
                    key={trip.id}
                    style={styles.tripCard}
                    onPress={() => selectTrip(trip)}
                  >
                    <View style={styles.tripHeader}>
                      <Text style={styles.tripTitle}>
                        {trip.route.origin} → {trip.route.destination}
                      </Text>
                      <Text style={styles.price}>{formatRwf(trip.priceRwf)}</Text>
                    </View>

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

              <Text style={styles.label}>Passenger Name</Text>
              <TextInput
                value={passengerName}
                onChangeText={setPassengerName}
                style={styles.input}
              />

              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                style={styles.input}
              />

              <Text style={styles.label}>Email Optional</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />

              <TouchableOpacity
                style={[styles.payButton, checkingOut && styles.buttonDisabled]}
                onPress={completeCheckout}
                disabled={checkingOut}
              >
                {checkingOut ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.buttonText}>
                    Mock Pay with MoMo & Get Ticket
                  </Text>
                )}
              </TouchableOpacity>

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
              <Text style={styles.ticketNumberLabel}>Ticket No.</Text>
              <Text style={styles.ticketNumberValue}>
                {formatPublicNumber(getTicketNumber(checkoutResult))}
              </Text>
              <Text style={styles.ticketNumberHint}>
                If QR scanning fails, show this number to the driver.
              </Text>
            </View>

            {getQrPayload(checkoutResult) ? (
              <View style={styles.qrBox}>
                <QRCode value={getQrPayload(checkoutResult)} size={220} />
                <Text style={styles.scanHint}>Show this QR code to the driver</Text>
              </View>
            ) : (
              <Text style={styles.warningText}>QR code unavailable.</Text>
            )}

            <View style={styles.ticketSection}>
              <Text style={styles.sectionTitle}>Trip Details</Text>

              <Text style={styles.ticketLine}>
                Route:{" "}
                {checkoutResult.passengerTicket?.route.origin ||
                  selectedTrip?.route.origin ||
                  "N/A"}{" "}
                →{" "}
                {checkoutResult.passengerTicket?.route.destination ||
                  selectedTrip?.route.destination ||
                  "N/A"}
              </Text>

              <Text style={styles.ticketLine}>
                Boarding:{" "}
                {checkoutResult.passengerTicket?.route.boardingPoint ||
                  selectedTrip?.route.boardingPoint ||
                  "N/A"}
              </Text>

              <Text style={styles.ticketLine}>
                Drop-off:{" "}
                {checkoutResult.passengerTicket?.route.dropoffPoint ||
                  selectedTrip?.route.dropoffPoint ||
                  "N/A"}
              </Text>

              <Text style={styles.ticketLine}>
                Departure:{" "}
                {formatDateTime(
                  checkoutResult.passengerTicket?.trip.departureTime ||
                    selectedTrip?.departureTime
                )}
              </Text>

              <Text style={styles.ticketLine}>
                Bus:{" "}
                {checkoutResult.passengerTicket?.trip.busPlateNumber ||
                  selectedTrip?.bus.plateNumber ||
                  "N/A"}
                {checkoutResult.passengerTicket?.trip.busType
                  ? ` · ${checkoutResult.passengerTicket.trip.busType}`
                  : selectedTrip?.bus.busType
                    ? ` · ${selectedTrip.bus.busType}`
                    : ""}
              </Text>
            </View>

            <View style={styles.ticketSection}>
              <Text style={styles.sectionTitle}>Passenger</Text>

              <Text style={styles.ticketLine}>
                Name:{" "}
                {checkoutResult.passengerTicket?.passengerName ||
                  checkoutResult.booking.passengerName}
              </Text>

              <Text style={styles.ticketLine}>
                Phone:{" "}
                {checkoutResult.passengerTicket?.phoneNumber ||
                  checkoutResult.booking.phoneNumber}
              </Text>

              <Text style={styles.ticketLine}>
                Passengers:{" "}
                {checkoutResult.passengerTicket?.passengerCount ||
                  checkoutResult.booking.passengerCount}
              </Text>

              <Text style={styles.ticketLine}>
                Amount:{" "}
                {formatRwf(
                  checkoutResult.passengerTicket?.totalAmountRwf ||
                    checkoutResult.booking.totalAmountRwf
                )}
              </Text>
            </View>

            <View style={styles.ticketSection}>
              <Text style={styles.sectionTitle}>Operator Receipt</Text>

              <Text style={styles.ticketLine}>
                Seller:{" "}
                {checkoutResult.passengerTicket?.operatorReceipt?.sellerName ||
                  checkoutResult.passengerReceipt?.sellerName ||
                  selectedTrip?.operator.tradingName ||
                  "N/A"}
              </Text>

              <Text style={styles.ticketLine}>
                Seller TIN:{" "}
                {checkoutResult.passengerTicket?.operatorReceipt?.sellerTin ||
                  checkoutResult.passengerReceipt?.sellerTin ||
                  "N/A"}
              </Text>

              <Text style={styles.ticketLine}>
                Receipt No: {getReceiptNumber(checkoutResult)}
              </Text>

              <Text style={styles.ticketLine}>
                Tax Category:{" "}
                {checkoutResult.passengerTicket?.operatorReceipt?.taxCategory ||
                  checkoutResult.passengerReceipt?.taxCategory ||
                  "N/A"}
              </Text>
            </View>

            <View style={styles.ticketSection}>
              <Text style={styles.sectionTitle}>SMS Fallback</Text>
              <Text style={styles.smsText}>
                {checkoutResult.passengerTicket?.smsFallback.message ||
                  `K-BUS Ticket ${formatPublicNumber(
                    getTicketNumber(checkoutResult)
                  )}. Show this number to the driver if QR is unavailable.`}
              </Text>
            </View>

            <View style={styles.ticketFooter}>
              <Text style={styles.ticketFooterText}>
                Booking No: {formatPublicNumber(getBookingNumber(checkoutResult))}
              </Text>
              <Text style={styles.ticketFooterText}>
                Status: {checkoutResult.ticket.status}
              </Text>
            </View>

            <TouchableOpacity style={styles.button} onPress={resetFlow}>
              <Text style={styles.buttonText}>Book Another Ticket</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.footer}>API: {API_BASE_URL}</Text>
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
    backgroundColor: "#0f172a",
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    marginBottom: 18
  },
  ticketNumberLabel: {
    color: "#cbd5e1",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase"
  },
  ticketNumberValue: {
    color: "#ffffff",
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: 2,
    marginTop: 4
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
});