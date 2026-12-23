"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { SegmentedNav } from "@super-os/ui";
import { buildGtdTabs, getInboxCount, type GtdTab } from "./gtdFilters";
import type { GtdTask } from "./staticTasks";
import { ScrollRow } from "./ScrollRow";

export function GtdTabsBar({
  value = "" as GtdTab,
  tasks = [],
  onChange,
}: {
  value?: GtdTab;
  tasks?: GtdTask[];
  onChange?: (tab: GtdTab) => void;
}) {
  const router = useRouter();
  const inboxCount = useMemo(() => getInboxCount(tasks), [tasks]);
  const options = useMemo(
    () =>
      buildGtdTabs().map((item) =>
        item.value === "inbox" && inboxCount > 0
          ? { ...item, badge: <span className="tasks-tab-count">{inboxCount}</span> }
          : item,
      ),
    [inboxCount],
  );

  return (
    <ScrollRow>
      <SegmentedNav
        options={options}
        value={value}
        onChange={(nextTab) =>
          onChange ? onChange(nextTab) : router.push(`/tasks?tab=${nextTab}`)
        }
        ariaLabel="GTD views"
      />
    </ScrollRow>
  );
}
