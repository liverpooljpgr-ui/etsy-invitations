"use client";

import { useEffect } from "react";
import { countDemoView } from "./count-view";

/** Counts this visit, once per page in a browser tab: a reload or the way back does not count again. */
export function CountView({ page }: { page: string }) {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(`seen:${page}`)) return;
      sessionStorage.setItem(`seen:${page}`, "1");
    } catch { /* storage blocked: count it anyway */ }
    void countDemoView(page).catch(() => {});
  }, [page]);
  return null;
}
