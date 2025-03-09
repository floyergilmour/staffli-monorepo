import {
  ClientErrorStatusCode,
  ServerErrorStatusCode
} from "hono/utils/http-status"

type ErrorName = "MissingPaymentIntent" | "MissingOrder"

export class OrderError extends Error {
  statusCode: ClientErrorStatusCode | ServerErrorStatusCode

  constructor(
    name: ErrorName,
    message: string,
    statusCode: ClientErrorStatusCode | ServerErrorStatusCode
  ) {
    super(message)
    this.name = name
    this.message = message
    this.statusCode = statusCode
    Object.setPrototypeOf(this, OrderError.prototype)
  }
}
