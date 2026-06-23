export type DriverStatsPeriod = "day" | "week";

export type DriverStatsBreakdownItem = {
  label: string;
  boardedTickets: number;
  boardedPassengers: number;
  trips: number;
};

export type DriverStatsResponse = {
  period: DriverStatsPeriod;
  boardedTickets: number;
  boardedPassengers: number;
  trips: number;
  breakdown: DriverStatsBreakdownItem[];
};
