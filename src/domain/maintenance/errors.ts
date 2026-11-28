export type DomainErrorCode =
  | "invalid_date"
  | "invalid_km"
  | "invalid_interval"
  | "insufficient_data"
  | "invalid_status";

export class DomainValidationError extends Error {
  readonly code: DomainErrorCode;

  constructor(code: DomainErrorCode, message: string) {
    super(message);
    this.name = "DomainValidationError";
    this.code = code;
  }
}
