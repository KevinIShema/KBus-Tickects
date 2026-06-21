import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { AdminSettlementsModule } from "./modules/admin-settlements/admin-settlements.module";
import { AuthModule } from "./modules/auth/auth.module";
import { BusesModule } from "./modules/buses/buses.module";
import { CheckoutModule } from "./modules/checkout/checkout.module";
import { EbmModule } from "./modules/ebm/ebm.module";
import { HealthModule } from "./modules/health/health.module";
import { OperatorsModule } from "./modules/operators/operators.module";
import { PrismaModule } from "./modules/prisma/prisma.module";
import { RootModule } from "./modules/root/root.module";
import { RoutesModule } from "./modules/routes/routes.module";
import { SearchModule } from "./modules/search/search.module";
import { SeatHoldsModule } from "./modules/seat-holds/seat-holds.module";
import { SettlementsModule } from "./modules/settlements/settlements.module";
import { TicketsModule } from "./modules/tickets/tickets.module";
import { PassengersModule } from "./modules/passengers/passengers.module";
import { TripsModule } from "./modules/trips/trips.module";
import { AuditModule } from "./modules/audit/audit.module";
import { AdminUsersModule } from "./modules/admin-users/admin-users.module";
import { OperatorDriversModule } from "./modules/operator-drivers/operator-drivers.module";
import { InvitationsModule } from "./modules/invitations/invitations.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { FiscalModule } from "./modules/fiscal/fiscal.module";
import { ScheduleModule } from "@nestjs/schedule";
import { OperatorStopRequestsModule } from "./operator-stop-requests/operator-stop-requests.module";
import { AdminStopRequestsModule } from "./admin-stop-requests/admin-stop-requests.module";
import { StopsModule } from "./stops/stops.module";
import { VerificationModule } from "./modules/verification/verification.module";
import { CommissionInvoicesModule } from "./modules/commission-invoices/commission-invoices.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100
      }
    ]),
    PrismaModule,
    AuthModule,
    AuditModule,
    RootModule,
    HealthModule,
    OperatorsModule,
    BusesModule,
    RoutesModule,
    TripsModule,
    SearchModule,
    SeatHoldsModule,
    CheckoutModule,
    TicketsModule,
    EbmModule,
    SettlementsModule,
    AdminUsersModule,
    OperatorDriversModule,
    InvitationsModule,
    NotificationsModule,
    AdminSettlementsModule,
    PaymentsModule,
    PassengersModule,
    ScheduleModule.forRoot(),
    FiscalModule,
    AdminStopRequestsModule,
    StopsModule,
    VerificationModule,
    CommissionInvoicesModule,
    OperatorStopRequestsModule
  ],
  controllers: [],
  providers: []
})
export class AppModule {}
