import './style.css';
import { ApiError, changePassword, getMe, hasSession, login, logout, signUp } from './api';
import { renderConnectionCheck } from './connection-check';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('#app 요소를 찾을 수 없습니다.');
const app: HTMLElement = root;

// 다음 화면에서 한 번만 보여 줄 안내 문구
let notice: { kind: 'success' | 'error'; text: string } | null = null;

const currentPath = (): string => window.location.hash.slice(1) || '/';

function go(path: string): void {
  if (currentPath() === path) render();
  else window.location.hash = path;
}

function find<T extends HTMLElement>(selector: string): T {
  const found = app.querySelector<T>(selector);
  if (!found) throw new Error(`${selector} 요소를 찾을 수 없습니다.`);
  return found;
}

function showMessage(kind: 'success' | 'error', text: string): void {
  const box = find('#message');
  box.className = `message ${kind}`;
  box.textContent = text;
  box.hidden = false;
}

const errorText = (err: unknown): string =>
  err instanceof ApiError ? err.message : '알 수 없는 오류가 발생했어요.';

// 폼을 보내는 동안 버튼을 막고, 에러가 나면 화면에 보여 준다
function onSubmit(job: (values: (name: string) => string) => Promise<void>): void {
  const form = find<HTMLFormElement>('form');
  const button = find<HTMLButtonElement>('form button[type="submit"]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    find('#message').hidden = true;
    button.disabled = true;
    const data = new FormData(form);
    job((name) => String(data.get(name) ?? ''))
      .catch((err: unknown) => {
        if (form.isConnected) showMessage('error', errorText(err));
      })
      .finally(() => {
        button.disabled = false;
      });
  });
}

type Field = { name: string; label: string; type: string; autocomplete: string };

const fieldHtml = ({ name, label, type, autocomplete }: Field): string => `
  <label class="field">
    <span>${label}</span>
    <input name="${name}" type="${type}" autocomplete="${autocomplete}" required />
  </label>`;

function renderForm(title: string, fields: Field[], submitText: string, footer: string): void {
  app.innerHTML = `
    <h1>${title}</h1>
    <section class="card">
      <p id="message" role="alert" hidden></p>
      <form class="form">
        ${fields.map(fieldHtml).join('')}
        <button type="submit">${submitText}</button>
      </form>
    </section>
    <p class="links">${footer}</p>`;
}

const EMAIL: Field = { name: 'email', label: '이메일', type: 'email', autocomplete: 'username' };

function renderLogin(): void {
  renderForm(
    '로그인',
    [EMAIL, { name: 'password', label: '비밀번호', type: 'password', autocomplete: 'current-password' }],
    '로그인',
    '아직 계정이 없나요? <a href="#/signup">회원가입</a>',
  );
  onSubmit(async (value) => {
    await login({ email: value('email'), password: value('password') });
    go('/');
  });
}

function renderSignUp(): void {
  renderForm(
    '회원가입',
    [
      EMAIL,
      { name: 'nickname', label: '닉네임', type: 'text', autocomplete: 'nickname' },
      { name: 'password', label: '비밀번호', type: 'password', autocomplete: 'new-password' },
      { name: 'passwordConfirm', label: '비밀번호 확인', type: 'password', autocomplete: 'new-password' },
    ],
    '가입하기',
    '이미 계정이 있나요? <a href="#/login">로그인</a>',
  );
  onSubmit(async (value) => {
    if (value('password') !== value('passwordConfirm')) {
      showMessage('error', '비밀번호가 서로 달라요.');
      return;
    }
    await signUp({ email: value('email'), nickname: value('nickname'), password: value('password') });
    notice = { kind: 'success', text: '가입했어요. 로그인해 주세요.' };
    go('/login');
  });
}

function renderPassword(): void {
  renderForm(
    '비밀번호 변경',
    [
      { name: 'currentPassword', label: '현재 비밀번호', type: 'password', autocomplete: 'current-password' },
      { name: 'newPassword', label: '새 비밀번호', type: 'password', autocomplete: 'new-password' },
      { name: 'newPasswordConfirm', label: '새 비밀번호 확인', type: 'password', autocomplete: 'new-password' },
    ],
    '변경하기',
    '<a href="#/">돌아가기</a>',
  );
  onSubmit(async (value) => {
    if (value('newPassword') !== value('newPasswordConfirm')) {
      showMessage('error', '새 비밀번호가 서로 달라요.');
      return;
    }
    try {
      await changePassword({ currentPassword: value('currentPassword'), newPassword: value('newPassword') });
    } catch (err) {
      if (hasSession()) throw err;
      goToLoginAfterExpiry(err);
      return;
    }
    notice = { kind: 'success', text: '비밀번호를 바꿨어요. 다른 기기는 로그아웃됐어요.' };
    go('/');
  });
}

function renderHome(): void {
  app.innerHTML = `
    <h1>내 정보</h1>
    <section class="card">
      <p id="message" role="alert" hidden></p>
      <dl class="info">
        <dt>사용자 번호</dt><dd id="me-id">불러오는 중…</dd>
        <dt>역할</dt><dd id="me-role">불러오는 중…</dd>
      </dl>
      <div class="actions">
        <a class="button" href="#/password">비밀번호 변경</a>
        <button type="button" id="logout" class="secondary">로그아웃</button>
      </div>
    </section>`;

  const id = find('#me-id');
  const role = find('#me-role');
  const logoutButton = find<HTMLButtonElement>('#logout');

  getMe()
    .then((me) => {
      id.textContent = String(me.sub);
      role.textContent = me.role;
    })
    .catch((err: unknown) => {
      if (!id.isConnected) return;
      if (!hasSession()) {
        goToLoginAfterExpiry(err);
        return;
      }
      id.textContent = '-';
      role.textContent = '-';
      showMessage('error', errorText(err));
    });

  logoutButton.addEventListener('click', () => {
    logoutButton.disabled = true;
    logout()
      .then(() => {
        notice = { kind: 'success', text: '로그아웃했어요.' };
      })
      .catch(() => {
        notice = { kind: 'error', text: '이 브라우저에서는 로그아웃했지만, 서버에는 알리지 못했어요.' };
      })
      .finally(() => go('/login'));
  });
}

function goToLoginAfterExpiry(err: unknown): void {
  notice = { kind: 'error', text: errorText(err) };
  go('/login');
}

function render(): void {
  const path = currentPath();

  if (path === '/connection') {
    renderConnectionCheck(app);
    return;
  }

  // 로그인 상태에 맞지 않는 화면이면 옮긴다
  const isGuestPage = path === '/login' || path === '/signup';
  if (hasSession() === isGuestPage) {
    go(isGuestPage ? '/' : '/login');
    return;
  }

  if (path === '/login') renderLogin();
  else if (path === '/signup') renderSignUp();
  else if (path === '/password') renderPassword();
  else renderHome();

  if (notice) {
    showMessage(notice.kind, notice.text);
    notice = null;
  }
}

window.addEventListener('hashchange', render);
// 다른 탭에서 로그인하거나 로그아웃하면 이 탭도 맞춘다
window.addEventListener('storage', (e) => {
  if (e.key === 'refreshToken' && (e.oldValue === null || e.newValue === null)) render();
});
render();
