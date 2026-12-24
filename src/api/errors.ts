import { isAxiosError } from "axios";

/** A failed request, with a message that is safe to show. */
export class ApiError extends Error {
  constructor(
    message: string,
    /** Missing when the server couldn't be reached. */
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!isAxiosError<{ message?: string | string[] }>(error)) {
    return new ApiError("Something went wrong. Please try again.");
  }
  if (!error.response) {
    return new ApiError("We can't reach Movana. Check your internet connection and try again.");
  }
  const { status, data } = error.response;
  if (status === 413) return new ApiError("That photo is too large. Please use a smaller one.", status);

  // 503 carries our own wording. Other server faults don't, and could give details away.
  const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
  const isOurs = typeof message === "string" && (status < 500 || status === 503);
  return new ApiError(isOurs ? message : "Something went wrong on our side. Please try again.", status);
}

export function errorMessage(error: unknown): string {
  return toApiError(error).message;
}
