export const types = { f: "填空题", j: "判断题", s: "单项选择题" },
  keys = Object.keys(types);
export function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function paper(qs, name) {
  return qs
    .flatMap((q) =>
      q.sources.filter((s) => s.paper === name).map((s) => ({ ...q, ...s })),
    )
    .sort(
      (a, b) =>
        keys.indexOf(a.type) - keys.indexOf(b.type) || a.number - b.number,
    );
}
export function draw(pool, count, rank = (q) => 0) {
  return shuffle([...new Map(pool.map((q) => [q.id, q])).values()])
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, count);
}
export function exam(pool, counts = [8, 18, 16], rank = (q) => 0) {
  return keys.flatMap((t, i) =>
    draw(
      pool.filter((q) => q.type === t && !q.issue),
      counts[i],
      rank,
    ),
  );
}
export function item(q, random = false, score = q.sources[0].score) {
  let order = Object.keys(q.options);
  if (
    random &&
    !q.fixed &&
    !/以上|上述|[A-D]\s*[和与、或]\s*[A-D]|选项\s*[A-D]/.test(
      [q.question, ...Object.values(q.options)].join(" "),
    )
  )
    order = shuffle(order);
  return {
    id: q.id,
    order,
    score,
    answer: q.type === "f" ? q.answer.map(() => "") : null,
    flag: false,
    locked: false,
  };
}
export function filled(a) {
  return Array.isArray(a) ? a.every((x) => x.length > 0) : a != null;
}
function normalized(x, q) {
  if (q.ignoreCase) x = x.toLowerCase();
  if (q.mode === "exact") return x;
  x = x.trim();
  if (
    q.mode === "number" &&
    /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x) &&
    Number.isFinite(+x) &&
    Math.abs(+x) <= Number.MAX_SAFE_INTEGER
  )
    return +x;
  if (q.mode === "tokens")
    return JSON.stringify(
      x.match(
        /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[a-zA-Z_]\w*|\d+|->|\+\+|--|<<|>>|&&|\|\||[!<>=+\-*/%&|^]=|\S/g,
      ),
    );
  return x;
}
export function grade(q, it) {
  if (q.issue && it.override == null) return "争议";
  if (!filled(it.answer)) return "未作答";
  let ok =
    it.override ??
    (q.type === "f"
      ? q.answer.every((v, i) =>
          v.some((x) => normalized(x, q) === normalized(it.answer[i], q)),
        )
      : q.answer === it.answer);
  return ok ? "正确" : "错误";
}
export function summary(rows) {
  const n = (s) => rows.filter((x) => x.status === s).length,
    points = (r) => r.reduce((a, b) => a + b.score, 0);
  return {
    right: n("正确"),
    wrong: n("错误"),
    blank: rows.filter((x) => !filled(x.answer)).length,
    skip: n("争议"),
    score: points(rows.filter((x) => x.status === "正确")),
    max: points(rows.filter((x) => x.status !== "争议")),
  };
}
export function history(rows, meta = {}) {
  let h = {
    right: 0,
    wrong: 0,
    streak: 0,
    first: 0,
    last: 0,
    miss: 0,
    answer: null,
    master: false,
    pending: false,
  };
  for (let r of rows) {
    if (r.status === "正确") {
      h.right++;
      h.streak++;
    }
    if (r.status === "错误") {
      h.wrong++;
      h.streak = 0;
      h.first ||= r.time;
      h.last = r.time;
      h.answer = r.answer;
    }
    if (!filled(r.answer)) h.miss = r.time;
  }
  h.master =
    (h.streak >= 3 &&
      (meta.review || 0) <=
        (rows.filter((r) => r.status === "正确").at(-1)?.time || 0)) ||
    meta.master > h.last;
  h.pending =
    !h.master && Math.max(h.last, meta.review || 0) > (meta.removed || 0);
  return h;
}
export function finish(db, now) {
  const a = db.active;
  if (!a || db.logs.some((l) => l.uid === a.uid)) return;
  db.logs.unshift({ ...a, end: Math.min(now, a.deadline || now) });
  db.active = null;
}
export function expire(db, now) {
  if (db.active?.deadline && now >= db.active.deadline) {
    finish(db, now);
    return true;
  }
  return false;
}
const str = (s) =>
  typeof s === "string" && s.trim().length > 0 && s.length < 30000;
const obj = (o) => o && typeof o === "object" && !Array.isArray(o);
const validKey = (s) =>
  str(s) && /^[\w-]{1,80}$/.test(s) && !(s in Object.prototype);
