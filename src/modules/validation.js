const ISBN10_OR_13 = /^(?:\d{9}[\dXx]|\d{13})$/;

export function validateBook(book, { isEdit = false } = {}) {
  const errors = {};

  // 필수 항목
  if (!book.title || !book.title.trim()) errors.title = '제목을 입력하세요.';
  if (!book.author || !book.author.trim()) errors.author = '저자를 입력하세요.';
  if (!book.isbn || !book.isbn.trim()) {
    errors.isbn = 'ISBN을 입력하세요.';
  } else {
    const raw = book.isbn.replace(/-/g, '');
    if (!ISBN10_OR_13.test(raw)) errors.isbn = 'ISBN은 10자리 또는 13자리 숫자(하이픈 제외)여야 해요.';
  }

  // 선택 항목 규칙
  if (book.price != null && book.price !== '') {
    if (isNaN(book.price) || Number(book.price) < 0) errors.price = '가격은 0 이상의 숫자여야 해요.';
  }
  if (book.pageCount != null && book.pageCount !== '') {
    if (!Number.isInteger(Number(book.pageCount)) || Number(book.pageCount) <= 0) {
      errors.pageCount = '페이지 수는 1 이상의 정수여야 해요.';
    }
  }

  // 날짜 형식 (YYYY-MM-DD) 브라우저 date input이 대부분 보장하지만, 방어적으로 체크
  if (book.publishDate) {
    const ok = /^\d{4}-\d{2}-\d{2}$/.test(book.publishDate);
    if (!ok) errors.publishDate = '출판일 형식이 올바르지 않아요 (YYYY-MM-DD).';
  }

  return { ok: Object.keys(errors).length === 0, errors };
}

export function toErrorMessage(result) {
  if (result.ok) return '';
  // 가장 첫 에러만 보여주기
  const msg = Object.values(result.errors)[0];
  return msg || '입력값을 다시 확인하세요.';
}
