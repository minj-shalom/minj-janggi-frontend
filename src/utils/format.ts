/** 초 → m:ss */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** 날짜 → "3분 전" / "어제" / "11월 30일" */
export function formatRelative(timestamp: number, now = Date.now()): string {
  const diff = now - timestamp;
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "방금 전";
  if (min < 60) return `${min}분 전`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour}시간 전`;
  const day = Math.floor(hour / 24);
  if (day < 7) return `${day}일 전`;
  return new Date(timestamp).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
}
