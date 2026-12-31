import { useEffect } from 'react';

/**
 * Recopie l'en-tête de chaque colonne en `data-label` sur les cellules, pour
 * l'affichage en cartes des tableaux sur mobile (cf. index.css).
 */
export function useTableLabels() {
  useEffect(() => {
    const apply = () => {
      document.querySelectorAll('table.data').forEach((table) => {
        const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent?.trim() ?? '');
        table.querySelectorAll('tbody tr').forEach((tr) => {
          [...tr.children].forEach((td, i) => td.setAttribute('data-label', heads[i] ?? ''));
        });
      });
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
}
