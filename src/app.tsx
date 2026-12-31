import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  CodeXml,
  BookOpen,
  LayoutDashboard,
  Shuffle,
  Target,
  Timer,
  Files,
  BookOpenCheck,
  Star,
  ChartNoAxesCombined,
  Database,
  Settings,
  ChevronRight,
  ArrowRight,
  Sun,
  Moon,
  CalendarDays,
  Menu,
  CheckCircle2,
  Layers,
  Clock3,
  Flag,
  Copy,
  NotebookPen,
  Activity,
  History,
  ArrowUpRight,
} from "lucide-react";
import { ProgramReader, RescueGuide } from "./StudyPages";
import { programs, readingState } from "./study";
import Prism from "prismjs";
import "prismjs/components/prism-c";
import {
  types,
  keys,
  draw,
  exam,
  paper,
  shuffle,
  item,
  filled,
  grade,
  summary,
  history,
  finish,
  expire,
  validateBank,
  isSample,
  upgradeBank,
  restore,
} from "./core";
declare const BANK: any;
declare const PERSONAL: boolean;
declare const DOCUMENTS: string[];
const names = [
  "学习概览",
  "随机练习",
  "专项练习",
  "模拟考试",
  "原卷练习",
  "错题本",
  "我的收藏",
  "学习统计",
  "题库管理",
  "设置",
  "答题",
  "练习报告",
  "编程题",
  "期末救急指南",
];
const icons = [
  LayoutDashboard,
  Shuffle,
  Target,
  Timer,
  Files,
  BookOpenCheck,
  Star,
  ChartNoAxesCombined,
  Database,
  Settings,
];
const navigation = [0, 1, 2, 3, 4, 12, 13, 5, 6, 7, 8, 9];
const fresh = (bank = BANK) => ({
  version: 1,
  bank,
  meta: {},
  logs: [],
  active: null,
  theme: "浅色",
  lines: true,
  reading: readingState(),
});
const storage = "ces-v1-" + (PERSONAL ? "personal" : "public");
let db: any,
  storageOK = true;
try {
  const saved = localStorage.getItem(storage);
  db = saved ? upgradeBank(JSON.parse(saved), BANK) : fresh();
} catch {
  storageOK = false;
  db = fresh();
}
function save() {
  if (!storageOK) return;
  try {
    localStorage.setItem(storage, JSON.stringify(db));
  } catch {
    storageOK = false;
    alert("浏览器存储空间不足，请导出备份。");
  }
}
db.reading = readingState(db.reading);
let page = db.active ? 10 : db.reading.page,
  report = db.logs[0],
  preset: any = "",
  serial = 0,
  update = () => {},
  menu = false;
const pct = (n, d) => (d ? Math.round((100 * n) / d) + "%" : "0%");
const date = (t) =>
  new Date(t).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
