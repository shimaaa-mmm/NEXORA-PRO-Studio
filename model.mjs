export const status = ["\u062A\u06A9\u0645\u06CC\u0644 \u0634\u062F\u0647", "\u062F\u0631 \u0627\u0646\u062A\u0638\u0627\u0631", "\u062F\u0631 \u067E\u0631\u062F\u0627\u0632\u0634", "\u0644\u063A\u0648 \u0634\u062F\u0647"], channels = ["\u0648\u0628\u200C\u0633\u0627\u06CC\u062A", "\u0627\u06CC\u0646\u0633\u062A\u0627\u06AF\u0631\u0627\u0645", "\u0641\u0631\u0648\u0634 \u0645\u0633\u062A\u0642\u06CC\u0645", "\u0633\u0627\u06CC\u0631"], products = [
  "\u0647\u062F\u0641\u0648\u0646 \u0628\u06CC\u200C\u0633\u06CC\u0645",
  "\u0633\u0627\u0639\u062A \u0647\u0648\u0634\u0645\u0646\u062F",
  "\u06A9\u06CC\u0628\u0648\u0631\u062F \u0645\u06A9\u0627\u0646\u06CC\u06A9\u06CC",
  "\u0645\u0627\u0648\u0633 \u0628\u06CC\u200C\u0633\u06CC\u0645",
  "\u0627\u0633\u067E\u06CC\u06A9\u0631 \u0647\u0645\u0631\u0627\u0647",
  "\u067E\u0627\u0648\u0631\u0628\u0627\u0646\u06A9",
  "\u0648\u0628\u200C\u06A9\u0645",
  "\u0645\u06CC\u06A9\u0631\u0648\u0641\u0648\u0646"
], names = [
  "\u0633\u0627\u0631\u0627 \u0631\u0636\u0627\u06CC\u06CC",
  "\u0639\u0644\u06CC \u0627\u062D\u0645\u062F\u06CC",
  "\u0646\u06CC\u0645\u0627 \u062D\u0633\u06CC\u0646\u06CC",
  "\u0645\u0631\u06CC\u0645 \u06A9\u0631\u06CC\u0645\u06CC",
  "\u0622\u0631\u0634 \u0646\u0627\u062F\u0631\u06CC",
  "\u0627\u0644\u0647\u0627\u0645 \u0645\u0644\u06A9\u06CC",
  "\u0644\u06CC\u0644\u0627 \u0627\u0645\u06CC\u0631\u06CC",
  "\u0645\u062D\u0645\u062F \u0631\u062D\u06CC\u0645\u06CC",
  "\u0646\u06AF\u0627\u0631 \u0627\u06A9\u0628\u0631\u06CC",
  "\u0627\u0645\u06CC\u0631 \u0645\u0631\u0627\u062F\u06CC",
  "\u0631\u0647\u0627 \u0635\u0627\u062F\u0642\u06CC",
  "\u0633\u06CC\u0646\u0627 \u0627\u062D\u0645\u062F\u06CC"
];
export const date = (d) => new Date(Date.now() - 864e5 * d).toLocaleDateString("fa-IR", {
  month: "short",
  day: "numeric"
});
export function query(url, source, seedMode = false) {
  const p = new URLSearchParams(url), days = [7, 30, 90].includes(Number(p.get("days"))) ? Number(p.get("days")) : 30;
  let seed = 124;
  const rand = (n) => Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * n);
  const buckets = Array.from({ length: days * 2 }, () => []);
  source?.forEach((r) => buckets[r.d]?.push(r));
  const all = source ? buckets : Array.from(
    { length: days * 2 },
    (_, d) => Array.from(
      {
        length: 12 + rand(12) + Math.floor(9 * (1 - d / 180) + 5 * Math.cos(d * 0.65))
      },
      (_2, i) => ({
        id: 99e3 - d * 100 - i,
        d,
        name: names[rand(12)],
        product: products[rand(8)],
        amount: 250 + rand(160) * 10,
        state: status[[0, 2, 0, 1, 0, 0, 3, 0][rand(8)]],
        channel: channels[[0, 0, 1, 0, 2, 1, 3, 0][rand(8)]]
      })
    )
  );
  const sum = (a) => a.reduce((s, r) => s + (r.state === status[0] ? r.amount : 0), 0);
  const stats = (a) => [
    sum(a),
    a.length,
    a.filter((r) => r.state === status[0]).length,
    Math.round(sum(a) / (a.filter((r) => r.state === status[0]).length || 1))
  ];
  const now = all.slice(0, days).flat(), q = p.get("q") || "", filter = p.get("status") || "";
  const list = now.filter(
    (r) => (!status.includes(filter) || r.state === filter) && [r.name, r.product, r.channel, String(r.id)].some((x) => x.includes(q))
  );
  if (p.get("sort") === "high") list.sort((a, b) => b.amount - a.amount);
  const pages = Math.max(1, Math.ceil(list.length / 10)), page = Math.min(pages, Math.max(1, Math.floor(Number(p.get("page")) || 1)));
  return {
    stats: stats(now),
    prev: stats(all.slice(days).flat()),
    series: all.slice(0, days).map((a, d) => ({
      day: date(d),
      current: stats(a),
      previous: stats(all[d + days])
    })).reverse(),
    shares: channels.map((c) => sum(now.filter((r) => r.channel === c))),
    groups: [
      Array.from(new Set(now.map((r) => r.name))),
      Array.from(new Set(now.map((r) => r.product)))
    ].map(
      (items, i) => items.map((name) => {
        const rows = now.filter((r) => (i ? r.product : r.name) === name);
        return { name, count: rows.length, total: sum(rows) };
      }).sort((a, b) => b.total - a.total)
    ),
    total: list.length,
    page,
    pages,
    rows: seedMode ? all.flat() : p.has("csv") ? list : list.slice((page - 1) * 10, page * 10)
  };
}
