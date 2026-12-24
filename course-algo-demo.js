/* 課程檔：鏈環與刀譜。可以用遊戲裡的「關卡編輯器」修改，也可以直接改這個檔案。 */
COURSE({
  id: "algo-demo",
  title: "鏈環與刀譜",
  intro: "示範課程：演算法與資料結構。看指標怎麼牽起一條鏈，也看好的方法能省下多少步。",
  chapters: [
    { id: 1, name: "試刀坪", topic: "搜尋、排序、效率", slides: "ch08", golem: "磨刀石偶", look: 2 },
    { id: 2, name: "鏈環洞", topic: "malloc、鏈結串列", slides: "ch13", golem: "鎖鏈石偶", look: 1 }
  ],
  levels: [
    {
      id: "1-1",
      ch: 1,
      type: "type",
      title: "一刀砍半",
      concept: "二元搜尋",
      story: ["排好序的刀譜有八頁。師父翻三次就找到要的那一頁。"],
      ask: "寫出程式依序比較了哪些數字，每個一行。",
      code: `#include <stdio.h>

int main()
{
    int a[8] = {2, 8, 15, 21, 23, 29, 34, 44};
    int left = 0, right = 7, mid, key = 34;
    while (left <= right) {
        mid = (left + right) / 2;
        printf("%d\\n", a[mid]);
        if (a[mid] == key)
            break;
        if (a[mid] < key)
            left = mid + 1;
        else
            right = mid - 1;
    }
    return 0;
}`,
      answer: `21
29
34`,
      wrong: [
        ["^23", "round", "(0 + 7) / 2 是整數除法，等於 3，所以先看 a[3]。"],
        [
          `^2
8`,
          "linear",
          "這是從頭一個一個找。二元搜尋每次從中間開始。"
        ]
      ],
      hints: ["第一次的 mid 是 (0 + 7) / 2 = 3。", "a[3] 比 34 小，所以 left 變成 4，再算一次 mid。"]
    },
    {
      id: "1-2",
      ch: 1,
      type: "bug",
      title: "永遠排不到的第一個",
      concept: "插入排序的邊界",
      story: ["這套刀法排出來的順序，總有一個不聽話。"],
      ask: "應該由小排到大。點出有錯的那一行並修好。",
      code: `#include <stdio.h>

int main()
{
    int a[5] = {5, 2, 9, 1, 7};
    int i, j, temp;
    for (i = 1; i < 5; i++) {
        temp = a[i];
        j = i;
        while (j > 1 && a[j-1] > temp) {
            a[j] = a[j-1];
            j--;
        }
        a[j] = temp;
    }
    for (i = 0; i < 5; i++)
        printf("%d ", a[i]);
    return 0;
}`,
      bad: [10],
      miss: { "7": ["boundary", "從 i = 1 開始是對的，因為只有一個元素時已經排好了。"], "14": ["boundary", "把 temp 放進空出來的位置，這行是對的。"] },
      missTag: "boundary",
      tests: [
        { out: "1 2 5 7 9 " },
        { out: "-3 2 5 7 9 ", swap: ["9, 1, 7", "9, -3, 7"], label: "把 1 換成 -3 再跑一次" }
      ],
      hints: ["用右邊的逐步執行看 j 停在哪裡。", "j 停在 1 就不再往前比，所以 a[0] 從來沒有被比較過。"]
    },
    {
      id: "1-3",
      ch: 1,
      type: "write",
      boss: 1,
      title: "省下力氣",
      concept: "首領關：效率也算分",
      story: ["磨刀石偶不只看你砍得準不準，還數你揮了幾刀。"],
      ask: "完成 find：在由小到大排好的陣列裡找 key，回傳它的位置，找不到就回傳 -1。從頭找到尾會超過步數上限。",
      stdin: "597",
      start: `#include <stdio.h>

int find(int a[], int n, int key)
{
    
    return -1;
}

int main()
{
    int a[200], i, key;
    for (i = 0; i < 200; i++)
        a[i] = i * 3;
    scanf("%d", &key);
    printf("%d\\n", find(a, 200, key));
    return 0;
}`,
      tests: [
        {
          in: "597",
          out: `199
`
        },
        {
          in: "0",
          out: `0
`,
          label: "輸入換成 0"
        },
        {
          in: "100",
          out: `-1
`,
          label: "輸入換成 100（不存在）"
        }
      ],
      maxOps: 3600,
      hints: []
    },
    {
      id: "2-1",
      ch: 2,
      type: "predict",
      title: "環環相扣",
      concept: "插在串列前端",
      story: ["每一環都記得下一環在哪裡。新的環總是扣在最前面。"],
      ask: "會印出什麼？",
      code: `#include <stdio.h>
#include <stdlib.h>

struct node {
    int data;
    struct node *next;
};

int main()
{
    struct node *head = NULL, *p;
    int i;
    for (i = 1; i <= 3; i++) {
        p = malloc(sizeof(struct node));
        p->data = i;
        p->next = head;
        head = p;
    }
    for (p = head; p != NULL; p = p->next)
        printf("%d ", p->data);
    return 0;
}`,
      choices: [
        { t: "1 2 3", tag: "listorder", why: "每個新節點的 next 指向原本的 head，所以新的在前面。" },
        { t: "3 2 1", ok: 1 },
        { t: "3", tag: "listorder", why: "舊的節點沒有消失，新節點的 next 還記得它們。" },
        { t: "1 1 1", tag: "pointer", why: "每次 malloc 都是一塊新的記憶體，不會互相覆蓋。" }
      ],
      hints: ["畫出每一圈之後 head 指到誰。"]
    },
    {
      id: "2-2",
      ch: 2,
      type: "bug",
      title: "斷掉的鏈",
      concept: "指標指定的順序",
      story: ["要把 7 插進鏈子的最前面，後面的環卻全都不見了。"],
      ask: "應該印出 7 1 2。點出有問題的地方，調整順序修好它。",
      code: `#include <stdio.h>
#include <stdlib.h>

struct node {
    int data;
    struct node *next;
};

int main()
{
    struct node b = {2, NULL}, a = {1, &b}, h = {0, &a};
    struct node *head = &h, *p, *q;
    int i;
    p = malloc(sizeof(struct node));
    p->data = 7;
    head->next = p;
    p->next = head->next;
    for (q = head->next, i = 0; q != NULL && i < 5; q = q->next, i++)
        printf("%d ", q->data);
    return 0;
}`,
      bad: [16, 17],
      missTag: "listorder",
      tests: [{ out: "7 1 2 " }],
      hints: ["head->next 被改掉之後，還有誰記得原本的第一個節點？", "先讓 p->next 接上原本的鏈，再讓 head->next 指向 p。"]
    },
    {
      id: "2-3",
      ch: 2,
      type: "write",
      boss: 1,
      title: "倒轉鎖鏈",
      concept: "首領關：反轉串列",
      story: ["鎖鏈石偶把自己鎖了起來。只有把整條鏈倒過來才打得開。"],
      ask: "完成 reverse：把串列反轉，回傳新的開頭。不可以用 malloc。",
      stdin: "4 1 2 3 4",
      start: `#include <stdio.h>
#include <stdlib.h>

struct node {
    int data;
    struct node *next;
};

struct node *reverse(struct node *head)
{
    
    return head;
}

int main()
{
    struct node *head = NULL, *tail = NULL, *p;
    int n, i;
    scanf("%d", &n);
    for (i = 0; i < n; i++) {
        p = malloc(sizeof(struct node));
        scanf("%d", &p->data);
        p->next = NULL;
        if (tail == NULL)
            head = p;
        else
            tail->next = p;
        tail = p;
    }
    for (p = reverse(head); p != NULL; p = p->next)
        printf("%d ", p->data);
    return 0;
}`,
      tests: [
        { in: "4 1 2 3 4", out: "4 3 2 1 " },
        { in: "1 9", out: "9 ", label: "只有一個節點" },
        { in: "0", out: "", label: "空的串列" }
      ],
      must: [["^(?![\\s\\S]*malloc[\\s\\S]*malloc)", "不可以在 reverse 裡用 malloc", "listorder"]],
      hints: []
    }
  ],
  tags: { linear: "沒有利用已經排好序", boundary: "迴圈邊界差一", listorder: "指標改變的順序錯誤" },
  epilogue: ["兩尊石偶都醒了。這是示範課程，正式內容可以從關卡編輯器加進來。"]
});
