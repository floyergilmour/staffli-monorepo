import {
  ClientErrorStatusCode,
  ServerErrorStatusCode
} from "hono/utils/http-status"

export class TriggerError extends Error {
  status: ClientErrorStatusCode | ServerErrorStatusCode

  constructor(
    name: string,
    message: string,
    status: ClientErrorStatusCode | ServerErrorStatusCode,
    stack?: string
  ) {
    super(message)
    this.name = name
    this.message = message
    this.status = status
    this.stack = stack
    Object.setPrototypeOf(this, TriggerError.prototype)
  }
}