const positive = (n) => Number.isInteger(n) && n > 0 && n <= 10000;
function check(v) {
  if (!v) throw Error("数据版本、字段或题目引用无效");
}
export function validateBank(b) {
  check(
    b.version === 1 &&
      str(b.name) &&
      Array.isArray(b.questions) &&
      positive(b.questions.length),
  );
  let ids = new Set(),
    places = new Set();
  for (const q of b.questions) {
    check(
      validKey(q.id) &&
        !ids.has(q.id) &&
        keys.includes(q.type) &&
        str(q.question) &&
        str(q.explanation) &&
        typeof q.code === "string" &&
        Array.isArray(q.tags) &&
        q.tags.length &&
        q.tags.every(str) &&
        obj(q.options) &&
        Array.isArray(q.sources) &&
        q.sources.length,
    );
    ids.add(q.id);
    check(new Set(q.sources.map((s) => s.paper)).size === q.sources.length);
    for (const s of q.sources) {
      check(
        !["id", "options", "answer", "sources", "type"].some((k) =>
          Object.hasOwn(s, k),
        ),
      );
      let place = JSON.stringify([s.paper, q.type, s.number]);
      check(
        str(s.paper) &&
          positive(s.number) &&
          positive(s.score) &&
          !places.has(place),
      );
      places.add(place);
      for (const k of ["question", "code", "originalExplanation", "reference"])
        check(s[k] == null || typeof s[k] === "string");
    }
    check(
      [q.issue, q.difficulty].every(
        (x) => x == null || typeof x === "string",
      ) &&
        (!q.why || (obj(q.why) && Object.values(q.why).every(str))),
    );
    let ids2 = Object.keys(q.options);
    if (q.type === "s")
      check(
        ids2.length >= 2 &&
          ids2.length <= 4 &&
          ids2.every((k) => validKey(k) && str(q.options[k])) &&
          ids2.includes(q.answer),
      );
    else if (q.type === "j") check(typeof q.answer === "boolean");
    else
      check(
        Array.isArray(q.answer) &&
          q.answer.length &&
          q.answer.every((a) => Array.isArray(a) && a.length && a.every(str)) &&
          [undefined, "trim", "tokens", "exact", "number"].includes(q.mode),
      );
  }
  return b;
}
export function restore(db) {
  check(
    db.version === 1 &&
      Array.isArray(db.logs) &&
      obj(db.meta) &&
      ["浅色", "深色", "跟随系统"].includes(db.theme),
  );
  let map = new Map(validateBank(db.bank).questions.map((q) => [q.id, q])),
    seen = new Set();
  for (let [id, m] of Object.entries(db.meta)) {
    check(
      map.has(id) &&
        obj(m) &&
        (!m.note || typeof m.note === "string") &&
        ["removed", "master", "review"].every(
          (k) => m[k] == null || Number.isFinite(m[k]),
        ),
    );
  }
  for (let l of [...db.logs, ...(db.active ? [db.active] : [])]) {
    check(
      str(l.uid) &&
        !seen.has(l.uid) &&
        str(l.name) &&
        Number.isFinite(l.start) &&
        Number.isFinite(l.deadline) &&
        (l === db.active || Number.isFinite(l.end)) &&
        Array.isArray(l.items) &&
        l.items.length &&
        Number.isInteger(l.i) &&
        l.items[l.i] &&
        (!l.paper || str(l.paper)),
    );
    check(
      l.poolIds == null ||
        (Array.isArray(l.poolIds) && l.poolIds.every((id) => map.has(id))),
    );
    seen.add(l.uid);
    let used = new Set();
    for (let it of l.items) {
      let q = map.get(it.id);
      check(
        q &&
          !used.has(it.id) &&
          positive(it.score) &&
          Array.isArray(it.order) &&
          JSON.stringify([...it.order].sort()) ===
            JSON.stringify(Object.keys(q.options).sort()) &&
          (it.override == null || typeof it.override === "boolean"),
      );
      used.add(it.id);
      check(
        q.type === "f"
          ? Array.isArray(it.answer) &&
              it.answer.length === q.answer.length &&
              it.answer.every((s) => typeof s === "string")
          : it.answer == null ||
              (q.type === "j"
                ? typeof it.answer === "boolean"
                : it.order.includes(it.answer)),
      );
    }
  }
  return db;
}

export function isSample(q) {
  return /^demo(?:[0-9]|1[01])$/.test(q.id) && q.sources[0].paper === "示例卷";
}

// Extend old installations in place so historical answers keep their original IDs.
export function upgradeBank(saved, bank) {
  const db = restore(saved);
  const existing = new Map(db.bank.questions.map((q) => [q.id, q]));
  const builtIn = new Set(bank.questions.map((q) => q.id));
  const extra = db.bank.questions.filter((q) => !builtIn.has(q.id));
  const questions = bank.questions.map((q) => existing.get(q.id) || q);
  const name = extra.every(isSample) ? bank.name : db.bank.name;
  return restore({
    ...db,
    bank: { ...bank, name, questions: [...questions, ...extra] },
  });
}
