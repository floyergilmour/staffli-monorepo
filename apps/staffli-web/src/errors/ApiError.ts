export class ApiError extends Error {
  name: string
  code?: string

  constructor(errorData: { name: string; message: string; code?: string }) {
    super(errorData.message)
    this.name = errorData.name
    this.code = errorData.code

    // This is necessary for instanceof to work properly with custom errors
    Object.setPrototypeOf(this, ApiError.prototype)
  }
}
