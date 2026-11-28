import { DomainValidationError, type DomainErrorCode } from "./errors";

export function assertNonNegativeInteger(
  value: number,
  code: DomainErrorCode,
  message: string,
): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new DomainValidationError(code, message);
  }
}

export function assertPositiveInteger(
  value: number,
  code: DomainErrorCode,
  message: string,
): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new DomainValidationError(code, message);
  }
}
