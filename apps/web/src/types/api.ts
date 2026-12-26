export interface ApiErrorPayload {
  statusCode: number;
  message: string | string[];
  error?: string;
  timestamp?: string;
  path?: string;
}

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly error?: string;
  public readonly details?: string[];

  constructor(payload: ApiErrorPayload) {
    const primaryMessage = Array.isArray(payload.message)
      ? payload.message[0] ?? 'Request failed'
      : payload.message;

    super(primaryMessage);
    this.name = 'ApiClientError';
    this.statusCode = payload.statusCode;
    this.error = payload.error;
    this.details = Array.isArray(payload.message) ? payload.message : undefined;
  }
}
