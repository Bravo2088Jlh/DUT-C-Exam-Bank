import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  programs,
  readingState,
  breakdown,
  topics,
  repairs,
} from "../src/study.js";
import { restore, upgradeBank } from "../src/core.js";
const bank = JSON.parse(fs.readFileSync("question-bank.json", "utf8"));
test("每套卷两道编程题，源自第五部分", () => {
  assert.equal(new Set(programs.map((q) => q.id)).size, 6);
  for (const n of "一二三") {
    const a = programs.filter((q) => q.paper === "模拟" + n);
    assert.deepEqual(
      a.map((q) => q.number),
      [1, 2],
    );
    for (const q of a)
      assert(
        q.answer.includes(q.signature) &&
          q.prompt &&
          q.trace &&
          q.caution &&
          q.reasoning,
      );
  }
});
test("救急指南 144 个题位与 300 分无重复遗漏", () => {
  const groups = breakdown(bank.questions);
  for (const q of bank.questions)
    assert.equal(topics.filter((t) => t.tags.includes(q.tags[0])).length, 1);
  for (const q of [...programs, ...repairs])
    assert(topics.some((t) => t.id === q.group));
  assert.equal(
    groups.reduce((sum, g) => sum + g.count, 0),
    144,
  );
  assert.equal(
    groups.reduce((sum, g) => sum + g.points, 0),
    300,
  );
  assert.equal(groups[0].points + groups[1].points, 155);
  assert.equal(repairs.length, 12);
});
test("阅读进度可备份和恢复，不留答案展开状态", () => {
  const reading = readingState({
    program: "p31",
    seen: ["p11", "p31"],
    checked: ["fn"],
    minutes: 60,
    page: 12,
    revealed: true,
  });
  const d = {
    version: 1,
    bank,
    meta: {},
    logs: [],
    active: null,
    theme: "浅色",
    reading,
  };
  const restored = upgradeBank(restore(JSON.parse(JSON.stringify(d))), bank);
  assert.deepEqual(restored.reading, reading);
  assert(!("revealed" in reading));
  assert.equal(reading.program, "p31");
  assert.equal(reading.page, 12);
});
test("旧数据与无效阅读标记回退到首题", () => {
  assert.deepEqual(
    readingState(),
    readingState({
      seen: ["bad"],
      program: 3,
      minutes: 5,
      page: 3,
      section: null,
    }),
  );
  assert.equal(readingState().seen.length, 0);
});
