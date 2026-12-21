import { BulletinBoardErrorCode } from './bulletinboard-error-code';

export class BulletinBoardException extends Error {
  constructor(
    readonly businessCode: keyof typeof BulletinBoardErrorCode,
    readonly cause?: Error,
    readonly details?: { field: string; message: string }[],
  ) {
    super(businessCode);
  }
}
