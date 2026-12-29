export const BulletinBoardErrorCode = {
  BAD_REQUEST: {
    name: 'BAD_REQUEST',
    status: 400,
    message: '잘못된 요청입니다',
  },
  NOT_FOUND: {
    name: 'NOT_FOUND',
    status: 404,
    message: '찾을 수 없습니다',
  },
  INTERNAL_SERVER_ERROR: {
    name: 'INTERNAL_SERVER_ERROR',
    status: 500,
    message: '서버 내부 오류',
  },
  EMAIL_ALREADY_EXISTS: {
    name: 'EMAIL_ALREADY_EXISTS',
    status: 409,
    message: '존재하는 이메일입니다. 다른 이메일을 작성해주세요.',
  },
  NICKNAME_ALREADY_EXISTS: {
    name: 'NICKNAME_ALREADY_EXISTS',
    status: 409,
    message: '존재하는 닉네임입니다. 다른 닉네임을 작성해주세요.',
  },
  LOGIN_ERROR: {
    name: 'LOGIN_ERROR',
    status: 401,
    message: '이메일 또는 비밀번호가 올바르지 않습니다.',
  },
  UNAUTHORIZED: {
    name: 'UNAUTHORIZED',
    status: 401,
    message: '로그인이 필요합니다.'
  },
  CURRENT_PASSWORD_MISMATCH: {
    name: 'CURRENT_PASSWORD_MISMATCH',
    status: 400,
    message: '현재 비밀번호가 올바르지 않습니다.'
  },
  FORBIDDEN: {
    name: 'FORBIDDEN',
    status: 403,
    message: '권한이 없습니다.'
  },
} as const;

export type BulletinBoardErrorCodeKey = keyof typeof BulletinBoardErrorCode;
