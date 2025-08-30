import { api } from './modules/api.js';
import { renderTable, fillFormForEdit, clearTableSelection } from './modules/ui.js';
import { validateBook, toErrorMessage } from './modules/validation.js';
import { $, serializeForm, setFormValues, clearForm, on } from './utils/helpers.js';

const form = $('#bookForm');
const tbody = $('#bookTableBody');
const loading = $('#loadingMessage');
const errorSpan = $('#formError');
const cancelBtn = document.querySelector('.cancel-btn');

let editId = null; // 현재 편집 중인 book id (null이면 새 등록 모드)

async function init() {
  try {
    loading.style.display = 'block';
    const books = await api.list();
    renderTable(books);
  } catch (e) {
    showError('초기 데이터 로딩 중 오류가 발생했어요.');
    console.error(e);
  } finally {
    loading.style.display = 'none';
  }
}

function showError(msg) {
  errorSpan.textContent = msg;
  errorSpan.style.display = msg ? 'inline' : 'none';
}

function enterEditMode(book) {
  editId = book.id;
  fillFormForEdit(book);
  cancelBtn.style.display = 'inline-block';
}

function exitEditMode() {
  editId = null;
  clearForm(form);
  clearTableSelection();
  cancelBtn.style.display = 'none';
  showError('');
}

/** 폼 제출 (등록/수정) */
on(form, 'submit', async (e) => {
  e.preventDefault();
  showError('');

  // 폼 값 객체화
  const payload = serializeForm(form);

  // 숫자/날짜 형변환
  payload.price = payload.price ? Number(payload.price) : null;
  payload.pageCount = payload.pageCount ? Number(payload.pageCount) : null;

  // 유효성 검사
  const validation = validateBook(payload, { isEdit: !!editId });
  if (!validation.ok) {
    showError(toErrorMessage(validation));
    return;
  }

  try {
    loading.style.display = 'block';
    if (editId) {
      await api.update(editId, payload);
    } else {
      await api.create(payload);
    }
    const books = await api.list();
    renderTable(books);
    exitEditMode();
  } catch (err) {
    console.error(err);
    showError('저장 중 오류가 발생했어요.');
  } finally {
    loading.style.display = 'none';
  }
});

/** 테이블 액션 (수정/삭제/상세) 위임 */
on(tbody, 'click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (!id) return;

  try {
    if (action === 'edit') {
      const book = await api.get(id);
      if (!book) return;
      enterEditMode(book);
    } else if (action === 'delete') {
      if (!confirm('정말 삭제하시겠어요?')) return;
      await api.remove(id);
      const books = await api.list();
      renderTable(books);
      if (editId === id) exitEditMode();
    } else if (action === 'detail') {
      const book = await api.get(id);
      if (!book) return;
      alert(
        [
          `제목: ${book.title}`,
          `저자: ${book.author}`,
          `ISBN: ${book.isbn}`,
          `가격: ${book.price ?? '-'}`,
          `출판일: ${book.publishDate ?? '-'}`,
          `언어: ${book.language ?? '-'}`,
          `페이지 수: ${book.pageCount ?? '-'}`,
          `출판사: ${book.publisher ?? '-'}`,
          `에디션: ${book.edition ?? '-'}`,
          `표지: ${book.coverImageUrl ?? '-'}`,
          `설명: ${book.description ?? '-'}`
        ].join('\n')
      );
    }
  } catch (err) {
    console.error(err);
    showError('작업 중 오류가 발생했어요.');
  }
});

/** 취소 버튼: 편집 모드 종료 */
on(cancelBtn, 'click', () => exitEditMode());

/** index.html의 inline onclick="resetForm()" 대응 (전역 함수) */
window.resetForm = () => exitEditMode();

init();
