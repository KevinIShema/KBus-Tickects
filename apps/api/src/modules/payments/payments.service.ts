import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
// import {
//   OperatorPaymentAccountType,
//   PaymentSettlementMode
// } from "@prisma/client";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { PrismaService } from "../prisma/prisma.service";
import { CreateOperatorPaymentAccountDto } from "./dto/create-operator-payment-account.dto";
import { createPaymentProvider } from "./providers/payment-provider.factory";
import {
  InitiatePaymentInput,
  InitiatePaymentResult,
  PaymentProviderName,
  VerifyPaymentInput,
  VerifyPaymentResult
} from "./providers/payment-provider.interface";

@Injectable()
export class PaymentsService {
  private readonly providerName =
    (process.env.PAYMENT_PROVIDER as PaymentProviderName | undefined) || "MOCK";

  private readonly provider = createPaymentProvider(this.providerName);

  constructor(private readonly prisma: PrismaService) {}

  initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
    return this.provider.initiatePayment(input);
  }

  verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult> {
    return this.provider.verifyPayment(input);
  }

  getActiveProviderName() {
    return this.provider.name;
  }

  async findMyOperatorPaymentAccounts(actor: AuthUserPayload) {
    if (!actor.operatorId) {
      throw new BadRequestException("User is not linked to an operator");
    }

    return this.prisma.operatorPaymentAccount.findMany({
      where: {
        operatorId: actor.operatorId,
        isActive: true
      },
      orderBy: [
        {
          isDefault: "desc"
        },
        {
          createdAt: "desc"
        }
      ]
    });
  }

  async createMyOperatorPaymentAccount(
    dto: CreateOperatorPaymentAccountDto,
    actor: AuthUserPayload
  ) {
    if (actor.role !== "OPERATOR_ADMIN") {
      throw new BadRequestException(
        "Only operator admins can manage payment accounts"
      );
    }

    if (!actor.operatorId) {
      throw new BadRequestException("Operator admin is not linked to an operator");
    }

    const provider = dto.provider.trim().toUpperCase();

    if (
      dto.accountType === "MOMO_PHONE" &&
      (!dto.phoneNumber || !/^\d{10}$/.test(dto.phoneNumber))
    ) {
      throw new BadRequestException(
        "MoMo phone number must be exactly 10 digits"
      );
    }

    if (dto.accountType === "MOMO_MERCHANT_CODE" && !dto.merchantCode) {
      throw new BadRequestException("Merchant code is required");
    }

    if (
      dto.accountType === "BANK_ACCOUNT" &&
      (!dto.bankName || !dto.bankAccountNo)
    ) {
      throw new BadRequestException(
        "Bank name and bank account number are required"
      );
    }

    if (dto.isDefault) {
      await this.prisma.operatorPaymentAccount.updateMany({
        where: {
          operatorId: actor.operatorId
        },
        data: {
          isDefault: false
        }
      });
    }

    return this.prisma.operatorPaymentAccount.create({
      data: {
        operatorId: actor.operatorId,
        provider,
        accountType: dto.accountType,
        settlementMode: "DIRECT_TO_OPERATOR",
        accountName: dto.accountName?.trim(),
        phoneNumber: dto.phoneNumber?.trim(),
        merchantCode: dto.merchantCode?.trim(),
        bankName: dto.bankName?.trim(),
        bankAccountNo: dto.bankAccountNo?.trim(),
        subMerchantId: dto.subMerchantId?.trim(),
        manualReference: dto.manualReference?.trim(),
        isDefault: dto.isDefault ?? false,
        createdByUserId: actor.sub
      }
    });
  }

  async setDefaultOperatorPaymentAccount(
    accountId: string,
    actor: AuthUserPayload
  ) {
    if (actor.role !== "OPERATOR_ADMIN") {
      throw new BadRequestException(
        "Only operator admins can manage payment accounts"
      );
    }

    if (!actor.operatorId) {
      throw new BadRequestException("Operator admin is not linked to an operator");
    }

    const account = await this.prisma.operatorPaymentAccount.findFirst({
      where: {
        id: accountId,
        operatorId: actor.operatorId,
        isActive: true
      }
    });

    if (!account) {
      throw new NotFoundException("Payment account not found");
    }

    await this.prisma.operatorPaymentAccount.updateMany({
      where: {
        operatorId: actor.operatorId
      },
      data: {
        isDefault: false
      }
    });

    return this.prisma.operatorPaymentAccount.update({
      where: {
        id: account.id
      },
      data: {
        isDefault: true
      }
    });
  }

  async deactivateOperatorPaymentAccount(
    accountId: string,
    actor: AuthUserPayload
  ) {
    if (actor.role !== "OPERATOR_ADMIN") {
      throw new BadRequestException(
        "Only operator admins can manage payment accounts"
      );
    }

    if (!actor.operatorId) {
      throw new BadRequestException("Operator admin is not linked to an operator");
    }

    const account = await this.prisma.operatorPaymentAccount.findFirst({
      where: {
        id: accountId,
        operatorId: actor.operatorId
      }
    });

    if (!account) {
      throw new NotFoundException("Payment account not found");
    }

    return this.prisma.operatorPaymentAccount.update({
      where: {
        id: account.id
      },
      data: {
        isActive: false,
        isDefault: false
      }
    });
  }
}