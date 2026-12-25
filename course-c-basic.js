/* 課程檔：斷碑行。可以用遊戲裡的「關卡編輯器」修改，也可以直接改這個檔案。 */
COURSE({
  id: "c-basic",
  title: "斷碑行",
  intro: "天機鏡以光為刀，替天下人刻字。如今石碑斷裂，守碑的石偶也睡著了。新興銘文師們，你們需要讀懂銘文，親手把它們喚醒。",
  chapters: [
    { id: 1, name: "石甦村", topic: "輸出、變數、指定", slides: "ch01", golem: "守門石偶", look: 1 },
    { id: 2, name: "量器谷", topic: "型態、進位、字元、溢位", slides: "ch02", golem: "量斗石偶", look: 2 },
    { id: 3, name: "傳聲港", topic: "格式化輸出、scanf", slides: "ch03", golem: "號角石偶", look: 3 },
    { id: 4, name: "算盤橋", topic: "算術、遞增、轉型、邏輯", slides: "ch04", golem: "算盤石偶", look: 2 },
    { id: 5, name: "岔路嶺", topic: "比較、if、switch", slides: "ch05", golem: "指路石偶", look: 1 },
    {
      id: 6,
      name: "盤山道",
      topic: "while、for、巢狀迴圈",
      slides: "ch06",
      golem: "推磨石偶",
      look: 2,
      end: [
        "六尊石偶都醒了。最後一塊石碑底下，只有一個「字」。拼起來是：刀只刻你交給它的字。",
        "原來天機鏡從來沒有刻錯。它一直照著收到的字刻。錯的是送來的字，只是沒有人讀得懂，也就沒有人發現。",
        "天機鏡重新亮了起來，問你要不要讓它繼續代刻。",
        "「你可以問它問題，」師父說，「但刻上去的每一個字，你都要自己讀得懂。」",
        "山的另一邊燈火通明，那就是晶圓城。城裡的人會替常用的銘文取名字，要用的時候喊一聲就好。"
      ]
    },
    { id: 7, name: "晶圓城", topic: "函式、參數、遞迴", slides: "ch07", golem: "傳令石偶", look: 3 },
    { id: 8, name: "格子倉", topic: "陣列、排序、二維陣列", slides: "ch08", golem: "倉管石偶", look: 1 },
    { id: 9, name: "門牌巷", topic: "位址、指標、傳址", slides: "ch09", golem: "帶路石偶", look: 2 },
    { id: 10, name: "招牌街", topic: "字串、命令列參數", slides: "ch10", golem: "招牌石偶", look: 3 },
    { id: 11, name: "登記所", topic: "結構、聯集", slides: "ch11", golem: "登記石偶", look: 1 },
    { id: 12, name: "檔案庫", topic: "讀檔、寫檔、接續寫入", slides: "ch12", golem: "藏書石偶", look: 2 },
    { id: 13, name: "天機塔", topic: "鏈結串列、成績管理", slides: "ch13", golem: "守塔石偶", look: 3 }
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
        "它以光為刀，眨眼間刻完千萬字，天下人都把字送來請它代刻。",
        "天搖地動，天機鏡不再工作，石碑接連斷裂，守碑的石偶也睡著了。",
        "會請天機鏡刻銘文的人很多，但現在讀得懂石碑上銘文的一個也沒有。",
        "你是新來的銘文師，師父只交代你一句：「碑能修。但你得先讀懂，它原本想說什麼。」"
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
      ask: "程式跑完時，num 和 square 各是多少？",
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
      title: "天機鏡刻錯了",
      concept: "分號與編譯訊息",
      story: ["這段銘文是天機鏡以前刻的，石偶卻還是睡著，叫不醒。", "電腦會說它在哪一行卡住。不過就像天花板漏水，滴水的地方不一定就是破洞的地方。"],
      ask: "應該印出 Left arm up，再印出 Right arm up。先讀錯誤訊息，再點出出錯的那一行，把它修好。",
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
      story: ["這段也是天機鏡刻的，怎麼看都沒問題，石偶就是不醒。", "打字時忘了切換中文輸入法，很容易留下這種錯。以後你自己也一定會遇到。"],
      ask: "應該印出 Power = 7。點出出錯的那一行，把它修好。",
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
      concept: "宣告、計算、輸出",
      story: ["石碑斷成好幾塊，像一盒打翻的拼圖，裡面還混進兩塊假的。"],
      ask: "把碎片排好，算出長方形的面積，印出 Area = 24。有兩片用不到。",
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
      story: ["三個石匣排成一排，天機鏡只在最後面刻了 = 30。"],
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
      story: ["讀過了，也修過了，現在換你親手刻。", "寫完之後，師父會拿你寫的程式考你一題。"],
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
      story: ["守門石偶就像村口的警衛，要看到完整的石碑才肯醒來。", "這一關沒有提示，不過需要的東西你都學過了。"],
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
      title: "藏在字裡的數字",
      concept: "char 與 ASCII",
      story: [
        "守門石偶醒了。它的石碑底下，露出從前刻工留下的一個字：「刀」。",
        "往西走是量器谷。谷裡的人常說：「差一點，就是全錯。」",
        "這裡的石匣像便當盒，有大有小，每種只裝得下合適的東西。",
        "最小的一種叫 char。它裝的其實是數字，可以當成字來讀，也可以當成數字來讀。"
      ],
      ask: "這段程式會印出什麼？（電腦裡每個字都有編號，A 是 65，這套編號叫 ASCII。）",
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
      title: "谷裡的三把尺",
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
      title: "長得很像的 10",
      concept: "八進位與十六進位常數",
      story: ["天機鏡刻了三個「10」，看起來差不多，三個石匣的重量卻不一樣。"],
      ask: "程式跑完時，a、b、c 各是多少？請換成平常用的十進位。",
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
      ask: "應該印出 3.5。點出出錯的那一行，把它修好。",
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
      title: "裝不下的石匣",
      concept: "short 與溢位",
      story: ["short 是比較小的石匣，只有 2 個位元組，最多放到 32767。", "就像杯子已經裝滿了，再多加一滴會怎樣？"],
      ask: "這段程式會印出什麼？",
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
      concept: "型態的選擇",
      story: ["湯要用碗裝，飯要用便當盒裝，每樣東西都要放進合適的石匣。", "碎片裡有兩片是天機鏡刻錯的。"],
      ask: "把碎片排好，印出 A 16 172.5。有兩片用不到。",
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
      title: "三把尺各量一次",
      concept: "綜合：進位輸出",
      story: ["谷主給你一個重量，要你用三把尺各量一次。"],
      ask: "宣告整數 n = 100，依序用十進位、八進位、十六進位印出來，一行一個。",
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
      ask: "宣告字元 ch = 'H'，印出三行：這個字、它的前一個字、它的後一個字。每行先印字，再用 \\t 隔開，最後印它的 ASCII 編號。",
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
      title: "排整齊的旗號",
      concept: "寬度、靠左、補零",
      story: [
        "量斗石偶醒了。它的石碑底下也露出兩個字：「只刻」。",
        "再往西是傳聲港，天機鏡當年就在這裡上岸。老船工說：「鏡是海外買來的，手藝是自己練出來的。」",
        "港口的旗號要像收據上的金額一樣排整齊，船才看得懂。",
        "%5d 的 5，意思是「至少要佔 5 格」。"
      ],
      ask: "這段程式會印出什麼？（· 代表一個空白。）",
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
      title: "大概的數字",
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
      concept: "scanf 與 &",
      story: ["scanf 像外送員，要有地址才能把餐點送到。", "天機鏡沒有給地址，只說了屋子裡現在放著什麼。"],
      ask: "輸入 16 應該印出 Age = 16。點出出錯的那一行，把它修好。",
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
      ask: "輸入是 123 -987 abc。程式跑完時，n、i、j、k 各是多少？",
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
      title: "碼頭的兩批貨",
      concept: "輸入、計算、輸出",
      story: ["碼頭來了兩批貨，就像兩張帳單，石偶要幫忙加出總數。"],
      ask: "把碎片排好，讀入兩個整數，印出加起來的結果。有兩片用不到。",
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
      story: ["這次天機鏡有刻地址（&），程式也沒有當掉，印出來的身高卻很奇怪。", "這種錯最可怕，因為看起來就像成功了。"],
      ask: "輸入 172.5 應該印出 172.5 cm。點出出錯的那一行，把它修好。",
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
      ask: "讀入四位數的日期和名字，中間有一個空白（名字最多 19 個英文字母），照範例的格式印出兩行。",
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
      id: "4-1",
      ch: 4,
      type: "predict",
      title: "分不完的糖果",
      concept: "/ 與 %",
      story: [
        "號角石偶醒了。它的石碑底下露出一個字：「你」。三塊連起來念：刀只刻你。師父聽了，很久沒有說話。",
        "再往西是算盤橋，過橋要先算對帳。",
        "17 顆糖分給 5 個人，每人幾顆用 / 算，剩下幾顆用 % 算。"
      ],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>

int main()
{
    int candy = 17, people = 5;
    printf("%d\\n", candy / people);
    printf("%d\\n", candy % people);
    printf("%d\\n", people % candy);
    return 0;
}`,
      choices: [
        {
          t: `3.4
2
0`,
          tag: "intdiv",
          why: "17 和 5 都是整數，除出來也是整數，小數會直接丟掉。"
        },
        {
          t: `3
2
0`,
          tag: "mod",
          why: "5 除以 17，一個人連 1 顆都分不到，所以 5 顆全部剩下來。"
        },
        {
          t: `3
2
5`,
          ok: 1
        },
        {
          t: `3
4
5`,
          tag: "mod",
          why: "% 是「剩下幾顆」，不是小數點後面的數字。17 - 3×5 = 2。"
        }
      ],
      hints: ["17 = 3 × 5 + 2。", "5 % 17：分不出去的時候，全部都是剩下的。"]
    },
    {
      id: "4-2",
      ch: 4,
      type: "type",
      title: "算盤的規矩",
      concept: "運算的優先順序",
      story: ["橋上的算盤有規矩：先乘除，後加減，括號最大。", "一樣大的時候，就像排隊，從左邊開始算。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    printf("%d\\n", 2 + 3 * 4);
    printf("%d\\n", (2 + 3) * 4);
    printf("%d\\n", 20 / 4 * 5);
    printf("%d\\n", 10 - 4 - 3);
    return 0;
}`,
      answer: `14
20
25
3`,
      wrong: [
        ["^20", "precedence", "乘法比加法先算，所以第一行是 2 + 12。"],
        ["^14\\n14", "precedence", "第二行有括號，要先算 2 + 3。"],
        ["^14\\n20\\n1$|^14\\n20\\n1\\n", "precedence", "/ 和 * 一樣大，從左邊開始算：先 20 / 4，再乘以 5。"],
        ["\\n9$", "precedence", "減法也是從左邊開始算：先 10 - 4，再減 3。"]
      ],
      hints: ["* 和 / 一樣大，+ 和 - 一樣大。", "一樣大的，從左邊先算。"]
    },
    {
      id: "4-3",
      ch: 4,
      type: "trace",
      title: "先吃還是先付錢",
      concept: "i++ 與 ++i",
      story: ["兩個符號都是「加 1」，差別只在時間。", "i++ 像先吃飯再付錢：先把現在的值拿去用，再加 1。", "++i 像先付錢再吃飯：先加 1，再拿去用。"],
      ask: "程式跑完時，i、a、b 各是多少？",
      code: `#include <stdio.h>

int main()
{
    int i = 5, a, b;
    a = i++;
    b = ++i;
    printf("%d %d %d\\n", i, a, b);
    return 0;
}`,
      vars: [
        {
          n: "i",
          a: "7",
          w: { "5": ["incdec", "i++ 和 ++i 都會真的改變 i。"], "6": ["incdec", "i 加了兩次 1，第 6 行一次，第 7 行一次。"] }
        },
        { n: "a", a: "5", w: { "6": ["incdec", "i++ 是先把 5 交給 a，之後 i 才變成 6。"] } },
        {
          n: "b",
          a: "7",
          w: { "5": ["incdec", "第 6 行已經讓 i 變成 6 了。"], "6": ["incdec", "++i 會先加 1。第 6 行之後 i 是 6，再加 1 才交給 b。"] }
        }
      ],
      hints: ["第 6 行分兩步：先把 i 放進 a，再讓 i 加 1。", "第 7 行也分兩步，但順序相反。"]
    },
    {
      id: "4-4",
      ch: 4,
      type: "type",
      title: "懶人的記帳法",
      concept: "+=、*=、%=",
      story: ["記帳的人都很懶，「存款 = 存款 + 5」會縮短寫成「存款 += 5」。", "右邊不管多長，都要先整個算完，再和左邊的石匣算。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    int x = 10;
    x += 5;
    printf("%d\\n", x);
    x *= 2 + 1;
    printf("%d\\n", x);
    x %= 7;
    printf("%d\\n", x);
    return 0;
}`,
      answer: `15
45
3`,
      wrong: [
        ["^5\\b", "compound", "x += 5 是「再加 5」，不是「變成 5」。"],
        ["^15\\n31", "compound", "右邊要先整個算完：2 + 1 是 3，再拿 x 乘以 3。"],
        ["^15\\n45\\n6", "mod", "45 除以 7 是 6，餘數是 3。% 要的是餘數。"]
      ],
      hints: ["x *= 2 + 1 等於 x = x * (2 + 1)。", "45 = 6 × 7 + 3。"]
    },
    {
      id: "4-5",
      ch: 4,
      type: "bug",
      title: "不會滾的水",
      concept: "整數除法",
      story: ["攝氏 100 度，水就滾了，換成華氏是 212 度。", "天機鏡照著公式刻，石偶卻說只有 132 度。公式沒有抄錯，錯在石偶計算的方式。"],
      ask: "輸入 100 應該印出 212.0。點出出錯的那一行，把它修好。",
      stdin: "100",
      code: `#include <stdio.h>

int main()
{
    double c, f;
    scanf("%lf", &c);
    f = 9 / 5 * c + 32;
    printf("%.1f\\n", f);
    return 0;
}`,
      bad: [7],
      miss: {
        "5": ["type", "c 和 f 都裝得下小數，問題出在算的時候。"],
        "6": ["scanfType", "double 用 %lf 讀，這行是對的。"],
        "8": ["precision", "%.1f 沒有問題，f 在印出來之前就已經錯了。"]
      },
      missTag: "intdiv",
      tests: [
        {
          in: "100",
          out: `212.0
`
        },
        {
          in: "37",
          out: `98.6
`,
          label: "輸入換成 37"
        }
      ],
      hints: ["先看最左邊：9 / 5 兩邊都是整數，結果是多少？", "讓其中一個變成小數，例如 9.0 / 5。"]
    },
    {
      id: "4-6",
      ch: 4,
      type: "predict",
      title: "遊樂園的門票",
      concept: "&&、||、!",
      story: ["進遊樂園要「有票，而且身高夠」。買學生票要「帶學生證，或者帶在學證明」。", "「而且」寫成 &&，「或者」寫成 ||，「不是」寫成 !。", "在石偶眼裡，0 是不成立，其他數字都算成立。"],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>

int main()
{
    int a = 5, b = 0;
    printf("%d %d %d\\n", a && b, a || b, !a);
    return 0;
}`,
      choices: [
        { t: "0 1 0", ok: 1 },
        { t: "0 5 0", tag: "truth", why: "|| 不會把 5 直接交出來，結果只會是 1 或 0。" },
        { t: "0 5 -5", tag: "logic", why: "! 不是負號，是「相反」。5 算成立，相反就是不成立，也就是 0。" },
        { t: "1 1 0", tag: "logic", why: "&& 要兩邊都成立。b 是 0，所以不成立。" }
      ],
      hints: ["5 不是 0，所以算成立。", "結果只會是 1 或 0。"]
    },
    {
      id: "4-7",
      ch: 4,
      type: "parsons",
      title: "哪一科比較重",
      concept: "加權平均",
      story: ["算學期成績的時候，每一科的重要程度不一樣，就像煮湯，水多、鹽少。", "這裡 C 語言佔 0.4，微積分佔 0.3，計概佔 0.3。"],
      ask: "把碎片排好，依序讀入 C 語言、微積分、計概的分數，印出加權平均，小數 1 位。有兩片用不到。",
      stdin: "80 90 70",
      pre: `#include <stdio.h>

int main()
{`,
      post: "}",
      lines: [
        "double c, math, cs, avg;",
        "scanf(\"%lf %lf %lf\", &c, &math, &cs);",
        "avg = c * 0.4 + math * 0.3 + cs * 0.3;",
        "printf(\"%.1f\\n\", avg);",
        "return 0;"
      ],
      fake: [
        { t: "scanf(\"%f %f %f\", &c, &math, &cs);", tag: "scanfType", why: "double 要用 %lf 讀。%f 是給 float 用的。" },
        { t: "avg = c + math + cs * 0.3;", tag: "expr", why: "每一科都要先乘上自己的比重，再加起來。" }
      ],
      tests: [
        {
          in: "80 90 70",
          out: `80.0
`
        },
        {
          in: "100 60 50",
          out: `73.0
`,
          label: "輸入換成 100 60 50"
        }
      ],
      hints: ["先讀分數，才能算平均。", "每一科都要乘上比重。"]
    },
    {
      id: "4-8",
      ch: 4,
      type: "write",
      title: "雜貨店找零錢",
      concept: "綜合：/ 與 %",
      story: ["橋頭的雜貨店要找錢。老闆希望錢幣越少越好，所以先給 50 元，再給 10 元、5 元，最後才給 1 元。"],
      ask: "讀入要找的金額，印出 50、10、5、1 元各要幾個，一行一種，照範例的格式。",
      stdin: "187",
      show: `50 x 3
10 x 3
5 x 1
1 x 2`,
      start: `#include <stdio.h>

int main()
{
    int money;
    scanf("%d", &money);
    return 0;
}`,
      tests: [
        {
          in: "187",
          out: `50 x 3
10 x 3
5 x 1
1 x 2
`
        },
        {
          in: "49",
          out: `50 x 0
10 x 4
5 x 1
1 x 4
`,
          label: "輸入換成 49"
        },
        {
          in: "500",
          out: `50 x 10
10 x 0
5 x 0
1 x 0
`,
          label: "輸入換成 500"
        }
      ],
      hints: ["50 元要幾個？用 / 算。還剩多少錢？用 % 算。", "給完 50 元之後，把 money 換成剩下的錢，再用同樣的方法算 10 元。"]
    },
    {
      id: "4-9",
      ch: 4,
      type: "write",
      boss: 1,
      title: "喚醒算盤石偶",
      concept: "首領關：沒有提示",
      story: ["算盤石偶守了一輩子的橋，它只記得自己站了幾秒。", "「幫我換成時、分、秒，」它說，「像電子鐘那樣，每一格都要兩位數。」"],
      ask: "讀入秒數（0～86399），印成 時:分:秒，每一格都是兩位數，不夠就補 0。",
      stdin: "3661",
      show: "01:01:01",
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          in: "3661",
          out: `01:01:01
`
        },
        {
          in: "86399",
          out: `23:59:59
`,
          label: "輸入換成 86399"
        },
        {
          in: "59",
          out: `00:00:59
`,
          label: "輸入換成 59"
        }
      ],
      outTag: [["^1:1:1", "zero", "每一格都要兩位數，不夠的前面補 0。"]],
      hints: []
    },
    {
      id: "5-1",
      ch: 5,
      type: "predict",
      title: "石偶的電燈開關",
      concept: "比較的結果",
      story: [
        "算盤石偶醒了。它的石碑底下露出兩個字：「交給」。刀只刻你交給……後面還有。",
        "再往西是岔路嶺，霧散了一些，看得見路了。",
        "嶺上的石偶像電燈開關，只有兩種回答：成立是 1，不成立是 0。"
      ],
      ask: "這段程式會印出什麼？（% 是算餘數，例如 10 % 3 是 1。）",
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
      story: ["這一關的通關密碼是 7。天機鏡刻好之後，不管輸入幾號，石偶都放行。", "電腦沒有說哪裡錯，因為這樣寫它也看得懂，只是意思和你想的不一樣。"],
      ask: "輸入 5 應該印出 Stop。點出出錯的那一行，把它修好。",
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
      concept: "if 與大括號",
      story: ["每行前面的空格是排給人看的，石偶根本不看。", "沒有大括號 { } 的時候，if 只管緊接在後面的那一件事。"],
      ask: "程式跑完時，gold 和 food 各是多少？",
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
      ask: "x 是 50。這段程式會印出什麼？",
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
      ask: "把碎片排好，讀入高度，印出 Snow、Fog 或 Clear。有兩片用不到。",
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
      story: ["天機鏡替每個方向都編了號。有人喊 2 號，石偶卻多報了一個方向。", "switch 會直接跳到對上的 case，就像電梯到了你按的樓層。沒有遇到 break，它就會繼續往下走。"],
      ask: "輸入 2 應該只印出 South。點出少了東西的地方，把它補好。",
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
      concept: "while 迴圈",
      story: [
        "指路石偶醒了。它的石碑底下露出兩個字：「它的」。刀只刻你交給它的……還缺最後一塊。",
        "再往西是盤山道，山路一圈一圈往上繞。石壁上的圖樣像整版郵票，一格一格重複，一格刻錯，整版都不能用。",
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
      story: ["天機鏡要石偶先說 Ready，倒數 3、2、1，再說 Go。", "石偶卻像卡住的影片，一直停在 3，已經喊了三天。"],
      ask: "應該印出 Ready，再印出 3 2 1 Go。點出出錯的那一行，把它修好。",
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
      concept: "for 迴圈的範圍",
      story: ["這段銘文只比正確的多了一個小符號，結果卻差很多。", "i++ 就是「i 加 1」，是 i = i + 1 的簡寫。"],
      ask: "看仔細一點。這段程式會印出什麼？",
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
      title: "存錢筒裡的錢",
      concept: "迴圈與累加",
      story: ["存錢筒每天多放一點，最後再一起算。迴圈也可以這樣，一圈加一個數。", "sum += i 就是「把 i 加進 sum」，是 sum = sum + i 的簡寫。"],
      ask: "把碎片排好，讀入 n，印出從 1 加到 n 的總和。有兩片用不到。",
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
      concept: "do while 迴圈",
      story: ["有的店先付錢再吃，有的店先吃再付錢。迴圈也有兩種：先問再做，或是先做再問。", "n-- 就是「n 減 1」，是 n = n - 1 的簡寫。"],
      ask: "n 一開始就是 0。這段程式會印出什麼？",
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
      title: "跳過這一首歌",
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
      ask: "應該印出四層的三角形，第 1 層 1 顆星，第 4 層 4 顆星。點出出錯的那一行，把它修好。",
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
    },
    {
      id: "7-1",
      ch: 7,
      type: "type",
      title: "喊名字就會動",
      concept: "函式的呼叫",
      story: [
        "翻過山就是晶圓城。這裡的石碑薄得像紙，叫做晶圓；刻在上面的銘文，叫做電路。",
        "電路一共七層，一層一層刻在同一塊晶圓上，少一層都不會動。",
        "城裡的人很忙，不會每次都從頭刻。常用的銘文先取個名字，要用時喊一聲就好，像點餐時說「三號餐」。",
        "這種有名字的銘文，叫做函式。"
      ],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

void hello()
{
    printf("Hello\\n");
}

int main()
{
    printf("Start\\n");
    hello();
    hello();
    printf("End\\n");
    return 0;
}`,
      answer: `Start
Hello
Hello
End`,
      wrong: [
        ["^Hello", "callorder", "程式一定從 main 開始，不是從最上面開始。hello 寫在上面，只是先把名字準備好。"],
        ["^Start\\nHello\\nEnd$", "callorder", "hello 被喊了兩次，所以會做兩次。"],
        ["^Start\\nEnd", "callorder", "喊到 hello() 時，會先跳去做完它，再回來做下一行。"]
      ],
      hints: ["從 main 的第一行開始讀。", "看到 hello(); 就跳上去做，做完再回來。"]
    },
    {
      id: "7-2",
      ch: 7,
      type: "predict",
      title: "函式果汁機",
      concept: "參數與回傳值",
      story: ["函式像果汁機。放進去的水果叫參數，倒出來的果汁叫回傳值。", "沒有 return，果汁就會留在機器裡，外面拿不到。"],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>

int add(int a, int b)
{
    return a + b;
}

int main()
{
    int x = add(3, 4);
    printf("%d %d\\n", x, add(x, 1));
    return 0;
}`,
      choices: [
        { t: "3 4", tag: "param", why: "3 和 4 是放進去的東西。x 拿到的是 return 出來的結果。" },
        { t: "7 8", ok: 1 },
        { t: "7 7", tag: "param", why: "第二次放進去的是 x 和 1，也就是 7 和 1。" },
        { t: "7 1", tag: "retval", why: "add(x, 1) 會先算完，再把結果交回來印。" }
      ],
      hints: ["add(3, 4) 會變成 return 後面的結果。", "第二次呼叫時，a 是 7，b 是 1。"]
    },
    {
      id: "7-3",
      ch: 7,
      type: "bug",
      title: "沒有人接的果汁",
      concept: "函式的回傳值",
      story: ["天機鏡刻的函式算對了，也把結果交出來了，可是畫面上還是 0。", "就像果汁倒出來，下面卻沒有放杯子。"],
      ask: "應該印出 25。點出出錯的那一行，把它修好。",
      code: `#include <stdio.h>

int square(int x)
{
    return x * x;
}

int main()
{
    int n = 5;
    int ans = 0;
    square(n);
    printf("%d\\n", ans);
    return 0;
}`,
      bad: [12],
      miss: {
        "5": ["retval", "這行有算對，也有交出來。問題是交出來之後。"],
        "11": ["uninit", "先設成 0 是好習慣。問題是後來沒有人改它。"],
        "13": ["retval", "它照實印出 ans，只是 ans 一直是 0。"]
      },
      missTag: "retval",
      tests: [
        {
          out: `25
`
        },
        {
          out: `81
`,
          swap: ["n = 5", "n = 9"],
          label: "把 n 改成 9 再跑一次"
        }
      ],
      hints: ["square(n) 的結果放到哪裡去了？", "用 = 把結果放進 ans。"]
    },
    {
      id: "7-4",
      ch: 7,
      type: "trace",
      title: "給你的是影本",
      concept: "傳值呼叫",
      story: ["把作業借給同學影印，同學在影本上亂畫，你的正本不會變。", "把變數交給函式也是這樣，函式拿到的是一份影本。"],
      ask: "程式跑完時，a 和 b 各是多少？",
      code: `#include <stdio.h>

void change(int n)
{
    n = 100;
}

int twice(int n)
{
    return n * 2;
}

int main()
{
    int a = 7, b = 7;
    change(a);
    b = twice(b);
    printf("%d %d\\n", a, b);
    return 0;
}`,
      vars: [
        { n: "a", a: "7", w: { "100": ["byvalue", "change 改的是自己那份影本，正本 a 沒有變。"] } },
        {
          n: "b",
          a: "14",
          w: { "7": ["retval", "twice 有把結果 return 出來，而且用 b = 接住了。"], "100": ["byvalue", "change 拿到的是 a 的影本，和 b 沒有關係。"] }
        }
      ],
      hints: ["change 裡的 n 是新的石匣，只是一開始放了和 a 一樣的值。", "想從函式帶東西出來，要靠 return，還要有人用 = 接。"]
    },
    {
      id: "7-5",
      ch: 7,
      type: "predict",
      title: "同名的兩個人",
      concept: "全域變數與區域變數",
      story: ["班上有兩個小明，你在自己班上喊「小明」，來的是自己班的那個。", "寫在函式外面的變數，大家都看得到。但函式裡如果有同名的，會先用自己家的。"],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>

int n = 1;

void show()
{
    printf("%d\\n", n);
}

int main()
{
    int n = 5;
    show();
    printf("%d\\n", n);
    return 0;
}`,
      choices: [
        {
          t: `5
5`,
          tag: "scope",
          why: "show 看不到 main 裡面的 n，它只看得到外面的那個。"
        },
        {
          t: `1
1`,
          tag: "scope",
          why: "main 裡有自己的 n，會先用自己的，也就是 5。"
        },
        {
          t: `5
1`,
          tag: "scope",
          why: "剛好相反。show 用外面的 1，main 用自己的 5。"
        },
        {
          t: `1
5`,
          ok: 1
        }
      ],
      hints: ["show 自己沒有宣告 n，所以往外面找。", "main 有自己的 n。"]
    },
    {
      id: "7-6",
      ch: 7,
      type: "type",
      title: "飲料店集點卡",
      concept: "static 變數",
      story: ["飲料店的集點卡，每次來都會多一點，不會重新開始。", "一般的變數，函式做完就丟掉。加了 static，下次進來時數字還在。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

void visit()
{
    static int card = 0;
    int today = 0;
    card++;
    today++;
    printf("%d %d\\n", card, today);
}

int main()
{
    visit();
    visit();
    visit();
    return 0;
}`,
      answer: `1 1
2 1
3 1`,
      wrong: [
        ["^1 1\\n1 1", "static", "card 有 static，= 0 只會做一次，之後會接著上次的數字。"],
        ["^1 1\\n2 2", "static", "today 沒有 static，每次進來都會重新變成 0。"],
        ["^0 0", "incdec", "印出來之前，兩個都先加 1 了。"]
      ],
      hints: ["static 那一行的 = 0，整個程式只會做一次。", "today 每次都是新的。"]
    },
    {
      id: "7-7",
      ch: 7,
      type: "parsons",
      title: "質數檢查員",
      concept: "函式與 return",
      story: ["質數很孤單，除了 1 和自己，沒有人能把它整除。", "檢查員從 2 開始一個一個試，只要有一個能整除，就不用再查下去了。"],
      ask: "把碎片排好，完成函式 isPrime：n 是質數就回傳 1，不是就回傳 0。有兩片用不到。",
      stdin: "7",
      pre: `#include <stdio.h>

int isPrime(int n)
{`,
      post: `}

int main()
{
    int n;
    scanf("%d", &n);
    if (isPrime(n))
        printf("Prime\\n");
    else
        printf("Not prime\\n");
    return 0;
}`,
      lines: ["int i;", "for (i = 2; i < n; i++)", "    if (n % i == 0)", "        return 0;", "return 1;"],
      fake: [
        { t: "for (i = 1; i < n; i++)", tag: "offbyone", why: "任何數都能被 1 整除。從 1 開始查，就沒有質數了。" },
        { t: "    else return 1;", tag: "retval", why: "一次沒整除不代表是質數，要全部查完才知道。" }
      ],
      tests: [
        {
          in: "7",
          out: `Prime
`
        },
        {
          in: "9",
          out: `Not prime
`,
          label: "輸入換成 9"
        },
        {
          in: "2",
          out: `Prime
`,
          label: "輸入換成 2"
        }
      ],
      hints: ["return 會馬上離開函式，後面的都不做了。", "迴圈全部跑完都沒有離開，才能說它是質數。"]
    },
    {
      id: "7-8",
      ch: 7,
      type: "type",
      title: "鏡子裡的鏡子",
      concept: "遞迴的順序",
      story: ["兩面鏡子對著放，鏡子裡會有鏡子，一層一層看進去。", "函式也可以喊自己的名字，這叫遞迴。", "走到最裡面之後，要一層一層走回來，把還沒做完的事做完。"],
      ask: "這段程式會印出什麼？寫成一行，數字之間空一格。",
      code: `#include <stdio.h>

void down(int n)
{
    if (n == 0)
        return;
    printf("%d ", n);
    down(n - 1);
    printf("%d ", n);
}

int main()
{
    down(3);
    printf("\\n");
    return 0;
}`,
      answer: "3 2 1 1 2 3",
      wrong: [
        ["^3 2 1$", "recursion", "走到最裡面之後還要走回來。每一層都還有最後一個 printf 沒做。"],
        ["^3 2 1 0", "recursion", "n 是 0 的時候馬上 return，不會印出 0。"],
        ["^3 2 1 3 2 1", "recursion", "最裡面的那一層最先做完，所以回來的順序是 1、2、3。"],
        ["^3 3 2 2", "recursion", "第一個 printf 之後，會先去做完整個 down(n - 1)，才輪到第二個。"]
      ],
      hints: ["先只看第一個 printf：3、2、1。", "down(1) 最先做完，再來是 down(2)，最後才是 down(3)。"]
    },
    {
      id: "7-9",
      ch: 7,
      type: "write",
      title: "一層一層乘上去",
      concept: "綜合：遞迴",
      story: ["2 的 10 次方怎麼算？先問 2 的 9 次方是多少，再乘以 2 就好。", "一直問下去，問到 0 次方，答案是 1，就可以往回算了。"],
      ask: "完成函式 power，回傳 x 的 n 次方（n 是 0 以上的整數）。要在 power 裡呼叫自己。main 已經寫好了，不用改。",
      stdin: "2 10",
      show: "1024",
      start: `#include <stdio.h>

int power(int x, int n)
{
    
    return 0;
}

int main()
{
    int x, n;
    scanf("%d %d", &x, &n);
    printf("%d\\n", power(x, n));
    return 0;
}`,
      tests: [
        {
          in: "2 10",
          out: `1024
`
        },
        {
          in: "3 0",
          out: `1
`,
          label: "輸入換成 3 0"
        },
        {
          in: "5 3",
          out: `125
`,
          label: "輸入換成 5 3"
        }
      ],
      must: [["power\\s*\\([^;{]*-", "請在 power 裡呼叫 power 自己，每次讓 n 少 1", "recursion"]],
      hints: ["先寫停下來的條件：n 是 0 的時候，直接 return 1。", "其他時候，return x * power(x, n - 1);"]
    },
    {
      id: "7-10",
      ch: 7,
      type: "write",
      boss: 1,
      title: "喚醒傳令石偶",
      concept: "首領關：沒有提示",
      story: ["傳令石偶手上有兩捆繩子，要剪成一樣長的小段，不能有剩，而且每段越長越好。", "「只要告訴我一個名字，」它說，「以後我喊 gcd，你就要回答。」"],
      ask: "寫出函式 gcd，回傳兩個正整數的最大公因數。main 已經寫好了，不用改。",
      stdin: "12 18",
      show: "GCD = 6",
      start: `#include <stdio.h>

/* 在這裡寫 gcd */


int main()
{
    int a, b;
    scanf("%d %d", &a, &b);
    printf("GCD = %d\\n", gcd(a, b));
    return 0;
}`,
      tests: [
        {
          in: "12 18",
          out: `GCD = 6
`
        },
        {
          in: "7 5",
          out: `GCD = 1
`,
          label: "輸入換成 7 5"
        },
        {
          in: "100 25",
          out: `GCD = 25
`,
          label: "輸入換成 100 25"
        }
      ],
      hints: []
    },
    {
      id: "8-1",
      ch: 8,
      type: "predict",
      title: "從 0 號開始",
      concept: "陣列的編號",
      story: ["傳令石偶醒了，第一層電路也刻好了。再往前是格子倉，貨物都放在一整排編了號的置物櫃裡。", "一排同樣大小的石匣叫做陣列，整排共用一個名字，用編號來分。", "要小心的是，第一格是 0 號，不是 1 號。"],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>

int main()
{
    int a[5] = {10, 20, 30, 40, 50};
    printf("%d\\n", a[1]);
    printf("%d\\n", a[4]);
    printf("%d\\n", a[0] + a[2]);
    return 0;
}`,
      choices: [
        {
          t: `10
40
30`,
          tag: "index",
          why: "編號從 0 開始，所以 a[1] 是第二格。"
        },
        {
          t: `20
50
30`,
          tag: "index",
          why: "a[0] + a[2] 是把兩格裡的東西加起來：10 + 30。"
        },
        {
          t: `20
50
40`,
          ok: 1
        },
        {
          t: `20
40
40`,
          tag: "index",
          why: "五格的編號是 0、1、2、3、4。a[4] 是最後一格。"
        }
      ],
      hints: ["在每一格下面寫上編號：0、1、2、3、4。", "a[0] 是 10，a[2] 是 30。"]
    },
    {
      id: "8-2",
      ch: 8,
      type: "trace",
      title: "巡一遍倉庫",
      concept: "陣列與 for",
      story: ["倉管每天巡一次，從 0 號走到最後一號。", "一邊走一邊加總，順便記住目前看過最大的數字。"],
      ask: "程式跑完時，sum、max、i 各是多少？",
      code: `#include <stdio.h>

int main()
{
    int a[4] = {3, 9, 2, 7};
    int i, sum = 0, max = a[0];
    for (i = 0; i < 4; i++) {
        sum += a[i];
        if (a[i] > max)
            max = a[i];
    }
    printf("%d %d %d\\n", sum, max, i);
    return 0;
}`,
      vars: [
        { n: "sum", a: "21", w: { "14": ["offbyone", "最後一格 a[3] 也要加進去。"], "18": ["index", "a[0] 的 3 也要加進去。"] } },
        {
          n: "max",
          a: "9",
          w: { "3": ["array", "看到 9 的時候，9 > 3，所以會換成 9。"], "7": ["array", "max 只有在看到更大的數字時才會換。7 沒有比 9 大。"] }
        },
        {
          n: "i",
          a: "4",
          w: { "3": ["loopend", "i 是 3 的時候 3 < 4 成立，還會再跑一圈。變成 4 才停。"], "5": ["loopend", "i 變成 4 的時候，條件就不成立了。"] }
        }
      ],
      hints: ["畫一張表，每一圈寫下 i、a[i]、sum、max。", "離開迴圈的時候，i < 4 要不成立。"]
    },
    {
      id: "8-3",
      ch: 8,
      type: "bug",
      title: "多開了一格",
      concept: "陣列的邊界",
      story: ["倉庫只有五格，這段銘文卻去開了隔壁鄰居的櫃子，把裡面的東西也算進來。", "C 不會攔住你。它會照做，然後給你一個很奇怪的數字。"],
      ask: "應該印出 Sum = 66。點出出錯的那一行，把它修好。",
      code: `#include <stdio.h>

int main()
{
    int a[5] = {4, 8, 15, 16, 23};
    int i, sum = 0;
    for (i = 0; i <= 5; i++)
        sum += a[i];
    printf("Sum = %d\\n", sum);
    return 0;
}`,
      bad: [7],
      miss: {
        "5": ["array", "五個數字放進五格，剛剛好。"],
        "6": ["uninit", "sum 有先歸零，這行是對的。"],
        "8": ["bounds", "加的方法是對的，問題是 i 走到了哪裡。"]
      },
      missTag: "bounds",
      tests: [
        {
          out: `Sum = 66
`
        },
        {
          out: `Sum = 143
`,
          swap: ["23", "100"],
          label: "把 23 換成 100 再跑一次"
        }
      ],
      hints: ["五格的編號是 0 到幾？", "i 是 5 的時候，還要進去嗎？"]
    },
    {
      id: "8-4",
      ch: 8,
      type: "type",
      title: "只放了兩格",
      concept: "陣列的初始值",
      story: ["宣告的時候只給兩個數字，後面的格子會自動放 0。", "如果連 = { } 都沒寫，每一格就都是垃圾值。"],
      ask: "這段程式會印出什麼？寫成一行，數字之間空一格。",
      code: `#include <stdio.h>

int main()
{
    int a[5] = {1, 2};
    int i;
    a[3] = a[0] + a[1];
    for (i = 0; i < 5; i++)
        printf("%d ", a[i]);
    printf("\\n");
    return 0;
}`,
      answer: "1 2 0 3 0",
      wrong: [
        ["^1 2 3", "index", "a[3] 是第四格，不是第三格。"],
        ["^1 2$", "array", "迴圈會走過五格，每一格都會印。"],
        ["^1 2 0 3$", "array", "還有最後一格 a[4]。"]
      ],
      hints: ["一開始五格是 1 2 0 0 0。", "a[3] 是第四格。"]
    },
    {
      id: "8-5",
      ch: 8,
      type: "parsons",
      title: "倒著出貨",
      concept: "陣列與倒數迴圈",
      story: ["貨物照順序放進去，出貨的時候要從最後一件開始拿，就像疊好的椅子要從最上面拿。"],
      ask: "把碎片排好，讀入五個整數，再倒過來印在同一行。有兩片用不到。",
      stdin: "1 2 3 4 5",
      pre: `#include <stdio.h>

int main()
{`,
      post: "}",
      lines: [
        "int a[5], i;",
        "for (i = 0; i < 5; i++)",
        "    scanf(\"%d\", &a[i]);",
        "for (i = 4; i >= 0; i--)",
        "    printf(\"%d \", a[i]);",
        "return 0;"
      ],
      fake: [
        { t: "for (i = 5; i > 0; i--)", tag: "bounds", why: "沒有 a[5]。五格的最後一格是 a[4]，第一格是 a[0]。" },
        { t: "    scanf(\"%d\", &a);", tag: "array", why: "要說清楚放進哪一格，所以要寫 &a[i]。" }
      ],
      tests: [
        {
          in: "1 2 3 4 5",
          out: `5 4 3 2 1 
`
        },
        {
          in: "9 -2 0 7 6",
          out: `6 7 0 -2 9 
`,
          label: "輸入換成 9 -2 0 7 6"
        }
      ],
      hints: ["先全部放進去，才能倒著拿。", "最後一格是 4 號，第一格是 0 號。"]
    },
    {
      id: "8-6",
      ch: 8,
      type: "type",
      title: "泡泡往上浮",
      concept: "泡沫排序的一趟",
      story: ["汽水裡，大泡泡會一路浮到最上面。", "泡沫排序也一樣：隔壁兩個比一比，左邊比較大就交換，一直比到最後面。", "走完一趟，最大的那個就會到最右邊。"],
      ask: "這段程式會印出什麼？寫成一行，數字之間空一格。",
      code: `#include <stdio.h>

int main()
{
    int a[4] = {9, 4, 7, 1};
    int j, t;
    for (j = 0; j < 3; j++)
        if (a[j] > a[j + 1]) {
            t = a[j];
            a[j] = a[j + 1];
            a[j + 1] = t;
        }
    for (j = 0; j < 4; j++)
        printf("%d ", a[j]);
    printf("\\n");
    return 0;
}`,
      answer: "4 7 1 9",
      wrong: [
        ["^1 4 7 9", "sort", "這裡只走一趟，還沒有全部排好，只有最大的 9 到位。"],
        ["^4 9 7 1", "sort", "換完一次之後還沒結束，9 會繼續和下一個比。"],
        ["^9 7 4 1", "sort", "條件是「左邊比較大就交換」，所以大的會往右邊走。"]
      ],
      hints: ["先比 9 和 4，交換後變成 4 9 7 1。", "9 會一直往右走，再和 7 比，再和 1 比。"]
    },
    {
      id: "8-7",
      ch: 8,
      type: "bug",
      title: "排隊排反了",
      concept: "泡沫排序",
      story: ["拍班級照要矮的站前面，照這段銘文排出來，最高的卻站到了第一排。", "排序的方法沒有錯，只是有一個地方看反了。"],
      ask: "應該由小排到大，印出 1 2 5 7 9。點出出錯的那一行，把它修好。",
      code: `#include <stdio.h>

int main()
{
    int a[5] = {5, 2, 9, 1, 7};
    int i, j, t;
    for (i = 0; i < 4; i++)
        for (j = 0; j < 4 - i; j++)
            if (a[j] < a[j + 1]) {
                t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
    for (i = 0; i < 5; i++)
        printf("%d ", a[i]);
    printf("\\n");
    return 0;
}`,
      bad: [9],
      miss: {
        "7": ["sort", "五個數字走四趟就夠了，這行是對的。"],
        "8": ["sort", "每走完一趟，最後面就多一個排好的，所以可以少比一次。這行是對的。"],
        "10": ["sort", "先把一個放到 t，才不會被蓋掉。交換的三行都是對的。"]
      },
      missTag: "sort",
      tests: [
        {
          out: `1 2 5 7 9 
`
        },
        {
          out: `-3 2 5 7 9 
`,
          swap: ["9, 1, 7", "9, -3, 7"],
          label: "把 1 換成 -3 再跑一次"
        }
      ],
      hints: ["什麼時候要交換？左邊比較大的時候。", "看 if 裡的那個符號。"]
    },
    {
      id: "8-8",
      ch: 8,
      type: "type",
      title: "第幾排第幾個",
      concept: "二維陣列",
      story: ["電影票上寫「第 1 排第 0 號」，要兩個數字才找得到位子。", "二維陣列也一樣：前面的 [ ] 是第幾排，後面的 [ ] 是第幾個，都從 0 開始。"],
      ask: "這段程式會印出什麼？一行一行寫下來，數字之間空一格。",
      code: `#include <stdio.h>

int main()
{
    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int i, j;
    printf("%d %d\\n", a[1][0], a[0][2]);
    for (j = 0; j < 3; j++)
        for (i = 0; i < 2; i++)
            printf("%d ", a[i][j]);
    printf("\\n");
    return 0;
}`,
      answer: `4 3
1 4 2 5 3 6`,
      wrong: [
        ["^2 ", "index", "前面的 [ ] 是第幾排。a[1][0] 是第 1 排的第 0 個。"],
        ["^4 3\\n1 2 3 4 5 6", "nested", "這次外圈是 j，所以會先固定第幾個，再上下走。"],
        ["^1 3|^4 2", "index", "兩個編號都從 0 開始數。"]
      ],
      hints: ["第 0 排是 1 2 3，第 1 排是 4 5 6。", "外圈的 j 固定時，內圈的 i 會從第 0 排走到第 1 排。"]
    },
    {
      id: "8-9",
      ch: 8,
      type: "write",
      title: "改小考考卷",
      concept: "綜合：兩個陣列",
      story: ["小考改考卷，標準答案放左邊，學生的答案放右邊，一題一題對過去。"],
      ask: "讀入學生的五個答案，和 key 一題一題比，印出答對和答錯的題數。",
      stdin: "3 1 2 2 4",
      show: `Right = 3
Wrong = 2`,
      start: `#include <stdio.h>

int main()
{
    int key[5] = {3, 1, 4, 2, 2};
    int ans[5];
    return 0;
}`,
      tests: [
        {
          in: "3 1 2 2 4",
          out: `Right = 3
Wrong = 2
`
        },
        {
          in: "3 1 4 2 2",
          out: `Right = 5
Wrong = 0
`,
          label: "輸入換成全對"
        },
        {
          in: "1 3 3 3 3",
          out: `Right = 0
Wrong = 5
`,
          label: "輸入換成全錯"
        }
      ],
      hints: ["先用一個 for 把五個答案讀進 ans。", "再用一個 for，比較 ans[i] 和 key[i]，一樣就把答對的題數加 1。", "答錯的題數是 5 減掉答對的。"]
    },
    {
      id: "8-10",
      ch: 8,
      type: "write",
      boss: 1,
      title: "喚醒倉管石偶",
      concept: "首領關：沒有提示",
      story: ["倉管石偶有兩張庫存表，一張是早上的，一張是晚上的，格子的位置都一樣。", "它要你把兩張表疊在一起，每一格加起來，變成一張新的表。"],
      ask: "讀入兩個 2 排 3 欄的表（先讀完第一張，再讀第二張），把同一格的數字相加，印出 2 排 3 欄的結果，數字之間空一格。",
      stdin: "1 2 3 4 5 6 10 20 30 40 50 60",
      show: `11 22 33
44 55 66`,
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          in: "1 2 3 4 5 6 10 20 30 40 50 60",
          out: `11 22 33
44 55 66
`
        },
        {
          in: "0 0 1 0 0 2 5 5 5 -5 -5 -5",
          out: `5 5 6
-5 -5 -3
`,
          label: "換成另外兩張表"
        }
      ],
      hints: []
    },
    {
      id: "9-1",
      ch: 9,
      type: "predict",
      title: "寫著門牌的紙條",
      concept: "& 與 *",
      story: [
        "倉管石偶醒了，第二層電路也刻好了。再往前是門牌巷，這裡每一個石匣都有自己的門牌號碼，叫做位址。",
        "&n 是「n 的門牌」。指標 p 就像一張紙條，上面抄著門牌。",
        "*p 是「照著紙條上的門牌走過去，打開那個石匣」。"
      ],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>

int main()
{
    int n = 10;
    int *p = &n;
    *p = 25;
    printf("%d %d\\n", n, *p);
    return 0;
}`,
      choices: [
        { t: "10 25", tag: "pointer", why: "*p 打開的就是 n 那個石匣，不是另外一個。改了 *p，n 也就變了。" },
        { t: "10 10", tag: "pointer", why: "第 7 行走到 n 的家，把裡面換成 25 了。" },
        { t: "25 25", ok: 1 },
        { t: "25 10", tag: "pointer", why: "n 和 *p 是同一個石匣，值一定一樣。" }
      ],
      hints: ["p 裡面放的是 n 的門牌。", "*p = 25 就是把 25 放進 n。"]
    },
    {
      id: "9-2",
      ch: 9,
      type: "trace",
      title: "換一張門牌",
      concept: "指標的指定",
      story: ["紙條可以擦掉重寫，改抄另一家的門牌。", "p = &b 是換門牌，*p = 5 是走進那一家改東西。有沒有星號，差很多。"],
      ask: "程式跑完時，a 和 b 各是多少？",
      code: `#include <stdio.h>

int main()
{
    int a = 1, b = 2;
    int *p = &a;
    *p = 10;
    p = &b;
    *p = *p + 5;
    printf("%d %d\\n", a, b);
    return 0;
}`,
      vars: [
        {
          n: "a",
          a: "10",
          w: {
            "1": ["pointer", "第 7 行的時候 p 指著 a，所以 a 變成 10。"],
            "2": ["pointer", "p = &b 只是換門牌，不會把 b 的值搬給 a。"],
            "7": ["pointer", "第 8 行已經換成 b 的門牌，之後改的是 b。"],
            "15": ["pointer", "第 8 行已經換成 b 的門牌，之後改的是 b。"]
          }
        },
        {
          n: "b",
          a: "7",
          w: { "2": ["pointer", "第 9 行的時候 p 指著 b，所以 b 會多 5。"], "15": ["pointer", "第 9 行的 *p 是 b 的值，也就是 2。"] }
        }
      ],
      hints: ["每一行先問：現在 p 指著誰？", "第 9 行：b = b + 5。"]
    },
    {
      id: "9-3",
      ch: 9,
      type: "type",
      title: "影本換不了座位",
      concept: "傳值與傳址",
      story: ["拿兩張座位表的影本，把名字對調，教室裡的人不會真的換座位。", "要讓他們真的交換，得給出門牌，讓人親自走過去換。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

void swap1(int a, int b)
{
    int t = a;
    a = b;
    b = t;
}

void swap2(int *a, int *b)
{
    int t = *a;
    *a = *b;
    *b = t;
}

int main()
{
    int x = 3, y = 8;
    swap1(x, y);
    printf("%d %d\\n", x, y);
    swap2(&x, &y);
    printf("%d %d\\n", x, y);
    return 0;
}`,
      answer: `3 8
8 3`,
      wrong: [
        ["^8 3\\n3 8", "byvalue", "swap1 拿到的是影本，換了也不會影響 x 和 y。"],
        ["^8 3\\n8 3", "byvalue", "第一次沒有換成功，因為 swap1 只有影本。"],
        ["^3 8\\n3 8", "pointer", "swap2 拿到的是門牌，*a 和 *b 就是真正的 x 和 y。"]
      ],
      hints: ["swap1 的參數沒有 *，拿到的是數字。", "swap2 的參數有 *，拿到的是門牌。"]
    },
    {
      id: "9-4",
      ch: 9,
      type: "parsons",
      title: "交換兩杯飲料",
      concept: "指標與 swap",
      story: ["兩手各拿一杯飲料想要交換，得先把其中一杯放到桌上。", "少了那張桌子，其中一杯就會被蓋掉。"],
      ask: "把碎片排好，完成函式 swap，讓 x 和 y 真的交換。有兩片用不到。",
      stdin: "14 62",
      pre: `#include <stdio.h>

void swap(int *a, int *b)
{`,
      post: `}

int main()
{
    int x, y;
    scanf("%d %d", &x, &y);
    swap(&x, &y);
    printf("%d %d\\n", x, y);
    return 0;
}`,
      lines: ["int temp;", "temp = *a;", "*a = *b;", "*b = temp;"],
      fake: [
        { t: "a = b;", tag: "pointer", why: "沒有星號，只是把紙條上的門牌換掉，石匣裡的東西沒有動。" },
        { t: "temp = a;", tag: "pointer", why: "temp 要放的是石匣裡的數字，所以要寫 *a。a 本身是門牌。" }
      ],
      tests: [
        {
          in: "14 62",
          out: `62 14
`
        },
        {
          in: "-1 0",
          out: `0 -1
`,
          label: "輸入換成 -1 0"
        }
      ],
      hints: ["先把 *a 放到桌上（temp），才能蓋掉它。", "最後把桌上那杯拿給 *b。"]
    },
    {
      id: "9-5",
      ch: 9,
      type: "bug",
      title: "空白的紙條",
      concept: "未初始化的指標",
      story: [
        "外送員拿到一張紙條，上面的地址是亂寫的，他還是照著衝過去。",
        "指標沒有先放好門牌，就會跑到不該去的地方。有時候程式會當掉，有時候是默默弄壞別人的東西。",
        "這段銘文裡，就有這樣一張紙條。"
      ],
      ask: "應該讓 n 變成 5，再印出來。點出少了東西的地方，把它補好。",
      code: `#include <stdio.h>

int main()
{
    int n = 0;
    int *p;
    *p = 5;
    printf("%d\\n", n);
    return 0;
}`,
      bad: [6],
      miss: { "5": ["pointer", "n 已經準備好了。問題是沒有人把它的門牌告訴 p。"], "7": ["pointer", "程式停在這裡，但寫法沒有錯。問題是走到這裡時，p 還不知道要去哪一家。"] },
      missTag: "pointer",
      tests: [
        {
          out: `5
`
        },
        {
          out: `42
`,
          swap: ["*p = 5", "*p = 42"],
          label: "把 5 換成 42 再跑一次"
        }
      ],
      hints: ["p 應該要指著誰？", "宣告的時候就把門牌給它：int *p = &n;"]
    },
    {
      id: "9-6",
      ch: 9,
      type: "predict",
      title: "第一戶的門牌",
      concept: "陣列名稱與位址",
      story: ["一整排連在一起的房子，知道第一戶的門牌，就能推算出後面每一戶。", "陣列的名字 a，就是第一格的門牌。a + 2 是「往後數兩戶」。"],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>

int main()
{
    int a[4] = {10, 20, 30, 40};
    printf("%d\\n", *a);
    printf("%d\\n", *(a + 2));
    printf("%d\\n", *a + 2);
    return 0;
}`,
      choices: [
        {
          t: `10
30
12`,
          ok: 1
        },
        {
          t: `10
30
30`,
          tag: "ptrarith",
          why: "第三行沒有括號，* 會先做。先拿到 10，再加 2。"
        },
        {
          t: `10
12
12`,
          tag: "ptrarith",
          why: "第二行有括號，先往後走兩戶，再打開，所以是 a[2]。"
        },
        {
          t: `10
20
12`,
          tag: "ptrarith",
          why: "a + 0 是第一戶，a + 1 是第二戶，a + 2 是第三戶。"
        }
      ],
      hints: ["*(a + 2) 和 a[2] 是一樣的。", "*a + 2 是先打開第一格，再加 2。"]
    },
    {
      id: "9-7",
      ch: 9,
      type: "type",
      title: "沿路按電鈴",
      concept: "p++ 與 (*p)++",
      story: ["拿著紙條從第一戶開始走。", "p++ 是「走到下一戶」，(*p)++ 是「把這一戶的東西加 1」。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    int a[3] = {3, 6, 9};
    int *p = a;
    printf("%d\\n", *p);
    p++;
    printf("%d\\n", *p);
    (*p)++;
    printf("%d %d\\n", *p, a[1]);
    return 0;
}`,
      answer: `3
6
7 7`,
      wrong: [
        ["^3\\n4", "ptrarith", "p++ 是走到下一戶，不是把 3 加 1。"],
        ["^3\\n6\\n9", "ptrarith", "(*p)++ 有括號，是把這一戶的數字加 1，沒有往下走。"],
        ["^3\\n6\\n7 6", "pointer", "p 現在指著 a[1]，*p 和 a[1] 是同一格。"]
      ],
      hints: ["p++ 之後，p 指著 a[1]。", "(*p)++ 之後，a[1] 從 6 變成 7。"]
    },
    {
      id: "9-8",
      ch: 9,
      type: "write",
      title: "整排一起改",
      concept: "綜合：陣列與函式",
      story: ["把陣列交給函式的時候，不會整排影印，只會給第一戶的門牌。", "所以函式在裡面改的，就是真正的那一排。", "但函式不知道總共有幾戶，要另外告訴它。"],
      ask: "完成函式 addAll，把 p 指到的 size 個數字，每一個都加上 n。main 已經寫好了，不用改。",
      stdin: "5",
      show: "15 25 35 45",
      start: `#include <stdio.h>

void addAll(int *p, int size, int n)
{
    
}

int main()
{
    int a[4] = {10, 20, 30, 40};
    int n, i;
    scanf("%d", &n);
    addAll(a, 4, n);
    for (i = 0; i < 4; i++)
        printf("%d ", a[i]);
    printf("\\n");
    return 0;
}`,
      tests: [
        {
          in: "5",
          out: `15 25 35 45 
`
        },
        {
          in: "-10",
          out: `0 10 20 30 
`,
          label: "輸入換成 -10"
        }
      ],
      hints: ["用 for 從 0 走到 size - 1。", "每一圈寫 p[i] += n; 或 *(p + i) += n; 都可以。"]
    },
    {
      id: "9-9",
      ch: 9,
      type: "write",
      boss: 1,
      title: "喚醒帶路石偶",
      concept: "首領關：沒有提示",
      story: ["帶路石偶一次只能說一句話，可是你有兩件事想問：最矮的是誰？最高的是誰？", "「return 只能帶一個答案回來，」它說，「不過，你可以給我兩張門牌，我把答案分別放進去。」"],
      ask: "完成函式 findMinMax，找出 a 裡面 size 個數字的最小值和最大值，放進 min 和 max 指到的地方。main 已經寫好了，不用改。",
      stdin: "7 3 9 1 5",
      show: `Min = 1
Max = 9`,
      start: `#include <stdio.h>

void findMinMax(int *a, int size, int *min, int *max)
{
    
}

int main()
{
    int a[5], i, lo = 0, hi = 0;
    for (i = 0; i < 5; i++)
        scanf("%d", &a[i]);
    findMinMax(a, 5, &lo, &hi);
    printf("Min = %d\\n", lo);
    printf("Max = %d\\n", hi);
    return 0;
}`,
      tests: [
        {
          in: "7 3 9 1 5",
          out: `Min = 1
Max = 9
`
        },
        {
          in: "-4 -9 -2 -7 -5",
          out: `Min = -9
Max = -2
`,
          label: "輸入換成全部都是負數"
        },
        {
          in: "6 6 6 6 6",
          out: `Min = 6
Max = 6
`,
          label: "輸入換成五個 6"
        }
      ],
      hints: []
    },
    {
      id: "10-1",
      ch: 10,
      type: "predict",
      title: "看不見的句點",
      concept: "字串結尾的 '\\0'",
      story: [
        "帶路石偶醒了，第三層電路也刻好了。再往前是招牌街，招牌上的字一個一個排好，每個字佔一格，這就是字串。",
        "最後一格一定要放一個看不見的句點 '\\0'，石偶讀到它，才知道字說完了。",
        "strlen 只數看得見的字，sizeof 數的是總共佔幾格。"
      ],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>
#include <string.h>

int main()
{
    char s[] = "Hi!";
    int len = strlen(s);
    int size = sizeof(s);
    printf("%d %d\\n", len, size);
    return 0;
}`,
      choices: [
        { t: "3 3", tag: "nul", why: "看不見的句點也要佔一格，所以總共是 4 格。" },
        { t: "4 4", tag: "nul", why: "strlen 遇到句點就停，不會把句點算進去。" },
        { t: "2 3", tag: "nul", why: "! 也是一個字，H、i、! 一共三個。" },
        { t: "3 4", ok: 1 }
      ],
      hints: ["四格裡面放的是 H、i、!、'\\0'。", "strlen 數到句點前面就停。"]
    },
    {
      id: "10-2",
      ch: 10,
      type: "type",
      title: "提早說完",
      concept: "'\\0' 的位置",
      story: ["有人半夜偷偷在招牌中間畫了一個句點。", "石偶讀到句點就停，不管後面還有沒有字。可是後面的字其實還在。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

int main()
{
    char s[10] = "Golem";
    s[2] = '\\0';
    printf("%s\\n", s);
    printf("%c\\n", s[3]);
    return 0;
}`,
      answer: `Go
e`,
      wrong: [
        ["^Gol", "nul", "s[2] 是第三格，本來放 l，現在變成句點了。所以只會印出前兩個字。"],
        ["^Go\\nl", "index", "s[3] 是第四格。G、o、l、e、m 的編號是 0、1、2、3、4。"],
        ["^Go$", "nul", "第二個 printf 用 %c 直接看那一格，那一格的字還在。"],
        ["^Goem", "nul", "%s 讀到句點就停，不會跳過去繼續念。"]
      ],
      hints: ["s[2] 本來是 l。", "%s 會念到句點為止，%c 只看一格。"]
    },
    {
      id: "10-3",
      ch: 10,
      type: "bug",
      title: "密碼明明對了",
      concept: "字串的比較",
      story: ["密碼是 tiger。天機鏡刻的門鎖，輸入 tiger 還是不開。", "用 == 比字串，比的是「是不是同一塊招牌」，不是「上面的字一不一樣」。"],
      ask: "輸入 tiger 應該印出 Open，輸入別的字應該印出 Closed。點出出錯的那一行，把它修好。",
      stdin: "tiger",
      code: `#include <stdio.h>
#include <string.h>

int main()
{
    char pw[20];
    scanf("%19s", pw);
    if (pw == "tiger")
        printf("Open\\n");
    else
        printf("Closed\\n");
    return 0;
}`,
      bad: [8],
      miss: { "6": ["nul", "20 格放 tiger 很夠用。"], "7": ["amp", "陣列的名字本身就是位址，所以讀字串不用加 &。這行是對的。"] },
      missTag: "strcmp",
      tests: [
        {
          in: "tiger",
          out: `Open
`
        },
        {
          in: "tigers",
          out: `Closed
`,
          label: "輸入換成 tigers"
        },
        {
          in: "Tiger",
          out: `Closed
`,
          label: "輸入換成 Tiger"
        }
      ],
      hints: ["比字串的內容，要用 strcmp。", "一樣的時候，strcmp 會回傳 0。"]
    },
    {
      id: "10-4",
      ch: 10,
      type: "type",
      title: "火車和海報",
      concept: "strcat 與 strcpy",
      story: ["strcat 像把兩節火車接起來，後面那節接到前面那節的尾巴。", "strcpy 像重新貼一張海報，直接把舊的蓋掉。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>
#include <string.h>

int main()
{
    char s[20] = "Stone";
    int len;
    strcat(s, "Golem");
    printf("%s\\n", s);
    strcpy(s, "Hi");
    printf("%s\\n", s);
    len = strlen(s);
    printf("%d\\n", len);
    return 0;
}`,
      answer: `StoneGolem
Hi
2`,
      wrong: [
        ["^Stone Golem", "strcat", "strcat 不會自動加空白，兩個字會黏在一起。"],
        ["^StoneGolem\\nHioneGolem", "nul", "strcpy 會連結尾的 '\\0' 一起複製，所以念到 Hi 就停了。"],
        ["^StoneGolem\\nHi\\n(10|20|3)", "nul", "strlen 只數到句點前面，現在的字串是 Hi。"],
        ["^GolemStone", "strcat", "第二個接在第一個的後面。"]
      ],
      hints: ["strcat(s, \"Golem\") 之後，中間沒有空白。", "strcpy 是整個換掉。"]
    },
    {
      id: "10-5",
      ch: 10,
      type: "predict",
      title: "誰排在前面",
      concept: "strcmp 的回傳值",
      story: [
        "翻字典的時候，apple 排在 banana 前面，因為 a 比 b 早。",
        "strcmp 就是在問誰排前面：左邊比較前面，結果小於 0；一樣就是 0；左邊比較後面，結果大於 0。",
        "比的是 ASCII 編號，所以大寫字母全部排在小寫前面。"
      ],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>
#include <string.h>

int main()
{
    printf("%d\\n", strcmp("apple", "banana") < 0);
    printf("%d\\n", strcmp("cat", "car") < 0);
    printf("%d\\n", strcmp("Zoo", "apple") < 0);
    return 0;
}`,
      choices: [
        {
          t: `1
1
1`,
          tag: "strcmp",
          why: "cat 和 car 前兩個字一樣，第三個字 t 比 r 後面，所以 cat 排後面。"
        },
        {
          t: `1
0
1`,
          ok: 1
        },
        {
          t: `1
0
0`,
          tag: "strcmp",
          why: "大寫 Z 的編號是 90，小寫 a 是 97。Z 比較小，所以排前面。"
        },
        {
          t: `0
1
0`,
          tag: "strcmp",
          why: "小於 0 代表左邊排在前面。apple 在 banana 前面，所以第一個成立。"
        }
      ],
      hints: ["從第一個字開始比，不一樣就能決定。", "第三題：Z 是 90，a 是 97。"]
    },
    {
      id: "10-6",
      ch: 10,
      type: "bug",
      title: "招牌太小",
      concept: "字串的長度",
      story: ["Kaohsiung 有 9 個字，這段銘文卻硬要寫在 8 格的招牌上，多出來的就會寫到隔壁店家的招牌上。", "隔壁的招牌本來寫著 OK。"],
      ask: "應該印出 Kaohsiung OK。點出出錯的那一行，把它修好。",
      code: `#include <stdio.h>
#include <string.h>

int main()
{
    char name[8];
    char tag[4] = "OK";
    strcpy(name, "Kaohsiung");
    printf("%s %s\\n", name, tag);
    return 0;
}`,
      bad: [6],
      miss: { "7": ["nul", "OK 加上句點是 3 格，放得下。它是被隔壁弄壞的。"], "8": ["bounds", "複製的寫法沒有錯，是目的地太小了。"] },
      missTag: "bounds",
      tests: [
        {
          out: `Kaohsiung OK
`
        }
      ],
      hints: ["9 個字，再加上看不見的句點，至少要幾格？", "把 name 的格子開大一點，例如 20。"]
    },
    {
      id: "10-7",
      ch: 10,
      type: "parsons",
      title: "一格一格數",
      concept: "字串與 while",
      story: ["招牌街的工讀生不用工具，自己用手指一格一格數，碰到句點就停。"],
      ask: "把碎片排好，完成函式 length，回傳字串有幾個字。有兩片用不到。",
      stdin: "golem",
      pre: `#include <stdio.h>

int length(char *s)
{`,
      post: `}

int main()
{
    char word[50];
    scanf("%49s", word);
    printf("%d\\n", length(word));
    return 0;
}`,
      lines: ["int count = 0;", "while (s[count] != '\\0')", "    count++;", "return count;"],
      fake: [
        { t: "while (s[count] != '0')", tag: "nul", why: "'0' 是數字零，'\\0' 才是看不見的句點。差一個反斜線，意思完全不同。" },
        { t: "return count + 1;", tag: "nul", why: "只要數看得見的字，句點不算。" }
      ],
      tests: [
        {
          in: "golem",
          out: `5
`
        },
        {
          in: "a10b0",
          out: `5
`,
          label: "輸入換成 a10b0"
        }
      ],
      hints: ["從 0 開始數。", "還沒碰到句點，就一直加 1。"]
    },
    {
      id: "10-8",
      ch: 10,
      type: "type",
      title: "出發前就交代好",
      concept: "argc 與 argv",
      story: [
        "有些事情不用等程式問，出發前就能先交代，像點餐時說「珍奶，少冰」。",
        "執行程式時，名字後面多打的字會放進 argv，argc 是總共有幾個。",
        "要小心的是，程式自己的名字也算一個，放在 argv[0]。"
      ],
      ask: "用下面的指令執行。這段程式會印出什麼？一行一行寫下來。",
      args: ["greet", "Amy", "Ben"],
      code: `#include <stdio.h>

int main(int argc, char *argv[])
{
    printf("%d\\n", argc);
    printf("%s\\n", argv[1]);
    printf("%c\\n", argv[2][0]);
    return 0;
}`,
      answer: `3
Amy
B`,
      wrong: [
        ["^2", "argv", "程式自己的名字 greet 也算一個，所以是 3 個。"],
        ["^3\\ngreet", "argv", "argv[0] 才是 greet，argv[1] 是 Amy。"],
        ["^3\\nAmy\\nBen", "index", "argv[2] 是 Ben，再加 [0] 就只拿第一個字。"],
        ["^3\\nAmy\\nA", "argv", "argv[2] 是 Ben，不是 Amy。"]
      ],
      hints: ["argv[0] 是 greet，argv[1] 是 Amy，argv[2] 是 Ben。", "argv[2][0] 是 Ben 的第一個字。"]
    },
    {
      id: "10-9",
      ch: 10,
      type: "write",
      title: "更醒目的招牌",
      concept: "綜合：字串與字元",
      story: ["老闆嫌招牌不夠醒目，要全部改成大寫。", "小寫的 a 是 97，大寫的 A 是 65，每個字母都剛好差 32。數字就不用改了。"],
      ask: "讀入一個單字（最多 49 個字，沒有空白），把小寫字母改成大寫，其他不變，再印出來。",
      stdin: "taipei101",
      show: "TAIPEI101",
      start: `#include <stdio.h>
#include <ctype.h>

int main()
{
    char s[50];
    int i;
    scanf("%49s", s);
    return 0;
}`,
      tests: [
        {
          in: "taipei101",
          out: `TAIPEI101
`
        },
        {
          in: "Hello",
          out: `HELLO
`,
          label: "輸入換成 Hello"
        },
        {
          in: "zZaA_9",
          out: `ZZAA_9
`,
          label: "輸入換成 zZaA_9"
        }
      ],
      hints: [
        "用 for 從 s[0] 走到 '\\0' 為止。",
        "如果 s[i] >= 'a' 而且 s[i] <= 'z'，就減掉 32。",
        "也可以直接用 s[i] = toupper(s[i]);"
      ]
    },
    {
      id: "10-10",
      ch: 10,
      type: "write",
      boss: 1,
      title: "喚醒招牌石偶",
      concept: "首領關：沒有提示",
      story: ["招牌石偶站在街口，從左邊來的人和從右邊來的人，都會念到它身上的字。", "「給我一個從哪邊念都一樣的字，」它說，「我就醒來。」"],
      ask: "讀入一個單字（最多 49 個字），從前面念和從後面念都一樣就印出 Yes，不一樣就印出 No。",
      stdin: "level",
      show: "Yes",
      start: `#include <stdio.h>
#include <string.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          in: "level",
          out: `Yes
`
        },
        {
          in: "golem",
          out: `No
`,
          label: "輸入換成 golem"
        },
        {
          in: "abba",
          out: `Yes
`,
          label: "輸入換成 abba"
        },
        {
          in: "abca",
          out: `No
`,
          label: "輸入換成 abca"
        },
        {
          in: "a",
          out: `Yes
`,
          label: "輸入換成 a"
        }
      ],
      hints: []
    },
    {
      id: "11-1",
      ch: 11,
      type: "predict",
      title: "一張登記卡",
      concept: "結構與成員",
      story: [
        "招牌石偶醒了，第四層電路也刻好了。再往前是登記所，每尊石偶都有一張卡片，寫著編號和年齡。",
        "把幾個不同的資料放在同一張卡片上，就是結構。要看其中一欄，就用點：g1.age。",
        "結構可以直接用 = 整張影印。"
      ],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>

struct Golem {
    int id;
    int age;
};

int main()
{
    struct Golem g1 = {1, 300};
    struct Golem g2;
    g2 = g1;
    g2.age = 500;
    printf("%d %d\\n", g1.age, g2.age);
    return 0;
}`,
      choices: [
        { t: "500 500", tag: "struct", why: "g2 是影印出來的另一張卡片，改它不會動到 g1。" },
        { t: "300 300", tag: "struct", why: "第 13 行把 g2 的 age 改成 500 了。" },
        { t: "300 500", ok: 1 },
        { t: "1 500", tag: "member", why: "第一欄是 id，第二欄才是 age。g1.age 是 300。" }
      ],
      hints: ["{1, 300} 照順序放進 id 和 age。", "g2 = g1 之後，是兩張各自獨立的卡片。"]
    },
    {
      id: "11-2",
      ch: 11,
      type: "type",
      title: "卡片裡夾著卡片",
      concept: "巢狀結構",
      story: ["學生證上有名字，還有生日，而生日自己又分成年和月。", "一層一層點進去就找得到，就像「資料夾裡的資料夾」。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

struct Date {
    int year;
    int month;
};

struct Golem {
    char name[10];
    struct Date made;
};

int main()
{
    struct Golem g = {"Momo", {1998, 7}};
    g.made.month = g.made.month + 2;
    printf("%s\\n", g.name);
    printf("%d/%d\\n", g.made.year, g.made.month);
    return 0;
}`,
      answer: `Momo
1998/9`,
      wrong: [
        ["^Momo\\n1998/7", "struct", "第 16 行把月份加了 2。"],
        ["^Momo\\n2000", "member", "加 2 的是 month，不是 year。"]
      ],
      hints: ["g.made 是裡面那張卡片，g.made.month 是它的月份。", "7 + 2 是多少？"]
    },
    {
      id: "11-3",
      ch: 11,
      type: "trace",
      title: "影本還是正本",
      concept: "結構與函式",
      story: ["把整張卡片交給函式，它拿到的是影本，改了也沒用。", "把卡片的門牌交過去，它才能改到正本。", "用門牌找欄位的時候，點要換成箭頭：g->hp。"],
      ask: "程式跑完時，x 和 y 各是多少？",
      code: `#include <stdio.h>

struct Golem {
    int hp;
};

void heal1(struct Golem g)
{
    g.hp = 100;
}

void heal2(struct Golem *g)
{
    g->hp = 100;
}

int main()
{
    struct Golem a = {30}, b = {30};
    int x, y;
    heal1(a);
    heal2(&b);
    x = a.hp;
    y = b.hp;
    printf("%d %d\\n", x, y);
    return 0;
}`,
      vars: [
        { n: "x", a: "30", w: { "100": ["byvalue", "heal1 拿到的是影本，正本 a 沒有變。"] } },
        { n: "y", a: "100", w: { "30": ["pointer", "heal2 拿到的是 b 的門牌，改的就是正本。"] } }
      ],
      hints: ["看參數有沒有 *。", "傳 &b，函式才找得到真正的 b。"]
    },
    {
      id: "11-4",
      ch: 11,
      type: "bug",
      title: "搞混的記號",
      concept: "結構與指標",
      story: ["手上拿著卡片，就用點，直接看。", "手上只有門牌，就用箭頭，要先走過去再看。", "這段銘文把兩個搞混了。"],
      ask: "應該印出 80。點出出錯的那一行，把它修好。",
      code: `#include <stdio.h>

struct Golem {
    int id;
    int hp;
};

int main()
{
    struct Golem g = {1, 50};
    struct Golem *p = &g;
    p.hp = p.hp + 30;
    printf("%d\\n", g.hp);
    return 0;
}`,
      bad: [12],
      miss: { "11": ["pointer", "p 有拿到 g 的門牌，這行是對的。"], "13": ["member", "g 是卡片本人，用點是對的。"] },
      missTag: "member",
      tests: [
        {
          out: `80
`
        },
        {
          out: `35
`,
          swap: ["{1, 50}", "{1, 5}"],
          label: "把 50 換成 5 再跑一次"
        }
      ],
      hints: ["p 是卡片，還是門牌？", "p 是指標，所以要寫 p->hp。"]
    },
    {
      id: "11-5",
      ch: 11,
      type: "parsons",
      title: "一整疊卡片",
      concept: "結構陣列",
      story: ["搬家公司要知道三尊石偶總共多重。卡片整疊放好，一張一張翻，把重量加起來。"],
      ask: "把碎片排好，算出三尊石偶的總重量，印出 Total = 170。有兩片用不到。",
      pre: `#include <stdio.h>

struct Golem {
    int id;
    int weight;
};

int main()
{
    struct Golem list[3] = {{1, 60}, {2, 45}, {3, 65}};`,
      post: "}",
      lines: [
        "int i, total = 0;",
        "for (i = 0; i < 3; i++)",
        "    total += list[i].weight;",
        "printf(\"Total = %d\\n\", total);",
        "return 0;"
      ],
      fake: [
        { t: "    total += list.weight[i];", tag: "member", why: "先挑第幾張卡片，再看它的欄位，所以是 list[i].weight。" },
        { t: "    total += weight[i];", tag: "member", why: "weight 是卡片上的欄位，要先說是哪一張卡片。" }
      ],
      tests: [
        {
          out: `Total = 170
`
        },
        {
          out: `Total = 205
`,
          swap: ["{3, 65}", "{3, 100}"],
          label: "把第三尊換成 100 再跑一次"
        }
      ],
      hints: ["list[i] 是第 i 張卡片。", "list[i].weight 是那張卡片上的重量。"]
    },
    {
      id: "11-6",
      ch: 11,
      type: "type",
      title: "合租的房間",
      concept: "聯集",
      story: ["結構像一間公寓，每個人都有自己的房間。", "聯集像大家合租同一個房間，誰最後搬進去，裡面就放誰的東西。所以它的大小，只看最大的那個。"],
      ask: "這段程式會印出什麼？一行一行寫下來。",
      code: `#include <stdio.h>

struct Flat {
    int a;
    int b;
};

union Room {
    int a;
    int b;
};

int main()
{
    int s = sizeof(struct Flat);
    int u = sizeof(union Room);
    union Room r;
    printf("%d %d\\n", s, u);
    r.a = 10;
    r.b = 20;
    printf("%d\\n", r.a);
    return 0;
}`,
      answer: `8 4
20`,
      wrong: [
        ["^8 8", "union", "聯集的成員共用同一塊地方，所以只要 4 個位元組。"],
        ["^4 4|^4 8", "union", "結構有兩個 int，各佔 4 個位元組，一共 8 個。"],
        ["^8 4\\n10", "union", "a 和 b 是同一個房間。放進 20 之後，10 就被蓋掉了。"]
      ],
      hints: ["一個 int 是 4 個位元組。", "r.a 和 r.b 是同一塊地方。"]
    },
    {
      id: "11-7",
      ch: 11,
      type: "write",
      title: "在中間見面",
      concept: "綜合：結構與函式",
      story: ["兩個朋友住在城的兩邊，想約在正中間見面。", "地圖上的一個點有 x 和 y 兩個數字。用結構就能一次 return 兩個。"],
      ask: "完成函式 middle，回傳 a 和 b 的中點。中點的 x 是兩個 x 相加除以 2，y 也一樣（用整數除法）。main 已經寫好了，不用改。",
      stdin: "2 4 8 10",
      show: "(5, 7)",
      start: `#include <stdio.h>

struct Point {
    int x;
    int y;
};

struct Point middle(struct Point a, struct Point b)
{
    struct Point m = {0, 0};
    
    return m;
}

int main()
{
    struct Point p, q, m;
    scanf("%d %d %d %d", &p.x, &p.y, &q.x, &q.y);
    m = middle(p, q);
    printf("(%d, %d)\\n", m.x, m.y);
    return 0;
}`,
      tests: [
        {
          in: "2 4 8 10",
          out: `(5, 7)
`
        },
        {
          in: "0 0 100 -50",
          out: `(50, -25)
`,
          label: "輸入換成 0 0 100 -50"
        }
      ],
      hints: ["m.x 是中點的 x。", "m.x = (a.x + b.x) / 2; 記得加括號。"]
    },
    {
      id: "11-8",
      ch: 11,
      type: "write",
      boss: 1,
      title: "喚醒登記石偶",
      concept: "首領關：沒有提示",
      story: ["登記石偶睡著的時候，把整疊身高卡片撒了一地。", "「幫我找出最高的那一位，」它說，「我要請他幫忙拿櫃子上的茶葉。」"],
      ask: "先讀入人數 n（1～10），再讀入 n 個人的名字和身高。印出最高那個人的名字和身高。身高都不會一樣。",
      stdin: "3 Amy 160 Ben 175 Cat 168",
      show: "Ben 175",
      start: `#include <stdio.h>

struct Person {
    char name[20];
    int height;
};

int main()
{
    
    return 0;
}`,
      tests: [
        {
          in: "3 Amy 160 Ben 175 Cat 168",
          out: `Ben 175
`
        },
        {
          in: "1 Dora 150",
          out: `Dora 150
`,
          label: "輸入換成只有一個人"
        },
        {
          in: "4 Eve 181 Fay 170 Gus 165 Hal 179",
          out: `Eve 181
`,
          label: "輸入換成四個人，最高的在第一個"
        }
      ],
      hints: []
    },
    {
      id: "12-1",
      ch: 12,
      type: "predict",
      title: "石偶的筆記本",
      concept: "fopen、fprintf、fclose",
      story: [
        "登記石偶醒了，第五層電路也刻好了。再往前是檔案庫。石偶一睡著，變數裡的東西就全部不見，想留下來，要寫進檔案。",
        "用檔案就像寫筆記本：fopen 打開，fprintf 寫字，fclose 闔上。",
        "開啟時的 \"w\" 代表要寫，\"r\" 代表要讀。"
      ],
      ask: "這段程式會在螢幕上印出什麼？",
      code: `#include <stdio.h>

int main()
{
    FILE *fp;
    fp = fopen("note.txt", "w");
    fprintf(fp, "Stone\\n");
    printf("Done\\n");
    fclose(fp);
    return 0;
}`,
      choices: [
        {
          t: `Stone
Done`,
          tag: "file",
          why: "fprintf 的 Stone 寫進 note.txt 了，不會出現在螢幕上。"
        },
        { t: "Done", ok: 1 },
        { t: "Stone", tag: "file", why: "剛好相反。Stone 進了檔案，printf 的 Done 才會在螢幕上。" },
        {
          t: `note.txt
Done`,
          tag: "file",
          why: "檔名只是用來找檔案，不會自己印出來。"
        }
      ],
      hints: ["printf 寫到螢幕，fprintf 寫到檔案。", "看 fprintf 的第一個參數 fp，它指著 note.txt。"]
    },
    {
      id: "12-2",
      ch: 12,
      type: "type",
      title: "重寫還是接著寫",
      concept: "\"w\" 與 \"a\"",
      story: ["\"a\" 像在日記最後一頁接著寫，前面的都還在。", "\"w\" 像換一本新的筆記本，舊的內容會全部消失，而且不會先問你。"],
      ask: "log.txt 裡原本有一行 A。這段程式會印出什麼？一行一行寫下來。",
      files: {
        "log.txt": `A
`
      },
      code: `#include <stdio.h>

void save(char *mode, char *text)
{
    FILE *fp = fopen("log.txt", mode);
    fprintf(fp, "%s\\n", text);
    fclose(fp);
}

void show()
{
    char s[20];
    FILE *fp = fopen("log.txt", "r");
    while (fscanf(fp, "%19s", s) == 1)
        printf("%s\\n", s);
    fclose(fp);
}

int main()
{
    save("a", "B");
    show();
    save("w", "C");
    show();
    return 0;
}`,
      answer: `A
B
C`,
      wrong: [
        ["^A\\nB\\nA\\nB\\nC", "file", "\"w\" 會先把舊的全部清掉，所以第二次只剩下 C。"],
        ["^B\\nC", "file", "\"a\" 是接在後面寫，原本的 A 還在。"],
        ["^A\\nB\\nA\\nC|^A\\nB\\nB", "file", "\"w\" 會把整個檔案清空，A 和 B 都不見了。"]
      ],
      hints: ["第一次 show 的時候，檔案裡有 A 和 B。", "第二次用 \"w\" 打開，檔案會先變成空的。"]
    },
    {
      id: "12-3",
      ch: 12,
      type: "bug",
      title: "找不到這本書",
      concept: "fopen 與 NULL",
      story: ["去圖書館借書，書不一定在架上。找不到的時候，fopen 會交回一張空紙條，叫做 NULL。", "拿著空紙條硬要翻書，程式就會當掉，所以要先檢查。", "這段銘文有檢查，只是寫反了。"],
      ask: "檔案在，應該印出裡面的第一個字；檔案不在，應該印出 No file。點出出錯的那一行，把它修好。",
      files: {
        "menu.txt": `Tea 30
Coffee 50
`
      },
      code: `#include <stdio.h>

int main()
{
    char item[20];
    FILE *fp = fopen("menu.txt", "r");
    if (fp != NULL) {
        printf("No file\\n");
        return 1;
    }
    fscanf(fp, "%19s", item);
    printf("%s\\n", item);
    fclose(fp);
    return 0;
}`,
      bad: [7],
      miss: { "6": ["file", "檔名和模式都對，這行沒有問題。"], "9": ["file", "找不到檔案就提早結束，這是對的。"], "11": ["file", "從 fp 讀一個字，寫法是對的。"] },
      missTag: "file",
      tests: [
        {
          out: `Tea
`
        },
        {
          files: {  },
          out: `No file
`,
          label: "把 menu.txt 拿走再跑一次"
        }
      ],
      hints: ["fopen 失敗的時候，會回傳什麼？", "等於 NULL 才是找不到。"]
    },
    {
      id: "12-4",
      ch: 12,
      type: "parsons",
      title: "讀到沒有為止",
      concept: "fscanf 與檔案結尾",
      story: ["成績單有幾行，事先不知道。就像吃洋芋片，一片一片拿，拿到空了為止。", "fscanf 會回報這次讀到幾個。還能讀到 1 個，就繼續。"],
      ask: "把碎片排好，讀出 score.txt 裡的每一個整數，印出總和。有兩片用不到。",
      files: {
        "score.txt": `80
95
70
`
      },
      pre: `#include <stdio.h>

int main()
{`,
      post: "}",
      lines: [
        "FILE *fp;",
        "int x, sum = 0;",
        "fp = fopen(\"score.txt\", \"r\");",
        "while (fscanf(fp, \"%d\", &x) == 1)",
        "    sum += x;",
        "fclose(fp);",
        "printf(\"Sum = %d\\n\", sum);",
        "return 0;"
      ],
      fake: [
        { t: "fp = fopen(\"score.txt\", \"w\");", tag: "file", why: "\"w\" 會把檔案清空！只是要讀，就用 \"r\"。" },
        { t: "while (scanf(\"%d\", &x) == 1)", tag: "file", why: "scanf 是從鍵盤讀。要從檔案讀，得用 fscanf，還要給它 fp。" }
      ],
      tests: [
        {
          out: `Sum = 245
`
        },
        {
          files: { "score.txt": "5 -5 12 30 8" },
          out: `Sum = 50
`,
          label: "換成另一份 score.txt"
        }
      ],
      hints: ["先打開，再讀，最後關上。", "總和要等全部讀完才印。"]
    },
    {
      id: "12-5",
      ch: 12,
      type: "bug",
      title: "多念了一次",
      concept: "feof 與檔案結尾",
      story: ["檔案裡只有 10、20、30，這段銘文卻把 30 念了兩次。", "feof 不會預先告訴你「後面沒有了」。它要等到有人伸手去拿、撲了個空，才會說「到底了」。"],
      ask: "應該印出 10 20 30。點出出錯的那一行，把它修好。",
      files: {
        "num.txt": `10
20
30
`
      },
      code: `#include <stdio.h>

int main()
{
    int x;
    FILE *fp = fopen("num.txt", "r");
    while (!feof(fp)) {
        fscanf(fp, "%d", &x);
        printf("%d ", x);
    }
    printf("\\n");
    fclose(fp);
    return 0;
}`,
      bad: [7, 8],
      miss: { "6": ["file", "檔案有打開，這行是對的。"], "9": ["eof", "它照實印出 x。問題是最後一次沒有讀到新的，x 還是舊的 30。"] },
      missTag: "eof",
      tests: [
        {
          out: `10 20 30 
`
        },
        {
          files: {
            "num.txt": `7
8
`
          },
          out: `7 8 
`,
          label: "換成另一份 num.txt"
        }
      ],
      hints: [
        "讀完 30 之後，feof 還不知道已經沒有了，所以又跑了一圈。",
        "改成「有讀到才繼續」：while (fscanf(fp, \"%d\", &x) == 1)，迴圈裡原本的 fscanf 就可以刪掉。"
      ]
    },
    {
      id: "12-6",
      ch: 12,
      type: "write",
      title: "數一數有幾行",
      concept: "綜合：fgetc",
      story: ["檔案庫要登記每份文件有多少字、有幾行，好決定要用多大的盒子裝。", "換行也是一個字，寫成 \\n。每看到一個換行，就是多一行。"],
      ask: "用 fgetc 讀 poem.txt，印出總共有幾個字元（換行也算）和幾行。每一行的最後都有換行。",
      files: {
        "poem.txt": `Hi
Golem
Bye
`
      },
      show: `Chars = 13
Lines = 3`,
      start: `#include <stdio.h>

int main()
{
    int ch;
    FILE *fp = fopen("poem.txt", "r");
    
    fclose(fp);
    return 0;
}`,
      tests: [
        {
          out: `Chars = 13
Lines = 3
`
        },
        {
          files: {
            "poem.txt": `a b c

end
`
          },
          out: `Chars = 11
Lines = 3
`,
          label: "換成另一份 poem.txt"
        }
      ],
      must: [["fgetc|getc", "請用 fgetc 一個字一個字讀", "file"]],
      hints: ["while ((ch = fgetc(fp)) != EOF) 會一直讀到檔案結束。", "每讀到一個就把字數加 1；如果 ch 是 '\\n'，行數也加 1。"]
    },
    {
      id: "12-7",
      ch: 12,
      type: "write",
      boss: 1,
      title: "喚醒藏書石偶",
      concept: "首領關：沒有提示",
      story: ["藏書石偶的訪客簿上，每位客人都要簽名，而且誰都不可以把前面的人擦掉。", "「先簽你的名字，」它說，「再把整本念給我聽。」"],
      ask: "從鍵盤讀入一個名字（最多 19 個字），寫到 guest.txt 的最後面。再把整個檔案裡的名字印出來，一行一個。",
      stdin: "Cat",
      files: {
        "guest.txt": `Amy
Ben
`
      },
      show: `Amy
Ben
Cat`,
      start: `#include <stdio.h>

int main()
{
    
    return 0;
}`,
      tests: [
        {
          in: "Cat",
          out: `Amy
Ben
Cat
`
        },
        {
          in: "Zoe",
          files: {
            "guest.txt": `Eve
`
          },
          out: `Eve
Zoe
`,
          label: "換成另一本訪客簿，輸入 Zoe"
        }
      ],
      must: [["fprintf|fputs|fputc", "名字也要寫進 guest.txt，不能只印在螢幕上", "file"]],
      hints: []
    },
    {
      id: "13-1",
      ch: 13,
      type: "predict",
      title: "一節牽一節",
      concept: "鏈結串列",
      story: [
        "藏書石偶醒了，第六層電路也刻好了。再往前是天機塔，要把學過的東西全部用上：做一本能新增、查詢、刪除的成績簿。",
        "陣列要先講好有幾格，成績簿卻不知道會來幾個人。",
        "所以用火車的方法：每來一個人就用 malloc 多造一節車廂，再用 next 牽著下一節。最後一節牽著 NULL，代表後面沒有了。"
      ],
      ask: "這段程式會印出什麼？",
      code: `#include <stdio.h>
#include <stdlib.h>

struct Car {
    int score;
    struct Car *next;
};

int main()
{
    struct Car *a = (struct Car *) malloc(sizeof(struct Car));
    struct Car *b = (struct Car *) malloc(sizeof(struct Car));
    a->score = 80;
    a->next = b;
    b->score = 95;
    b->next = NULL;
    printf("%d\\n", a->next->score);
    printf("%d\\n", b->next == NULL);
    free(a);
    free(b);
    return 0;
}`,
      choices: [
        {
          t: `95
1`,
          ok: 1
        },
        {
          t: `80
1`,
          tag: "listlink",
          why: "a->next 是下一節，也就是 b。所以要看的是 b 的分數。"
        },
        {
          t: `95
0`,
          tag: "nullptr",
          why: "b 是最後一節，它的 next 就是 NULL，所以成立，印出 1。"
        },
        {
          t: `80
95`,
          tag: "listlink",
          why: "第二行印的是「b 後面是不是沒有了」，不是分數。"
        }
      ],
      hints: ["a->next 就是 b。", "成立會印出 1。"]
    },
    {
      id: "13-2",
      ch: 13,
      type: "type",
      title: "永遠插在最前面",
      concept: "鏈結串列的插入",
      story: ["head 是火車頭，不載客人。新車廂一律接在火車頭後面。", "先讓新車廂牽住原本的第一節，再讓火車頭牽住新車廂。", "就像疊盤子，最後放的會在最上面。"],
      ask: "這段程式會印出什麼？寫成一行，數字之間空一格。",
      code: `#include <stdio.h>
#include <stdlib.h>

struct Car {
    int no;
    struct Car *next;
};

int main()
{
    struct Car head = {0, NULL}, *p;
    int i;
    for (i = 1; i <= 3; i++) {
        p = (struct Car *) malloc(sizeof(struct Car));
        p->no = i;
        p->next = head.next;
        head.next = p;
    }
    for (p = head.next; p != NULL; p = p->next)
        printf("%d ", p->no);
    printf("\\n");
    return 0;
}`,
      answer: "3 2 1",
      wrong: [
        ["^1 2 3", "listlink", "新的都插在最前面，所以最後進來的 3 會排第一。"],
        ["^0 ", "listlink", "從 head.next 開始走，火車頭自己不會被印出來。"],
        ["^3$", "listlink", "p->next = head.next 有牽住原本的車廂，所以前面的都還在。"]
      ],
      hints: ["放進 1 之後是 1。再放進 2 之後是 2 1。", "接著把 3 放到最前面。"]
    },
    {
      id: "13-3",
      ch: 13,
      type: "bug",
      title: "牽到自己的手",
      concept: "插入的順序",
      story: ["換手的時候，要先牽住後面的人，才能放開前面的手。", "這段銘文先放手了。結果後面的車廂全部不見，新車廂還牽著自己，永遠走不完。"],
      ask: "應該先印出 A02 95，再印出 A01 80。點出順序錯的地方，把它修好。",
      code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Student {
    char id[8];
    int score;
    struct Student *next;
};

void insert(struct Student *head, char *id, int score)
{
    struct Student *p = (struct Student *) malloc(sizeof(struct Student));
    strcpy(p->id, id);
    p->score = score;
    head->next = p;
    p->next = head->next;
}

int main()
{
    struct Student head = {"", 0, NULL}, *p;
    insert(&head, "A01", 80);
    insert(&head, "A02", 95);
    for (p = head.next; p != NULL; p = p->next)
        printf("%s %d\\n", p->id, p->score);
    return 0;
}`,
      bad: [16, 17],
      miss: {
        "13": ["listlink", "造車廂的方法是對的。"],
        "14": ["strcpy", "把學號抄進卡片，這行是對的。"],
        "25": ["listlink", "走法是對的，是火車自己繞成一圈了。"],
        "26": ["listlink", "訊息停在這裡，只是因為一直走不完。問題在接車廂的時候。"]
      },
      missTag: "listlink",
      tests: [
        {
          out: `A02 95
A01 80
`
        }
      ],
      hints: ["head->next 換成 p 之後，還找得到原本的第一節嗎？", "把那兩行的順序對調。"]
    },
    {
      id: "13-4",
      ch: 13,
      type: "parsons",
      title: "找到那一位",
      concept: "鏈結串列的查詢",
      story: ["車掌從第一節開始找，一節一節問學號，找到就停。", "開門之前要先確認真的有這一節。門後面沒有車廂還硬要進去，就會摔下去。"],
      ask: "把碎片排好，完成函式 find：找到學號就回傳那一節，找不到就回傳 NULL。有兩片用不到。",
      stdin: "A02",
      pre: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Student {
    char id[8];
    int score;
    struct Student *next;
};

struct Student *find(struct Student *head, char *id)
{`,
      post: `}

void insert(struct Student *head, char *id, int score)
{
    struct Student *p = (struct Student *) malloc(sizeof(struct Student));
    strcpy(p->id, id);
    p->score = score;
    p->next = head->next;
    head->next = p;
}

int main()
{
    struct Student head = {"", 0, NULL}, *p;
    char id[8];
    insert(&head, "A01", 80);
    insert(&head, "A02", 95);
    insert(&head, "A03", 70);
    scanf("%7s", id);
    p = find(&head, id);
    if (p == NULL)
        printf("Not found\\n");
    else
        printf("%s %d\\n", p->id, p->score);
    return 0;
}`,
      lines: [
        "struct Student *p = head->next;",
        "while (p != NULL && strcmp(p->id, id) != 0)",
        "    p = p->next;",
        "return p;"
      ],
      fake: [
        { t: "while (p != NULL && p->id != id)", tag: "strcmp", why: "字串不能用 != 比，要用 strcmp。" },
        { t: "while (strcmp(p->id, id) != 0 && p != NULL)", tag: "nullptr", why: "順序反了。要先確認 p 不是 NULL，才能去看 p->id。" }
      ],
      tests: [
        {
          in: "A02",
          out: `A02 95
`
        },
        {
          in: "B99",
          out: `Not found
`,
          label: "輸入換成 B99"
        },
        {
          in: "A01",
          out: `A01 80
`,
          label: "輸入換成 A01"
        }
      ],
      hints: ["從 head->next 開始，火車頭不載客人。", "走到底的時候 p 就是 NULL，剛好可以直接回傳。"]
    },
    {
      id: "13-5",
      ch: 13,
      type: "write",
      title: "學期成績",
      concept: "綜合：結構指標",
      story: ["期末了，每張成績卡上有三個分數：平時、期中、期末。", "平時佔 0.3，期中佔 0.3，期末佔 0.4。"],
      ask: "完成函式 average，用 p 指到的那張卡片算出加權平均，並回傳。main 已經寫好了，不用改。",
      stdin: "80 90 70",
      show: "79.0",
      start: `#include <stdio.h>

#define TEMP_PERCENT  0.3
#define MID_PERCENT   0.3
#define FINAL_PERCENT 0.4

struct Card {
    double temp;
    double mid;
    double final;
};

double average(struct Card *p)
{
    
    return 0;
}

int main()
{
    struct Card c;
    scanf("%lf %lf %lf", &c.temp, &c.mid, &c.final);
    printf("%.1f\\n", average(&c));
    return 0;
}`,
      tests: [
        {
          in: "80 90 70",
          out: `79.0
`
        },
        {
          in: "100 50 60",
          out: `69.0
`,
          label: "輸入換成 100 50 60"
        }
      ],
      hints: ["p 是門牌，要用箭頭：p->temp。", "每個分數乘上自己的比重，再加起來 return。"]
    },
    {
      id: "13-6",
      ch: 13,
      type: "write",
      title: "拆掉一節車廂",
      concept: "綜合：刪除與 free",
      story: ["有人轉學了，要把他的車廂拆下來。", "先讓前一節牽住後一節，火車才不會斷成兩半。", "拆下來的車廂要用 free 還回去，不然會一直佔著月台。"],
      ask: "完成函式 removeById：找到學號是 id 的那一節，把它拿掉並 free。找不到就什麼都不做。main 已經寫好了，不用改。",
      stdin: "A02",
      show: "A03 A01",
      noleak: 1,
      start: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Student {
    char id[8];
    int score;
    struct Student *next;
};

void insert(struct Student *head, char *id, int score)
{
    struct Student *p = (struct Student *) malloc(sizeof(struct Student));
    strcpy(p->id, id);
    p->score = score;
    p->next = head->next;
    head->next = p;
}

void removeById(struct Student *head, char *id)
{
    struct Student *prev = head;
    struct Student *cur = head->next;
    
}

int main()
{
    struct Student head = {"", 0, NULL}, *p;
    char id[8];
    insert(&head, "A01", 80);
    insert(&head, "A02", 95);
    insert(&head, "A03", 70);
    scanf("%7s", id);
    removeById(&head, id);
    while (head.next != NULL) {
        p = head.next;
        printf("%s ", p->id);
        head.next = p->next;
        free(p);
    }
    printf("\\n");
    return 0;
}`,
      tests: [
        {
          in: "A02",
          out: `A03 A01 
`
        },
        {
          in: "A03",
          out: `A02 A01 
`,
          label: "輸入換成 A03，拿掉第一節"
        },
        {
          in: "A01",
          out: `A03 A02 
`,
          label: "輸入換成 A01，拿掉最後一節"
        },
        {
          in: "B99",
          out: `A03 A02 A01 
`,
          label: "輸入換成 B99，找不到"
        }
      ],
      hints: [
        "用 while 一直往後走，prev 永遠走在 cur 的前一節。",
        "停下來之後先檢查：cur 是 NULL 就代表找不到，直接 return。",
        "找到的話，prev->next = cur->next; 再 free(cur);"
      ]
    },
    {
      id: "13-7",
      ch: 13,
      type: "write",
      boss: 1,
      title: "喚醒守塔石偶",
      concept: "首領關：沒有提示",
      story: ["守塔石偶把晶圓放到你面前，第七層還是空白的。前面六層的東西，這裡全部都會用到。", "「這次沒有人替你寫銘文了，」它說，「你自己來。」"],
      ask: "完成三個函式。insert 把新學生接在 head 後面；show 從第一節開始印出每個人的學號和分數，一行一個；classAvg 回傳全班平均，沒有人的時候回傳 0。main 已經寫好了：i 是新增，l 是列出，a 是平均，e 是結束。",
      stdin: "i A01 80 i A02 95 l a e",
      show: `A02 95
A01 80
Average = 87.5`,
      start: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Student {
    char id[8];
    int score;
    struct Student *next;
};

void insert(struct Student *head, char *id, int score)
{
    
}

void show(struct Student *head)
{
    
}

double classAvg(struct Student *head)
{
    
    return 0;
}

int main()
{
    struct Student head = {"", 0, NULL};
    char cmd, id[8];
    int score;
    while (scanf(" %c", &cmd) == 1 && cmd != 'e') {
        switch (cmd) {
            case 'i':
                scanf("%7s %d", id, &score);
                insert(&head, id, score);
                break;
            case 'l':
                show(&head);
                break;
            case 'a':
                printf("Average = %.1f\\n", classAvg(&head));
                break;
        }
    }
    return 0;
}`,
      tests: [
        {
          in: "i A01 80 i A02 95 l a e",
          out: `A02 95
A01 80
Average = 87.5
`
        },
        {
          in: "a l i C07 61 l a e",
          out: `Average = 0.0
C07 61
Average = 61.0
`,
          label: "一開始沒有人，之後才新增"
        },
        {
          in: "i A 70 i B 80 i C 81 a l e",
          out: `Average = 77.0
C 81
B 80
A 70
`,
          label: "換成三個人"
        },
        {
          in: "i A 70 i B 75 a e",
          out: `Average = 72.5
`,
          label: "平均有小數"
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
    nested: "內圈和外圈的分工弄錯",
    precedence: "運算的先後順序弄錯",
    incdec: "i++ 和 ++i 分不清",
    compound: "+= 這類縮寫弄錯",
    callorder: "函式什麼時候執行弄錯",
    param: "參數和回傳值分不清",
    retval: "回傳值沒有接住，或太早 return",
    byvalue: "以為函式會改到原本的變數",
    scope: "區域變數和全域變數分不清",
    static: "static 變數會不會重新開始弄錯",
    index: "陣列編號弄錯",
    sort: "排序的比較或交換弄錯",
    ptrarith: "指標加法和取值的順序弄錯",
    nul: "字串結尾的 '\\0' 弄錯",
    strcmp: "用 == 比字串，或 strcmp 的結果看反",
    strcpy: "字串複製弄錯",
    strcat: "字串連接弄錯",
    argv: "命令列參數的編號弄錯",
    struct: "以為結構指定之後還連在一起",
    union: "不知道聯集共用同一塊記憶體",
    eof: "檔案結尾判斷錯誤",
    listlink: "鏈結串列的 next 接錯"
  },
  epilogue: [
    "你把自己寫的銘文交給天機鏡，它一個字都沒有改，照著刻了上去。第七層電路刻好了。",
    "晶圓亮了起來，城裡的燈一盞接著一盞，一路亮回山的另一邊。所有的石偶都醒了。",
    "天機鏡問你：「下次，要不要我直接幫你寫？」",
    "你想了想，說：「可以，但我要自己看過一遍。」",
    "師父笑了。刀只刻你交給它的字。現在，你知道該交什麼了。"
  ]
});
