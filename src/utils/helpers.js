/** 단일 셀렉터 */
export const $ = (sel, root = document) => root.querySelector(sel);

/** 이벤트 등록 */
export const on = (el, type, handler, options) => el.addEventListener(type, handler, options);

/** 폼 → 객체 직렬화 */
export function serializeForm(form) {
  const data = new FormData(form);
  const obj = {};
  for (const [k, v] of data.entries()) {
    obj[k] = typeof v === 'string' ? v.trim() : v;
  }
  return obj;
}

/** 폼 값 세팅 */
export function setFormValues(form, values = {}) {
  Object.entries(values).forEach(([name, value]) => {
    const el = form.querySelector(`[name="${name}"]`);
    if (el) el.value = value ?? '';
  });
}

/** 폼 초기화 */
export function clearForm(form) {
  form.reset();
}

/** 안전 JSON 파싱 */
export function parseJSONSafe(str, fallback = null) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

/** UUID 생성 (crypto → fallback) */
export function uuid() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  // 간단 대체
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** YYYY-MM-DD 포맷 */
export function formatDate(d) {
  if (!d) return '';
  // date input value가 이미 YYYY-MM-DD일 수 있음
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const dt = new Date(d);
  if (isNaN(dt)) return '';
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
