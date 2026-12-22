/** رسالة الخطأ تحت الحقل */
export function FieldError({
  id,
  message,
}: {
  id?: string | undefined;
  message?: string | undefined;
}) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs font-medium text-destructive">
      {message}
    </p>
  );
}

/** الكلاسات اللي بتعلّم الحقل اللي فيه خطأ */
export const invalidClass = (message?: string | undefined) =>
  message ? " border-destructive ring-1 ring-destructive" : "";
