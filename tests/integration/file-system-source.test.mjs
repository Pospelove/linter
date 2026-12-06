import { defineIntegrationTest } from "./test-api.mjs";

export default defineIntegrationTest("file-system-source", (test) => {
  test.withoutGit()
    .addFixtureFile("linter-config.json", {
      "modes": {
        "docker": {
          "fileSource": {
            "export": "FileSystemSource",
            "options": {
              "exclude": ["**/node_modules/**", ".git/**", "src/generated-*.ts"]
            }
          }
        }
      },
      "checks": [
        {
          "name": "process-env-ban",
          "export": "RegexCheck",
          "modes": [
            "docker"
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
    .addFixtureFile("src/generated-env.ts", "export const FOO = process.env.FOO;\n")
    .addFixtureFile("node_modules/dep/index.ts", "export const FOO = process.env.FOO;\n")
    .addFixtureFile("src/node_modules/dep/index.ts", "export const FOO = process.env.FOO;\n")
    .addFixtureFile(".git/hooks/x.ts", "export const FOO = process.env.FOO;\n")
    .setArgs("--lint", "--mode", "docker")
    .expectStdout("Mode: docker | Source: Files on disk | Checks: process-env-ban\nFiles on disk: 3 file(s)\nLinting 2 check(s) across 2 file(s)...\nSummary: 2 check(s), 1 passed, 1 failed\nCompleted in <TIME>\n")
    .expectStderr("Warning: not a git repository, using cwd for repo root\n[FAIL] src/bad.ts [process-env-ban]\n  Do not use process.env directly. (1 hit(s)):\n  line 1: process.env\n")
    .expectExitCode(1);
});
