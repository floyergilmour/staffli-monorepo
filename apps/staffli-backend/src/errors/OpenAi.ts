type ErrorName =
  | "RateLimitError"
  | "InsufficientQuotaError"
  | "AuthenticationError"
  | "UnknownError"
  | "ContentPolicyViolationError"
  | "OpenAIError"

export class OpenAIError extends Error {
  constructor(name: ErrorName, message: string) {
    super(message)
    this.name = name
    this.message = message
    Object.setPrototypeOf(this, OpenAIError.prototype)
  }
}