const duration = (t) =>
  [Math.floor(t / 60000), Math.floor(t / 1000) % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
const uniq = (a) => [...new Set<string>(a)];
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
let qs: any[],
  tags: string[],
  papers: string[],
  byId: any,
  h: any,
  all: any[],
  wrong: any[],
  pending: any[],
  stars: any[],
  stats: any[];
const meta = (q) => (db.meta[q.id] ??= {});
function rows(l) {
  return l.items.map((it) => {
    let base = byId[it.id],
      s = base.sources.find((x) => x.paper === l.paper) || base.sources[0];
    let q = {
      ...base,
      question: s.question ?? base.question,
      code: s.code ?? base.code,
      source: s,
    };
    return { ...it, it, q, time: l.end || l.start, status: grade(q, it) };
  });
}
function aggregate(a) {
  let s = summary(a);
  return { ...s, n: s.right + s.wrong, rate: pct(s.right, s.right + s.wrong) };
}
function refresh() {
  byId = Object.fromEntries(db.bank.questions.map((q) => [q.id, q]));
  qs = db.bank.questions.filter((q) => db.showSamples || !isSample(q));
  tags = uniq(qs.flatMap((q) => q.tags));
  papers = uniq(qs.flatMap((q) => q.sources.map((s) => s.paper))).sort((a, b) =>
    a.localeCompare(b, "zh", { numeric: true }),
  );
  if (papers.includes("模拟一"))
    papers.sort(
      (a, b) => "一二三".indexOf(a.slice(-1)) - "一二三".indexOf(b.slice(-1)),
    );
  all = db.logs.slice().reverse().flatMap(rows);
  const group = new Map();
  for (const r of all) {
    if (!group.has(r.id)) group.set(r.id, []);
    group.get(r.id).push(r);
  }
  h = Object.fromEntries(
    db.bank.questions.map((q) => [
      q.id,
      history(group.get(q.id) || [], meta(q)),
    ]),
  );
  wrong = qs.filter(
    (q) => Math.max(h[q.id].last, meta(q).review || 0) > (meta(q).removed || 0),
  );
  pending = wrong.filter((q) => h[q.id].pending);
  stars = qs.filter((q) => meta(q).star);
  stats = tags.map((tag) => {
    let a = qs.filter((q) => q.tags.includes(tag));
    return {
      tag,
      ...aggregate(all.filter((r) => r.q.tags.includes(tag))),
      total: a.length,
      done: a.filter(done).length,
      master: a.filter((q) => h[q.id].master).length,
    };
  });
}
function done(q) {
  return h[q.id].right + h[q.id].wrong > 0;
}
function redraw() {
  save();
  update();
}
function go(n, p: any = "") {
  if (db.active && !db.active.instant && [5, 6, 7, 8, 11, 12, 13].includes(n)) {
    alert("统一交卷期间暂时隐藏记录和解析，请先完成交卷。");
    return;
  }
  page = n;
  db.reading.page = [12, 13].includes(n) ? n : 0;
  menu = false;
  preset = p;
  serial++;
  scrollTo(0, 0);
  redraw();
}
function start(
  a,
  name,
  instant = true,
  min = 0,
  mix = false,
  source = "",
  scores = null,
  poolIds = null,
  random = false,
) {
  if (!a.length) return alert("没有符合条件的题目");
  if (db.active && !confirm("开始新的练习将替换未交卷进度，确定继续？")) return;
  const start = Date.now();
  db.active = {
    uid: crypto.randomUUID?.() || String(start) + Math.random(),
    start,
    name,
    instant,
    mix,
    poolIds,
    random,
    deadline: min ? start + min * 60000 : 0,
    paper: source,
    i: 0,
    items: a.map((q) =>
      item(
        q,
        mix,
        scores ? scores[keys.indexOf(q.type)] : q.score || q.sources[0].score,
      ),
    ),
  };
  go(10);
}
function submit(auto = false) {
  if (!db.active) return;
  if (
    !auto &&
    !confirm(
      "还有 " +
        db.active.items.filter((x) => !filled(x.answer)).length +
        " 题未作答，确认交卷？",
    )
  )
    return;
  finish(db, Date.now());
  report = db.logs[0];
  go(11);
}
const button = (label, fn, cls = "", disabled = false) => (
  <button className={cls} onClick={fn} disabled={disabled}>
    {label}
  </button>
);
function empty(text) {
  return (
    <div className="empty">
      <Layers />
      {text}
    </div>
  );
}
function progress(n, d) {
  return (
    <div className="track">
      <i style={{ width: pct(n, d) }} />
    </div>
  );
}
function Overview() {
  const s = aggregate(all),
    count = qs.filter(done).length,
    today = all.filter(
      (r) =>
        new Date(r.time).toDateString() === new Date().toDateString() &&
        filled(r.answer) &&
        r.status !== "争议",
    ).length;
  const metrics: any[] = [
    [Layers, "题库总量", qs.length, "已练习 " + count + " 题"],
    [CheckCircle2, "累计答题", s.n, "今日 +" + today + " 题"],
    [Target, "总体正确率", s.rate, "答对 " + s.right + " 题"],
    [
      BookOpenCheck,
      "待复习错题",
      pending.length,
      "已掌握 " + qs.filter((q) => h[q.id].master).length + " 题",
    ],
  ];
  return (
    <section className="metrics">
      {metrics.map(([Icon, title, value, hint], i) => (
        <article key={title}>
          <div className="row">
            <span className={"icon c" + i}>
              <Icon />
            </span>
            {title}
          </div>
          <strong>{value}</strong>
          {i !== 2 && " 题"}
          <small>{hint}</small>
        </article>
      ))}
    </section>
  );
}
function Recent({ logs = db.logs }) {
  return (
    <>
      {logs.length
        ? logs.map((l) => {
            let s = aggregate(rows(l));
            return (
              <button
                key={l.uid}
                className="list"
                onClick={() => {
                  report = l;
                  go(11);
                }}
              >
                <span>
                  {l.name}
                  <small>
                    {date(l.end)} · {l.items.length} 题 ·{" "}
                    {duration(l.end - l.start)}
                  </small>
                </span>
                <b>
                  {s.score}/{s.max} 分 · {s.rate}
                </b>
                <ChevronRight />
              </button>
            );
          })
        : empty("完成一次练习后，这里会显示答题记录")}
    </>
  );
}
function Home() {
  const [count, set] = useState(10),
    weak = stats
      .filter((x) => x.n >= 3 && x.wrong)
      .sort((a, b) => a.right / a.n - b.right / b.n)
      .slice(0, 5),
    covered = qs.filter(done).length;
  return (
    <>
      <Overview />
      <article className="coverage">
        <b>客观题进度</b>
        {progress(covered, qs.length)}
        <b className="blue">{pct(covered, qs.length)}</b>
        <span>
          {covered} / {qs.length} 题
        </span>
      </article>
      {db.active && (
        <article className="between">
          {db.active.name} · 第 {db.active.i + 1} 题
          {button("继续上次练习", () => go(10), "primary")}
        </article>
      )}
      <div className="duo">
        <article className="quick">
          <div className="art">
            <div />
            <div />
            <div>
              <b>&lt;/&gt;</b>
              <i />
              <i />
              <i />
            </div>
          </div>
          <h2>
            <Shuffle />
            随机练习
          </h2>
          <p>从全部题型中随机抽取，逐题查看解析</p>
          <div className="row">
            {[5, 10, 20, 30].map((n) => (
              <button
                key={n}
                className={count === n ? "on" : ""}
                onClick={() => set(n)}
              >
                {n} 题
              </button>
            ))}
          </div>
          <div className="row">
            {button(
              <>
                开始练习 <ArrowRight />
              </>,
              () => {
                let a = draw(
                  qs.filter((q) => !q.issue),
                  count,
                );
                if (
                  a.length === count ||
                  confirm("仅有 " + a.length + " 题可计分，按实际数量开始？")
                )
                  start(
                    a,
                    names[1],
                    true,
                    0,
                    false,
                    "",
                    null,
                    qs.filter((q) => !q.issue).map((q) => q.id),
                  );
              },
              "white",
            )}
            {button("自定义练习", () => go(1), "ghost")}
          </div>
        </article>
        <article className="shortcuts">
          {["按知识点集中突破", "限时作答，统一交卷", "按原始顺序还原试卷"].map(
            (desc, i) => {
              let Icon = icons[i + 2];
              return (
                <button key={desc} className="list" onClick={() => go(i + 2)}>
                  <span className={"icon c" + [2, 1, 0][i]}>
                    <Icon />
                  </span>
                  <span>
                    {names[i + 2]}
                    <small>{desc}</small>
                  </span>
                  <ChevronRight />
                </button>
              );
            },
          )}
        </article>
      </div>
      <div className="entry-row">
        <button onClick={() => go(12)}>
          <span className="icon c0">
            <CodeXml />
          </span>
          <span>
            编程题
            <small>
              已查看 {db.reading.seen.length} / {programs.length} 道 · 只读复习
            </small>
          </span>
          <ChevronRight />
        </button>
        <button onClick={() => go(13)}>
          <span className="icon c1">
            <BookOpen />
          </span>
          <span>
            期末救急指南
            <small>已复习 {db.reading.checked.length} / 6 个主题</small>
          </span>
          <ChevronRight />
        </button>
      </div>
      <div className="duo">
        <article>
          <div className="between">
            <h3>
              <History />
              最近记录
            </h3>
            {button("查看全部", () => go(7), "link")}
          </div>
          <Recent logs={db.logs.slice(0, 4)} />
        </article>
        <article>
          <div className="between">
            <h3>
              <Activity />
              薄弱知识点
            </h3>
            {button(
              "复习错题",
              () => (pending.length ? start(pending, "错题重练") : go(5)),
              "link",
            )}
          </div>
          {weak.length
            ? weak.map((w) => (
                <button
                  className="list"
                  key={w.tag}
                  onClick={() => go(2, w.tag)}
                >
                  {w.tag}
                  <small>
                    {w.n} 次 · 错 {w.wrong} 次
                  </small>
                  {w.rate}
                  <ChevronRight />
                </button>
              ))
            : empty("每个知识点作答至少 3 次后分析错项")}
        </article>
      </div>
    </>
  );
}
function select(value, set, options, first = "不限") {
  return (
    <select value={value} onChange={(e) => set(e.target.value)}>
      {first && <option value="">{first}</option>}
      {options.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
function toggle(label, value, set) {
  return (
    <label>
      <input
        type="checkbox"
        checked={!!value}
        onChange={(e) => set(e.target.checked)}
      />
      {label}
    </label>
  );
}
function num(v, set, min = 0, max = 999) {
  return (
    <input
      type="number"
      min={min}
      max={max}
      value={v || ""}
      placeholder="0"
      onChange={(e) =>
        set(Math.min(max, Math.max(min, Math.floor(+e.target.value))))
      }
    />
  );
}
function Setup() {
  const test = page === 3;
  const [ts, T] = useState(keys),
    [picked, P] = useState<string[]>(
      Array.isArray(preset) ? preset : preset ? [preset] : [],
    ),
    [src, S] = useState(""),
    [range, R] = useState(""),
    [count, C] = useState(10),
    [first, F] = useState(false),
    [bad, B] = useState(false),
    [mix, M] = useState(false),
    [random, D] = useState(false),
    [instant, I] = useState(true),
    [mins, L] = useState(45),
    [counts, N] = useState([8, 18, 16]),
    [scores, V] = useState([2, 1, 2]);
  const flip = (arr, x) =>
    arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x];
  const pool = qs.filter(
    (q) =>
      !q.issue &&
      ts.includes(q.type) &&
      (!src || q.sources.some((s) => s.paper === src)) &&
      (!picked.length || picked.some((t) => q.tags.includes(t))) &&
      (!range ||
        (range === "未做过"
          ? !done(q)
          : range === "历史错题"
            ? h[q.id].wrong
            : meta(q).star)),
  );
  const available = keys.map((t) => pool.filter((q) => q.type === t).length),
    actual = counts.map((n, i) => Math.min(n, available[i])),
    total = test ? sum(actual, (x) => x) : Math.min(count, pool.length);
  function launch() {
    const rank = (q) =>
      (first && !done(q) ? 1e8 : 0) + (bad ? h[q.id].wrong : 0);
    let a = test ? exam(pool, counts, rank) : draw(pool, count, rank);
    start(
      random ? shuffle(a) : a,
      names[page],
      !test && instant,
      test ? mins : 0,
      mix,
      src,
      test ? scores : null,
      pool.map((q) => q.id),
      random,
    );
  }
  return (
    <>
      <article>
        <h3>{test ? "组卷规则" : "抽题范围"}</h3>
        <div className="row">
          试卷来源 {select(src, S, papers, "全部题库")}{" "}
          {!test &&
            select(range, R, ["未做过", "历史错题", "收藏题目"], "全部记录")}
        </div>
        {test ? (
          <>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>题型</th>
                    <th>可用</th>
                    <th>题数</th>
                    <th>每题分值</th>
                    <th>小计</th>
                  </tr>
                </thead>
                <tbody>
                  {keys.map((t, i) => (
                    <tr key={t}>
                      <td>{types[t]}</td>
                      <td>{available[i]}</td>
                      <td>
                        {num(counts[i], (v) =>
                          N(counts.map((x, j) => (i === j ? v : x))),
                        )}
                      </td>
                      <td>
                        {num(
                          scores[i],
                          (v) => V(scores.map((x, j) => (i === j ? v : x))),
                          1,
                        )}
                      </td>
                      <td>{actual[i] * scores[i]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="row">
              考试时长 {num(mins, L)} 分钟，0 为不限时{" "}
              {toggle("混排题型", random, D)}
            </div>
          </>
        ) : (
          <>
            <div className="row">
              {toggle("全部题型", ts.length === 3, (x) => T(x ? keys : []))}
              {keys.map((t) => (
                <span key={t}>
                  {toggle(types[t], ts.includes(t), () => T(flip(ts, t)))}
                </span>
              ))}
            </div>
            <div className="row">
              {[5, 10, 20, 30, 50, Infinity].map((x) => (
                <button
                  key={x}
                  className={count === x ? "active" : ""}
                  onClick={() => C(x)}
                >
                  {isFinite(x) ? x + " 题" : "全部"}
                </button>
              ))}{" "}
              自定义 {num(isFinite(count) ? count : 0, C, 0, 10000)}
            </div>
            <div className="row">
              {["即时反馈", "统一交卷"].map((x, i) => (
                <button
                  key={x}
                  className={instant === !i ? "active" : ""}
                  onClick={() => I(!i)}
                >
                  {x}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="row">
          {toggle("优先未做", first, F)}
          {!test && toggle("优先高频错题", bad, B)}
          {toggle("打乱选项", mix, M)}
        </div>
      </article>
      {!test && (
        <article>
          <details open={page === 2}>
            <summary>选择知识点 · {picked.length || "全部"}</summary>
            <div className="topics">
              {stats.map((s) => (
                <button
                  key={s.tag}
                  className={picked.includes(s.tag) ? "active" : ""}
                  onClick={() => P(flip(picked, s.tag))}
                >
                  {s.tag} · {s.total} 题
                  <small>
                    已做 {s.done} · 正确率 {s.rate} · 错 {s.wrong} 次
                  </small>
                  <small>
                    掌握 {s.master} / {s.total}
                  </small>
                  {progress(s.master, s.total)}
                </button>
              ))}
            </div>
          </details>
        </article>
      )}
      <article className="between bottom">
        <span>
          {total < (test ? sum(counts, (x) => x) : count) && isFinite(count)
            ? "可用题不足，按实际数量组卷 · "
            : ""}
          共 {total} 题 {test && " / "}
          {test && <>{actual.reduce((s, n, i) => s + n * scores[i], 0)} 分</>}
          <small>自动组卷排除争议题</small>
        </span>
        {button(test ? "开始考试" : "开始练习", launch, "primary", !total)}
      </article>
    </>
  );
}
function Papers() {
  const [min, L] = useState(45);
  return (
    <>
      <article className="row">
        计时考试 {num(min, L, 1)} 分钟 · 争议题保留原分值，默认从满分中扣除
      </article>
      {papers.map((p) => {
        let a = paper(qs, p);
        return (
          <article key={p}>
            <h3>
              <Files />
              {p} · {a.length} 题 / {sum(a, (q) => q.score)} 分
            </h3>
            <p>
              {keys.map(
                (t) =>
                  types[t] +
                  " " +
                  a.filter((q) => q.type === t).length +
                  " 题　",
              )}{" "}
              · 争议 {a.filter((q) => q.issue).length} 题
            </p>
            <div className="row">
              {button(
                "原卷练习",
                () => start(a, p, true, 0, false, p),
                "primary",
              )}
              {button("计时考试", () =>
                start(a, p + " · 考试", false, min, false, p),
              )}
            </div>
          </article>
        );
      })}
      <article>
        <h3>
          <Files />
          原始试卷与参考解析
        </h3>
        <p>PDF 包含完整试卷及答案。建议交卷后再查阅。</p>
        {db.active && !db.active.instant ? (
          <small>交卷后可查看 PDF</small>
        ) : (
          <div className="row">
            {DOCUMENTS.map((file, i) => (
              <a
                className="btn blue"
                key={file}
                href={"./" + file}
                target="_blank"
                rel="noopener noreferrer"
              >
                模拟{"一二三"[i]} · PDF <ArrowUpRight />
              </a>
            ))}
          </div>
        )}
      </article>
    </>
  );
}
function Code({ code }) {
  const [copied, C] = useState(false);
  if (!code) return null;
  return (
    <div className="code">
      <div className="between">
        C
        {button(
          <>
            <Copy />
            {copied ? "已复制" : "复制代码"}
          </>,
          async () => {
            try {
              await navigator.clipboard.writeText(code);
              C(true);
              setTimeout(() => C(false), 1600);
            } catch {
              prompt("请复制代码", code);
            }
          },
          "ghost",
        )}
      </div>
      <pre>
        {code.split("\n").map((line, i) => (
          <div key={i}>
            {db.lines && <em>{i + 1}</em>}
            <code
              dangerouslySetInnerHTML={{
                __html: Prism.highlight(line, Prism.languages.c, "c"),
              }}
            />
          </div>
        ))}
      </pre>
    </div>
  );
}
const choices = (r) => (r.q.type === "j" ? [true, false] : r.order);
function answer(q, a) {
  return !filled(a)
    ? "未作答"
    : q.type === "j"
      ? a
        ? "正确"
        : "错误"
      : q.type === "s"
        ? q.options[a]
        : a.join("  /  ");
}
function star(q) {
  return button(
    <>
      <Star fill={meta(q).star ? "currentColor" : "none"} />
      {meta(q).star ? "已收藏" : "收藏"}
    </>,
    () => {
      meta(q).star = !meta(q).star;
      redraw();
    },
    meta(q).star ? "amber" : "",
  );
}
function Question({ r, review = true, change = null, correct = false }: any) {
  const { q, it, status } = r,
    m = meta(q);
  const right =
    q.type === "f"
      ? q.answer.map((v) => v.join(" 或 ")).join("  /  ")
      : answer(q, q.answer);
  return (
    <>
      <div className="row dim">
        <span className="badge">{types[q.type]}</span>
        {r.score} 分 · {q.source.paper} 第 {q.source.number} 题{" "}
        {q.issue && " · 争议题"}
        {review &&
          " · " + q.tags.join(" / ") + " · " + (q.difficulty || "未分级")}
      </div>
      <h4>{q.question}</h4>
      <Code code={q.code} />
      {q.type === "f"
        ? !review &&
          r.answer.map((x, i) => (
            <input
              className="fill"
              key={i}
              placeholder={"第 " + (i + 1) + " 空"}
              value={x}
              onChange={(e) =>
                change(r.answer.map((y, j) => (j === i ? e.target.value : y)))
              }
            />
          ))
        : choices(r).map((v, i) => (
            <button
              key={i}
              disabled={review}
              className={
                "option " +
                (review && v === q.answer
                  ? "good"
                  : v === r.answer
                    ? review
                      ? "bad"
                      : "active"
                    : "")
              }
              onClick={() => change(v)}
            >
              <b>{"ABCD"[i]}</b>
              {answer(q, v)}
            </button>
          ))}
      {review && (
        <>
          <div className="analysis">
            <b className={status === "错误" ? "red" : "blue"}>
              {status} {it.override != null && " · 已手动更正"}
            </b>
            <p>我的答案　{answer(q, r.answer)}</p>
            {status === "错误" && q.why?.[r.answer] && (
              <p className="red">易错点　{q.why[r.answer]}</p>
            )}
            <b className="green">
              {q.issue ? "原卷参考" : "正确答案"}　{right}
            </b>
            {q.issue && <p className="amber">核对说明　{q.issue}</p>}
            <p>{q.explanation}</p>
            {q.source.originalExplanation && (
              <details>
                <summary>查看原卷解析（原选项顺序）</summary>
                {Object.entries(q.options).map(([k, v]) => (
                  <div key={k}>
                    {k}. {String(v)}
                  </div>
                ))}
                <p>{q.source.originalExplanation}</p>
              </details>
            )}
          </div>
          <div className="row">
            {star(q)}
            {button("重练本题", () => start([q], "单题练习"))}
            {correct &&
              (q.type === "f" || q.issue) &&
              filled(it.answer) &&
              button(status === "正确" ? "改判为错" : "改判为对", () => {
                if (confirm("确认更改本题成绩和学习记录？")) {
                  it.override = status !== "正确";
                  redraw();
                }
              })}
            {status === "未作答" &&
              button(
                h[q.id].pending ? "已加入待复习" : "加入待复习",
                () => {
                  m.review = Date.now();
                  m.master = 0;
                  redraw();
                },
                "",
                h[q.id].pending,
              )}
          </div>
          <details>
            <summary>
              <NotebookPen /> 个人笔记 {m.note ? "· 已保存" : ""}
            </summary>
            <textarea
              placeholder="记录思路，自动保存在本机"
              value={m.note || ""}
              onChange={(e) => {
                m.note = e.target.value;
                redraw();
              }}
            />
            {button("删除笔记", () => {
              if (confirm("删除本题笔记？")) {
                m.note = "";
                redraw();
              }
            })}
          </details>
        </>
      )}
    </>
  );
}
function Clock({ a }) {
  let [now, T] = useState(Date.now());
  useEffect(() => {
    let id = setInterval(() => T(Date.now()), 500);
    return () => clearInterval(id);
  }, []);
  return (
    <b className="blue">
      <Clock3 />{" "}
      {a.deadline
        ? "剩余 " + duration(Math.max(0, a.deadline - now))
        : "用时 " + duration(now - a.start)}
    </b>
  );
}
function Run() {
  const a = db.active,
    r = rows(a)[a.i],
    it = r.it,
    q = r.q,
    n = a.items.length,
    done = a.items.filter((x) => filled(x.answer)).length,
    locked = a.instant && it.locked;
  const set = (v) => {
    if (locked || expireNow()) return;
    it.answer = v;
    redraw();
  };
  const move = (i) => {
    if (i >= 0 && i < n) {
      a.i = i;
      redraw();
      scrollTo(0, 0);
    }
  };
  const enter = () => {
    if (!filled(it.answer)) return;
    if (a.instant && !locked) {
      it.locked = true;
      redraw();
    } else move(a.i + 1);
  };
  const flag = () => {
    it.flag = !it.flag;
    redraw();
  };
  useEffect(() => {
    function key(e) {
      if (
        e.target.matches("input,textarea,select") ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.repeat ||
        menu
      )
        return;
      const k = e.key.toUpperCase(),
        i = "ABCD1234".indexOf(k) % 4;
      if (i >= 0 && q.type !== "f" && choices(r).length > i) set(choices(r)[i]);
      else if (k === "ARROWLEFT") move(a.i - 1);
      else if (k === "ARROWRIGHT") move(a.i + 1);
      else if (k === "ENTER") enter();
      else if (k === "F") {
        meta(q).star = !meta(q).star;
        redraw();
      } else if (k === "M") flag();
      else return;
      e.preventDefault();
    }
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });
  return (
    <div className="run">
      <article key={a.i}>
        <div className="between">
          <h3>
            第 {a.i + 1} / {n} 题
          </h3>
          <Clock a={a} />
        </div>
        <Question r={r} review={locked} change={set} />
        <div className="row">
          {!locked && star(q)}
          {button(
            <>
              <Flag />
              {it.flag ? "取消存疑" : "标记存疑"}
            </>,
            flag,
            it.flag ? "amber" : "",
          )}
        </div>
        <div className="row bottom">
          {button("上一题", () => move(a.i - 1), "", !a.i)}
          {a.instant &&
            !locked &&
            button("确认答案", enter, "primary", !filled(it.answer))}
          {a.i + 1 < n
            ? button(
                "下一题",
                () => move(a.i + 1),
                locked || !a.instant ? "primary" : "",
              )
            : button("提交试卷", () => submit(), "primary")}
        </div>
      </article>
      <article>
        <h3>答题卡</h3>
        <p>
          已答 {done}　未答 {n - done}　存疑{" "}
          {a.items.filter((x) => x.flag).length}
        </p>
        {progress(done, n)}
        <div className="grid">
          {a.items.map((x, i) => (
            <button
              key={i}
              className={
                (a.i === i ? "primary " : filled(x.answer) ? "active " : "") +
                (x.flag ? "marked" : "")
              }
              onClick={() => move(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {button("提交试卷", () => submit(), "primary wide")}
        <small>自动保存至当前浏览器</small>
      </article>
    </div>
  );
}
function Review({ r, index, open = true, correct = false }: any) {
  return (
    <article>
      <details open={open}>
        <summary>
          <span
            className={
              r.status === "错误"
                ? "red"
                : r.status === "正确"
                  ? "green"
                  : "dim"
            }
          >
            {r.status}
          </span>
          　{index}. {r.q.question.slice(0, 42)}
          {r.q.question.length > 42 ? "…" : ""}
        </summary>
        <Question r={r} correct={correct} />
      </details>
    </article>
  );
}
function again() {
  const {
    name,
    instant,
    mix,
    paper: source,
    start: began,
    deadline,
    poolIds,
    random,
  } = report;
  const mins = deadline ? (deadline - began) / 60000 : 0;
  const previous = rows(report);
  if (!poolIds)
    return start(
      source ? paper(qs, source) : previous.map((r) => r.q),
      name,
      instant,
      mins,
      mix,
      source,
    );
  const pool = poolIds.map((id) => byId[id]).filter((q) => q && !q.issue);
  if (name === names[3]) {
    const counts = keys.map(
      (k) => previous.filter((r) => r.q.type === k).length,
    );
    const scores = keys.map(
      (k) => previous.find((r) => r.q.type === k)?.score || 1,
    );
    let selection = exam(pool, counts);
    return start(
      random ? shuffle(selection) : selection,
      name,
      instant,
      mins,
      mix,
      source,
      scores,
      poolIds,
      random,
    );
  }
  start(
    draw(pool, previous.length),
    name,
    instant,
    mins,
    mix,
    source,
    null,
    poolIds,
  );
}
function Result() {
  let a = rows(report),
    s = aggregate(a),
    bad = a.filter((x) => x.status === "错误"),
    t = report.end - report.start;
  const [filter, F] = useState(bad.length ? "错误" : "全部"),
    [open, O] = useState(true),
    [rev, Bump] = useState(0);
  let weak = tags
    .map((tag) => ({
      tag,
      n: bad.filter((r) => r.q.tags.includes(tag)).length,
    }))
    .filter((x) => x.n)
    .sort((a, b) => b.n - a.n);
  return (
    <>
      <article>
        <div className="between">
          <h2>{report.name}</h2>
          {date(report.end)}
        </div>
        <strong className="blue">
          {s.score} / {s.max} 分
        </strong>
        　折算 {s.max ? Math.round((s.score / s.max) * 100) + " 分" : "—"} ·
        正确率 {s.rate}
        <p>
          正确 {s.right}　错误 {s.wrong}　未作答 {s.blank}　不计分 {s.skip}
          　用时 {duration(t)}　平均 {Math.round(t / a.length / 1000)} 秒 / 题
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {"题型 总数 正确 错误 未答 正确率 得分".split(" ").map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => {
                let z = a.filter((x) => x.q.type === k),
                  v = aggregate(z);
                return z.length ? (
                  <tr key={k}>
                    <td>{types[k]}</td>
                    <td>{z.length}</td>
                    <td>{v.right}</td>
                    <td>{v.wrong}</td>
                    <td>{v.blank}</td>
                    <td>{v.rate}</td>
                    <td>
                      {v.score}/{v.max}
                    </td>
                  </tr>
                ) : null;
              })}
            </tbody>
          </table>
        </div>
        <div className="row">
          {button(
            "重练全部错题",
            () =>
              start(
                bad.map((x) => x.q),
                "错题重练",
              ),
            "primary",
            !bad.length,
          )}
          {button("再来一套", again)}
          {button("返回首页", () => go(0))}
        </div>
        {weak.length > 0 && (
          <div className="row">
            建议专项复习{" "}
            {weak.slice(0, 4).map((x) => (
              <button key={x.tag} onClick={() => go(2, x.tag)}>
                {x.tag} · 错 {x.n} 题 <ArrowUpRight />
              </button>
            ))}
          </div>
        )}
      </article>
      <div className="row">
        {["全部", "错误", "未作答", "存疑", "正确", "争议"].map((x) => (
          <button
            className={x === filter ? "active" : ""}
            key={x}
            onClick={() => F(x)}
          >
            {x}
          </button>
        ))}
        {button("展开全部解析", () => {
          O(true);
          Bump(rev + 1);
        })}
        {button("收起全部解析", () => {
          O(false);
          Bump(rev + 1);
        })}
      </div>
      {filter === "错误" &&
        !bad.length &&
        empty("没有错题，可切换到全部查看解析")}
      {a.map(
        (r, i) =>
          (filter === "全部" ||
            (filter === "存疑"
              ? r.flag
              : filter === "未作答"
                ? !filled(r.answer)
                : filter === r.status)) && (
            <Review
              key={i + filter + open + rev}
              r={r}
              index={i + 1}
              open={open}
              correct
            />
          ),
      )}
    </>
  );
}
function Library() {
  let mistakes = page === 5;
  const [f, F] = useState(""),
    [tag, T] = useState(""),
    [type, Y] = useState(""),
    [sort, S] = useState("错误最多"),
    [search, Q] = useState("");
  let a = (
    mistakes
      ? f === "未作答"
        ? qs.filter((q) => h[q.id].miss)
        : wrong
      : f === "全部笔记"
        ? qs.filter((q) => meta(q).note)
        : stars
  ).filter((q) => {
    let x = h[q.id];
    return (
      (!tag || q.tags.includes(tag)) &&
      (!type || types[q.type] === type) &&
      (!search || (q.question + (meta(q).note || "")).includes(search)) &&
      (f === "尚未掌握"
        ? !x.master
        : f === "已掌握"
          ? x.master
          : f === "高频错题"
            ? x.wrong >= 2
            : f === "最近七天"
              ? Date.now() - x.last < 604800000
              : true)
    );
  });
  const weight = ({ right, wrong, first, last }) =>
    sort === "最近答错"
      ? -last
      : sort === "最早答错"
        ? first
        : sort === "正确率最低"
          ? right / (right + wrong || 1)
          : -wrong;
  a.sort((x, y) => weight(h[x.id]) - weight(h[y.id]));
  return (
    <>
      <article>
        <div className="row">
          {select(
            f,
            F,
            mistakes
              ? ["尚未掌握", "已掌握", "高频错题", "最近七天", "未作答"]
              : ["全部笔记"],
            mistakes ? "全部错题" : "全部收藏",
          )}
          {select(tag, T, tags, "全部知识点")}
          {select(type, Y, Object.values(types), "全部题型")}
          {mistakes &&
            select(
              sort,
              S,
              ["错误最多", "最近答错", "最早答错", "正确率最低"],
              "",
            )}
          <input
            placeholder="搜索题目或笔记"
            value={search}
            onChange={(e) => Q(e.target.value)}
          />
        </div>
        <div className="row">
          {mistakes &&
            button(
              "重练全部未掌握错题",
              () => start(pending, "错题重练"),
              "primary",
              !pending.length,
            )}
          {button(
            "练习筛选结果 · " + a.length,
            () => start(a, names[page]),
            "",
            !a.length,
          )}
        </div>
      </article>
      {!a.length &&
        empty(
          mistakes
            ? "暂无匹配题目，交卷后错题会自动收录"
            : "暂无匹配题目，可在答题时收藏",
        )}
      {a.map((q) => {
        let x = h[q.id],
          m = meta(q),
          r = rows({ items: [{ ...item(q), answer: x.answer }] })[0];
        return (
          <article key={q.id}>
            <h3>{q.question}</h3>
            <p>
              {q.tags.join(" / ")} · 正确 {x.right} · 错误 {x.wrong} · 连对{" "}
              {x.streak} {x.master && " · 已掌握"}
            </p>
            {!!x.last && (
              <small>
                首次答错 {date(x.first)} · 最近 {date(x.last)} · 上次错答{" "}
                {answer(q, x.answer)}
              </small>
            )}
            {m.note && <p>{m.note}</p>}
            <div className="row">
              {star(q)}
              {mistakes &&
                button(
                  x.master ? "已掌握" : "标记掌握",
                  () => {
                    m.master = Date.now();
                    redraw();
                  },
                  "",
                  x.master,
                )}
              {mistakes &&
                f !== "未作答" &&
                button("移出错题本", () => {
                  if (confirm("移出错题本并保留历史成绩？")) {
                    m.removed = Date.now();
                    redraw();
                  }
                })}
              {f === "未作答" &&
                button(
                  "加入待复习",
                  () => {
                    m.review = Date.now();
                    m.master = 0;
                    redraw();
                  },
                  "",
                  x.pending,
                )}
            </div>
            <details>
              <summary>查看解析与笔记</summary>
              <Question r={r} />
            </details>
          </article>
        );
      })}
    </>
  );
}
function Statistics() {
  const [days, D] = useState(7);
  const data = Array.from({ length: days }, (_, i) => {
    let d = new Date();
    d.setDate(d.getDate() + i - days + 1);
    return {
      day: d.getDate(),
      n: aggregate(
        all.filter((r) => new Date(r.time).toDateString() === d.toDateString()),
      ).n,
    };
  });
  return (
    <>
      <Overview />
      <article>
        <div className="between">
          <h3>答题趋势</h3>
          {button(days === 7 ? "近 30 天" : "近 7 天", () =>
            D(days === 7 ? 30 : 7),
          )}
        </div>
        <div className="chart">
          {data.map((x, i) => (
            <div key={i} title={x.day + " 日 · " + x.n + " 题"}>
              {x.n || ""}
              <i
                style={{
                  height:
                    (100 * x.n) / Math.max(1, ...data.map((x) => x.n)) + "px",
                }}
              />
              {days === 7 || i % 5 === 0 ? x.day : "　"}
            </div>
          ))}
        </div>
        <p>
          累计用时 {duration(sum(db.logs, (l) => l.end - l.start))} · 题库覆盖率{" "}
          {pct(qs.filter(done).length, qs.length)} · 错题掌握{" "}
          {wrong.filter((q) => h[q.id].master).length} / {wrong.length}
        </p>
        <small>
          统计已交卷且参与计分的作答。正确率按答对次数除以作答次数计算，覆盖率按做过的不同题目除以题库总量计算。用时包含交卷前的离开时间。
        </small>
      </article>
      <div className="duo">
        <article>
          <h3>知识点正确率</h3>
          {stats.map((x) => (
            <div className="bar" key={x.tag}>
              {x.tag}
              {progress(x.right, x.n)}
              {x.right}/{x.n} · {x.rate}
            </div>
          ))}
        </article>
        <div className="stack">
          <article>
            <h3>题型正确率</h3>
            {keys.map((k) => {
              let x = aggregate(all.filter((r) => r.q.type === k));
              return (
                <div className="bar" key={k}>
                  {types[k]}
                  {progress(x.right, x.n)}
                  {x.rate}
                </div>
              );
            })}
          </article>
          <article>
            <h3>高频错题</h3>
            {wrong
              .filter((q) => h[q.id].wrong >= 2)
              .sort((a, b) => h[b.id].wrong - h[a.id].wrong)
              .slice(0, 5)
              .map((q) => (
                <button
                  key={q.id}
                  className="list"
                  onClick={() => start([q], "错题重练")}
                >
                  {q.question.slice(0, 20)}…　{h[q.id].wrong} 次
                </button>
              ))}
            <small>显示答错至少两次的前五题</small>
          </article>
        </div>
      </div>
      <article>
        <h3>考试成绩</h3>
        <Recent logs={db.logs.filter((l) => !l.instant)} />
      </article>
      <article>
        <h3>全部记录</h3>
        <Recent />
      </article>
    </>
  );
}
function download(data, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function upload(file, bank) {
  if (!file) return;
  try {
    if (file.size > 10000000) throw Error("文件超过 10 MB");
    const data = JSON.parse(await file.text(), (k, v) => {
      if (["__proto__", "constructor", "prototype"].includes(k))
        throw Error("字段无效");
      return v;
    });
    let next;
    if (bank) {
      validateBank(data);
      let old = new Map(db.bank.questions.map((q) => [q.id, q]));
      for (let q of data.questions) {
        let prev: any = old.get(q.id);
        if (
          prev &&
          (q.type !== prev.type ||
            JSON.stringify(q.answer) !== JSON.stringify(prev.answer) ||
            JSON.stringify(q.options) !== JSON.stringify(prev.options))
        )
          throw Error("已有 ID 的答案或选项发生变化，请给改题分配新 ID");
      }
      const keep = db.bank.questions.filter(
        (q) => !data.questions.some((x) => x.id === q.id),
      );
      next = restore({
        ...db,

        bank: {
          ...data,
          questions: [...data.questions, ...keep],
        },
      });
    } else next = upgradeBank(data, BANK);
    if (
      !confirm(
        bank
          ? "导入 " +
              data.questions.length +
              " 题，同 ID 更新题目，保留已有记录。确定继续？"
          : "将覆盖当前题库、学习记录与进度，确认恢复？",
      )
    )
      return;
    localStorage.setItem(storage, JSON.stringify(next));
    storageOK = true;
    db = next;
    db.reading = readingState(db.reading);
    go(0);
  } catch (e) {
    alert("导入失败，请检查文件。" + e.message);
  }
}
function Manage() {
  return (
    <>
      <article>
        <h3>{db.bank.name}</h3>
        {db.bank.questions.some(isSample) && (
          <div className="row">
            {toggle(
              "同时显示旧版示例题（保留历史记录）",
              db.showSamples,
              (v) => {
                db.showSamples = v;
                redraw();
              },
            )}
          </div>
        )}
        <p>
          {qs.length} 道独立题目 · {papers.length} 套试卷 · {tags.length}{" "}
          个知识点 · 争议 {qs.filter((q) => q.issue).length} 题
        </p>
        <div className="row">
          {keys.map((k) => (
            <span className="badge" key={k}>
              {types[k]} {qs.filter((q) => q.type === k).length}
            </span>
          ))}
        </div>
        <div className="row">
          <label className="primary">
            导入题库 JSON
            <input
              hidden
              type="file"
              accept=".json"
              onChange={(e) => {
                upload(e.target.files[0], true);
                e.target.value = "";
              }}
            />
          </label>
          {button("导出当前题库", () =>
            download({ ...db.bank, questions: qs }, "question-bank"),
          )}
        </div>
        <small>
          内置三套模拟卷。导入个人题库仅在本机处理，原有记录会保留。
        </small>
      </article>
      <article>
        <h3>学习记录与错题本</h3>
        <p>
          完整备份包含题库、答案、笔记、错题记录、编程题与指南阅读进度和未交卷进度，请私下保存。恢复时会替换当前数据。
        </p>
        <div className="row">
          {button("导出完整备份", () => download(db, "ces-backup"), "primary")}
          <label className="btn">
            恢复备份
            <input
              type="file"
              hidden
              accept=".json"
              onChange={(e) => {
                upload(e.target.files[0], false);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </article>
      <article>
        <h3>浏览题库</h3>
        <p>
          原卷按教材场景解释旧式 C 语法与 ASCII
          字符编码。争议题默认不参与计分，可在交卷后手动确认。
        </p>
        {db.active && !db.active.instant
          ? "统一交卷后可查看题库解析。"
          : qs.map((q, i) => (
              <details key={q.id}>
                <summary>
                  {i + 1}. {q.issue && "【争议】"}
                  {q.question}
                </summary>
                <Question r={rows({ items: [item(q)] })[0]} />
              </details>
            ))}
      </article>
    </>
  );
}
function SettingsPage() {
  function clear(k) {
    if (!confirm("确认清空" + k + "？此操作无法撤销。")) return;
    if (k === "全部学习记录") db = fresh(db.bank);
    else if (k === "阅读进度") db.reading = readingState();
    else if (k === "未交卷进度") db.active = null;
    else
      for (let m of Object.values<any>(db.meta)) {
        if (k === "错题本") m.removed = Date.now();
        else delete m[k === "收藏" ? "star" : "note"];
      }
    redraw();
  }
  return (
    <>
      <article>
        <h3>显示偏好</h3>
        <div className="row">
          主题{" "}
          {select(
            db.theme,
            (x) => {
              db.theme = x;
              redraw();
            },
            ["浅色", "深色", "跟随系统"],
            "",
          )}
          {toggle("显示代码行号", db.lines, (x) => {
            db.lines = x;
            redraw();
          })}
        </div>
      </article>
      <article>
        <h3>答题快捷键</h3>
        <p>
          A–D 或 1–4 选择选项　← → 切换题目　Enter 确认当前答案　F 收藏　M
          存疑　Esc 关闭菜单
        </p>
        <small>
          输入答案或编辑笔记时快捷键暂停。连续三次独立答对后自动标记掌握，再次答错会重新进入复习列表。
        </small>
      </article>
      <article>
        <h3>本地存储</h3>
        <p>
          学习数据仅保存在这个浏览器中。清理浏览器数据或更换设备前，请先导出备份。
        </p>
        <div className="row">
          {[
            "收藏",
            "笔记",
            "错题本",
            "未交卷进度",
            "阅读进度",
            "全部学习记录",
          ].map((k) => (
            <button className="red" key={k} onClick={() => clear(k)}>
              清空{k}
            </button>
          ))}
        </div>
      </article>
    </>
  );
}
function expireNow() {
  if (expire(db, Date.now())) {
    report = db.logs[0];
    go(11);
    return true;
  }
  return false;
}
function openProgram(id) {
  db.reading.program = id;
  go(12);
}
function openGuide(id) {
  db.reading.section = id;
  go(13);
}
function Programming() {
  return (
    <ProgramReader
      state={db.reading}
      save={redraw}
      Code={Code}
      docs={DOCUMENTS}
      guide={openGuide}
    />
  );
}
function Guide() {
  return (
    <RescueGuide
      state={db.reading}
      save={redraw}
      Code={Code}
      openProgram={openProgram}
      drill={(tags) => go(2, tags)}
      questions={BANK.questions}
      history={h}
    />
  );
}
function App() {
  let [, render] = useState(0);
  update = () => render((x) => x + 1);
  refresh();
  const dark =
    db.theme === "深色" ||
    (db.theme === "跟随系统" &&
      matchMedia("(prefers-color-scheme:dark)").matches);
  document.documentElement.className = dark ? "dark" : "";
  useEffect(() => {
    let timer = setInterval(expireNow, 500);
    document.addEventListener("visibilitychange", expireNow);
    window.onstorage = (e) => {
      if (e.key === storage && e.newValue) {
        db = upgradeBank(JSON.parse(e.newValue), BANK);
        db.reading = readingState(db.reading);
        page = db.active ? 10 : db.reading.page;
        update();
      }
    };
    window.onkeydown = (e) => {
      if (e.key === "Escape") {
        menu = false;
        update();
      }
    };
    matchMedia("(prefers-color-scheme:dark)").onchange = () => update();
    return () => clearInterval(timer);
  }, []);
  const Page = [
    Home,
    Setup,
    Setup,
    Setup,
    Papers,
    Library,
    Library,
    Statistics,
    Manage,
    SettingsPage,
    Run,
    Result,
    Programming,
    Guide,
  ][page];
  return (
    <>
      {menu && (
        <div
          className="mask"
          onClick={() => {
            menu = false;
            update();
          }}
        />
      )}
      <aside className={menu ? "show" : ""}>
        <div className="logo">
          <b>
            C<span>.</span>
          </b>
          <div>
            大连理工大学
            <br />
            C语言机考题库
          </div>
        </div>
        <nav>
          {navigation.map((i) => {
            const Icon = i === 12 ? CodeXml : i === 13 ? BookOpen : icons[i];
            return (
              <React.Fragment key={i}>
                {[1, 13, 8].includes(i) && (
                  <small>
                    {{ 1: "练习与考试", 13: "复习与分析", 8: "管理" }[i]}
                  </small>
                )}
                <button
                  className={page === i ? "active" : ""}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {names[i]}
                  {i === 5 && <em>{pending.length}</em>}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
        <div className="local">
          <i /> {storageOK ? "本地存储已启用" : "临时会话，请及时备份"}
        </div>
      </aside>
      <main>
        <header>
          <div className="row">
            {button(
              <Menu />,
              () => {
                menu = true;
                update();
              },
              "mobile",
            )}
            <h1>{page === 10 ? db.active.name : names[page]}</h1>
          </div>
          <div className="row">
            {page !== 10 &&
              db.active &&
              button("继续答题", () => go(10), "primary")}
            <span className="date">
              <CalendarDays />{" "}
              {new Date().toLocaleDateString("zh-CN", {
                month: "long",
                day: "numeric",
                weekday: "long",
              })}
            </span>
            <button
              aria-label="切换主题"
              onClick={() => {
                db.theme = dark ? "浅色" : "深色";
                redraw();
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>
        {!storageOK && (
          <article className="red">
            无法读取或保存学习记录。当前为临时会话，请在关闭页面前导出备份。
          </article>
        )}
        <Page key={serial} />
      </main>
    </>
  );
}
if (expire(db, Date.now())) {
  report = db.logs[0];
  page = 11;
  save();
}
createRoot(document.getElementById("root")).render(<App />);
if (
  document.querySelector("link[rel=manifest]") &&
  location.protocol !== "file:" &&
  "serviceWorker" in navigator
)
  navigator.serviceWorker.register("./sw.js").catch(console.warn);
