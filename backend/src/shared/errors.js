// An error we expect, with a message that is safe to show to the user.
// Example: throw new AppError(409, 'This seat was just taken. Pick another one.')
export class AppError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status // 400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict
  }
}
