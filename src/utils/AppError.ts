export class AppError extends Error {
  public statusCode: number;
  public payload?: any;

  constructor(message: string, statusCode: number = 500, payload?: any) {
    super(message);
    this.statusCode = statusCode;
    this.payload = payload;
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}
