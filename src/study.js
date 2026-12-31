// Source order follows part V in each paper. Answers are mounted only on request.
export const programs = [
  {
    id: "p11",
    paper: "模拟一",
    number: 1,
    pages: "14–15",
    title: "求字符串长度",
    topic: "指针与字符串",
    group: "array",
    prompt:
      "编写函数 fun 求一个字符串的长度，在 main 函数中输入字符串，并输出其长度。",
    signature: "int fun(char *p1)",
    answer: String.raw`int fun(char *p1)
{
    int n = 0;
    while (*p1 != '\0') {
        n++;
        p1++;
    }
    return n;
}`,
    reasoning:
      "让 p1 指向尚未统计的第一个字符。每遇到一个非零字符，计数加一，指针向后移动一格。到结束符时停止。",
    trace:
      '输入 "a b"，依次经过 a、空格、b，计数为 3。空字符串的第一项就是结束符，返回 0。',
    caution:
      "统计的是结束符之前的字节数。p1++ 移动指针，(*p1)++ 会改写字符。题面提到主函数，原卷只给出 fun 函数框架。",
  },
  {
    id: "p12",
    paper: "模拟一",
    number: 2,
    pages: "15–16",
    title: "找出 10 个数中的次大数",
    topic: "数组与最值",
    group: "array",
    prompt:
      "编写函数求 10 个数中的次大数，返回其值。注意：请勿改动主函数 main 和其他函数中的任何内容。",
    signature: "int second_max(int a[], int n)",
    answer: `int second_max(int a[], int n)
{
    int i, max1, max2;
    if (a[0] > a[1]) {
        max1 = a[0];
        max2 = a[1];
    } else {
        max1 = a[1];
        max2 = a[0];
    }
    for (i = 2; i < n; i++) {
        if (a[i] > max1) {
            max2 = max1;
            max1 = a[i];
        } else if (a[i] > max2 && a[i] < max1) {
            max2 = a[i];
        }
    }
    return max2;
}`,
    reasoning:
      "先给前两项排序。新数超过最大值时，先把旧最大值存到第二位，再更新最大值。新数在两者之间时只改第二位。",
    trace:
      "原卷数组为 12、−4、5、8、0、9、−3、10、6、2。最大值一直是 12，次大值依次为 −4、5、8、9、10。",
    caution:
      "原解假设至少有两个元素，且没有统一处理并列最大。例如 9、9、3 会返回 9。若要求严格次大，应跳过等于最大值的值，并单独判断是否存在第二个不同的值。",
  },
  {
    id: "p21",
    paper: "模拟二",
    number: 1,
    pages: "15",
    title: "寻找下一个素数",
    topic: "循环与试除",
    group: "loop",
    prompt: "找出一个大于给定整数且紧随这个整数的素数，并作为函数值返回。",
    prefix: '#include "stdio.h"',
    signature: "int fun(int n)",
    answer: `int fun(int n)
{
    int i, j;
    for (i = n + 1; ; i++) {
        for (j = 2; j < i; j++) {
            if (i % j == 0) break;
        }
        if (j == i) return i;
    }
}`,
    reasoning:
      "外层从 n + 1 逐个试数，内层从 2 开始试除。遇到因数就退出内层。如果 j 能走到 i，说明中途没有找到因数。",
    trace:
      "n 为 11 时，12 被 2 整除，内层提前退出。13 没有 2 到 12 之间的因数，返回 13。",
    caution:
      "不能从 n 本身开始。原解按小整数输入编写，要求候选值能用 int 表示。若自行优化到平方根，结束条件也要一起调整。",
  },
  {
    id: "p22",
    paper: "模拟二",
    number: 2,
    pages: "16",
    title: "两条对角线求和",
    topic: "二维数组",
    group: "array",
    prompt:
      "求 5 行 5 列矩阵的主、副对角线上元素之和。注意，两条对角线相交的元素只加一次。例如主函数中给出的矩阵的两条对角线的和为 45。",
    prefix: "#define M 5",
    signature: "int fun(int a[M][M])",
    answer: `#define M 5
int fun(int a[M][M])
{
    int i, s = 0;
    for (i = 0; i < M; i++) {
        s += a[i][i];
        s += a[i][M - 1 - i];
    }
    s -= a[M / 2][M / 2];
    return s;
}`,
    reasoning:
      "从第 0 行到第 4 行，主对角线列号递增，副对角线列号递减。先各加一次，最后扣掉重复的中心。",
    trace:
      "按原卷解析，主对角线之和为 22，副对角线之和为 27，中心值为 4。合计 22 + 27 − 4 = 45。",
    caution:
      "下标从 0 开始，最后一列是 M − 1。此处 M 为奇数，偶数阶矩阵没有重叠中心。",
  },
  {
    id: "p31",
    paper: "模拟三",
    number: 1,
    pages: "15",
    title: "累加连续整数的倒数",
    topic: "浮点运算",
    group: "expr",
    prompt:
      "根据整型形参 m，计算如下公式的值：y=1/5+1/6+1/7+1/8+1/9+1/10+…+1/(m+5)。例如：若 m=9，则应输出 1.168229。",
    signature: "double fun(int m)",
    answer: `double fun(int m)
{
    int i;
    double y = 0;
    for (i = 5; i <= m + 5; i++)
        y += 1.0 / i;
    return y;
}`,
    reasoning:
      "从分母 5 开始，把最后一项 m + 5 也加进去。m 非负时一共有 m + 1 项。用 1.0 让除法按浮点数计算。",
    trace:
      "m 为 0 时仍有一项，结果为 0.2。m 为 9 时分母从 5 到 14，保留六位小数为 1.168229。",
    caution:
      "即便 y 是 double，若先计算 1 / i，两边都是整数，每一项都会截成 0。",
  },
  {
    id: "p32",
    paper: "模拟三",
    number: 2,
    pages: "15–16",
    title: "主对角线元素的平方和",
    topic: "二维数组",
    group: "array",
    prompt:
      "编写函数计算主对角线元素的平方和，在键盘上输入一个 3 行 3 列矩阵的各个元素的值（值为整数），并在主函数中输出结果。",
    signature: "int fun(int a[3][3])",
    answer: `int fun(int a[3][3])
{
    int i, s = 0;
    for (i = 0; i < 3; i++)
        s += a[i][i] * a[i][i];
    return s;
}`,
    reasoning:
      "主对角线的行号与列号相等。让同一个 i 同时充当两个下标，每次先把该元素平方，再累加。",
    trace: "自测时按行填入 1 至 9，选到 1、5、9，结果为 1 + 25 + 81 = 107。",
    caution:
      "平方用乘法，^ 表示按位异或。不要先把三个数求和再平方。原卷只要求在 fun 的标记区补代码。",
  },
];
export const topics = [
  {
    id: "array",
    title: "数组、指针与字符串",
    tags: [
      "一维数组",
      "二维数组",
      "指针与数组",
      "指针与字符串",
      "字符与字符串",
      "字符串处理函数",
    ],
    idea: "先画下标，再画指针。数组长度是 n 时，最后一个下标为 n − 1。二维数组按行存放，每行有 m 列，a[i][j] 前有 i × m + j 个元素。",
    rules: [
      "*p++ 取当前位置的值，随后移动指针。(*p)++ 取旧值后修改元素。*++p 先移指针再取值，++*p 先修改元素再取值。",
      String.raw`strlen 遇到 '\0' 才停止，'\n' 也计入长度。char s[] = "abc" 有 4 个字节，strlen(s) 为 3。strcmp 判断正负，不要求恰好返回 1 或 −1。`,
      "遇到矩阵，先写行列关系。主对角线 i == j，副对角线 i + j == n − 1。两条线一起算时，奇数阶矩阵的中心只算一次。",
    ],
    example: "int a[] = {1, 2, 3, 4}, *p = &a[1];\nint y = (*--p)++;",
    walk: "模拟三判断 16。p 先退到 a[0]，后置自增把旧值 1 给 y，再把 a[0] 改成 2。最后 p 仍指向首项。",
  },
  {
    id: "expr",
    title: "表达式、自增与类型转换",
    tags: ["常量与表达式", "类型转换", "运算符与优先级", "自增与自减"],
    idea: "先标出每一步的类型，后算数值。遇到自增时，分开记下表达式本次用的值和变量更新后的值。",
    rules: [
      "整数常量 012 是八进制，等于十进制 10。整数除法向零截断，给 double 赋值不能恢复已经丢失的小数。",
      "常见顺序为后缀、一元、乘除取余、加减、关系、相等、&&、||、条件、赋值、逗号。结合顺序并不规定所有操作数的求值先后。",
      "&& 左侧为假，或 || 左侧为真，右侧不执行。比较与逻辑运算的结果只有 0 和 1。逗号运算符取最后一个表达式的值。",
    ],
    example:
      'int m = 5;\nif (m++ > 5) printf("%d", m);\nelse printf("%d", m--);',
    walk: "模拟一单选 4。比较用 5，条件为假，但 m 已变为 6。else 输出 6，再减回 5。",
  },
  {
    id: "loop",
    title: "条件、循环与跳转",
    tags: ["条件语句", "循环语句", "break与continue"],
    idea: "写一张三列草稿，分别记本轮条件、变量变化和输出。最后一次失败的条件也要算。",
    rules: [
      "没有花括号时 if 只控制后面一条语句。else 与同一语法范围内最近的未配对 if 结合。",
      "for 先初始化，随后判断、执行、更新。continue 在 for 中仍会经过更新式。break 退出最内层循环或 switch。",
      "do…while 至少进入一次，末尾要有分号。碰到结束标记，先确定应该在计数前退出还是计数后退出。",
    ],
    example: "int a = 1, b = 2, c = 3;\nif (a > c) b = a;\na = c;\nc = b;",
    walk: "模拟二填空 4。1 > 3 为假，只跳过 b = a。接着 a 变成 3，c 变成 2。",
  },
  {
    id: "fn",
    title: "函数、静态变量与宏",
    tags: ["函数", "静态变量", "宏定义与预处理"],
    idea: "先区分函数调用与宏替换。函数会复制实参值，宏会把记号代回表达式。",
    rules: [
      "数组作实参时通常转换成首元素指针。函数可以借地址修改原数组，通过形参本身不能推算数组长度。",
      "普通局部变量每次调用独立，static 局部变量只初始化一次，未显式初始化的静态整数初值为 0。",
      "给宏参数和整个替换式加括号。若参数在宏体中出现多次，传 i++ 可能产生重复求值。定义从 #define 起生效，可用 #undef 取消。",
    ],
    example:
      "#define SUB(x,y) (x)*y\nint a = 3, b = 4;\nint z = SUB(a++, b++);",
    walk: "模拟三单选 13。展开为 (a++)*b++，两个自增作用于不同变量。旧值相乘得到 12，语句结束时 a 为 4，b 为 5。",
  },
  {
    id: "io",
    title: "输入输出与文件",
    tags: ["格式化输入输出", "文件操作"],
    idea: "先看是读入还是打印。读入要给能存数据的地址，打印要传对应类型的值。",
    rules: [
      "scanf 读 int 用 %d，float 用 %f，double 用 %lf。printf 打印普通浮点数用 %f，保留两位用 %.2f。%o 是八进制，%x 是十六进制。",
      "%c 读单个字符且不会自动跳过空白。%s 读到空白停止，需为结束符留一格。%3d 最多读 3 个字符，并不保证一定读满。",
      "r 和 r+ 要求文件存在，w 创建或清空，a 追加。FILE 必须大写。按格式从文件读取用 fscanf，关闭文件流用 fclose。",
    ],
    example:
      'char name[10];\nint age;\nfloat score;\nscanf("%9s%d%f", name, &age, &score);\nprintf("%s %d %.1f", name, age, score);',
    walk: "模拟三改错 2 的同类写法。name 已能转成首字符地址。age 和 score 要显式取地址，输出时按类型配对。",
  },
  {
    id: "types",
    title: "结构体、共用体与基础语法",
    tags: ["结构体", "共用体", "数据类型与变量", "C语言基础"],
    idea: "先写清变量的类型。对象用点号，指向对象的指针用箭头，标签名不能直接当对象使用。",
    rules: [
      "p->age 等价于 (*p).age。括号不能漏，成员运算符比一元 * 结合得紧。",
      "结构体各成员有自己的存储，共用体成员共享起点。共用体至少能容纳最大成员，最后还可能因对齐增加填充。",
      "宿主环境从 main 开始。通常每个源文件单独编译，再链接。语法能通过也不代表运行时不会越界。",
    ],
    example:
      "struct student { int age; int num; } stud1;\nstruct student *p = &stud1;\np->age = 18;",
    walk: "模拟二、三填空 7。写入后，stud1.age 和 (*p).age 都是 18。指针必须先指向有效对象。",
  },
];

