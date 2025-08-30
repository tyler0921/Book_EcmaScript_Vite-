// src/modules/api.js
import { formatDate } from '../utils/helpers.js';

/** --- 설정 --- */
const BASE_URL = 'http://localhost:8080/api/books';
const TIMEOUT_MS = 8000;

/** --- 공통 HTTP 래퍼 --- */
async function http(method, url, body) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (!res.ok) {
      // 백엔드 오류 메시지 확보(가능하면)
      let detail = '';
      try { detail = await res.text(); } catch {}
      throw new Error(`HTTP ${res.status} ${res.statusText} ${detail ? '- ' + detail : ''}`);
    }
    // 204 No Content
    if (res.status === 204) return null;

    // JSON 파싱
    const data = await res.json();
    return data;
  } finally {
    clearTimeout(t);
  }
}

/** --- 백엔드와의 필드 매핑 헬퍼 ---
 *  UI에서 date input은 YYYY-MM-DD 문자열을 주는 경우가 많으니 그대로 사용
 *  필요 시 formatDate로 보정
 */
function toRequestPayload(payload) {
  return {
    title: payload.title ?? '',
    author: payload.author ?? '',
    isbn: payload.isbn ?? '',
    price: Number(payload.price ?? 0),
    publishDate: formatDate(payload.publishDate ?? ''), // "YYYY-MM-DD"
    // 상세정보가 있다면 (선택)
    bookDetail: payload.bookDetail
      ? {
          description: payload.bookDetail.description ?? '',
          language: payload.bookDetail.language ?? '',
          pageCount: payload.bookDetail.pageCount ?? null,
          publisher: payload.bookDetail.publisher ?? '',
          coverImageUrl: payload.bookDetail.coverImageUrl ?? '',
          edition: payload.bookDetail.edition ?? '',
        }
      : null,
  };
}

export const api = {

  async list({ title, author } = {}) {
    // 검색 UI가 있으면 우선 검색엔드포인트 활용
    if (title != null && title !== '') {
      return http('GET', `${BASE_URL}/search/title?title=${encodeURIComponent(title)}`);
    }
    if (author != null && author !== '') {
      return http('GET', `${BASE_URL}/search/author?author=${encodeURIComponent(author)}`);
    }

    // 전체 목록 우선 시도
    try {
      return await http('GET', BASE_URL);
    } catch (e) {
      // 컨트롤러에 GET /api/books가 없다면 title 빈값으로 대체
      return http('GET', `${BASE_URL}/search/title?title=`);
    }
  },

  /** 단건 조회 */
  async get(id) {
    return http('GET', `${BASE_URL}/${id}`);
  },

  /** 생성 */
  async create(payload) {
    const body = toRequestPayload(payload);
    return http('POST', BASE_URL, body);
  },

  /** 수정 */
  async update(id, payload) {
    const body = toRequestPayload(payload);
    return http('PUT', `${BASE_URL}/${id}`, body);
  },

  /** 삭제 */
  async remove(id) {
    await http('DELETE', `${BASE_URL}/${id}`);
    return true;
  },

  /** (옵션) ISBN으로 조회가 필요하면 사용 */
  async getByIsbn(isbn) {
    return http('GET', `${BASE_URL}/isbn/${encodeURIComponent(isbn)}`);
  },
};
