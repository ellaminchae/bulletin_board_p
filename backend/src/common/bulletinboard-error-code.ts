export const BulletinBoardErrorCode = {
    BAD_REQUEST: {
        status: 400,
        message: '잘못된 요청입니다'
    },
    NOT_FOUND: {
        status: 404,
        message: '찾을 수 없습니다'
    },
    INTERNAL_SERVER_ERROR: {
        status: 500,
        message: '서버 내부 오류'
    }
}as const;

export type BulletinBoardErrorCodeKey = keyof typeof BulletinBoardErrorCode;