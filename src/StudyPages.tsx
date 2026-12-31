import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CodeXml,
  Eye,
  EyeOff,
  FileText,
  ListChecks,
} from "lucide-react";
import { programs, breakdown } from "./study";

export function ProgramReader({ state, save, Code, docs, guide }) {
  const [revealed, reveal] = useState(false);
  const i = programs.findIndex((p) => p.id === state.program);
  const q = programs[i];
  function choose(id) {
    reveal(false);
    state.program = id;
    save();
    window.scrollTo(0, 0);
  }
  function toggle() {
    if (!revealed && !state.seen.includes(q.id)) {
      state.seen.push(q.id);
      save();
    }
    reveal(!revealed);
  }
  return (
    <>
      <article className="reading-summary">
        <div>
          <b>三套模拟卷 · 6 道程序设计题</b>
          <small>只读复习，不计入考试成绩。再次进入时答案自动收起。</small>
        </div>
        <div>
          <b className="blue">已查看答案 {state.seen.length} / 6</b>
          <div className="track">
            <i style={{ width: (state.seen.length / 6) * 100 + "%" }} />
          </div>
        </div>
      </article>
      <div className="reading-layout">
        <article className="reading-list">
          {programs.map((p, n) => (
            <button
              key={p.id}
              className={p.id === q.id ? "active" : ""}
              aria-pressed={p.id === q.id}
              onClick={() => choose(p.id)}
            >
              <small>
                {p.paper} · 第 {p.number} 题{" "}
                {state.seen.includes(p.id) && (
                  <CheckCircle2 aria-label="已查看" className="green" />
                )}
              </small>
              <b>{p.title}</b>
            </button>
          ))}
        </article>
        <article className="reader">
          <div className="row dim">
            <span className="badge">{q.topic}</span>
            {q.paper} · 程序设计第 {q.number} 题 · 8 分
          </div>
          <h2>{q.title}</h2>
          <p>{q.prompt}</p>
          <Code
            key={"frame" + q.id}
            code={[
              q.prefix,
              q.signature,
              "{",
              "    /***********Begin***********/",
              "",
              "    /*********** End ***********/",
              "}",
            ]
              .filter((x) => x !== undefined)
              .join("\n")}
          />
          <div className="between">
            <button
              className={revealed ? "" : "primary"}
              onClick={toggle}
              aria-expanded={revealed}
            >
              {revealed ? <EyeOff /> : <Eye />}
              {revealed ? "收起答案" : "查看答案"}
            </button>
            <small>原卷第 {q.pages} 页</small>
          </div>
          {revealed && (
            <section className="solution">
              <h3>
                <CodeXml />
                参考代码
              </h3>
              <Code code={q.answer} />
              <h3>解题思路</h3>
              <p>{q.reasoning}</p>
              <p>{q.trace}</p>
              <div className="caution">
                <b>易错提醒</b>
                <p>{q.caution}</p>
              </div>
              <div className="row">
                <a
                  href={
                    "./" +
                    docs[Math.floor(i / 2)] +
                    "#page=" +
                    parseInt(q.pages)
                  }
                  className="blue"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FileText /> 对照原卷
                </a>
                <button className="link" onClick={() => guide(q.group)}>
                  复习相关知识点 <ArrowRight />
                </button>
              </div>
            </section>
          )}
          <div className="between turn">
            <button
              disabled={i === 0}
              onClick={() => choose(programs[i - 1].id)}
            >
              <ChevronLeft /> 上一题
            </button>
            <span>{i + 1} / 6</span>
            <button
              disabled={i === 5}
              onClick={() => choose(programs[i + 1].id)}
            >
              下一题 <ChevronRight />
            </button>
          </div>
        </article>
      </div>
    </>
  );
}

