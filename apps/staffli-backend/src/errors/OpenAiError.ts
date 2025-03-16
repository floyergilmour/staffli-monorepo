import {
  ClientErrorStatusCode,
  ServerErrorStatusCode
} from "hono/utils/http-status"

type ErrorName =
  | "RateLimitError"
  | "InsufficientQuotaError"
  | "AuthenticationError"
  | "UnknownError"
  | "ContentPolicyViolationError"
  | "OpenAIError"

export class OpenAIError extends Error {
  status: ClientErrorStatusCode | ServerErrorStatusCode

  constructor(name: ErrorName, message: string, status: ClientErrorStatusCode | ServerErrorStatusCode, stack?: string
  ) {
    super(message)
    this.name = name
    this.message = message
    this.status = status
    this.stack = stack
    Object.setPrototypeOf(this, OpenAIError.prototype)
  }
}
