import { defineIntegrationTest } from "./test-api.mjs";

export default defineIntegrationTest("all-files-without-git", (test) => {
  test.withoutGit()
    .addFixtureFile("linter-config.json", {
      "modes": {
        "manual": {
          "fileSource": {
            "export": "AllFilesSource"
          }
        }
      },
      "checks": [
        {
          "name": "process-env-ban",
          "export": "RegexCheck",
          "modes": [
            "manual"
          ],
          "options": {
            "extensions": [
              ".ts"
            ],
            "pattern": "\\bprocess\\.env\\b",
            "patternFlags": "gu",
            "message": "Do not use process.env directly."
          }
        }
      ]
    })
    .addFixtureFile("src/bad.ts", "export const FOO = process.env.FOO;\n")
    .addFixtureFile("src/good.ts", "export const FOO = 1;\n")
    .addFixtureFile("node_modules/dep/index.ts", "export const FOO = process.env.FOO;\n")
    .addFixtureFile("src/node_modules/dep/index.ts", "export const FOO = process.env.FOO;\n")
    .setArgs("--lint", "--mode", "manual")
    .expectStdout("Mode: manual | Source: All tracked files | Checks: process-env-ban\nAll files (no git): 3 file(s)\nLinting 2 check(s) across 2 file(s)...\nSummary: 2 check(s), 1 passed, 1 failed\nCompleted in <TIME>\n")
    .expectStderr("Warning: not a git repository, using cwd for repo root\n[FAIL] src/bad.ts [process-env-ban]\n  Do not use process.env directly. (1 hit(s)):\n  line 1: process.env\n")
    .expectExitCode(1);
});
