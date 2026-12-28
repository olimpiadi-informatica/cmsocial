"use client";

import { useEffect } from "react";

export function ScrollTo({ id }: { id: string }) {
  useEffect(() => {
    document.getElementById(id)?.scrollIntoView();
  }, [id]);

  return null;
}
