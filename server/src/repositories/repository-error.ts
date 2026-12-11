export class RepositoryError extends Error {
  constructor(readonly code: "NOT_FOUND" | "BAD_REQUEST" | "FORBIDDEN", message: string = code) {
    super(message)
    this.name = "RepositoryError"
  }
}
