import { useEffect, useState } from "react";

export interface DynamicPageSizeOptions {
  containerId: string;
  headerId?: string;
  toolbarId?: string;
  footerId?: string;
  rowSelector?: string;
  fallbackRowHeight?: number;
  minPageSize?: number;
  maxPageSize?: number;
  // Dependency key (e.g., rows.length or layout state) to force recalculation
  depsKey?: string | number;
}

export function useDynamicPageSize({
  containerId,
  headerId,
  toolbarId,
  footerId,
  rowSelector = "tbody tr",
  fallbackRowHeight = 52,
  minPageSize = 1,
  maxPageSize = 50,
  depsKey,
}: DynamicPageSizeOptions): number {
  const [pageSize, setPageSize] = useState<number>(15);

  useEffect(() => {
    const resolveEl = (idOrSelector?: string, root: Document | HTMLElement = document): HTMLElement | null => {
      if (!idOrSelector) return null;
      if (idOrSelector.startsWith("#")) {
        return document.getElementById(idOrSelector.slice(1));
      }
      const isPlainId = /^[A-Za-z][\w-]*$/.test(idOrSelector);
      if (isPlainId) {
        return document.getElementById(idOrSelector);
      }
      return root.querySelector(idOrSelector) as HTMLElement | null;
    };

    const container = resolveEl(containerId);
    if (!container) return;

    const headerEl = resolveEl(headerId, container);
    const toolbarEl = resolveEl(toolbarId, container);
    const footerEl = resolveEl(footerId, container);

    const calculate = () => {
      const rowEl = resolveEl(rowSelector, container);
      const rowHeight = rowEl?.getBoundingClientRect().height || fallbackRowHeight;

      const headerHeight = headerEl?.getBoundingClientRect().height ?? 0;
      const toolbarHeight = toolbarEl?.getBoundingClientRect().height ?? 0;
      const footerHeight = footerEl?.getBoundingClientRect().height ?? 0;

      const availableHeight = container.clientHeight - headerHeight - toolbarHeight - footerHeight;

      const fitCount = Math.floor(availableHeight / rowHeight);
      const nextSize = Math.max(minPageSize, Math.min(maxPageSize, fitCount));

      setPageSize((prev) => (prev === nextSize ? prev : nextSize));
    };

    calculate();

    const observer = new ResizeObserver(calculate);
    observer.observe(container);
    if (headerEl) observer.observe(headerEl);
    if (toolbarEl) observer.observe(toolbarEl);
    if (footerEl) observer.observe(footerEl);

    const firstRow = resolveEl(rowSelector, container);
    if (firstRow) observer.observe(firstRow);

    window.addEventListener("resize", calculate);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", calculate);
    };
  }, [
    containerId,
    headerId,
    toolbarId,
    footerId,
    rowSelector,
    fallbackRowHeight,
    minPageSize,
    maxPageSize,
    depsKey,
  ]);

  return pageSize;
}

export interface DynamicGridPageSizeOptions {
  containerId: string;
  gridId: string;
  footerId?: string;
  itemSelector?: string;
  minCardWidth?: number;
  gap?: number;
  fallbackCardHeight?: number;
  minPageSize?: number;
  maxPageSize?: number;
  depsKey?: string | number;
}

export function useDynamicGridPageSize({
  containerId,
  gridId,
  footerId,
  itemSelector = "#table-grid > *",
  minCardWidth = 320,
  gap = 20,
  fallbackCardHeight = 440,
  minPageSize = 1,
  maxPageSize = 50,
  depsKey,
}: DynamicGridPageSizeOptions): number {
  const [pageSize, setPageSize] = useState<number>(4);

  useEffect(() => {
    const resolveEl = (idOrSelector?: string, root: Document | HTMLElement = document): HTMLElement | null => {
      if (!idOrSelector) return null;
      if (idOrSelector.startsWith("#")) {
        return document.getElementById(idOrSelector.slice(1));
      }
      if (/^[A-Za-z][\w-]*$/.test(idOrSelector)) {
        return document.getElementById(idOrSelector);
      }
      return root.querySelector(idOrSelector) as HTMLElement | null;
    };

    const container = resolveEl(containerId);
    const gridEl = resolveEl(gridId, container ?? document);
    if (!container || !gridEl) return;

    const footerEl = resolveEl(footerId, container);

    const calculate = () => {
      const cardEl = resolveEl(itemSelector, gridEl);
      const cardHeight = cardEl?.getBoundingClientRect().height || fallbackCardHeight;
      const cardWidth = cardEl?.getBoundingClientRect().width || minCardWidth;

      const styles = window.getComputedStyle(gridEl);
      const padX = parseFloat(styles.paddingLeft || "0") + parseFloat(styles.paddingRight || "0");
      const padY = parseFloat(styles.paddingTop || "0") + parseFloat(styles.paddingBottom || "0");
      const colGap = parseFloat(styles.columnGap || String(gap)) || gap;
      const rowGap = parseFloat(styles.rowGap || String(gap)) || gap;

      const footerHeight = footerEl?.getBoundingClientRect().height ?? 0;

      const availWidth = Math.max(0, gridEl.clientWidth - padX);
      const availHeight = Math.max(0, container.clientHeight - footerHeight - padY);

      const effectiveCardW = cardEl ? Math.min(cardWidth, availWidth) : minCardWidth;
      const cols = Math.max(1, Math.floor((availWidth + colGap) / (effectiveCardW + colGap)));
      const fitRows = Math.max(1, Math.floor((availHeight + rowGap) / (cardHeight + rowGap)));

      const rawCount = cols * fitRows;
      const nextSize = Math.max(minPageSize, Math.min(maxPageSize, rawCount));

      setPageSize((prev) => (prev === nextSize ? prev : nextSize));
    };

    calculate();

    const observer = new ResizeObserver(calculate);
    observer.observe(container);
    observer.observe(gridEl);
    if (footerEl) observer.observe(footerEl);

    const firstCard = resolveEl(itemSelector, gridEl);
    if (firstCard) observer.observe(firstCard);

    window.addEventListener("resize", calculate);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", calculate);
    };
  }, [
    containerId,
    gridId,
    footerId,
    itemSelector,
    minCardWidth,
    gap,
    fallbackCardHeight,
    minPageSize,
    maxPageSize,
    depsKey,
  ]);

  return pageSize;
}
