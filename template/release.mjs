import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

/*
 * Called by "npm version", see the scripts in package.json and release.bat.
 * check:  before the version is incremented, makes sure that changelog.txt has changes under "Unreleased"
 * update: after the version is incremented, dates these changes with the new version,
 *         updates the version in the download links in readme.md,
 *         and stages both files for the release commit, together with third_party_licence.txt
 * next:   after the release commit, starts a new "Unreleased" entry in changelog.txt,
 *         which is committed together with the next changes
 */

const mode = process.argv[2];
const { name, version } = JSON.parse(readFileSync("./package.json", "utf-8"));

const changelogFile = "./changelog.txt";
const changelog = readFileSync(changelogFile, "utf-8");
const eol = changelog.includes("\r\n") ? "\r\n" : "\n";
const lines = changelog.split(/\r?\n/);
const isSeparator = line => /^-+$/.test(line ?? "");
const separator = isSeparator(lines[1]) ? lines[1] : "-".repeat(72);

if (mode === "next") {
    if (lines[0] !== "Unreleased")
        writeFileSync(changelogFile, ["Unreleased", separator, "", ...lines].join(eol));
    process.exit();
}

// the entry at the top: "Unreleased", a line of dashes, then one line per change, up to the heading of the next entry
let end = 2;
while (end < lines.length && !isSeparator(lines[end + 1]))
    end++;
const changes = lines.slice(2, end).filter(line => line.trim());
if (lines[0] !== "Unreleased" || !isSeparator(lines[1]) || !changes.length) {
    console.error("changelog.txt has no changes under \"Unreleased\" at the top.");
    process.exit(1);
}

if (mode === "update") {

    // changelog: the changes get the version and the date
    const now = new Date();
    const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
    const entries = [`${version} (${date})`, separator, ...changes, "", ...lines.slice(end)];
    writeFileSync(changelogFile, entries.join(eol));

    // readme: download links, e.g. openrct2-example-1.0.0.js, releases/download/v1.0.0, [release 1.0.0]
    const semver = String.raw`\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?`;
    const readme = readFileSync("./readme.md", "utf-8")
        .replace(new RegExp(`${name}-${semver}\\.js`, "g"), `${name}-${version}.js`)
        .replace(new RegExp(`(/releases/(?:download|tag)/v)${semver}`, "g"), (_, path) => path + version)
        .replace(new RegExp(`\\[release ${semver}\\]`, "g"), `[release ${version}]`);
    writeFileSync("./readme.md", readme);

    // the release build may have created, changed or deleted the licence file
    const licenceFile = "third_party_licence.txt";
    const licenceTracked = execSync(`git ls-files ${licenceFile}`, { encoding: "utf-8" }).trim() !== "";
    execSync(`git add changelog.txt readme.md${existsSync(licenceFile) || licenceTracked ? ` ${licenceFile}` : ""}`);
}