const routes = {
  15: [
    "6 分钟看数组下标、指针和结束符",
    "5 分钟算自增与整数除法",
    "4 分钟查输入地址、换行和循环边界",
  ],
  30: [
    "12 分钟看数组和表达式，做 5 道专项",
    "10 分钟手推循环，回看对角线和素数题",
    "8 分钟过宏、文件模式和结构体读写",
  ],
  60: [
    "20 分钟刷前三个主题的专项题",
    "24 分钟逐道回想 6 个函数，卡住再展开",
    "16 分钟复盘错题，过一遍填空和改错清单",
  ],
};
export function RescueGuide({
  state,
  save,
  Code,
  openProgram,
  drill,
  questions,
  history,
}) {
  const groups = breakdown(questions);
  const t = groups.find((x) => x.id === state.section)!;
  const checks = state.checked;
  const completed = checks.includes(t.id);
  const mistakes = questions.filter(
    (q) => t.tags.includes(q.tags[0]) && history[q.id]?.pending,
  ).length;
  function switchTo(id) {
    state.section = id;
    save();
    requestAnimationFrame(() =>
      document.getElementById("topic")?.scrollIntoView({ block: "start" }),
    );
  }
  return (
    <>
      <article className="plan">
        <div className="between">
          <h3>
            <Clock3 />
            还剩多少复习时间？
          </h3>
          <div className="row">
            {[15, 30, 60].map((m) => (
              <button
                className={state.minutes === m ? "active" : ""}
                key={m}
                onClick={() => {
                  state.minutes = m;
                  save();
                }}
              >
                {m} 分钟
              </button>
            ))}
          </div>
        </div>
        <div className="route">
          {routes[state.minutes].map((text, i) => (
            <div key={i}>
              <b>{i + 1}</b>
              {text}
            </div>
          ))}
        </div>
      </article>
      <article>
        <div className="between">
          <h3>
            <BookOpen />
            三套卷的分值分布
          </h3>
          <span className="blue">已复习 {checks.length} / 6</span>
        </div>
        <p>
          数组、指针与字符串，以及表达式相关题目，合计 155
          分。时间紧时先看这两组，再检查循环边界和输入地址。
        </p>
        <div className="chapter-grid">
          {groups.map((x, i) => (
            <button
              key={x.id}
              onClick={() => switchTo(x.id)}
              className={x.id === t.id ? "active" : ""}
            >
              <b>
                {checks.includes(x.id) ? (
                  <CheckCircle2 className="green" />
                ) : (
                  "0" + (i + 1)
                )}
                {"　"}
                {x.title}
              </b>
              <div className="track">
                <i style={{ width: (x.points / 300) * 100 + "%" }} />
              </div>
              <small>
                {x.count} 题 · {x.points} 分 · 占{" "}
                {Number((x.points / 3).toFixed(1))}%
              </small>
            </button>
          ))}
        </div>
        <small>
          按原卷 144 个题位、300 分统计，含 126 道客观题和各 6
          道程序填空、程序设计、改错。跨卷重复题按出现次数计，每题只归入一个主要主题。分布仅供复习参考。
        </small>
      </article>
      <article className="reader" id="topic" key={t.id}>
        <div className="between">
          <h2>{t.title}</h2>
          <span className="badge">
            {t.objective} 个客观题位 · {mistakes} 道待复习
          </span>
        </div>
        <p>{t.idea}</p>
        <ol className="tips">
          {t.rules.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
        <h3>跟着原题走一遍</h3>
        <Code code={t.example} />
        <p>{t.walk}</p>
        {t.fixes.length > 0 && (
          <>
            <h3>
              <ListChecks />
              程序填空与改错
            </h3>
            {t.fixes.map((q) => (
              <div key={q.paper + q.title} className="fix">
                <b>
                  {q.paper} · {q.kind} {q.number}　{q.title}
                </b>
                <p>{q.tip}</p>
              </div>
            ))}
          </>
        )}
        {t.coding.length > 0 && (
          <>
            <h3>关联编程题</h3>
            <div className="row">
              {t.coding.map((q) => (
                <button key={q.id} onClick={() => openProgram(q.id)}>
                  {q.title} <ChevronRight />
                </button>
              ))}
            </div>
          </>
        )}
        <div className="row turn">
          <button className="primary" onClick={() => drill(t.tags)}>
            开始专项练习 <ArrowRight />
          </button>
          <button
            onClick={() => {
              state.checked = completed
                ? checks.filter((x) => x !== t.id)
                : [...checks, t.id];
              save();
            }}
          >
            {completed ? <CheckCircle2 className="green" /> : null}
            {completed ? "已复习 · 撤销" : "标记已复习"}
          </button>
          <button
            onClick={() =>
              switchTo(groups[(groups.indexOf(t) + 1) % groups.length].id)
            }
          >
            下一主题 <ChevronRight />
          </button>
        </div>
      </article>
      <article>
        <h3>上机交卷前，再检查这四处</h3>
        <ol className="tips">
          <li>保留题目规定的函数签名与 main，只改允许的区域。</li>
          <li>
            对照第一项与最后一项，检查 &lt; 和 &lt;=、数组末下标、字符串结束符。
          </li>
          <li>查 = 和 ==、+= 和 =+，核对每层循环该清零的变量。</li>
          <li>用一个最小输入手推，最后对照格式串、小数位、空格和换行。</li>
        </ol>
      </article>
    </>
  );
}
