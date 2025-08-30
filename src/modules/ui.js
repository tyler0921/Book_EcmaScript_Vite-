import { $, formatDate } from '../utils/helpers.js';

const tbody = $('#bookTableBody');

export function renderTable(books) {
  tbody.innerHTML = '';
  if (!books || books.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#777">등록된 도서가 없습니다.</td></tr>`;
    return;
  }

  const rows = books.map((b) => {
    const date = b.publishDate ? formatDate(b.publishDate) : '-';
    const price = b.price ?? '-';
    return `
      <tr data-id="${b.id}">
        <td>${b.title ?? '-'}</td>
        <td>${b.author ?? '-'}</td>
        <td>${b.isbn ?? '-'}</td>
        <td>${price}</td>
        <td>${date}</td>
        <td>${b.publisher ?? '-'}</td>
        <td>
          <button class="detail-btn" data-action="detail" data-id="${b.id}">상세</button>
          <button class="edit-btn" data-action="edit" data-id="${b.id}">수정</button>
          <button class="delete-btn" data-action="delete" data-id="${b.id}">삭제</button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = rows.join('');
}

export function fillFormForEdit(book) {
  const form = $('#bookForm');
  const map = {
    title: book.title ?? '',
    author: book.author ?? '',
    isbn: book.isbn ?? '',
    price: book.price ?? '',
    publishDate: book.publishDate ?? '',
    language: book.language ?? '',
    pageCount: book.pageCount ?? '',
    publisher: book.publisher ?? '',
    edition: book.edition ?? '',
    coverImageUrl: book.coverImageUrl ?? '',
    description: book.description ?? ''
  };

  Object.entries(map).forEach(([name, value]) => {
    const el = form.querySelector(`[name="${name}"]`);
    if (el) el.value = value;
  });

  // 선택된 행 강조
  clearTableSelection();
  const tr = tbody.querySelector(`tr[data-id="${book.id}"]`);
  if (tr) tr.style.background = '#fff7e6';
}

export function clearTableSelection() {
  [...tbody.querySelectorAll('tr')].forEach((tr) => (tr.style.background = ''));
}
