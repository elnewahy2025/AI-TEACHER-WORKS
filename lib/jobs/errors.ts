export class JobError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.name = "JobError";
    this.code = code;
  }
}
