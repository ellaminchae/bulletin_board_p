// 백엔드 에러 코드(backend/src/common/bulletinboard-error-code.ts)별로 화면에 보여 줄 메시지.
// 백엔드에 새 에러 코드가 생기면 여기에도 추가한다.
// 여기에 없는 코드는 백엔드가 보낸 message를 그대로 보여 준다.
const ERROR_MESSAGES: Record<string, string> = {
  BAD_REQUEST: '입력한 내용이 올바르지 않아요. 다시 확인해 주세요.',
  NOT_FOUND: '요청한 내용을 찾을 수 없어요.',
  INTERNAL_SERVER_ERROR: '서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
  UNAUTHORIZED: '로그인이 필요해요. 다시 로그인해 주세요.',
  FORBIDDEN: '이 기능을 쓸 권한이 없어요.',
  LOGIN_ERROR: '이메일 또는 비밀번호가 올바르지 않아요.',
  EMAIL_ALREADY_EXISTS: '이미 가입된 이메일이에요. 다른 이메일을 써 주세요.',
  NICKNAME_ALREADY_EXISTS: '이미 쓰고 있는 닉네임이에요. 다른 닉네임을 써 주세요.',
  CURRENT_PASSWORD_MISMATCH: '현재 비밀번호가 올바르지 않아요.',
};

// 서버에 아예 연결하지 못했을 때(백엔드 꺼짐, CORS 차단 등) 쓰는 메시지
export const NETWORK_ERROR_MESSAGE = '서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.';

export function getErrorMessage(code: string, serverMessage?: string): string {
  return ERROR_MESSAGES[code] ?? serverMessage ?? '알 수 없는 오류가 발생했어요.';
}
