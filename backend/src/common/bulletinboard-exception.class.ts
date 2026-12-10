import { BulletinBoardErrorCode } from "./bulletinboard-error-code";

export class BulletinBoardException extends Error {
    constructor(
        readonly businessCode: keyof typeof BulletinBoardErrorCode,
        readonly cause?: Error
    ){
        super(businessCode);
    }
}