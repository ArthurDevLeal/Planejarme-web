export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
}

export enum ErrorCode {
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  USER_ALREADY_EXISTS = 'USER_ALREADY_EXISTS',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  INVALID_DATA = 'INVALID_DATA',
  PASSWORD_RESET_TOKEN_EXPIRED = 'PASSWORD_RESET_TOKEN_EXPIRED',
}

export class ApiException extends Error {
  constructor(
    message: string,
    public status: number,
    public errorCode?: ErrorCode
  ) {
    super(message);
    this.name = 'ApiException';
  }
}