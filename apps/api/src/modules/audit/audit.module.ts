import { Module, forwardRef } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { PrismaModule } from "../prisma/prisma.module"; 
import { AuditController } from "./audit.controller";
import { AuditService } from "./audit.service";

@Module({
  imports: [
    forwardRef(() => AuthModule), // Keep ONLY this one to handle the circular reference
    PrismaModule 
  ],
  controllers: [AuditController],
  providers: [AuditService],
  exports: [AuditService] 
})
export class AuditModule {}