import { expect, type Locator } from "@playwright/test";

export async function expectAdminLayout(admin: Locator, view: string) {
  for (const width of [1600, 1280, 1100, 900, 600]) {
    await admin.page().setViewportSize({ width, height: 700 });
    // Measure one layout per poll so a resize cannot mix old and new dimensions.
    await expect
      .poll(
        () =>
          admin.evaluate((dialog, targetWidth) => {
            const workspace = dialog.querySelector(".admin-workspace");
            if (window.innerWidth !== targetWidth || !workspace || !dialog.clientWidth)
              return ["Waiting for the resized workspace"];
            dialog.scrollTop = dialog.scrollHeight;
            const bounds = dialog.getBoundingClientRect();
            const issues: string[] = [];
            if (dialog.scrollWidth > dialog.clientWidth) {
              const offenders = [...dialog.querySelectorAll(".admin-content *")]
                .filter((node) => node.getBoundingClientRect().right > bounds.right + 1)
                .slice(0, 5)
                .map((node) => node.tagName + "." + node.className);
              issues.push(
                `Overflow: ${dialog.scrollWidth}px in ${dialog.clientWidth}px (${offenders.join(", ")})`,
              );
            }
            for (const control of dialog.querySelectorAll(
              ".admin-content :is(input,select,textarea,button)",
            )) {
              const rect = control.getBoundingClientRect();
              if (rect.width > 0 && rect.right > bounds.right + 1)
                issues.push("Clipped control: " + control.outerHTML.slice(0, 140));
            }
            const clearance = bounds.bottom - workspace.getBoundingClientRect().bottom;
            if (clearance < 10)
              issues.push(`Bottom clearance: ${clearance}px, expected at least 10px`);
            return issues;
          }, width),
        { message: `${view} at ${width}px must fit and scroll to the final controls` },
      )
      .toEqual([]);
  }
}
