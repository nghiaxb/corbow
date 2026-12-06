const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const scanScript = path.join(__dirname, "..", "skills", "scan", "scan.js");

function makeFixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "corbow-scan-"));
  fs.mkdirSync(path.join(dir, "src"), { recursive: true });
  fs.mkdirSync(path.join(dir, "tests"), { recursive: true });

  fs.writeFileSync(
    path.join(dir, "src", "billing.js"),
    [
      "function charge(items) {",
      "  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);",
      "  const discount = subtotal >= 1000 ? Math.round(subtotal * 0.1) : 0;",
      "  const taxable = Math.max(0, subtotal - discount);",
      "  const tax = Math.round(taxable * 0.08);",
      "  const shipping = taxable >= 3000 ? 0 : 500;",
      "  const grandTotal = taxable + tax + shipping;",
      "  return grandTotal;",
      "}",
      "// deprecated: old shim left for legacy callers",
      "console.log('[DBG-9a1b] charge');",
      "module.exports = { charge };",
    ].join("\n") + "\n"
  );

  fs.writeFileSync(
    path.join(dir, "src", "invoice.js"),
    [
      "const { charge } = require('./billing');",
      "function preview(items) {",
      "  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);",
      "  const discount = subtotal >= 1000 ? Math.round(subtotal * 0.1) : 0;",
      "  const taxable = Math.max(0, subtotal - discount);",
      "  const tax = Math.round(taxable * 0.08);",
      "  const shipping = taxable >= 3000 ? 0 : 500;",
      "  const grandTotal = taxable + tax + shipping;",
      "  return { preview: grandTotal, actual: charge(items) };",
      "}",
      "module.exports = { preview };",
    ].join("\n") + "\n"
  );

  fs.writeFileSync(
    path.join(dir, "tests", "billing.test.js"),
    "const { preview } = require('../src/invoice');\npreview([]);\n"
  );

  return { dir, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

test("scan.js detects debug leftovers, leftover markers, and duplicate blocks across languages", () => {
  const fx = makeFixture();
  try {
    const raw = execFileSync(process.execPath, [scanScript, fx.dir, "--json"], { encoding: "utf8" });
    const res = JSON.parse(raw);

    assert.equal(res.filesScanned, 2);
    assert.equal(res.debugLeftovers.length, 1);
    assert.equal(res.leftoverMarkers.length, 1);
    assert.equal(res.duplicateBlocks.length, 1);
    assert.match(res.duplicateBlocks[0].a, /billing\.js/);
    assert.match(res.duplicateBlocks[0].b, /invoice\.js/);
  } finally {
    fx.cleanup();
  }
});

test("scan.js --diff limits scan to changed files and detects git hotspots while skipping generated files", () => {
  const fx = makeFixture();
  try {
    fs.mkdirSync(path.join(fx.dir, "migrations"), { recursive: true });
    fs.writeFileSync(path.join(fx.dir, "migrations", "001.js"), "console.log('[DBG-1234] generated');\n");
    fs.writeFileSync(path.join(fx.dir, "src", "api.pb.go"), "package api\n// deprecated generated file\n");

    execFileSync("git", ["init", "-q"], { cwd: fx.dir });
    execFileSync("git", ["add", "-A"], { cwd: fx.dir });
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@e.com", "commit", "-qm", "base"], { cwd: fx.dir });

    // Touch billing.js in a second commit so it shows up as a hotspot (>= 2 commits).
    fs.appendFileSync(path.join(fx.dir, "src", "billing.js"), "// second edit\n");
    execFileSync("git", ["add", "src/billing.js"], { cwd: fx.dir });
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@e.com", "commit", "-qm", "second"], { cwd: fx.dir });

    const full = JSON.parse(execFileSync(process.execPath, [scanScript, fx.dir, "--json"], { encoding: "utf8" }));
    assert.equal(full.filesScanned, 2); // migrations/001.js and src/api.pb.go skipped
    assert.equal(full.hotspots.length, 1);
    assert.equal(full.hotspots[0].file, "src/billing.js");
    assert.equal(full.hotspots[0].commits, 2);

    fs.appendFileSync(path.join(fx.dir, "src", "invoice.js"), "\n// temporary workaround for tests\n");
    const raw = execFileSync(process.execPath, [scanScript, fx.dir, "--diff", "HEAD", "--json"], { encoding: "utf8" });
    const res = JSON.parse(raw);

    assert.equal(res.filesScanned, 1);
    assert.equal(res.leftoverMarkers.length, 1);
    assert.equal(res.leftoverMarkers[0].file, "src/invoice.js");
    assert.equal(res.debugLeftovers.length, 0);
    assert.equal(res.duplicateBlocks.length, 1);
  } finally {
    fx.cleanup();
  }
});

test("scan.js detects unused dependencies across package.json, pyproject.toml, and requirements.txt while respecting aliases and scripts", () => {
  const fx = makeFixture();
  try {
    fs.writeFileSync(
      path.join(fx.dir, "package.json"),
      JSON.stringify({
        name: "demo",
        scripts: { start: "tsx src/billing.js" },
        dependencies: {
          lodash: "^4.17.21",
          tsx: "^4.0.0",
          "leftover-pkg": "^1.0.0",
        },
        devDependencies: {
          eslint: "^9.0.0",
        },
      }, null, 2)
    );
    fs.appendFileSync(path.join(fx.dir, "src", "billing.js"), "const _ = require('lodash');\n");

    fs.writeFileSync(
      path.join(fx.dir, "pyproject.toml"),
      [
        "[project]",
        'name = "demo"',
        "dependencies = [",
        '  "PyYAML>=6.0",',
        '  "python-dotenv>=1.0",',
        '  "unused-py-lib>=2.0", # dead',
        "]",
      ].join("\n") + "\n"
    );
    fs.writeFileSync(
      path.join(fx.dir, "requirements.txt"),
      "Pillow>=10.0\nunused-req-pkg==1.2.3\n"
    );
    fs.writeFileSync(
      path.join(fx.dir, "src", "app.py"),
      "import yaml\nfrom dotenv import load_dotenv\nfrom PIL import Image\n"
    );

    const res = JSON.parse(execFileSync(process.execPath, [scanScript, fx.dir, "--json"], { encoding: "utf8" }));
    const unusedNames = res.unusedDependencies.map((d) => `${d.manifest}:${d.name}`).sort();

    assert.deepEqual(unusedNames, [
      "package.json:leftover-pkg",
      "pyproject.toml:unused-py-lib",
      "requirements.txt:unused-req-pkg",
    ]);
  } finally {
    fx.cleanup();
  }
});

test("scan.js detects orphaned assets while keeping assets referenced in docs, HTML, CSS, or config", () => {
  const fx = makeFixture();
  try {
    fs.mkdirSync(path.join(fx.dir, "assets"), { recursive: true });
    fs.mkdirSync(path.join(fx.dir, "tests", "fixtures"), { recursive: true });

    fs.writeFileSync(path.join(fx.dir, "assets", "logo.png"), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x01]));
    fs.writeFileSync(path.join(fx.dir, "assets", "hero.webp"), Buffer.from([0x52, 0x49, 0x46, 0x46, 0x00, 0x02]));
    fs.writeFileSync(path.join(fx.dir, "assets", "stale-banner.png"), Buffer.alloc(2048, 1));
    fs.writeFileSync(path.join(fx.dir, "assets", "unused.svg"), "<svg><rect width='10' height='10'/></svg>\n");
    fs.writeFileSync(path.join(fx.dir, "tests", "fixtures", "sample.png"), Buffer.alloc(64, 1));

    fs.writeFileSync(path.join(fx.dir, "README.md"), "# Demo\n![Logo](assets/logo.png)\n");
    fs.writeFileSync(path.join(fx.dir, "styles.css"), ".hero { background: url('/assets/hero.webp?v=2'); }\n");

    const res = JSON.parse(execFileSync(process.execPath, [scanScript, fx.dir, "--json"], { encoding: "utf8" }));
    assert.deepEqual(
      res.orphanedAssets.map((a) => a.file),
      ["assets/stale-banner.png", "assets/unused.svg"]
    );
    assert.equal(res.orphanedAssets[0].bytes, 2048);
  } finally {
    fx.cleanup();
  }
});

