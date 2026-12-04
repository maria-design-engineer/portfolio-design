import { expect, test } from "@playwright/test";

// DoD — инкремент 05, plan.md, этап 3; spec.md, К6–К9 и локальная часть К11.
// Восемь карточек открывают свои кейсы. Логотип возвращает на витрину.
// Меню открывает «Обо мне». Мобильное меню закрывается крестиком и по затемнению.
// Ссылки между кейсами остаются внутри клона. Контакт ведёт в Telegram.
// Десять страниц и их ресурсы загружаются напрямую и после обновления
// как в корне, так и под базовым путём. Результат сохраняется в отчёте.
// Машина не проверяет совпадение с макетами — визуальная приёмка на этапе 4.

const cases = [
  "geolog", "audit", "analytics-center", "ai-agent", "crm",
  "site-with-agents", "trainer", "athlete",
].map((slug) => `cases/${slug}/`);
const telegram = "https://t.me/mash_a_b";

for (const width of [360, 1440]) {
  test.describe(`Chromium · ${width} px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("витрина открывает восемь кейсов и даёт вернуться", async ({ page, baseURL }) => {
      const works = new URL(".", baseURL);
      await page.goto(works.href);

      for (const route of cases) {
        await test.step(route, async () => {
          const destination = new URL(route, works);
          await page.getByRole("main").locator(`a[href="${destination.pathname}"]:visible`).click();
          await expect(page).toHaveURL(destination.href);
          await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

          const caseLinks = page.getByRole("main").locator('a[href*="/cases/"]:visible');
          for (const href of await caseLinks.evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href))) {
            expect(cases.map((path) => new URL(path, works).href)).toContain(href);
          }

          await expect(page.getByRole("banner").getByRole("link", { name: "Написать в Телеграм" })).toHaveAttribute("href", telegram);
          await page.getByRole("banner").getByRole("link", { name: /на главную/i }).click();
          await expect(page).toHaveURL(works.href);
        });
      }
    });

    test("меню открывает «Обо мне», логотип возвращает на витрину", async ({ page, baseURL }) => {
      const works = new URL(".", baseURL);
      await page.goto(works.href);
      const header = page.getByRole("banner");
      const menu = header.getByRole("button", { name: "Меню", exact: true });
      const dialog = page.getByRole("dialog");

      if (width === 360) {
        await menu.click();
        await expect(dialog).toBeVisible();
        await dialog.getByRole("button", { name: /закрыть/i }).click();
        await expect(dialog).toBeHidden();
        await menu.click();
        await expect(dialog).toBeVisible();
        await page.mouse.click(width / 2, 850);
        await expect(dialog).toBeHidden();
        await menu.click();
      }

      const navigation = width === 360 ? dialog : header;
      await navigation.getByRole("link", { name: "Обо мне", exact: true }).click();
      await expect(page).toHaveURL(new URL("about/", works).href);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("main").getByRole("link", { name: /напиши в\s+Telegram/i })).toHaveAttribute("href", telegram);
      await expect(header.getByRole("link", { name: "Написать в Телеграм" })).toHaveAttribute("href", telegram);
      await header.getByRole("link", { name: /на главную/i }).click();
      await expect(page).toHaveURL(works.href);
      await expect(header.getByRole("link", { name: "Написать в Телеграм" })).toHaveAttribute("href", telegram);
    });

    for (const route of ["", "about/", ...cases]) {
      test(`прямой вход и обновление · ${route || "/"}`, async ({ page, baseURL }) => {
        const url = new URL(route, baseURL);
        const base = new URL(".", baseURL);
        const resourceProblems: string[] = [];
        page.on("response", (response) => {
          const resource = new URL(response.url());
          if (resource.origin !== base.origin) return;
          if (!resource.pathname.startsWith(base.pathname) || response.status() >= 400) {
            resourceProblems.push(`${response.status()} ${resource.pathname}`);
          }
        });
        page.on("requestfailed", (request) => {
          if (request.failure()?.errorText === "net::ERR_ABORTED") return;
          resourceProblems.push(`${request.failure()?.errorText} ${request.url()}`);
        });

        const opened = await page.goto(url.href);
        expect(opened?.status()).toBe(200);
        await expect(page).toHaveURL(url.href);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        const refreshed = await page.reload();
        expect(refreshed?.status()).toBe(200);
        await expect(page).toHaveURL(url.href);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        expect(resourceProblems).toEqual([]);
      });
    }
  });
}
