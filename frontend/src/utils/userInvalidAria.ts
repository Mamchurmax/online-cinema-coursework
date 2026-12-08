/**
 * :user-invalid (fields are marked only after the user has left them or tried to submit)
 * is CSS only. This keeps aria-invalid in step with it, so screen readers hear the same
 * thing the border shows.
 */
export function syncAriaInvalid(root: Document = document) {
  if (!CSS.supports("selector(:user-invalid)")) return;

  const sync = (target: EventTarget | null) => {
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
    target.setAttribute("aria-invalid", String(target.matches(":user-invalid")));
  };

  root.addEventListener("blur", (event) => sync(event.target), true);
  root.addEventListener("input", (event) => {
    if ((event.target as Element | null)?.hasAttribute?.("aria-invalid")) sync(event.target);
  });
  // A submit attempt marks every invalid field at once; "invalid" fires for each of them.
  root.addEventListener("invalid", (event) => sync(event.target), true);
}
