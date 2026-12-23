export class CodedError<TCode extends string = string> extends Error {
  readonly code: TCode;

  constructor(code: TCode) {
    super(code);
    this.name = "CodedError";
    this.code = code;
  }
}
