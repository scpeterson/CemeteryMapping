import { relative } from "node:path";
import { ESLint } from "eslint";

// Removing an assertion can change inference and break the build. Report only.
const rule = "@typescript-eslint/no-unnecessary-type-assertion";
const eslint = new ESLint({
  fix: false,
  overrideConfig: { files: ["src/**/*.{ts,tsx}"], rules: { [rule]: "warn" } },
});

let count = 0;
for (const result of await eslint.lintFiles(["src/**/*.{ts,tsx}"])) {
  for (const message of result.messages) {
    if (message.ruleId === rule) count++;
    else if (message.fatal) process.exitCode = 1;
    else continue;
    console.log(
      `${relative(process.cwd(), result.filePath)}:${message.line}:${message.column} ${message.message}`,
    );
  }
}
console.log(`Type assertions to review: ${count}`);