test("scan.js resolves subfolder paths for --diff, hotspots, and Unicode filenames", () => {
  const fx = makeFixture();
  try {
    const unicodeFile = path.join(fx.dir, "src", "tiếng-việt.js");
    fs.writeFileSync(unicodeFile, "exports.greet = () => 'xin chao';\n");

    execFileSync("git", ["init", "-q"], { cwd: fx.dir });
    execFileSync("git", ["add", "-A"], { cwd: fx.dir });
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@e.com", "commit", "-qm", "base"], { cwd: fx.dir });

    fs.appendFileSync(path.join(fx.dir, "src", "billing.js"), "// touch 2\n");
    fs.appendFileSync(unicodeFile, "// touch 2\n");
    execFileSync("git", ["add", "-A"], { cwd: fx.dir });
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@e.com", "commit", "-qm", "second"], { cwd: fx.dir });

    // Edit tracked file inside subfolder without committing
    fs.appendFileSync(path.join(fx.dir, "src", "billing.js"), "// temporary fix for subfolder diff\n");

    const subDir = path.join(fx.dir, "src");
    const fullSub = JSON.parse(execFileSync(process.execPath, [scanScript, subDir, "--json"], { encoding: "utf8" }));
    const hotspotFiles = fullSub.hotspots.map((h) => h.file).sort();
    assert.deepEqual(hotspotFiles, ["billing.js", "tiếng-việt.js"]);

    const diffSub = JSON.parse(
      execFileSync(process.execPath, [scanScript, subDir, "--diff", "HEAD", "--json"], { encoding: "utf8" })
    );
    assert.equal(diffSub.filesScanned, 1);
    assert.ok(diffSub.leftoverMarkers.some((m) => m.file === "billing.js" && m.snippet.includes("temporary fix")));
    assert.deepEqual(diffSub.hotspots.map((h) => h.file), ["billing.js"]);
  } finally {
    fx.cleanup();
  }
});

