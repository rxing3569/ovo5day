import { test, expect } from "@playwright/test";
test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  channel: "chrome",
});
test("入口修復、存檔與手機操作", async ({ page: p }) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", () => errors.push("browser dialog"));
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  const cell = (i: number) => p.locator('[data-cell="' + i + '"]');
  await expect(p.locator(".skip-main")).toHaveCount(0);
  await expect(p.locator(".park-tip")).toHaveCount(0);
  const empty = p.locator('.grid [aria-label="空格"]:not(.wild)').first();
  await cell(37).dragTo(empty);
  await expect(p.locator(".park-tip")).toHaveCount(0);
  await p.getByText("撤銷", { exact: true }).click();
  await cell(37).dragTo(cell(38));
  await expect(p.locator(".park-tip")).toHaveCount(0);
  await p.locator(".orders .primary").first().click();
  await expect(p.locator(".xp-toast")).toHaveCount(0);
  await p.locator(".info button").last().click();
  await expect(p.locator(".parkview h2")).toHaveText("修補地面");
  await p.reload();
  await expect(p.locator(".fame")).toHaveCount(0);
  await expect(p.locator(".parkview h2")).toBeVisible();
  await p.locator("nav button").nth(1).click();
  await expect(p.locator(".grid button")).toHaveCount(63);
  await cell(47).tap();
  await expect(p.locator("header")).toContainText("/100");
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1366, 768],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    const layout = await p.evaluate(() => {
      const r = (s: string) =>
        document.querySelector(s)!.getBoundingClientRect();
      return {
        scroll: document.documentElement.scrollHeight,
        mid: r(".grid").left + r(".grid").width / 2,
        button: r(".orders .row button").height,
        foot: r(".info").bottom,
      };
    });
    expect(layout.scroll).toBeLessThanOrEqual(height);
    expect(layout.foot).toBeLessThanOrEqual(height + 0.5);
    expect(layout.button).toBeGreaterThanOrEqual(44);
    expect(layout.mid).toBeCloseTo(width / 2, 0);
    expect((await cell(0).boundingBox())!.width).toBeGreaterThanOrEqual(44);
  }
  const tab = await p.context().newPage();
  await tab.goto(p.url());
  await expect(tab.getByText(/其他分頁/)).toBeVisible();
  expect(errors).toEqual([]);
});
test("連續生成與地圖平移、滾輪縮放、僅保留 MOJO 設施", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  for (let i = 0; i < 3; i++) await p.locator('[data-cell="47"]').tap();
  await expect(p.locator(".flying").first()).toBeVisible({ timeout: 500 });
  await expect(p.locator(".flying")).toHaveCount(0);
  await expect(p.locator("header")).toContainText("/100");
  await p.locator(".info button").last().click();
  const world = p.locator(".atlas");
  const pos = () => world.evaluate((a) => a.style.transform);
  await expect(p.locator(".task")).toBeInViewport();
  await p.waitForTimeout(500);
  const before = await pos();
  await p.mouse.move(82, 143);
  await p.mouse.down();
  await p.mouse.move(340, 460, { steps: 15 });
  await p.mouse.up();
  await expect.poll(pos).not.toBe(before);
  const after = await pos();
  await expect(p.locator(".tools")).toHaveCount(0);
  await p.mouse.wheel(0, 200);
  await p.waitForTimeout(200);
  expect(await pos()).not.toBe(after);
  await p.mouse.wheel(0, -200);
  await p.waitForTimeout(200);
  await p.mouse.move(40, 180);
  await p.mouse.down();
  await p.mouse.move(365, 320, { steps: 12 });
  await p.mouse.up();
  await expect(p.locator(".cloud")).toHaveCount(0);
  await expect(p.locator(".spot")).toHaveCount(26);
});
test("合成提示、綠底、訂單置頂與自訂確認", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await expect(p.locator(".nudge")).toHaveCount(2, { timeout: 9500 });
  const cell = (i: number) => p.locator('[data-cell="' + i + '"]');
  await cell(43).tap();
  await cell(44).tap();
  await expect(cell(44)).toHaveClass(/want/);
  await expect(p.locator(".orders article").first()).toHaveAttribute(
    "data-order",
    "1",
  );
  await expect(p.locator(".orders")).not.toContainText(/洛洛|米露|Lv\./);
  await cell(44).tap();
  await p.getByText("出售", { exact: true }).click();
  await p.locator("dialog").getByText("取消").click();
  await expect(cell(44)).toHaveClass(/want/);
  await p.locator(".orders .primary").first().click();
  await expect(cell(44)).toHaveAttribute("aria-label", "空格");
});

