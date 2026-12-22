import { ValidationError } from 'class-validator';
import { BulletinBoardException } from './bulletinboard-exception.class';
import { BulletinBoardErrorCode } from './bulletinboard-error-code';

export class BulletinBoardValidationException extends BulletinBoardException {
  constructor(errors: ValidationError[]) {
    const messages = errors.flatMap((error) =>
      Object.values(error.constraints ?? {}).map((message) => ({
        field: error.property,
        message,
      })),
    );

    super(BulletinBoardErrorCode.BAD_REQUEST, undefined, messages);
  }
}
