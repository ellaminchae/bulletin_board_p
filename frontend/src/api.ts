// 백엔드에 요청을 보내고 토큰을 관리하는 파일
import { getErrorMessage, NETWORK_ERROR_MESSAGE } from './error-messages';

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');
const REFRESH_TOKEN_KEY = 'refreshToken';

type Method = 'GET' | 'POST' | 'PATCH';
type Tokens = { accessToken: string; refreshToken: string };
export type Me = { sub: number; role: string };

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// 액세스 토큰은 메모리에만 둔다. 새로고침하면 사라지고, 리프레시 토큰으로 다시 받는다.
let accessToken: string | null = null;

export const hasSession = (): boolean => localStorage.getItem(REFRESH_TOKEN_KEY) !== null;

function saveTokens(data: unknown): void {
  const tokens = data as Partial<Tokens> | undefined;
  if (typeof tokens?.accessToken !== 'string' || typeof tokens.refreshToken !== 'string') {
    throw new ApiError(0, 'INVALID_RESPONSE', '서버가 토큰을 보내지 않았어요.');
  }
  accessToken = tokens.accessToken;
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export function clearSession(): void {
  accessToken = null;
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

// 요청 한 번을 보낸다. 성공하면 응답의 data를, 실패하면 ApiError를 던진다.
async function send(method: Method, path: string, body?: object, token?: string | null): Promise<unknown> {
  if (!API_URL) {
    throw new ApiError(0, 'NO_API_URL', 'frontend/.env에 VITE_API_URL을 적고 개발 서버를 다시 켜 주세요.');
  }

  const headers: Record<string, string> = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', NETWORK_ERROR_MESSAGE);
  }

  const json = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: unknown;
    code?: string;
    message?: string;
  } | null;

  if (!res.ok || json?.success !== true) {
    const code = json?.code ?? '';
    throw new ApiError(res.status, code, getErrorMessage(code, json?.message));
  }
  return json.data;
}

// 리프레시 토큰은 한 번만 쓸 수 있다. 두 요청이 같은 토큰으로 재발급하면 하나는 401이 나므로
// 한 번에 하나씩만 실행하고(탭이 여러 개여도), 차례가 오면 저장된 토큰을 새로 읽는다.
const withTokenLock = <T>(job: () => Promise<T>): Promise<T> =>
  navigator.locks.request('refresh-token', job) as Promise<T>;

let refreshing: Promise<void> | null = null;

function refreshTokens(): Promise<void> {
  refreshing ??= withTokenLock(async () => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) throw new ApiError(401, 'UNAUTHORIZED', getErrorMessage('UNAUTHORIZED'));
    try {
      saveTokens(await send('POST', '/auth/refresh', { refreshToken }));
    } catch (err) {
      // 서버가 꺼진 것뿐이면 로그인 상태를 지우지 않는다
      if (err instanceof ApiError && err.status === 401) clearSession();
      throw err;
    }
  }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

// 로그인이 필요한 요청. 401이 나오면 토큰을 재발급받고 한 번만 다시 보낸다.
async function sendWithAuth(method: Method, path: string, body?: object): Promise<unknown> {
  if (!accessToken) await refreshTokens();
  try {
    return await send(method, path, body, accessToken);
  } catch (err) {
    if (!(err instanceof ApiError) || err.status !== 401) throw err;
    await refreshTokens();
    return send(method, path, body, accessToken);
  }
}

export async function signUp(input: { email: string; password: string; nickname: string }): Promise<void> {
  await send('POST', '/auth/signup', input);
}

export async function login(input: { email: string; password: string }): Promise<void> {
  saveTokens(await send('POST', '/auth/login', input));
}

export async function logout(): Promise<void> {
  await withTokenLock(async () => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    try {
      if (refreshToken) await send('POST', '/auth/logout', { refreshToken });
    } finally {
      // 서버 요청이 실패해도 이 브라우저에서는 로그아웃한다
      clearSession();
    }
  });
}

export async function changePassword(input: { currentPassword: string; newPassword: string }): Promise<void> {
  saveTokens(await sendWithAuth('PATCH', '/auth/password', input));
}

export async function getMe(): Promise<Me> {
  return (await sendWithAuth('GET', '/auth/check')) as Me;
}
