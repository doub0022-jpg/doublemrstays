import {test,expect} from "@playwright/test";
test("homepage presents the DOUBLEMRSTAYS collection",async({page})=>{
 await page.goto("/");
 await expect(page.locator("h1")).toContainText("Experience Lagos");
 await expect(page.getByRole("link",{name:/Explore the collection/i})).toBeVisible();
 await expect(page.getByRole("link",{name:/Speak to concierge/i})).toBeVisible();
});
test("saved listings can be added and viewed",async({page})=>{
 await page.goto("/stays");
 const title=await page.locator("article h3").first().innerText();
 const save=page.getByRole("button",{name:"♡ Save"}).first();
 await expect(save).toBeVisible();
 await save.click();
 await expect(page.getByRole("button",{name:"Saved ✓"}).first()).toBeVisible();
 await page.goto("/wishlist");
 await expect(page.locator("article h3").filter({hasText:title})).toBeVisible();
});
test("up to three listings can be compared",async({page})=>{
 await page.goto("/stays");
 await page.getByRole("button",{name:"⇄ Compare"}).first().click();
 await page.goto("/compare");
 await expect(page.getByRole("table")).toBeVisible();
});
test("trip planner saves a draft locally",async({page})=>{
 await page.goto("/plan");
 await page.locator("#plan-occasion").fill("Weekend away");
 await page.locator("#plan-notes").fill("Stay, transport and a private experience");
 await page.getByRole("button",{name:"Save trip idea"}).click();
 await expect(page.getByText("Your trip idea has been saved on this device.")).toBeVisible();
 await expect(page.getByText("Weekend away")).toBeVisible();
});
test("mobile homepage has no horizontal overflow",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/");
 const width=await page.evaluate(()=>document.documentElement.scrollWidth);
 const viewport=await page.evaluate(()=>document.documentElement.clientWidth);
 expect(width).toBeLessThanOrEqual(viewport);
});
