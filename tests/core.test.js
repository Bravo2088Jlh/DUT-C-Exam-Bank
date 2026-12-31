import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  draw,
  exam,
  paper,
  item,
  filled,
  grade,
  summary,
  history,
  finish,
  expire,
  restore,
  validateBank,
  upgradeBank,
  isSample,
} from "../src/core.js";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const bank = read("demo.json"),
  qs = bank.questions;
const large = Array.from({ length: 10 }, (_, i) =>
  qs.map((q) => ({ ...q, id: q.id + "-" + i })),
).flat();
const [f, , multi, j, , , , s] = qs;
const fill = (q, ...answer) => grade(q, { answer });
const db = () => ({
  bank,
  meta: {},
  version: 1,
  theme: "浅色",
  logs: [],
  active: {
    i: 0,
    uid: "one",
    name: "练习",
    start: 1,
    deadline: 10,
    items: [item(s, true)],
  },
});
test("抽题唯一", () =>
  assert.equal(new Set(draw([...qs, ...qs], 40).map((q) => q.id)).size, 12));
test("数量与上限", () => {
  assert.equal(draw(qs, 5).length, 5);
  assert.equal(draw(qs, 99).length, 12);
});
test("考试结构", () =>
  assert.deepEqual(
    ["f", "j", "s"].map((k) => exam(large).filter((x) => x.type === k).length),
    [8, 18, 16],
  ));
test("原卷还原", () =>
  assert.deepEqual(
    paper(qs.slice().reverse(), "示例卷").map((q) => q.id),
    qs.map((q) => q.id),
  ));
test("打乱后按 ID 判分", () => {
  for (let i = 0; i < 20; i++) {
    let r = item(s, true);
    r.answer = r.order.find((k) => k === s.answer);
    assert.equal(grade(s, r), "正确");
  }
});
test("位置依赖选项不打乱", () =>
  assert.deepEqual(
    item({ ...s, question: "A 和 B 均符合" }, true).order,
    Object.keys(s.options),
  ));
