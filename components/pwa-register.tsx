"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    let disposed = false;

    void import("@serwist/window")
      .then(({ Serwist }) => {
        if (disposed) return;
        const serwist = new Serwist("/serwist/sw.js", {
          scope: "/",
          type: "module",
        });
        serwist.register().catch(() => {
        });
      })
      .catch(() => {
      });

    return () => {
      disposed = true;
    };
  }, []);

  return null;
}