test("完成入口修復後原物品保留，新增清潔障礙物", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.addInitScript(() => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    const g = JSON.parse(
      localStorage.getItem("starpark:v11") ||
        localStorage.getItem("starpark:v10")!,
    );
    Object.assign(g, {
      rev: 1000,
      intro: 5,
      main: 3,
      done: 3,
      stars: 4,
      page: 0,
    });
    g.orders[2] = [];
    localStorage.setItem("starpark:v10", JSON.stringify(g));
  });
  await p.reload();
  await p.locator(".parkview .primary").click();
  await p.locator("dialog .primary").click();
  await p.locator(".veil .primary").click();
  await expect(p.locator(".xp-toast")).toContainText("升級");
  await expect(p.locator("header .gem")).toHaveText("5");
  await expect(p.locator("header .energy")).toHaveText("150/102");
  await expect(p.locator(".parkview h2")).toHaveText("擦亮青蘋果票窗");
  await p.locator("nav button").nth(1).click();
  await expect(p.locator(".grid .wild:not(.brick)")).toHaveCount(15);
  await expect(p.locator('[data-cell="37"]')).toHaveAttribute(
    "aria-label",
    "螺絲起子",
  );
  await p.reload();
  await expect(p.locator(".grid .wild:not(.brick)")).toHaveCount(15);
});

test("拖入背包、寶石擴充及取回", async ({ page: p }) => {
  await p.addInitScript(() => {
    if (!sessionStorage.seeded && localStorage.getItem("starpark:v11")) {
      const g = JSON.parse(localStorage.getItem("starpark:v11")!);
      sessionStorage.seeded = "yes";
      localStorage.setItem(
        "starpark:v10",
        JSON.stringify({ ...g, rev: 1000, gems: 30 }),
      );
    }
  });
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.reload();
  await expect(p.locator(".orders .primary")).toHaveCount(0);
  await expect(p.locator(".orders")).not.toContainText(/0\/1|主線|收集中/);
  const bag = p.getByRole("button", { name: "背包", exact: true });
  await p.locator('[data-cell="37"]').dragTo(bag);
  await expect(p.locator('[data-cell="37"]')).toHaveAttribute(
    "aria-label",
    "空格",
  );
  await bag.click();
  await expect(p.locator(".addSlot")).toContainText("10");
  await p.locator(".addSlot").click();
  await p.locator("dialog .primary").click();
  await expect(p.locator(".addSlot")).toContainText("20");
  await expect(p.locator("header .gem")).toHaveText("20");
  await p.locator(".pockets button").first().click();
  await expect(p.locator(".inventory")).toHaveCount(0);
  await expect(
    p.locator('.grid [aria-label="螺絲起子"]:not(.wild)'),
  ).toHaveCount(2);
});

