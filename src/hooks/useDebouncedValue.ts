import { useEffect, useState } from "react";

/** بيرجّع القيمة بعد ما تثبت `delay` ms (مفيد للبحث عشان مايبعتش request مع كل حرف) */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
