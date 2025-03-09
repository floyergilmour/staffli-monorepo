import {
  ClientErrorStatusCode,
  ServerErrorStatusCode
} from "hono/utils/http-status"

type ErrorName = "MissingPaymentIntent" | "MissingOrder"

export class OrderError extends Error {
  status: ClientErrorStatusCode | ServerErrorStatusCode

  constructor(
    name: ErrorName,
    message: string,
    status: ClientErrorStatusCode | ServerErrorStatusCode
  ) {
    super(message)
    this.name = name
    this.message = message
    this.status = status
    Object.setPrototypeOf(this, OrderError.prototype)
  }
}
