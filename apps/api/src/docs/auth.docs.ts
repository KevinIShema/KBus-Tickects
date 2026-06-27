import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags, ApiBearerAuth } from "@nestjs/swagger";

export function ApplyAuthDocs() {
  return ApiTags("Authentication");
}

export function ApplyRegisterDocs() {
  return applyDecorators(
    ApiOperation({ summary: "Register a new user" }),
    ApiResponse({ status: 201, description: "User successfully registered" }),
    ApiResponse({ status: 400, description: "Validation error or phone/email already registered" })
  );
}

export function ApplyLoginDocs() {
  return applyDecorators(
    ApiOperation({ summary: "User login" }),
    ApiResponse({ status: 200, description: "Login successful, returns tokens" }),
    ApiResponse({ status: 401, description: "Invalid credentials" })
  );
}

export function ApplyMeDocs() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Get current user profile" }),
    ApiResponse({ status: 200, description: "Profile retrieved successfully" }),
    ApiResponse({ status: 401, description: "Unauthorized" })
  );
}

export function ApplyChangePasswordDocs() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Change user password" }),
    ApiResponse({ status: 200, description: "Password changed successfully" }),
    ApiResponse({ status: 400, description: "Invalid request parameters" }),
    ApiResponse({ status: 401, description: "Unauthorized" })
  );
}

export function ApplyResetPasswordDocs() {
  return applyDecorators(
    ApiOperation({ summary: "Reset password using OTP" }),
    ApiResponse({ status: 200, description: "Password reset successful" }),
    ApiResponse({ status: 400, description: "Invalid or expired OTP" })
  );
}

export function ApplyForgotPasswordDocs() {
  return applyDecorators(
    ApiOperation({ summary: "Request password reset OTP via SMS" }),
    ApiResponse({ status: 200, description: "OTP sent successfully" }),
    ApiResponse({ status: 400, description: "Invalid phone number" })
  );
}

export function ApplyForgotPasswordEmailDocs() {
  return applyDecorators(
    ApiOperation({ summary: "Request password reset link via Email" }),
    ApiResponse({ status: 200, description: "Reset email sent successfully" })
  );
}

export function ApplyResetPasswordEmailDocs() {
  return applyDecorators(
    ApiOperation({ summary: "Reset password using token received via Email" }),
    ApiResponse({ status: 200, description: "Password reset successful" }),
    ApiResponse({ status: 400, description: "Invalid or expired token" })
  );
}
