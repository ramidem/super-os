"""What the page shows, computed from the stored data."""

from datetime import date, timedelta

from .store import PRIORITIES, parse_due, sort_key, status

FOCUS_SIZE = 5
PEOPLE = (None, "", "med")
METRICS = (
    ("Applications", "applications"),
    ("Outreach", "outreach"),
    ("Follow-ups", "followups"),
    ("Freelance", "freelance_outreach"),
    ("DSA min", "dsa_min"),
    ("Money moves", "money_actions"),
)


def mine(row):
    """Rows the person has to do, as opposed to rows a bot owns."""
    return (row.get("owner") or "").lower() in PEOPLE


def origin(source):
    """A link or a readable place; bare message and bot ids are left out."""
    source = source or ""
    if source.startswith(("https://", "http://")):
        return {"link": source}
    if source.lower().startswith("mail"):
        return {"origin": "from your email"}
    return {"origin": source} if source.endswith(".md") and ":" not in source else {}


def decorate(row, today):
    due = parse_due(row.get("due"), today)
    return {
        **row,
        "status": status(row),
        "due_date": due,
        "overdue": bool(due and due < today),
        "bot": None if mine(row) else row.get("owner"),
        **origin(row.get("source")),
    }


def board(rows, today, picked=()):
    """`picked` is the brief's focus list; priority order fills what it leaves empty."""
    stamp = today.isoformat()
    rows = [decorate(r, today) for r in rows]
    open_rows = sorted((r for r in rows if r["status"] == "open"), key=lambda r: sort_key(r, today))
    live = [r for r in open_rows if r.get("skipped") != stamp]
    urgent = [r for r in live if r.get("priority") == "P0"]
    by_id = {r.get("id"): r for r in live if r.get("priority") != "P0"}
    chosen = [by_id[i] for i in picked if i in by_id]
    filler = [r for r in by_id.values() if mine(r) and r not in chosen]
    # What the person just typed in shows at the top instead of sinking to "No priority".
    fresh = [r for r in by_id.values() if r.get("source") == "web" and r.get("created") == stamp]
    rest_of_focus = [r for r in chosen + filler if r not in fresh]
    focus = fresh + rest_of_focus[:FOCUS_SIZE]
    shown = {r["id"] for r in urgent + focus}
    rest = [r for r in live if r["id"] not in shown]
    groups = [(p, [r for r in rest if r.get("priority") == p]) for p in PRIORITIES[1:]]
    groups.append(("No priority", [r for r in rest if r.get("priority") not in PRIORITIES]))
    return {
        "urgent": urgent,
        "focus": focus,
        "groups": [(name, found) for name, found in groups if found],
        "skipped": [r for r in open_rows if r.get("skipped") == stamp],
        "done": [r for r in rows if r.get("completed") == stamp],
        "dropped": [r for r in rows if r.get("dropped") == stamp],
        "open_count": len(open_rows),
        "stuck": sum((r.get("moved") or 0) >= 3 for r in open_rows),
    }


def metrics(data, today):
    days = data.get("days", {})
    targets = data.get("targets", {})
    monday = today - timedelta(days=today.weekday())
    week = [(monday + timedelta(days=i)).isoformat() for i in range(7)]

    def total(key, keys):
        return sum(days.get(d, {}).get(key) or 0 for d in keys)

    table = []
    for label, key in METRICS:
        daily = targets.get("daily", {}).get(key)
        weekly = targets.get("weekly", {}).get(key) or (daily * 7 if daily else None)
        table.append(
            {
                "label": label,
                "today": total(key, [today.isoformat()]),
                "daily": daily,
                "week": total(key, week),
                "weekly": weekly,
            }
        )
    funnel = {k: total(k, days) for k in ("applications", "responses", "interviews", "offers")}
    start = data.get("plan", {}).get("start")
    number = (today - date.fromisoformat(start)).days + 1 if start else None
    alarms = []
    if funnel["applications"] >= 30 and not funnel["interviews"]:
        alarms.append("30+ applications, 0 interviews: fix positioning")
    if funnel["interviews"] >= 3 and not funnel["offers"]:
        alarms.append("3+ interviews, 0 offers: fix preparation")
    return {
        "table": table,
        "funnel": funnel,
        "day": number,
        "pace": round(funnel["applications"] / number, 1) if number and number > 0 else None,
        "income": total("income_php", days),
        "alarms": alarms,
    }
