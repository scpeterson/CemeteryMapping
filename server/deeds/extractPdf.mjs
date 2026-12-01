import { execFile } from "node:child_process";
import { mkdtemp, chmod, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { BadRequestError } from "../requestValidation.mjs";

const execute = promisify(execFile);
let active = 0;
const unavailable = "Deed extraction could not finish. You can enter the information manually or try a clearer PDF.";

// No network service receives the deed. Bound native work, output, pages and concurrent jobs.
export async function extractDeedText(path, { signal, run = execute } = {}) {
  if (active >= 2) throw new BadRequestError("Two deeds are already being read. Try again shortly or enter the information manually.");
  active++;
  let directory;
  const deadline = AbortSignal.any([AbortSignal.timeout(120000), ...(signal ? [signal] : [])]);
  const command = (name, args) => run(name, args, { signal: deadline, timeout: 30000, maxBuffer: 1024 * 1024,
    env: { ...process.env, OMP_THREAD_LIMIT: "1" } });
  try {
    if ((await stat(path)).size > 25 * 1024 * 1024) throw new BadRequestError("Deed extraction supports PDFs up to 25 MiB.");
    directory = await mkdtemp(join(tmpdir(), "cemetery-deed-review-"));
    await chmod(directory, 0o700);
    const { stdout: info } = await command("pdfinfo", [path]);
    const pages = Number(/^Pages:\s*(\d+)/mu.exec(info)?.[1]);
    if (!pages || pages > 5) throw new BadRequestError("Deed review supports up to five pages. Enter longer deeds manually.");
    const { stdout: searchable } = await command("pdftotext", ["-layout", "-enc", "UTF-8", path, "-"]);
    // OCR pages without useful searchable text. Preserve page order and do not mix duplicate layers.
    const pageTexts = searchable.split("\f");
    let usedOcr = false;
    const texts = [];
    for (let page = 1; page <= pages; page++) {
      let text = pageTexts[page - 1] ?? "";
      if (text.replace(/\s/gu, "").length < 40) {
        usedOcr = true;
        const prefix = join(directory, `page-${page}`);
        await command("pdftoppm", ["-f", String(page), "-l", String(page), "-singlefile", "-scale-to", "2200", "-gray", "-png", path, prefix]);
        ({ stdout: text } = await command("tesseract", [`${prefix}.png`, "stdout", "-l", "eng", "--psm", "3"]));
      }
      texts.push(text);
    }
    return { text: texts.join("\n\n").slice(0, 80000), method: usedOcr ? "ocr" : "text", pages };
  } catch (error) {
    if (error instanceof BadRequestError) throw error;
    if (error.code === "ENOENT") throw new BadRequestError("Deed extraction is unavailable on this server. Enter the information manually; an administrator must install Poppler and Tesseract.");
    throw new BadRequestError(unavailable);
  } finally {
    try { if (directory) await rm(directory, { recursive: true, force: true }); }
    finally { active--; }
  }
}