test("圖鑑新收藏領取一顆寶石，重整後不能重領", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.locator(".info button").last().click();
  await p.getByLabel("收藏", { exact: true }).click();
  const tile = p.locator(".tiles button:enabled").first();
  const label = await tile.getAttribute("aria-label");
  await tile.click();
  await expect(p.locator("header .gem")).toHaveText("1");
  await p.reload();
  await expect(
    p.getByLabel(label!.replace("領取一顆寶石", "已領取")),
  ).toBeDisabled();
  await expect(p.locator("header .gem")).toHaveText("1");
});
test("圖鑑一鍵領取會飛入唯讀寶石列", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.locator(".info button").last().click();
  await p.getByLabel("收藏", { exact: true }).click();
  const take = p.locator(".take");
  const amount = (await take.innerText()).match(/\d+/)![0];
  await take.click();
  await expect(p.locator(".gem-flight").first()).toBeVisible();
  await expect(take).toBeDisabled();
  await expect(p.locator("header .gem")).toHaveText(amount);
  await p.locator("header .gem").click();
  await expect(p.locator(".veil")).toHaveCount(0);
});
test("直接產出的二階和三階素材提示", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.addInitScript(() => {
    const g = JSON.parse(
      localStorage.getItem("starpark:v11") ||
        localStorage.getItem("starpark:v10")!,
    );
    const i = Number(sessionStorage.getItem("roll") || 0);
    g.cells[47].l = 9;
    Object.assign(g, { rev: 1000 + 100 * i, seed: [3, 9][i], intro: 5 });
    sessionStorage.setItem("roll", String(i + 1));
    localStorage.setItem("starpark:v10", JSON.stringify(g));
  });
  for (const word of ["Good", "Great"]) {
    await p.reload();
    await p.locator('[data-cell="47"]').tap();
    await p.locator('[data-cell="47"]').tap();
    await expect(p.locator(".drop-grade")).toHaveText(word, { timeout: 1400 });
  }
});
test("SR 樂園的設施進度和自選生成器", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.addInitScript(() => {
    if (sessionStorage.credit) return;
    sessionStorage.credit = "1";
    const s = JSON.parse(localStorage.getItem("starpark:v11")!);
    Object.assign(s, { rev: 1000, sideDone: 4, kitCredits: 1, page: 0 });
    localStorage.setItem("starpark:v10", JSON.stringify(s));
  });
  await p.reload();
  await expect(p.getByRole("progressbar")).toHaveCount(26);
  await expect(p.locator(".ring").first()).toHaveText("0/3");
  await p.locator(".kit-get").click();
  await p.locator(".kit-list button").first().click();
  await p.reload();
  await expect(p.locator(".kit-get")).toHaveCount(0);
  await p.getByLabel("合成", { exact: true }).click();
  await expect(p.locator('.grid [aria-label="工程工具箱 Lv.1"]')).toHaveCount(
    2,
  );
});
test("無限雞腿開關跨重整生效，關閉後恢復扣除", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  const toggle = async () => {
    await p.getByLabel("設定", { exact: true }).click();
    for (const name of ["無限雞腿模式", "動畫", "點選移動", "音效", "背景音樂"])
      await expect(p.getByRole("switch", { name, exact: true })).toBeVisible();
    await p.getByRole("switch", { name: "無限雞腿模式" }).click();
    await p.getByText("返回", { exact: true }).click();
  };
  await toggle();
  await p.reload();
  await expect(p.locator(".energy")).toHaveText("∞");
  const gen = p.locator('[data-cell="47"]');
  await gen.tap();
  await gen.tap();
  await expect(
    p.getByRole("button", { name: "收納", exact: true }),
  ).toHaveCount(0);
  await toggle();
  await expect(p.locator(".energy")).toHaveText("100/100");
  await gen.tap();
  await expect(p.locator(".energy")).toHaveText("99/100");
});
test("生成器首次點選只顯示詳情，再點才連續生成", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  const gen = p.locator('[data-cell="47"]');
  const pieces = p.locator(".grid .sticker");
  const count = await pieces.count();
  await gen.tap();
  await expect(gen).toHaveClass(/chosen/);
  await expect(p.locator(".info")).toContainText("工程工具箱");
  await expect(p.locator(".item-detail strong")).toHaveText("工程工具箱 Lv1");
  await expect(p.locator(".item-detail")).not.toContainText(/稀有|%|／/);
  await expect(p.locator(".info")).not.toContainText("再點生成");
  await expect(p.locator(".energy")).toHaveText("100/100");
  await expect(pieces).toHaveCount(count);
  await gen.tap();
  await gen.tap();
  await expect(p.locator(".energy")).toHaveText("98/100");
  await expect(pieces).toHaveCount(count + 2);
  await p.locator('.grid [aria-label="建築材料推車 Lv.1"]').tap();
  await expect(p.locator(".energy")).toHaveText("98/100");
});
test("拱門修復後可略過演出、雙倍跨生成器與重整", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.addInitScript(() => {
    if (sessionStorage.arch) return;
    sessionStorage.arch = "yes";
    const g = JSON.parse(localStorage.getItem("starpark:v11")!);
    Object.assign(g, {
      stage: 4,
      main: 20,
      done: 20,
      rev: 5000,
      level: 5,
      coins: 1000,
      page: 0,
      intro: 5,
    });
    g.orders[2] = [];
    localStorage.setItem("starpark:v10", JSON.stringify(g));
  });
  await p.reload();
  await p.locator(".parkview .primary").click();
  await p.locator("dialog .primary").click();
  await p.locator(".skip-build").click();
  await expect(p.locator(".veil")).toContainText("已解鎖 ×2");
  await p.locator(".veil .primary").click();
  await p.getByLabel("合成", { exact: true }).click();
  await p.locator('[data-cell="47"]').tap();
  await p.locator(".boost-btn").tap();
  await p.reload();
  const cart = p.locator('.grid [aria-label="建築材料推車 Lv.1"]').first();

  await cart.tap();
  await expect(p.locator(".boost-btn")).toContainText("×2");
  await cart.tap();
  await expect(p.locator(".energy")).toHaveText("98/108");
});
test("圖鑑連動保留選取，音樂開關獨立保存", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.locator('[data-cell="47"]').tap();
  await p.getByLabel("查看物品圖鑑").tap();
  await expect(p.locator(".lineage button")).toHaveCount(9);
  await p.locator(".related").last().tap();
  await expect(p.locator(".lineage button")).toHaveCount(5);
  await p.locator(".lineage button").last().tap();
  await expect(p.locator(".veil h3")).toContainText("MAX");
  await p.locator(".veil .primary").tap();
  await expect(p.locator('[data-cell="47"]')).toHaveClass(/chosen/);
  await p.getByLabel("設定", { exact: true }).tap();
  const music = p.getByRole("switch", { name: "背景音樂" });
  await music.tap();
  await p.reload();
  await p.getByLabel("設定", { exact: true }).tap();
  await expect(music).toHaveAttribute("aria-checked", "false");
  await expect(p.getByRole("switch", { name: "音效" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
});
test("滿階臨時訂單交付後釋放棋盤並消失", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.addInitScript(() => {
    const g = JSON.parse(localStorage.getItem("starpark:v11")!);
    g.rev = 9999;
    g.cells[35] = { c: 0, l: 5, rare: true, p: false, id: ++g.seq };
    g.bag.push({ c: 1, l: 5, rare: true, p: false, id: ++g.seq });
    localStorage.setItem("starpark:v10", JSON.stringify(g));
  });
  await p.reload();
  const card = p.locator('[data-order="-1"]');
  await expect(card).toContainText("490");
  await card.locator(".primary").click();
  await expect(card).toHaveCount(0);
  await expect(p.locator('[data-cell="35"]')).toHaveAttribute(
    "aria-label",
    "空格",
  );
  await expect(p.locator("header")).toContainText("690");
});
test("舊版雞腿箱不補體力，詳情只列名稱及目前等級", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:3005/park/");
  await p.getByText("開始修復").click();
  await p.addInitScript(() => {
    const g = JSON.parse(localStorage.getItem("starpark:v11")!);
    g.cells[47].l = 2;
    g.cells[35] = {
      id: ++g.seq,
      c: 41,
      l: 4,
      p: true,
      uses: 2,
      drops: [2, 4],
      full: 44,
    };
    g.known.push("bonus41-4");
    Object.assign(g, { rev: 9999, intro: 5 });
    localStorage.setItem("starpark:v10", JSON.stringify(g));
  });
  await p.reload();
  await p.locator('[data-cell="47"]').tap();
  await expect(p.locator(".item-detail strong")).toHaveText("工程工具箱 Lv2");
  await expect(p.locator(".item-detail small")).toHaveCount(0);
  await expect(p.locator(".energy")).toHaveText("100/100");
  await expect(p.locator('[data-cell="35"]')).toHaveAttribute(
    "aria-label",
    "空格",
  );
  await p.getByLabel("樂園", { exact: true }).click();
  await p.getByLabel("收藏", { exact: true }).click();
  await p.locator(".tabs button").last().click();
  const article = p.locator(".album article").filter({ hasText: "雞腿寶箱" });
  await expect(article.locator(".tiles").first().locator("button")).toHaveCount(
    1,
  );
  await expect(article.locator(".tiles").last().locator("button")).toHaveCount(
    5,
  );
});
