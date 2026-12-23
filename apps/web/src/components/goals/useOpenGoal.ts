"use client";

import { useEffect, useState } from "react";

// One goal is open at a time. A #goal-<id> link opens, shows and highlights that goal once loaded.
export function useOpenGoal(ready: boolean) {
  const [openId, setOpenId] = useState<string>();
  const [linkedId, setLinkedId] = useState<string>();

  useEffect(() => {
    if (!ready) return;
    const card = document.getElementById(window.location.hash.slice(1));
    if (!card) return;
    const id = card.id.replace("goal-", "");
    setOpenId(id);
    setLinkedId(id);
    requestAnimationFrame(() => card.scrollIntoView({ block: "center" }));
  }, [ready]);

  return {
    openId,
    linkedId,
    toggle: (id: string) => {
      setLinkedId(undefined);
      setOpenId((current) => (current === id ? undefined : id));
    },
  };
}
