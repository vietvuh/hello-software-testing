export interface ApiErrorInit {
  status?: number;
  code: string;
  message: string;
}

/** Error thrown by the API client. `status` is undefined for network errors. */
export class ApiError extends Error {
  readonly status: number | undefined;
  readonly code: string;

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
  }
}

export const API_ERROR_CODES = {
  unexpected: 'ERR_UNEXPECTED_RESPONSE',
  invalid: 'ERR_INVALID_RESPONSE',
  network: 'ERR_NETWORK',
} as const;