test("错项解析跟随 ID", () => {
  let k = item(s, true).order.find((k) => k !== s.answer);
  assert.ok(s.why[k]);
  assert.equal(grade(s, { answer: k }), "错误");
});
test("判断 false 有效", () => {
  assert(filled(false));
  assert.equal(grade(j, { answer: false }), "正确");
});
test("多空与等价", () => {
  assert.equal(fill(multi, "4", "6.0"), "正确");
  assert.equal(fill({ ...f, answer: [["a", "b"]] }, "b"), "正确");
});
test("仅按配置处理空格", () => {
  assert.equal(
    fill({ ...f, answer: [["j<=i"]], mode: "tokens" }, "j <= i"),
    "正确",
  );
  assert.equal(fill({ ...f, mode: "exact" }, " 5"), "错误");
});
test("运算符与字符常量不混淆", () => {
  for (let [a, b] of [
    ["*p++", "(*p)++"],
    ["i++", "++i"],
    ["'0'", "'\\0'"],
    ["'0'", "0"],
    ["i++", "i+ +"],
  ])
    assert.equal(fill({ ...f, answer: [[a]], mode: "tokens" }, b), "错误");
});
test("默认分值", () => {
  let r = summary(exam(large).map((q) => ({ ...item(q), status: "正确" })));
  assert.equal(r.max, 66);
  assert.equal(r.score, 66);
});
test("未答与争议", () => {
  assert.equal(grade(f, item(f)), "未作答");
  assert.equal(summary([{ ...item(f), status: "争议" }]).max, 0);
});
test("交卷幂等", () => {
  let d = db();
  finish(d, 8);
  finish(d, 9);
  assert.equal(d.logs.length, 1);
});
const attempts = ["错误", "正确", "正确", "正确", "错误"].map(
  (status, time) => ({ status, time: time + 1, answer: "a" }),
);
test("连续三次", () => {
  assert(history(attempts.slice(0, 4)).master);
  assert(!history(attempts.slice(0, 3)).master);
});
test("再错重置", () => {
  assert(history(attempts).pending);
  assert.equal(history(attempts).streak, 0);
});
test("恢复作答顺序", () => {
  let d = db();
  d.active.items[0].answer = "A";
  assert.deepEqual(restore(JSON.parse(JSON.stringify(d))), d);
});
test("实际截止时间", () => {
  let d = db();
  assert(!expire(d, 9));
  assert(expire(d, 15));
  assert.equal(d.logs[0].end, 10);
});
test("备份往返", () => {
  let d = db();
  finish(d, 7);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(d))), d);
});
test("版本与引用校验", () => {
  assert.throws(() => restore({ ...db(), version: 5 }));
  let d = db();
  d.active.items[0].id = "unknown";
  assert.throws(() => restore(d));
  assert.throws(() =>
    validateBank({ ...bank, questions: [{ ...s, answer: "E" }] }),
  );
});
test("全部答案与解析", () => {
  validateBank(bank);
  for (let q of qs) assert(q.explanation && q.answer !== undefined);
});
test("公开构建可复核", () => {
  assert.deepEqual(fs.readdirSync("dist").sort(), [
    "icon.svg",
    "index.html",
    "manifest.webmanifest",
    "papers",
    "practice.html",
    "sw.js",
  ]);
  assert(!fs.readFileSync("dist/index.html", "utf8").includes("demo0"));
});
{
  const full = validateBank(read("question-bank.json"));
  const real = full.questions;
  test("正式题库去重与出处", () => {
    assert.equal(real.length, 118);
    assert.equal(real.flatMap((q) => q.sources).length, 126);
    for (let p of new Set(real.flatMap((q) => q.sources.map((s) => s.paper)))) {
      let a = paper(real, p);
      assert.equal(a.length, 42);
      assert.equal(
        a.reduce((s, q) => s + q.score, 0),
        66,
      );
      for (let k of ["f", "j", "s"])
        assert.deepEqual(
          a.filter((q) => q.type === k).map((q) => q.number),
          Array.from({ length: { f: 8, j: 18, s: 16 }[k] }, (_, i) => i + 1),
        );
    }
  });
  test("正式答案均可判定且解析完整", () => {
    for (const q of real) {
      assert(q.explanation.length > 10);
      assert(q.sources.every((s) => s.originalExplanation));
      assert.equal(
        grade(q, {
          answer: q.type === "f" ? q.answer.map((a) => a[0]) : q.answer,
        }),
        q.issue ? "争议" : "正确",
      );
      if (q.type === "s") assert.equal(Object.keys(q.why).length, 3);
    }
  });

  test("在线版内置三套卷及所有解析", () => {
    const contents = fs
      .readFileSync("dist/index.html", "utf8")
      .replace(/\\u([a-f0-9]{4})/gi, (_, x) =>
        String.fromCharCode(parseInt(x, 16)),
      );
    assert(
      fs
        .readFileSync("dist/index.html")
        .equals(fs.readFileSync("dist/practice.html")),
    );
    for (const q of real)
      assert(
        contents.includes(q.explanation) ||
          contents.includes(JSON.stringify(q.explanation).slice(1, -1)),
        q.id,
      );
  });
  test("三份试卷逐字节与仓库相同", () => {
    assert.equal(fs.readdirSync("dist/papers").length, 3);
    for (const n of "一二三") {
      const path = "papers/C语言程序设计模拟" + n + "_参考答案与解析.pdf";
      assert.deepEqual(fs.readFileSync(path), fs.readFileSync("dist/" + path));
    }
  });
  test("旧版用户自动补齐三套卷并保留作答、收藏和笔记", () => {
    const old = db();
    old.active.items[0].answer = "A";
    old.meta[s.id] = { star: true, note: "示例笔记" };
    const first = upgradeBank(old, full);
    const next = upgradeBank(first, full);
    assert.deepEqual(next, first);
    assert.deepEqual(next.active, old.active);
    assert.deepEqual(next.meta, old.meta);
    assert.equal(next.bank.questions.filter((q) => !isSample(q)).length, 118);
    assert.equal(next.bank.questions.length, 130);
    assert.equal(
      upgradeBank({ ...old, active: null, meta: {}, bank: full }, full).bank
        .questions.length,
      118,
    );
  });
}
