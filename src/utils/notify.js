export function notify(message, type = 'info') {
  if (typeof window !== 'undefined')
    window.dispatchEvent(
      new CustomEvent('gm:toast', { detail: { message: String(message), type } }),
    );
}