// Parts IV and VI are guide references, not additional graded exercises.
export const repairs = [
  [
    "模拟一",
    "填空",
    "删除指定字符",
    "array",
    "读下标逐个扫描，写下标只在保留字符时递增。最后在新末尾补 '\\0'。",
  ],
  [
    "模拟一",
    "填空",
    "带参宏 MIN",
    "fn",
    "写成 ((a)<(b)?(a):(b))，输入格式中的逗号必须和实际分隔符一致。",
  ],
  [
    "模拟二",
    "填空",
    "平均分与人数",
    "loop",
    "先遇负数就退出，再累加有效成绩。低于 90 跳过优秀人数计数，算平均前检查总人数。",
  ],
  [
    "模拟二",
    "填空",
    "每行四个数",
    "io",
    "读入传 &a[i]。在打印元素前用 i > 0 && i % 4 == 0 换行，避免开头多一空行。",
  ],
  [
    "模拟三",
    "填空",
    "调和数的部分和",
    "expr",
    "内层用 s += 1.0/i，外层用 sum += f(i)。分别跟踪一项的和与所有项的总和。",
  ],
  [
    "模拟三",
    "填空",
    "每行四个数",
    "io",
    "与模拟二相同。打印前看下标 i，打印后看已输出个数 i + 1，两种位置不要混用。",
  ],
  [
    "模拟一",
    "改错",
    "分式求和",
    "expr",
    "累加器用 double，循环包含 i == m。y = +x 是覆盖，y += x 才是累加。",
  ],
  [
    "模拟一",
    "改错",
    "最低分人数",
    "loop",
    "最低分从首项初始化。总分用 +=，平均用 /，人数判断用 ==。",
  ],
  [
    "模拟二",
    "改错",
    "阶乘的和",
    "loop",
    "每个阶乘从 1 起乘，总和从 0 起加。内层乘 j，结束后 s += t，浮点数配 %f。",
  ],
  [
    "模拟二",
    "改错",
    "大写转小写",
    "array",
    "p 是字符指针，*p 是字符。返回单个字符用 char 和 return *c，输出字符用 putchar。",
  ],
  [
    "模拟三",
    "改错",
    "后继字母",
    "array",
    "用 '\\0' 判断结束。先处理 Z 和 z 回绕，再改 *s，最后统一移动 s，非字母也要前进。",
  ],
  [
    "模拟三",
    "改错",
    "结构体读写",
    "types",
    "字符数组直接传数组名，age 和 score 取地址。按字符串、整数、浮点数顺序配 %s、%d、%f。",
  ],
].map(([paper, kind, title, group, tip], i) => ({
  paper,
  kind,
  title,
  group,
  tip,
  number: (i % 2) + 1,
  score: kind === "填空" ? 5 : 4,
}));

export function breakdown(questions) {
  return topics
    .map((t) => {
      const objective = questions
        .filter((q) => t.tags.includes(q.tags[0]))
        .flatMap((q) => q.sources);
      const coding = programs.filter((q) => q.group === t.id);
      const fixes = repairs.filter((q) => q.group === t.id);
      const count = objective.length + fixes.length + coding.length;
      const points =
        [...objective, ...fixes].reduce((s, r) => s + r.score, 0) +
        coding.length * 8;
      return {
        ...t,
        count,
        points,
        coding,
        fixes,
        objective: objective.length,
      };
    })
    .sort((a, b) => b.points - a.points);
}

export function readingState(data = {}) {
  const pick = (a, id) => a.find((x) => x.id === id)?.id || a[0].id;
  const valid = (a, list) =>
    a
      .filter((x) => Array.isArray(list) && list.includes(x.id))
      .map((x) => x.id);
  return {
    program: pick(programs, data?.program),
    section: pick(topics, data?.section),
    seen: valid(programs, data?.seen),
    checked: valid(topics, data?.checked),
    minutes: [15, 30, 60].includes(data?.minutes) ? data.minutes : 30,
    page: [12, 13].includes(data?.page) ? data.page : 0,
  };
}
