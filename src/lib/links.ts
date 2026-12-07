/**
 * Lo que sale de la web (otros sitios, PDFs y ficheros) se abre en una pestaña nueva.
 * La navegación entre páginas propias se queda en la misma pestaña.
 */
export const opensNewTab = (href: string) => /^https?:\/\//.test(href) || /\.(pdf|m4a|mp4|mov)$/i.test(href);

export function newTab(href: string): { target?: string; rel?: string } {
  return opensNewTab(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
