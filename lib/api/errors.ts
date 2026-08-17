export class ApiError extends Error {
  /** Creates a safe API error with an HTTP status and stable code. */
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Converts unknown failures into a safe API error response. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof Error && error.name === "ZodError") {
    return new ApiError(400, "INVALID_REQUEST", "Check the submitted fields.");
  }
  return new ApiError(500, "INTERNAL_ERROR", "Something went wrong. Try again.");
}
