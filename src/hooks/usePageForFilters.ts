import { useState } from "react";

/**
 * رقم الصفحة المرتبط بالفلاتر: أي تغيير في الـ signature بيرجّع الصفحة لـ 1 تلقائيًا
 * من غير useEffect ولا request زيادة.
 */
export function usePageForFilters(signature: string) {
  const [state, setState] = useState({ signature, page: 1 });
  const page = state.signature === signature ? state.page : 1;
  const setPage = (next: number) => setState({ signature, page: next });
  return [page, setPage] as const;
}
