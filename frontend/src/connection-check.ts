// 1단계에서 만든 백엔드 연결 확인 화면
import { getErrorMessage, NETWORK_ERROR_MESSAGE } from './error-messages';

// 백엔드가 보내는 응답 모양 (성공은 Interceptor, 에러는 Exception filter가 만든다)
type SuccessBody = { success: true; timestamp: string; data: unknown };
type ErrorBody = { success: false; timestamp: string; code: string; message: string };
type ApiBody = SuccessBody | ErrorBody;

type ResultKind = 'success' | 'error' | 'unknown' | 'failed';

// 백엔드 주소는 frontend/.env의 VITE_API_URL에서 읽는다 (끝의 / 는 떼어 낸다)
const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');
const quickPaths = ['/', '/health', '/abc'];

export function renderConnectionCheck(app: HTMLElement): void {
  app.innerHTML = `
    <h1>백엔드 연결 확인</h1>
    <p class="desc">백엔드에 요청을 보내고, 응답이 정한 모양으로 오는지와 CORS가 통과하는지 확인하는 화면이에요.</p>

    <section class="card">
      <dl class="info">
        <dt>프론트 주소 (Origin)</dt><dd id="origin"></dd>
        <dt>백엔드 주소</dt><dd id="api-url"></dd>
      </dl>
    </section>

    <section class="card">
      <form id="request-form" class="row">
        <span class="method">GET</span>
        <input id="path" type="text" value="/" aria-label="요청 경로" />
        <button type="submit">보내기</button>
      </form>
      <div class="quick">
        ${quickPaths.map((p) => `<button type="button" class="chip" data-path="${p}">${p}</button>`).join('')}
      </div>
    </section>

    <section class="card" id="result" hidden>
      <p id="user-message" class="user-message" hidden></p>
      <div class="result-head">
        <span id="badge" class="badge"></span>
        <span id="meta" class="meta"></span>
      </div>
      <p id="explain" class="explain"></p>
      <pre id="body"></pre>
    </section>
  `;

  const el = <T extends HTMLElement>(id: string): T => {
    const found = document.getElementById(id);
    if (!found) throw new Error(`#${id} 요소를 찾을 수 없습니다.`);
    return found as T;
  };

  const pathInput = el<HTMLInputElement>('path');
  const resultCard = el<HTMLElement>('result');
  const userMessage = el<HTMLElement>('user-message');
  const badge = el<HTMLElement>('badge');
  const meta = el<HTMLElement>('meta');
  const explain = el<HTMLElement>('explain');
  const bodyPre = el<HTMLElement>('body');

  el<HTMLElement>('origin').textContent = window.location.origin;
  el<HTMLElement>('api-url').textContent = apiUrl ?? '설정되지 않음 (frontend/.env의 VITE_API_URL을 확인하세요)';

  const isApiBody = (value: unknown): value is ApiBody =>
    typeof value === 'object' && value !== null && 'success' in value && typeof value.success === 'boolean';

  type ShowOptions = {
    kind: ResultKind;
    label: string;
    metaText: string;
    explainText: string;
    body: string;
    message?: string; // 사용자에게 보여 줄 에러 메시지 (에러일 때만)
  };

  function show({ kind, label, metaText, explainText, body, message }: ShowOptions): void {
    resultCard.hidden = false;
    userMessage.hidden = !message;
    userMessage.textContent = message ?? '';
    badge.className = `badge ${kind}`;
    badge.textContent = label;
    meta.textContent = metaText;
    explain.textContent = explainText;
    bodyPre.textContent = body;
  }

  async function send(path: string): Promise<void> {
    if (!apiUrl) {
      show({
        kind: 'failed',
        label: '설정 필요',
        metaText: '',
        explainText: 'frontend/.env에 VITE_API_URL을 적고 개발 서버를 다시 켜 주세요.',
        body: '',
      });
      return;
    }

    const normalized = path.startsWith('/') ? path : `/${path}`;
    const url = `${apiUrl}${normalized}`;
    const started = performance.now();

    try {
      const res = await fetch(url);
      const ms = Math.round(performance.now() - started);
      const text = await res.text();

      let parsed: unknown = text;
      try {
        parsed = JSON.parse(text);
      } catch {
        // JSON이 아니면 글자 그대로 보여 준다
      }
      const pretty = typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2);
      const metaText = `HTTP ${res.status} · ${ms}ms · GET ${url}`;

      if (!isApiBody(parsed)) {
        show({
          kind: 'unknown',
          label: '모양이 다른 응답',
          metaText,
          explainText: '응답은 받았지만 success 필드가 없어요. 응답 형식을 확인해 보세요.',
          body: pretty,
          message: res.ok ? undefined : getErrorMessage(''),
        });
        return;
      }

      if (parsed.success) {
        show({
          kind: 'success',
          label: '성공 응답',
          metaText,
          explainText: 'CORS 통과 + Interceptor가 감싼 성공 응답이에요.',
          body: pretty,
        });
        return;
      }

      show({
        kind: 'error',
        label: `에러 응답 · ${parsed.code}`,
        metaText,
        explainText: 'CORS 통과 + Exception filter가 만든 에러 응답이에요. 위 메시지는 에러 코드에 맞춰 화면이 고른 문구예요.',
        body: pretty,
        message: getErrorMessage(parsed.code, parsed.message),
      });
    } catch (err) {
      const ms = Math.round(performance.now() - started);
      show({
        kind: 'failed',
        label: '응답을 읽지 못함',
        metaText: `${ms}ms · GET ${url}`,
        explainText:
          '백엔드가 꺼져 있거나, CORS에서 막혔을 수 있어요. 브라우저 개발자 도구(Cmd + Option + I)의 Console 탭에 "CORS policy"가 보이면 CORS 문제예요.',
        body: String(err),
        message: NETWORK_ERROR_MESSAGE,
      });
    }
  }

  el<HTMLFormElement>('request-form').addEventListener('submit', (e) => {
    e.preventDefault();
    void send(pathInput.value.trim() || '/');
  });

  document.querySelectorAll<HTMLButtonElement>('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const p = chip.dataset.path ?? '/';
      pathInput.value = p;
      void send(p);
    });
  });
}