test("scan.js --diff exits cleanly with a readable error on non-git dir or invalid ref", () => {
  const fx = makeFixture();
  try {
    assert.throws(
      () => execFileSync(process.execPath, [scanScript, fx.dir, "--diff", "HEAD"], { encoding: "utf8", stdio: "pipe" }),
      (err) => {
        assert.notEqual(err.status, 0);
        assert.match(err.stderr, /--diff/i);
        assert.doesNotMatch(err.stderr, /at Object\.<anonymous>/);
        return true;
      }
    );
  } finally {
    fx.cleanup();
  }
});

test("scan.js parses pyproject.toml dependencies containing PEP 508 extras and header comments", () => {
  const fx = makeFixture();
  try {
    fs.writeFileSync(
      path.join(fx.dir, "pyproject.toml"),
      [
        "[project] # metadata comment",
        'name = "demo"',
        "dependencies = [",
        '  "uvicorn[standard]>=0.20",',
        '  "pydantic[email,dotenv]>=2.0", # inline comment',
        '  "unused-after-extra>=1.0",',
        "]",
      ].join("\n") + "\n"
    );
    fs.writeFileSync(path.join(fx.dir, "src", "server.py"), "import uvicorn\nimport pydantic\n");

    const res = JSON.parse(execFileSync(process.execPath, [scanScript, fx.dir, "--json"], { encoding: "utf8" }));
    assert.deepEqual(res.unusedDependencies, [{ manifest: "pyproject.toml", name: "unused-after-extra" }]);
  } finally {
    fx.cleanup();
  }
});

test("scan.js keeps reversed duplicate blocks separate instead of merging across diagonals", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "corbow-scan-dup-"));
  try {
    fs.mkdirSync(path.join(dir, "src"), { recursive: true });
    const blockX = [
      "const alphaStepOne = computeValueAlpha(inputData, 100);",
      "const alphaStepTwo = normalizeValueAlpha(alphaStepOne, 200);",
      "const alphaStepThree = validateValueAlpha(alphaStepTwo, 300);",
      "const alphaStepFour = transformValueAlpha(alphaStepThree, 400);",
      "const alphaStepFive = finalizeValueAlpha(alphaStepFour, 500);",
      "const alphaStepSix = emitResultValueAlpha(alphaStepFive, 600);",
    ];
    const blockY = [
      "const betaStepOne = computeValueBeta(payloadObj, 700);",
      "const betaStepTwo = normalizeValueBeta(betaStepOne, 800);",
      "const betaStepThree = validateValueBeta(betaStepTwo, 900);",
      "const betaStepFour = transformValueBeta(betaStepThree, 1000);",
      "const betaStepFive = finalizeValueBeta(betaStepFour, 1100);",
      "const betaStepSix = emitResultValueBeta(betaStepFive, 1200);",
    ];
    const filler = Array.from({ length: 12 }, (_, i) => `const uniqueFillerLine${i} = buildUniqueRecord(${i}, "gap-${i}");`);

    fs.writeFileSync(path.join(dir, "src", "a.js"), [...blockX, ...blockY].join("\n") + "\n");
    fs.writeFileSync(path.join(dir, "src", "b.js"), [...blockY, ...filler, ...blockX].join("\n") + "\n");

    const res = JSON.parse(execFileSync(process.execPath, [scanScript, dir, "--json"], { encoding: "utf8" }));
    assert.equal(res.duplicateBlocks.length, 2);
    assert.ok(res.duplicateBlocks.every((d) => d.lines === 6));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("scan.js ignores URLs with deprecated paths, catches bare debugger, and formats text reports with --limit", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "corbow-scan-fmt-"));
  try {
    fs.mkdirSync(path.join(dir, "src"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "src", "sample.js"),
      [
        'const docsUrl = "https://example.com/deprecated/guide";',
        'const apiUrl = "http://example.com/legacy"; // temporary workaround here',
        "// note: the debugger tool helps inspect frames",
        "function run() {",
        "  debugger",
        "  return docsUrl + apiUrl;",
        "}",
        "console.log('[DBG-11aa] trace 1');",
        "console.log('[DBG-22bb] trace 2');",
      ].join("\n") + "\n"
    );

    const jsonRes = JSON.parse(execFileSync(process.execPath, [scanScript, dir, "--json"], { encoding: "utf8" }));
    assert.equal(jsonRes.leftoverMarkers.length, 1);
    assert.equal(jsonRes.leftoverMarkers[0].line, 2);
    assert.equal(jsonRes.debugLeftovers.length, 3);
    assert.deepEqual(jsonRes.debugLeftovers.map((d) => d.line), [5, 8, 9]);

    const textOut = execFileSync(process.execPath, [scanScript, dir, "--limit", "1"], { encoding: "utf8" });
    assert.match(textOut, /Corbow static probe: 1 source files/);
    assert.match(textOut, /## Debug leftovers \(3\)/);
    assert.match(textOut, /\.\.\. and 2 more/);
    assert.match(textOut, /## Unused dependency candidates \(0\)/);
    assert.match(textOut, /## Orphaned asset candidates \(0\)/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
