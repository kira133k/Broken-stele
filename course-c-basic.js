/* 課程檔：斷碑行。可以用遊戲裡的「關卡編輯器」修改，也可以直接改這個檔案。 */
COURSE({
  id: "c-basic",
  title: "斷碑行",
  intro: "天機鏡以光為刀，替天下人刻字。如今石碑斷裂，守碑的石偶也睡著了。新興銘文師們你們需要讀懂銘文，親手把它們喚醒。",
  chapters: [
    { id: 1, name: "石甦村", topic: "輸出、變數、指定", slides: "ch01", golem: "守門石偶", look: 1 },
    { id: 2, name: "量器谷", topic: "型態、進位、字元、溢位", slides: "ch02", golem: "量斗石偶", look: 2 },
    { id: 3, name: "傳聲港", topic: "格式化輸出、scanf", slides: "ch03", golem: "號角石偶", look: 3 },
    { id: 5, name: "岔路嶺", topic: "比較、if、switch", slides: "ch05", golem: "指路石偶", look: 1 },
    { id: 6, name: "盤山道", topic: "while、for、巢狀迴圈", slides: "ch06", golem: "推磨石偶", look: 2 }
  ],
  levels: [
    {
      id: "1-1",
      ch: 1,
      type: "predict",
      title: "第一道銘文",
      concept: "printf 與 \\n",
      story: [
        "石頭刻上字，就成了石碑，石碑上刻什麼，石偶就照著做什麼。",
        "從前，刻工們一刀一刀地刻鑿銘文，後來有了天機鏡，",
        "它以光為刀，眨眼間刻完千萬字，全天下都把圖送來請它代刻。",
        "天搖地動，天機鏡不再工作，石碑也接連裂開，石偶也不再工作。",
        "會請天機鏡刻銘文的人很多，但現在看得懂石碑上銘文的一個也沒有。",
        "師父只交代你一句：「碑能修。但你得先看懂，它原本想說什麼。」"
      ],
      ask: "石偶會照著這段銘文工作，會說出哪一種？",
      code: `#include <stdio.h>

int main()
{
    printf("Hello ");
    printf("golem\\n");
    printf("Wake up!");
    return 0;
}`,
      choices: [
        {
          t: `Hello
golem
Wake up!`,
          tag: "newline",
          why: "printf 不會自動換行。只有遇到 \\n 才會換到下一行。"
        },
        {
          t: `Hello golem
Wake up!`,
          ok: 1
        },
        { t: "Hello golem\\nWake up!", tag: "escape", why: "\\n 是一個跳脫字元，代表「換行」這個動作，不會照字面印出來。" },
        { t: "Hello golem Wake up!", tag: "escape", why: "golem 後面有 \\n，所以那裡會換行。" }
      ],
      hints: ["逐字讀雙引號裡的內容，看到 \\n 才換行。", "第 5 行結尾沒有 \\n，所以第 6 行會接在同一行。"]
    },
    {
      id: "1-2",
      ch: 1,
      type: "trace",
      title: "石匣裡的數字",
      concept: "變數與 =",
      story: ["變數就像貼了名字的盒子，這裡叫它「石匣」。一個石匣一次只放一個值。", "= 不是數學的「等於」，是「把右邊算好，放進左邊的石匣」。"],
      ask: "程式跑完時，兩個石匣裡各放著多少？",
      code: `#include <stdio.h>

int main()
{
    int num, square;
    num = 10;
    square = num * num;
    num = num + 1;
    printf("%d %d\\n", num, square);
    return 0;
}`,
      vars: [
        { n: "num", a: "11", w: { "10": ["assign", "第 8 行把 num + 1 算好，又放回 num。"] } },
        { n: "square", a: "100", w: { "121": ["link", "square 在第 7 行就算好了。之後 num 改變，square 不會跟著變。"] } }
      ],
      hints: ["一行一行往下算，不要跳。", "square 只在第 7 行被改過一次。那時候 num 是多少？"]
    },
    {
      id: "1-3",
      ch: 1,
      type: "bug",
      title: "天機鏡的第一個錯",
      concept: "分號與編譯訊息",
      story: ["這段銘文是天機鏡以前刻的，石偶看了卻不肯動。", "電腦會說它在哪一行卡住。不過就像天花板漏水，滴水的地方不一定就是破洞的地方。"],
      ask: "先讀錯誤訊息，點出真正出錯的那一行，再把它修好。",
      code: `#include <stdio.h>

int main()
{
    printf("Left arm up\\n")
    printf("Right arm up\\n");
    return 0;
}`,
      bad: [5],
      miss: { "6": ["semicolon", "編譯器讀到第 6 行才發現不對勁，但漏掉東西的是上一行的結尾。"] },
      missTag: "semicolon",
      tests: [
        {
          out: `Left arm up
Right arm up
`
        }
      ],
      hints: ["訊息說「expected ';' before 'printf'」，意思是在 printf 之前少了分號。", "看第 5 行的最後面。"]
    },
    {
      id: "1-4",
      ch: 1,
      type: "bug",
      title: "看不見的錯字",
      concept: "全形與半形",
      story: ["這段銘文怎麼看都沒問題，石偶就是不動。", "打字時忘了切換中文輸入法，很容易留下這種錯。以後你自己也一定會遇到。"],
      ask: "找出藏起來的錯，把它修好。",
      code: `#include <stdio.h>

int main()
{
    int power;
    power = 7；
    printf("Power = %d\\n", power);
    return 0;
}`,
      bad: [6],
      missTag: "fullwidth",
      tests: [
        {
          out: `Power = 7
`
        }
      ],
      hints: ["stray '\\357' 這種訊息，幾乎都是混進了全形符號。", "比較第 5 行和第 6 行的分號，寬度不一樣。"]
    },
    {
      id: "1-5",
      ch: 1,
      type: "parsons",
      title: "重排碎掉的銘文",
      concept: "宣告 → 計算 → 輸出",
      story: ["石碑摔成好幾塊，像一盒打翻的拼圖，裡面還混進兩塊假的。"],
      ask: "把碎片排回正確的順序，算出長方形的面積，印出 Area = 24。有兩片用不到。",
      pre: `#include <stdio.h>

int main()
{`,
      post: "}",
      lines: [
        "int width = 6, height = 4;",
        "int area;",
        "area = width * height;",
        "printf(\"Area = %d\\n\", area);",
        "return 0;"
      ],
      fake: [
        { t: "width * height = area;", tag: "assign", why: "= 的左邊必須是變數，不能是算式。" },
        { t: "printf(\"Area = %d\\n\");", tag: "format", why: "%d 需要一筆資料來填，這一片沒有給。" }
      ],
      tests: [
        {
          out: `Area = 24
`
        }
      ],
      hints: ["先有石匣，才能放東西；算好了，才能印。", "順序是：宣告、計算、輸出、return。"]
    },
    {
      id: "1-6",
      ch: 1,
      type: "predict",
      title: "空的石匣",
      concept: "未初始化的變數",
      story: ["三個石匣排成一排，天機鏡只在最後面寫了 = 30。"],
      ask: "跑完第 5 行後，哪些石匣裡的值是確定的？",
      code: `#include <stdio.h>

int main()
{
    int i, j, k = 30;
    printf("%d\\n", k);
    return 0;
}`,
      noout: 1,
      choices: [
        { t: "i、j、k 都是 30", tag: "uninit", why: "= 30 只屬於 k。要三個都是 30，得寫 int i = 30, j = 30, k = 30;" },
        { t: "i 和 j 是 0，k 是 30", tag: "uninit", why: "main 裡的變數不會自動變成 0。i 和 j 裡是記憶體原本殘留的垃圾值。" },
        { t: "只有 k 是 30，i 和 j 不確定", ok: 1 }
      ],
      hints: ["逗號把三個變數分開，= 30 只跟著離它最近的那一個。"]
    },
    {
      id: "1-7",
      ch: 1,
      type: "type",
      title: "石偶的除法",
      concept: "整數除法",
      story: ["石偶也會算除法，只是算法和你手機裡的計算機不太一樣。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    int i = 10, j = 5, k = 3;
    printf("%d\\n", i / k);
    printf("%d\\n", i * k - j);
    printf("%d\\n", 11 / 4);
    return 0;
}`,
      answer: `3
25
2`,
      wrong: [
        ["3\\.3", "intdiv", "i 和 k 都是整數，結果也是整數，小數部分直接丟掉。"],
        ["\\n3$|2\\.75", "round", "11 / 4 是 2.75，整數除法直接捨去小數，不會四捨五入，所以是 2。"]
      ],
      hints: ["整數除以整數，小數部分會直接丟掉。", "先乘除、後加減。11 / 4 不會變成 3。"]
    },
    {
      id: "1-8",
      ch: 1,
      type: "write",
      title: "親手刻銘文",
      concept: "綜合：變數與輸出",
      story: ["讀過了，也修過了，現在換你自己動手刻。", "寫完之後，師父會拿你寫的程式考你一題。"],
      ask: "宣告三個整數 i = 10、j = 5、k = 3，用 printf 印出這五個算式的結果，一行一個：i+j、i-k、i*j*k、i/j、i*k-j。",
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          out: `15
7
150
2
25
`
        },
        {
          out: `25
17
300
4
55
`,
          label: "師父把 i 改成 20 再跑一次",
          swap: ["i = 10", "i = 20"]
        }
      ],
      must: [["\\bi\\s*=\\s*10\\b", "請宣告並設定 i = 10", "hardcode"]],
      hints: ["先寫 int i = 10, j = 5, k = 3;", "每一行都是 printf(\"%d\\n\", 算式); 只要換掉算式。"]
    },
    {
      id: "1-9",
      ch: 1,
      type: "write",
      boss: 1,
      title: "喚醒守門石偶",
      concept: "首領關：沒有提示",
      story: ["守門石偶就像村口的警衛，要看到完整的石碑才肯起身。", "這一關沒有提示，不過需要的東西你都學過了。"],
      ask: "先用 * 印出四層的直角三角形。再用變數 total 把星星加起來（1+2+3+4），印出 Stars = 10。",
      show: `*
**
***
****
Stars = 10`,
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          out: `*
**
***
****
Stars = 10
`
        }
      ],
      must: [
        ["\\bint\\b[^;]*\\btotal\\b", "請宣告整數變數 total", "hardcode"],
        ["total\\s*=\\s*[^;]*[+]", "請讓程式用加法算出 total", "hardcode"],
        ["printf\\s*\\([^;]*%d[^;]*total", "請用 %d 印出 total 的值", "hardcode"]
      ],
      hints: []
    },
    {
      id: "2-1",
      ch: 2,
      type: "predict",
      title: "字元也是數字",
      concept: "char 與 ASCII",
      story: [
        "守門石偶醒了。它的石碑裂開一層，底下露出從前刻工留下的一個字：「刀」。",
        "往西走是量器谷。谷裡的人常說：「差一點，就是全錯。」",
        "這裡的石匣像便當盒，有大有小，每種只裝得下合適的東西。",
        "最小的一種叫 char。它裝的其實是數字，可以當成字來讀，也可以當成數字來讀。"
      ],
      ask: "會印出什麼？（電腦裡每個字都有編號，A 是 65，這套編號叫 ASCII）",
      code: `#include <stdio.h>

int main()
{
    char ch = 'A';
    printf("%c %d\\n", ch, ch);
    printf("%c\\n", ch + 1);
    return 0;
}`,
      choices: [
        {
          t: `A 65
B`,
          ok: 1
        },
        {
          t: `A A
B`,
          tag: "fmtchar",
          why: "第二個用的是 %d，會把同一個值當成整數印，也就是 65。"
        },
        {
          t: `A 65
66`,
          tag: "fmtchar",
          why: "ch + 1 的值是 66，但用的是 %c，所以印出編號 66 的字元 B。"
        },
        {
          t: `A 65
A1`,
          tag: "fmtchar",
          why: "ch + 1 是數字相加，不是把文字接在一起。"
        }
      ],
      hints: ["值只有一個，%c 用「字元」讀它，%d 用「整數」讀它。"]
    },
    {
      id: "2-2",
      ch: 2,
      type: "type",
      title: "三種刻度",
      concept: "%d、%o、%x",
      story: ["同一個人的身高，可以說 170 公分，也可以說 5 呎 7 吋。人沒有變，只是尺不一樣。", "谷裡也有三把尺：十進位、八進位和十六進位。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    int base = 31;
    printf("%d\\n", base);
    printf("%o\\n", base);
    printf("%x\\n", base);
    return 0;
}`,
      answer: `31
37
1f`,
      wrong: [
        ["^31\\n31\\n31$", "base", "%o 和 %x 會換成八進位和十六進位再印。"],
        ["037|0[xX]", "prefix", "要加 # 旗標（%#o、%#x）才會印出 0 或 0x。"],
        ["1F$", "base", "%x 印小寫的 1f，%X 才是大寫。"],
        ["15$", "hex", "十六進位的 15 是一個數字，寫成 f。"]
      ],
      hints: ["31 = 3×8 + 7，所以八進位是 37。", "31 = 1×16 + 15，十六進位用 f 代表 15。"]
    },
    {
      id: "2-3",
      ch: 2,
      type: "trace",
      title: "開頭的 0",
      concept: "八進位與十六進位常數",
      story: ["天機鏡刻了三個「10」，看起來差不多，三個石匣的重量卻不一樣。"],
      ask: "三個變數換成平常用的十進位，各是多少？",
      code: `#include <stdio.h>

int main()
{
    int a = 010;
    int b = 0x10;
    int c = 10;
    printf("%d\\n", a + b + c);
    return 0;
}`,
      vars: [
        { n: "a", a: "8", w: { "10": ["octal", "0 開頭的整數是八進位，010 是 1×8 + 0。"] } },
        { n: "b", a: "16", w: { "10": ["hex", "0x 開頭是十六進位，0x10 是 1×16 + 0。"] } },
        { n: "c", a: "10", w: {  } }
      ],
      hints: ["開頭的寫法決定進位：0 是八進位，0x 是十六進位。"]
    },
    {
      id: "2-4",
      ch: 2,
      type: "bug",
      title: "消失的 0.5",
      concept: "整數除法與型態",
      story: ["兩袋米一共 7 公斤，平均一袋是 3.5 公斤，天機鏡卻刻成 3.0。", "這次沒有任何錯誤訊息。程式能跑，不代表算對。"],
      ask: "點出造成錯誤的那一行，把它修好，讓輸出變成 3.5。",
      code: `#include <stdio.h>

int main()
{
    int total = 7;
    int count = 2;
    double avg;
    avg = total / count;
    printf("%.1f\\n", avg);
    return 0;
}`,
      bad: [8, 5, 6],
      miss: { "7": ["type", "avg 是 double，裝得下 3.5。問題發生在裝進去之前。"], "9": ["precision", "%.1f 沒有問題。avg 在被印出來之前就已經是 3.0 了。"] },
      missTag: "intdiv",
      tests: [
        {
          out: `3.5
`
        },
        {
          out: `4.5
`,
          mutate: ["\\btotal\\s*=\\s*7(\\.0*)?\\b", "total = 9"],
          label: "師父把 total 改成 9 再跑一次"
        }
      ],
      must: [["total", "請保留變數 total", "hardcode"], ["count", "請保留變數 count", "hardcode"]],
      hints: [
        "total / count 兩邊都是整數，算出來就已經沒有小數了。",
        "讓其中一邊變成浮點數，例如 (double) total / count，或 total * 1.0 / count。"
      ]
    },
    {
      id: "2-5",
      ch: 2,
      type: "predict",
      title: "裝不下了",
      concept: "short 溢位",
      story: ["short 是比較小的石匣，只有 2 個位元組，最多放到 32767。", "就像杯子已經裝滿了，再多加一滴會怎樣？"],
      ask: "會印出什麼？",
      code: `#include <stdio.h>

int main()
{
    short score = 32767;
    score = score + 1;
    printf("%hd\\n", score);
    return 0;
}`,
      choices: [
        { t: "32768", tag: "overflow", why: "short 的最大值是 32767，裝不下 32768。" },
        { t: "32767", tag: "overflow", why: "它不會停在最大值，而是繞回另一端。" },
        { t: "0", tag: "overflow", why: "有號數繞回的是最小的負數。無號數（unsigned）才會繞回 0。" },
        { t: "-32768", ok: 1 }
      ],
      hints: ["想像一個圓形的刻度盤，最大值的下一格是最小值。"]
    },
    {
      id: "2-6",
      ch: 2,
      type: "parsons",
      title: "挑對石匣",
      concept: "選擇合適的型態",
      story: ["湯要用碗裝，飯要用便當盒裝，每樣東西都要放進合適的石匣。", "碎片裡有兩片是天機鏡刻錯的。"],
      ask: "選出正確的碎片，排好順序，讓程式印出 A 16 172.5。有兩片用不到。",
      pre: `#include <stdio.h>

int main()
{`,
      post: "}",
      lines: [
        "char grade = 'A';",
        "int age = 16;",
        "double height = 172.5;",
        "printf(\"%c %d %.1f\\n\", grade, age, height);",
        "return 0;"
      ],
      fake: [
        { t: "char grade = \"A\";", tag: "quoteType", why: "雙引號 \"A\" 是字串，單引號 'A' 才是一個字元。" },
        { t: "int height = 172.5;", tag: "type", why: "int 裝不下小數，172.5 會變成 172。" }
      ],
      tests: [
        {
          out: `A 16 172.5
`
        }
      ],
      hints: ["一個字元用單引號。", "有小數點的數字要用 double。"]
    },
    {
      id: "2-7",
      ch: 2,
      type: "write",
      title: "一數三刻",
      concept: "綜合：進位輸出",
      story: ["谷主給你一個重量，要你用三把尺各量一次。"],
      ask: "宣告 int 變數 n = 100，依序用十進位、八進位、十六進位印出來，一行一個。",
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          out: `100
144
64
`
        },
        {
          out: `200
310
c8
`,
          label: "師父把 n 改成 200 再跑一次",
          swap: ["n = 100", "n = 200"]
        }
      ],
      must: [["\\bn\\s*=\\s*100\\b", "請宣告並設定 n = 100", "hardcode"]],
      hints: ["三個格式分別是 %d、%o、%x。", "變數都是同一個 n，不用自己換算。"]
    },
    {
      id: "2-8",
      ch: 2,
      type: "write",
      boss: 1,
      title: "喚醒量斗石偶",
      concept: "首領關：沒有提示",
      story: ["量斗石偶要你證明，你真的懂「字其實也是數字」。", "就像大家都拿了號碼牌，每個字都有自己的號碼，前後也都有鄰居。"],
      ask: "宣告 char ch = 'H'，印出三行：這個字、它的前一個字、它的後一個字。每行先印字，再用 \\t 隔開，最後印它的 ASCII 編號。",
      show: `H	72
G	71
I	73`,
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          out: `H	72
G	71
I	73
`
        },
        {
          out: `M	77
L	76
N	78
`,
          label: "石偶把 'H' 換成 'M' 再跑一次",
          swap: ["ch = 'H'", "ch = 'M'"]
        }
      ],
      must: [["\\bch\\s*=\\s*'H'", "請宣告並設定 ch = 'H'", "hardcode"]],
      hints: []
    },
    {
      id: "3-1",
      ch: 3,
      type: "predict",
      title: "號角要對齊",
      concept: "寬度、靠左、補零",
      story: [
        "量斗石偶醒了。它的石碑底下也露出兩個字：「只刻」。",
        "再往西是傳聲港，天機鏡當年就在這裡上岸。老船工說：「鏡是海外買來的，手藝是自己練出來的。」",
        "港口的旗號要像收據上的金額一樣排整齊，船才看得懂。",
        "%5d 的 5，意思是「至少要佔 5 格」。"
      ],
      ask: "哪一個才是正確的輸出？（· 代表一個空白）",
      code: `#include <stdio.h>

int main()
{
    int n = 42;
    printf("|%5d|\\n", n);
    printf("|%-5d|\\n", n);
    printf("|%05d|\\n", n);
    return 0;
}`,
      dots: 1,
      choices: [
        {
          t: `|42   |
|   42|
|00042|`,
          tag: "align",
          why: "預設是靠右，加上 - 才會靠左。"
        },
        {
          t: `|   42|
|42   |
|42000|`,
          tag: "zero",
          why: "零補在數字左邊。補在右邊就變成另一個數字了。"
        },
        {
          t: `|   42|
|42   |
|00042|`,
          ok: 1
        },
        {
          t: `|     42|
|42     |
|0000042|`,
          tag: "align",
          why: "5 是總寬度，包含數字本身，不是另外加 5 格。"
        }
      ],
      hints: ["5 是總共佔 5 格，42 自己用掉 2 格。", "- 是靠左，0 是用零補滿左邊。"]
    },
    {
      id: "3-2",
      ch: 3,
      type: "type",
      title: "小數點後幾位",
      concept: "%.nf 與四捨五入",
      story: ["去買東西，老闆不會跟你說「一共 31.4159 元」。船長也一樣，只要大概的數字。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    double pi = 3.14159;
    printf("%.2f\\n", pi);
    printf("%.0f\\n", pi);
    printf("%.3f\\n", pi);
    return 0;
}`,
      answer: `3.14
3
3.142`,
      wrong: [
        ["3\\.141$", "trunc", "%.3f 會四捨五入，3.14159 變成 3.142。"],
        ["\\n3\\.\\n|\\n3\\.0\\n", "precision", "%.0f 不印小數，也不印小數點。"]
      ],
      hints: ["%.2f 是小數點後 2 位。", "printf 印小數時會四捨五入，這點和整數除法不同。"]
    },
    {
      id: "3-3",
      ch: 3,
      type: "bug",
      title: "送錯地址",
      concept: "scanf 的 &",
      story: ["scanf 像外送員，要有地址才能把餐點送到。", "天機鏡沒有給地址，只說了屋子裡現在放著什麼。"],
      ask: "這段程式會當掉。點出出錯的那一行，把它修好。",
      stdin: "16",
      code: `#include <stdio.h>

int main()
{
    int age;
    scanf("%d", age);
    printf("Age = %d\\n", age);
    return 0;
}`,
      bad: [6],
      miss: { "5": ["amp", "宣告沒有問題。scanf 本來就會負責放值進去。"], "7": ["amp", "printf 要的是「值」，所以不用 &。這行是對的。"] },
      missTag: "amp",
      tests: [
        {
          in: "16",
          out: `Age = 16
`
        },
        {
          in: "17",
          out: `Age = 17
`,
          label: "輸入換成 17"
        }
      ],
      hints: ["printf 要值，scanf 要位址。", "在變數前面加上 &，代表「它的位址」。"]
    },
    {
      id: "3-4",
      ch: 3,
      type: "trace",
      title: "聽到一半",
      concept: "scanf 的回傳值",
      story: ["有人對著號角喊了三個詞，前兩個是數字，第三個不是。"],
      ask: "輸入是 123 -987 abc。程式跑完時，四個變數各是多少？",
      stdin: "123 -987 abc",
      code: `#include <stdio.h>

int main()
{
    int i = 1, j = 2, k = 3;
    int n;
    n = scanf("%d %d %d", &i, &j, &k);
    printf("%d\\n", n);
    return 0;
}`,
      vars: [
        {
          n: "n",
          a: "2",
          w: { "3": ["scanret", "scanf 回傳的是「成功讀到幾個」，abc 讀不進 %d。"], "123": ["scanret", "scanf 回傳的是讀到幾個，不是讀到的值。"] }
        },
        { n: "i", a: "123", w: { "1": ["scanret", "第一個數字成功讀進 i 了。"] } },
        { n: "j", a: "-987", w: { "2": ["scanret", "%d 可以讀負數，-987 成功放進 j。"], "987": ["scanret", "負號也會讀進去。"] } },
        { n: "k", a: "3", w: { "0": ["scanfail", "讀取失敗時，變數保持原本的值，不會變成 0。"] } }
      ],
      hints: ["讀到 abc 時失敗，scanf 就停下來了。", "失敗的那個變數不會被改動。"]
    },
    {
      id: "3-5",
      ch: 3,
      type: "parsons",
      title: "兩聲號角",
      concept: "輸入 → 計算 → 輸出",
      story: ["碼頭來了兩批貨，就像兩張帳單，石偶要幫忙加出總數。"],
      ask: "讀入兩個整數，印出加起來的結果。有兩片用不到。",
      stdin: "14 5060",
      pre: `#include <stdio.h>

int main()
{`,
      post: "}",
      lines: [
        "int a, b;",
        "int sum;",
        "scanf(\"%d %d\", &a, &b);",
        "sum = a + b;",
        "printf(\"%d\\n\", sum);",
        "return 0;"
      ],
      fake: [
        { t: "scanf(\"%d %d\", a, b);", tag: "amp", why: "scanf 需要位址，a 和 b 前面要加 &。" },
        { t: "printf(\"%d\\n\", &sum);", tag: "amp", why: "printf 要的是值。加了 & 會印出位址。" }
      ],
      tests: [
        {
          in: "14 5060",
          out: `5074
`
        },
        {
          in: "-3 8",
          out: `5
`,
          label: "輸入換成 -3 8"
        }
      ],
      hints: ["算 sum 之前，a 和 b 必須先有值。", "先 scanf，再相加。"]
    },
    {
      id: "3-6",
      ch: 3,
      type: "bug",
      title: "量錯的身高",
      concept: "%f 與 %lf",
      story: ["這次有寫地址（&），程式也沒有當掉，印出來的身高卻很奇怪。", "這種錯最可怕，因為看起來就像成功了。"],
      ask: "點出出錯的那一行，把它修好，讓身高正確印出來。",
      stdin: "172.5",
      code: `#include <stdio.h>

int main()
{
    double height;
    scanf("%f", &height);
    printf("%.1f cm\\n", height);
    return 0;
}`,
      bad: [6, 5],
      miss: { "7": ["scanfType", "printf 印 double 用 %f 是對的。scanf 的規則不一樣。"] },
      missTag: "scanfType",
      tests: [
        {
          in: "172.5",
          out: `172.5 cm
`
        },
        {
          in: "165.2",
          out: `165.2 cm
`,
          label: "輸入換成 165.2"
        }
      ],
      hints: ["height 有 8 個位元組，%f 只會填 4 個。", "scanf 讀 double 要用 %lf。"]
    },
    {
      id: "3-7",
      ch: 3,
      type: "write",
      title: "兩種旗號",
      concept: "綜合：輸入與格式化",
      story: ["港務長每天給你一個編號，要你排成兩種旗號，就像同一個號碼印在兩種標籤上。"],
      ask: "讀入一個整數，印出兩行，前後都加上 |。第一行佔 10 格、靠左；第二行佔 10 格、靠右，並換成八進位。",
      stdin: "13579",
      dots: 1,
      show: `|13579     |
|     32413|`,
      start: `#include <stdio.h>

int main()
{
    int i;
    
    return 0;
}`,
      tests: [
        {
          in: "13579",
          out: `|13579     |
|     32413|
`
        },
        {
          in: "64",
          out: `|64        |
|       100|
`,
          label: "輸入換成 64"
        }
      ],
      hints: ["先用 scanf 把整數讀進 i。", "靠左寬度 10 是 %-10d，八進位寬度 10 是 %10o。"]
    },
    {
      id: "3-8",
      ch: 3,
      type: "write",
      boss: 1,
      title: "喚醒號角石偶",
      concept: "首領關：沒有提示",
      story: ["號角石偶要報出今天的日期和你的名字。", "小心：手機號碼開頭的 0 不能省，日期 0319 的 0 也一樣。"],
      ask: "讀入四位數的日期和名字，中間有一個空白（名字最多 19 個英文字母），照範例印出兩行。",
      stdin: "0319 Ming",
      show: `Date: 0319
I am Ming`,
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          in: "0319 Ming",
          out: `Date: 0319
I am Ming
`
        },
        {
          in: "1225 Hua",
          out: `Date: 1225
I am Hua
`,
          label: "輸入換成 1225 Hua"
        },
        {
          in: "0101 Christopher",
          out: `Date: 0101
I am Christopher
`,
          label: "輸入換成 0101 Christopher"
        }
      ],
      outTag: [["Date: 319", "leadingzero", "開頭的 0 不見了。把日期當整數讀，0319 就變成 319。可以補零印出，或改用字串讀。"]],
      hints: []
    },
    {
      id: "5-1",
      ch: 5,
      type: "predict",
      title: "成立或不成立",
      concept: "比較與 1、0",
      story: [
        "三尊石偶都醒了。往西的霧散了一些，前面就是岔路嶺。",
        "號角石偶的石碑底下，露出一個「你」。三塊連起來念：刀只刻你。師父聽了，很久沒有說話。",
        "嶺上的石偶像電燈開關，只有兩種回答：成立是 1，不成立是 0。"
      ],
      ask: "會印出什麼？（% 是算餘數，例如 10 % 3 是 1）",
      code: `#include <stdio.h>

int main()
{
    int a = 7, b = 3;
    printf("%d\\n", a > b);
    printf("%d\\n", a == b);
    printf("%d\\n", a % 2 == 1);
    return 0;
}`,
      choices: [
        {
          t: `true
false
true`,
          tag: "truth",
          why: "C 的比較結果是整數。成立是 1，不成立是 0。"
        },
        {
          t: `1
0
0`,
          tag: "mod",
          why: "7 除以 2 餘 1，所以 7 % 2 == 1 成立。"
        },
        {
          t: `1
0
1`,
          ok: 1
        },
        {
          t: `7
3
1`,
          tag: "truth",
          why: "比較不會挑出其中一個數字，結果只會是 1 或 0。"
        }
      ],
      hints: ["先算出每個比較成不成立，再換成 1 或 0。", "7 除以 2，商是 3，餘數是多少？"]
    },
    {
      id: "5-2",
      ch: 5,
      type: "type",
      title: "第幾條岔路",
      concept: "if、else if、else",
      story: ["岔路有兩種。一種像選主餐，只能挑一個；一種像加料，每一樣都會問你要不要。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    int score = 85;
    if (score >= 60)
        printf("Pass\\n");
    if (score >= 80)
        printf("Great\\n");
    else if (score >= 70)
        printf("Good\\n");
    else
        printf("Try again\\n");
    return 0;
}`,
      answer: `Pass
Great`,
      wrong: [
        ["Good", "elseif", "85 也有 70 以上，但前面的 score >= 80 已經成立，後面的 else if 就不看了。"],
        ["Try again", "branch", "else 只在它前面的條件都不成立時才會執行。"],
        ["^(Pass|Great)$", "elseif", "第 6 行和第 8 行是兩個分開的 if，兩個都會判斷。"]
      ],
      hints: ["先數一數，這裡有幾組互相獨立的 if？", "if、else if、else 連在一起是一組，一組只會走其中一條。"]
    },
    {
      id: "5-3",
      ch: 5,
      type: "bug",
      title: "誰都能過的關",
      concept: "= 與 ==",
      story: ["這一關的通關密碼是 7。奇怪的是，不管輸入幾號，石偶都放行。", "電腦沒有說哪裡錯，因為這樣寫它也看得懂，只是意思和你想的不一樣。"],
      ask: "輸入 5 應該要印出 Stop。點出出錯的那一行，把它修好。",
      stdin: "5",
      code: `#include <stdio.h>

int main()
{
    int key;
    scanf("%d", &key);
    if (key = 7)
        printf("Open\\n");
    else
        printf("Stop\\n");
    return 0;
}`,
      bad: [7],
      miss: { "6": ["eqassign", "5 有正確讀進 key。問題是 key 後來被改掉了。"], "8": ["eqassign", "這一行只是照著判斷的結果做事。問題在判斷本身。"] },
      missTag: "eqassign",
      tests: [
        {
          in: "5",
          out: `Stop
`
        },
        {
          in: "7",
          out: `Open
`,
          label: "輸入換成 7"
        },
        {
          in: "0",
          out: `Stop
`,
          label: "輸入換成 0"
        }
      ],
      hints: ["一個等號是「放進去」，不是「一樣嗎」。", "key = 7 會把 7 放進 key，而 7 不是 0，所以算成立。"]
    },
    {
      id: "5-4",
      ch: 5,
      type: "trace",
      title: "騙人的縮排",
      concept: "大括號",
      story: ["每行前面的空格是排給人看的，石偶根本不看。", "沒有大括號 { } 的時候，if 只管緊接在後面的那一件事。"],
      ask: "程式跑完時，兩個變數各是多少？",
      code: `#include <stdio.h>

int main()
{
    int gold = 10, food = 0;
    if (gold > 50)
        food = food + 5;
        gold = gold - 3;
    printf("%d %d\\n", gold, food);
    return 0;
}`,
      vars: [
        { n: "gold", a: "7", w: { "10": ["brace", "第 8 行雖然有縮排，但不在 if 裡面。條件成不成立，它都會執行。"] } },
        { n: "food", a: "0", w: { "5": ["branch", "10 > 50 不成立，所以第 7 行會跳過。"] } }
      ],
      hints: ["先判斷 10 > 50 成不成立。", "把縮排都拿掉再看一次：哪一行才是 if 管的？"]
    },
    {
      id: "5-5",
      ch: 5,
      type: "predict",
      title: "數學課的寫法",
      concept: "&& 與範圍",
      story: ["天機鏡照抄了數學課本上的範圍寫法。人看得懂，石偶卻有自己的算法。"],
      ask: "x 是 50。會印出什麼？",
      code: `#include <stdio.h>

int main()
{
    int x = 50;
    if (1 <= x <= 10)
        printf("in\\n");
    else
        printf("out\\n");
    if (x >= 1 && x <= 10)
        printf("in\\n");
    else
        printf("out\\n");
    return 0;
}`,
      choices: [
        {
          t: `out
out`,
          tag: "range",
          why: "第 6 行會先算 1 <= 50，得到 1，再算 1 <= 10，所以成立。C 不會把它當成範圍。"
        },
        {
          t: `in
in`,
          tag: "logic",
          why: "&& 要兩邊都成立才算成立。50 <= 10 不成立，所以第二個印 out。"
        },
        {
          t: `out
in`,
          tag: "range",
          why: "剛好相反。第 6 行由左往右算，會成立；第 10 行才是正確的範圍寫法。"
        },
        {
          t: `in
out`,
          ok: 1
        }
      ],
      hints: ["第 6 行由左往右算：先算 1 <= x，結果是 1 或 0。", "再拿那個 1 或 0 去和 10 比。"]
    },
    {
      id: "5-6",
      ch: 5,
      type: "parsons",
      title: "高處會下雪",
      concept: "多重分支的順序",
      story: ["爬山要先看天氣。嶺上 3000 公尺以上下雪，1000 公尺以上起霧，再低就放晴。"],
      ask: "讀入高度，印出 Snow、Fog 或 Clear。有兩片用不到。",
      stdin: "1200",
      pre: `#include <stdio.h>

int main()
{
    int h;
    scanf("%d", &h);`,
      post: "}",
      lines: [
        "if (h >= 3000)",
        "    printf(\"Snow\\n\");",
        "else if (h >= 1000)",
        "    printf(\"Fog\\n\");",
        "else",
        "    printf(\"Clear\\n\");",
        "return 0;"
      ],
      fake: [
        { t: "else if (3000 > h >= 1000)", tag: "range", why: "3000 > h 的結果是 1 或 0，再和 1000 比，永遠不成立。" },
        { t: "else (h < 1000)", tag: "elseif", why: "else 後面不能接條件。它本來就代表「前面都不成立」。" }
      ],
      tests: [
        {
          in: "1200",
          out: `Fog
`
        },
        {
          in: "3500",
          out: `Snow
`,
          label: "輸入換成 3500"
        },
        {
          in: "3000",
          out: `Snow
`,
          label: "輸入換成 3000，剛好在邊界"
        },
        {
          in: "200",
          out: `Clear
`,
          label: "輸入換成 200"
        }
      ],
      hints: ["從最高的開始問。3000 以上先挑走，剩下的再問有沒有 1000。", "每個條件的下一行，就是它成立時要印的字。"]
    },
    {
      id: "5-7",
      ch: 5,
      type: "bug",
      title: "停不住的路牌",
      concept: "switch 與 break",
      story: ["路牌上每個方向都有編號。有人喊 2 號，石偶卻多報了一個方向。", "switch 會直接跳到對上的 case，就像電梯到了你按的樓層。沒有遇到 break，它就會繼續往下走。"],
      ask: "輸入 2 只能印出 South。點出少了東西的地方，把它補好。",
      stdin: "2",
      code: `#include <stdio.h>

int main()
{
    int dir;
    scanf("%d", &dir);
    switch (dir) {
        case 1:
            printf("North\\n");
            break;
        case 2:
            printf("South\\n");
        case 3:
            printf("East\\n");
            break;
        default:
            printf("Lost\\n");
    }
    return 0;
}`,
      bad: [12, 13],
      miss: {
        "11": ["fallthrough", "case 2 有對上，石偶也確實從這裡開始。問題是它沒有停下來。"],
        "14": ["fallthrough", "這一行本身沒有錯，只是輸入 2 的時候不該走到這裡。"],
        "17": ["fallthrough", "default 是最後一個，後面沒有東西了，不加 break 也沒關係。"]
      },
      missTag: "fallthrough",
      tests: [
        {
          in: "2",
          out: `South
`
        },
        {
          in: "1",
          out: `North
`,
          label: "輸入換成 1"
        },
        {
          in: "3",
          out: `East
`,
          label: "輸入換成 3"
        },
        {
          in: "9",
          out: `Lost
`,
          label: "輸入換成 9"
        }
      ],
      hints: ["比較 case 1 和 case 2，少了哪一行？", "在 printf(\"South\\n\"); 的下一行加上 break;"]
    },
    {
      id: "5-8",
      ch: 5,
      type: "write",
      title: "關口幾點開門",
      concept: "綜合：if 與範圍",
      story: ["嶺上的關口像郵局一樣，有固定的開門時間。早一點、晚一點都進不去。"],
      ask: "讀入現在是幾點（0～23 的整數）。6 點到 17 點印出 Open，6 和 17 都算；其他時間印出 Closed。",
      stdin: "9",
      show: "Open",
      start: `#include <stdio.h>

int main()
{
    int h;
    
    return 0;
}`,
      tests: [
        {
          in: "9",
          out: `Open
`
        },
        {
          in: "6",
          out: `Open
`,
          label: "輸入換成 6，剛好開門"
        },
        {
          in: "17",
          out: `Open
`,
          label: "輸入換成 17，最後一刻"
        },
        {
          in: "5",
          out: `Closed
`,
          label: "輸入換成 5"
        },
        {
          in: "18",
          out: `Closed
`,
          label: "輸入換成 18"
        }
      ],
      hints: ["有兩個條件要同時成立：h >= 6，而且 h <= 17。", "「而且」寫成 &&。不能寫成 6 <= h <= 17。"]
    },
    {
      id: "5-9",
      ch: 5,
      type: "write",
      boss: 1,
      title: "喚醒指路石偶",
      concept: "首領關：沒有提示",
      story: ["指路石偶只考算術：兩個數字、一個記號，算對就讓路。", "小心，它會出一題誰都算不出來的。"],
      ask: "讀入「整數 記號 整數」，中間各有一個空白。記號是 +、-、*、/ 其中一個。印出計算結果，除法用整數除法，小數直接丟掉。如果是除以 0，就印出 Error。",
      stdin: "17 / 5",
      show: "3",
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          in: "17 / 5",
          out: `3
`
        },
        {
          in: "6 * 7",
          out: `42
`,
          label: "輸入換成 6 * 7"
        },
        {
          in: "12 - 20",
          out: `-8
`,
          label: "輸入換成 12 - 20"
        },
        {
          in: "3 + 4",
          out: `7
`,
          label: "輸入換成 3 + 4"
        },
        {
          in: "9 / 0",
          out: `Error
`,
          label: "輸入換成 9 / 0"
        },
        {
          in: "9 * 0",
          out: `0
`,
          label: "輸入換成 9 * 0"
        }
      ],
      hints: []
    },
    {
      id: "6-1",
      ch: 6,
      type: "trace",
      title: "推了幾圈磨",
      concept: "while",
      story: [
        "指路石偶的石碑底下，露出「交給它的」。刀只刻你交給它的……還缺最後一塊。",
        "過了岔路嶺是盤山道，山路一圈一圈往上繞。石壁上的圖樣像整版郵票，一格一格重複，一格刻錯，整版都不能用。",
        "路旁的石偶在推磨。就像跑操場，每跑一圈之前，它都會先問一次：還要繼續嗎？"
      ],
      ask: "程式跑完時，i 和 sum 各是多少？",
      code: `#include <stdio.h>

int main()
{
    int i = 1, sum = 0;
    while (i <= 4) {
        sum = sum + i;
        i = i + 1;
    }
    printf("%d %d\\n", i, sum);
    return 0;
}`,
      vars: [
        { n: "i", a: "5", w: { "4": ["loopend", "i 是 4 的時候條件還成立，所以會再跑一圈。變成 5 才停下來。"] } },
        {
          n: "sum",
          a: "10",
          w: { "6": ["offbyone", "i 是 4 的時候 4 <= 4 成立，所以 4 也要加進去。"], "15": ["offbyone", "i 變成 5 的時候條件不成立，5 不會加進去。"] }
        }
      ],
      hints: ["畫一張表，每跑一圈就記下 i 和 sum。", "條件要「不成立」，才會離開迴圈。離開的時候 i 是多少？"]
    },
    {
      id: "6-2",
      ch: 6,
      type: "bug",
      title: "走不出去的圈",
      concept: "無窮迴圈",
      story: ["石偶本來要說 Ready，倒數 3、2、1，再說 Go。", "它卻像卡住的影片，一直停在 3，已經喊了三天。"],
      ask: "點出讓迴圈停不下來的那一行，把它修好。",
      code: `#include <stdio.h>

int main()
{
    int n = 3;
    printf("Ready\\n");
    while (n > 0) {
        printf("%d ", n);
        n - 1;
    }
    printf("Go\\n");
    return 0;
}`,
      bad: [9],
      miss: {
        "5": ["infinite", "從 3 開始倒數沒有錯。"],
        "7": ["infinite", "條件沒有寫錯。n 變成 0 就會停，問題是 n 有沒有變。"],
        "8": ["infinite", "訊息說的是程式跑太久，停在這一行只是碰巧。它只是照實印出 n，n 為什麼一直是 3？"]
      },
      missTag: "infinite",
      tests: [
        {
          out: `Ready
3 2 1 Go
`
        },
        {
          out: `Ready
5 4 3 2 1 Go
`,
          label: "師父把 n 改成 5 再跑一次",
          swap: ["n = 3", "n = 5"]
        }
      ],
      hints: ["n - 1 有算出結果，但結果放到哪裡去了？", "要用 = 把結果放回 n。"]
    },
    {
      id: "6-3",
      ch: 6,
      type: "type",
      title: "一行寫三件事",
      concept: "for 的執行順序",
      story: ["跑操場前會先講好三件事：從第幾圈開始、什麼情況下繼續跑、每跑完一圈怎麼記。", "for 就是把這三件事寫在同一行。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    int i;
    for (i = 10; i > 0; i = i - 3)
        printf("%d ", i);
    printf("\\n%d\\n", i);
    return 0;
}`,
      answer: `10 7 4 1
-2`,
      wrong: [
        ["^7", "fororder", "i = i - 3 是每一圈的最後才做，所以第一圈的 i 還是 10。"],
        ["1 -2(\\n|$)", "loopend", "i 是 -2 的時候條件不成立，不會在迴圈裡印出來。"],
        ["\\n1$", "loopend", "印完 1 之後，i 還會再減 3，然後才發現條件不成立。"],
        ["\\n0$", "loopend", "i 每次減 3，1 的下一個是 -2，不會剛好停在 0。"]
      ],
      hints: ["順序是：設定開始、檢查條件、做事、改變 i，再回去檢查條件。", "最後一行印的是離開迴圈之後的 i。"]
    },
    {
      id: "6-4",
      ch: 6,
      type: "predict",
      title: "多出來的一點",
      concept: "for 後面的分號",
      story: ["這段銘文只比正確的多了一個小符號，結果卻差很多。", "i++ 就是「i 加 1」，是 i = i + 1 的簡寫。"],
      ask: "會印出什麼？看仔細一點。",
      code: `#include <stdio.h>

int main()
{
    int i;
    for (i = 1; i <= 3; i++);
        printf("Hello %d\\n", i);
    return 0;
}`,
      choices: [
        {
          t: `Hello 1
Hello 2
Hello 3`,
          tag: "loopsemi",
          why: "第 6 行最後有分號，所以迴圈每一圈都沒做事。printf 在迴圈外面。"
        },
        { t: "Hello 4", ok: 1 },
        { t: "Hello 3", tag: "loopend", why: "i 要變成 4，i <= 3 才會不成立，迴圈才會結束。" },
        { t: "Hello 1", tag: "loopsemi", why: "迴圈還是跑了三圈，只是每一圈都沒做事。輪到 printf 時，i 已經改變了。" }
      ],
      hints: ["看第 6 行的最後面。那個分號本身就是一個「什麼都不做」的敘述。", "迴圈空轉完之後，i 是多少？"]
    },
    {
      id: "6-5",
      ch: 6,
      type: "parsons",
      title: "從一加到你說的數",
      concept: "用迴圈累加",
      story: ["存錢筒每天多放一點，最後再一起算。迴圈也可以這樣，一圈加一個數。", "sum += i 就是「把 i 加進 sum」，是 sum = sum + i 的簡寫。"],
      ask: "讀入 n，印出從 1 加到 n 的總和。有兩片用不到。",
      stdin: "10",
      pre: `#include <stdio.h>

int main()
{
    int n, i;`,
      post: "}",
      lines: [
        "int sum = 0;",
        "scanf(\"%d\", &n);",
        "for (i = 1; i <= n; i++)",
        "    sum += i;",
        "printf(\"%d\\n\", sum);",
        "return 0;"
      ],
      fake: [
        { t: "int sum;", tag: "uninit", why: "sum 要從 0 開始加。沒有給初值，裡面是垃圾值。" },
        { t: "for (i = 1; i < n; i++)", tag: "offbyone", why: "i < n 會在 n 之前就停下來，少加最後一個數。" }
      ],
      tests: [
        {
          in: "10",
          out: `55
`
        },
        {
          in: "1",
          out: `1
`,
          label: "輸入換成 1"
        },
        {
          in: "4",
          out: `10
`,
          label: "輸入換成 4"
        }
      ],
      hints: ["開始累加之前，要先準備好兩樣東西：n 和歸零的 sum。", "總和要等迴圈全部跑完才印。"]
    },
    {
      id: "6-6",
      ch: 6,
      type: "predict",
      title: "先做再問",
      concept: "do…while",
      story: ["有的店先付錢再吃，有的店先吃再付錢。迴圈也有兩種：先問再做，或是先做再問。", "n-- 就是「n 減 1」，是 n = n - 1 的簡寫。"],
      ask: "n 一開始就是 0。會印出什麼？",
      code: `#include <stdio.h>

int main()
{
    int n = 0;
    while (n > 0) {
        printf("while\\n");
        n--;
    }
    do {
        printf("do\\n");
        n--;
    } while (n > 0);
    return 0;
}`,
      choices: [
        {
          t: `while
do`,
          tag: "dowhile",
          why: "while 會先問條件。0 > 0 不成立，所以一圈都沒跑。"
        },
        { t: "（什麼都沒印）", tag: "dowhile", why: "do…while 會先做一次，再問條件，所以至少會印一次。" },
        { t: "do", ok: 1 },
        {
          t: `do
do`,
          tag: "dowhile",
          why: "做完第一次之後 n 是 -1，-1 > 0 不成立，所以不會有第二次。"
        }
      ],
      hints: ["看條件寫在迴圈的前面還是後面。"]
    },
    {
      id: "6-7",
      ch: 6,
      type: "type",
      title: "跳過與離開",
      concept: "continue 與 break",
      story: ["聽歌的時候，可以跳過這一首，也可以直接關掉不聽。", "迴圈也有這兩種：一種跳過這一圈，一種直接離開。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    int i;
    for (i = 1; i <= 6; i++) {
        if (i == 3)
            continue;
        if (i == 5)
            break;
        printf("%d ", i);
    }
    printf("\\n%d\\n", i);
    return 0;
}`,
      answer: `1 2 4
5`,
      wrong: [
        ["^1 2 3", "contbreak", "i 是 3 的時候遇到 continue，這一圈剩下的 printf 會跳過。"],
        ["^1 2(\\n|$)", "contbreak", "continue 只跳過這一圈，迴圈還會繼續跑 i = 4。"],
        ["^1 2 4 [56]", "contbreak", "break 會直接離開整個迴圈，5 和 6 都不會在迴圈裡印出來。"],
        ["\\n[67]$", "loopend", "break 離開的時候不會再做 i++，所以 i 停在 5。"],
        ["\\n4$", "loopend", "i 變成 5 之後才遇到 break，所以離開時 i 是 5。"]
      ],
      hints: ["continue 是跳到下一圈，break 是離開整個迴圈。", "一圈一圈走：i 是 1、2、3、4、5 的時候，各會碰到哪一行？"]
    },
    {
      id: "6-8",
      ch: 6,
      type: "bug",
      title: "圈裡還有圈",
      concept: "巢狀迴圈",
      story: ["還記得守門石偶的四層三角形嗎？那時候你是一行一行刻的。", "天機鏡改用兩層迴圈：外圈決定現在是第幾層，內圈決定這一層有幾顆星。就像外圈管樓層，內圈管房間。可是星星少了。"],
      ask: "第 1 層要有 1 顆星，第 4 層要有 4 顆。點出出錯的那一行，把它修好。",
      code: `#include <stdio.h>

int main()
{
    int i, j;
    for (i = 1; i <= 4; i++) {
        for (j = 1; j < i; j++)
            printf("*");
        printf("\\n");
    }
    return 0;
}`,
      bad: [7],
      miss: {
        "6": ["nested", "外圈跑了 4 次，層數是對的。少的是每一層的星星。"],
        "8": ["nested", "一次印一顆星沒有錯。問題是印了幾次。"],
        "9": ["nested", "每一層印完才換行，位置是對的。"]
      },
      missTag: "nested",
      tests: [
        {
          out: `*
**
***
****
`
        }
      ],
      hints: ["i 是 1 的時候，j 從 1 開始，1 < 1 成立嗎？", "第 i 層要印 i 顆星，內圈就要剛好跑 i 次。"]
    },
    {
      id: "6-9",
      ch: 6,
      type: "write",
      title: "喊到零為止",
      concept: "綜合：迴圈與輸入",
      story: ["超商店員刷條碼時，不知道客人買了幾樣，只能一直刷到沒有為止。", "山上的挑夫也一樣，一批一批地報重量，報到 0 就是結束。"],
      ask: "一直讀入整數，讀到 0 就停，最後印出總和。",
      stdin: "5 8 2 0",
      show: "Total = 15",
      start: `#include <stdio.h>

int main()
{
    int x;
    
    return 0;
}`,
      tests: [
        {
          in: "5 8 2 0",
          out: `Total = 15
`
        },
        {
          in: "0",
          out: `Total = 0
`,
          label: "輸入換成 0，一批都沒有"
        },
        {
          in: "-3 10 4 0 99",
          out: `Total = 11
`,
          label: "輸入換成 -3 10 4 0 99"
        }
      ],
      hints: ["先讀一個數字，再用 while 檢查它是不是 0。", "迴圈裡做兩件事：加進總和，再讀下一個數字。總和記得從 0 開始。"]
    },
    {
      id: "6-10",
      ch: 6,
      type: "write",
      boss: 1,
      title: "喚醒推磨石偶",
      concept: "首領關：沒有提示",
      story: ["推磨石偶一輩子都在繞圈，想看一次山的樣子。", "它說幾層，你就刻幾層。"],
      ask: "讀入層數 n（1～9），用 * 印出置中的金字塔。第 1 層有 1 顆星，每往下一層多 2 顆，最後一層的左邊沒有空白。",
      stdin: "3",
      dots: 1,
      show: `  *
 ***
*****`,
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          in: "3",
          out: `  *
 ***
*****
`
        },
        {
          in: "1",
          out: `*
`,
          label: "輸入換成 1"
        },
        {
          in: "5",
          out: `    *
   ***
  *****
 *******
*********
`,
          label: "輸入換成 5"
        }
      ],
      hints: []
    }
  ],
  tags: {
    truth: "不知道比較的結果是 1 或 0",
    mod: "% 取餘數弄錯",
    elseif: "else if 和分開的 if 分不清",
    branch: "沒看清楚哪一條分支會執行",
    eqassign: "= 和 == 分不清",
    brace: "以為縮排就算在 if 裡面",
    range: "用 a <= x <= b 判斷範圍",
    logic: "&& 和 || 分不清",
    fallthrough: "switch 漏了 break",
    loopend: "迴圈結束時的值弄錯",
    offbyone: "迴圈多跑或少跑一圈",
    fororder: "for 三個位置的順序弄錯",
    loopsemi: "迴圈後面多了分號",
    dowhile: "while 和 do…while 分不清",
    contbreak: "break 和 continue 分不清",
    nested: "內圈和外圈的分工弄錯"
  },
  epilogue: [
    "五尊石偶都醒了。最後一塊石碑底下，只有一個「字」。拼起來是：刀只刻你交給它的字。",
    "原來天機鏡從來沒有刻錯。它一直照著收到的圖刻。錯的是圖，只是沒有人看得懂，也就沒有人發現。",
    "天機鏡重新亮了起來，問你要不要讓它繼續代刻。",
    "「你可以問它問題，」師父說，「但刻上去的每一個字，你都要自己看得懂。」",
    "山的另一邊燈火通明，那就是晶圓城。城裡的人會替常用的銘文取名字，要用的時候喊一聲就好。"
  ],
  next: { name: "晶圓城", text: "函式與陣列。山後的燈火已經看得見了，之後開通。" }
});
