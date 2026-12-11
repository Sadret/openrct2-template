import { execSync } from "child_process";
import * as fs from "fs";
import * as readline from "node:readline/promises";
import * as path from "path";
import { fileURLToPath } from "url";
import config from "./config.mjs";

/*
 * Creates a new OpenRCT2 plug-in project from the files in ./template, with the settings from ./config.mjs.
 * Usage: node setup.mjs, see readme.md.
 *
 * New projects get the newest minor and patch versions of all packages automatically.
 * Major versions need manual testing, so update them in the template:
 * run "ncu -u" in ./template, then create a test project and run build-develop and build-release in it.
 */

const repoDir = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.join(repoDir, "template");

for (const key of Object.keys(config))
    if (!["author", "githubUser", "pluginFolder", "scripts", "gitExclude"].includes(key))
        console.warn(`Unknown setting in config.mjs: ${key}`);

// file extensions of the helper scripts for each value of the setting scripts
const scriptTypes = { bat: ["bat"], sh: ["sh"], both: ["bat", "sh"] };
if (config.scripts != null && !Object.hasOwn(scriptTypes, config.scripts)) {
    console.error(`Invalid setting in config.mjs: scripts must be "bat", "sh", "both" or null.`);
    process.exit(1);
}
// the build scripts copy into pluginFolder, so they need it
const scripts = (scriptTypes[config.scripts] ?? []).flatMap(type =>
    [...(config.pluginFolder ? [`build.${type}`] : []), `release.${type}`]);

const gitExclude = config.gitExclude ?? [];
if (!Array.isArray(gitExclude) || !gitExclude.every(pattern => typeof pattern === "string")) {
    console.error("Invalid setting in config.mjs: gitExclude must be a list of strings or null.");
    process.exit(1);
}

/*
 * GET PROJECT INFORMATION
 */

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});
const name = (await rl.question("Enter the project name (e.g. 'Scenery Manager'): ")).trim();
rl.close();

// e.g. "Scenery Manager" -> "scenery-manager"
const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
if (!id) {
    console.error("The project name must contain at least one letter or digit.");
    process.exit(1);
}

const projectDir = path.join(path.dirname(repoDir), `openrct2-${id}`);
if (fs.existsSync(projectDir)) {
    console.error(`The project folder already exists: ${projectDir}`);
    process.exit(1);
}

// e.g. "build.bat or build.sh", or null without such scripts
const scriptNames = base => scripts.filter(file => file.startsWith(`${base}.`)).join(" or ") || null;

// a line that contains a placeholder without a value is removed
const values = {
    NAME: name,
    ID: id,
    YEAR: String(new Date().getFullYear()),
    AUTHOR: config.author,
    GITHUB_USER: config.githubUser,
    PLUGIN_FOLDER: config.pluginFolder,
    BUILD_SCRIPT: scriptNames("build"),
    RELEASE_SCRIPT: scriptNames("release"),
};
const placeholder = new RegExp(`\\{(${Object.keys(values).join("|")})\\}`, "g");

/*
 * HELPER FUNCTIONS
 */

// copies all template files into the project folder, except files that are generated when testing the template
// and helper scripts (with their files) that the setting scripts does not ask for
function copyTemplate() {
    fs.cpSync(templateDir, projectDir, {
        recursive: true, filter: src => {
            const file = path.relative(templateDir, src);
            switch (file) {
                case "node_modules":
                case "build":
                case "package-lock.json":
                    return false;
                case "build.bat":
                case "build.sh":
                case "release.bat":
                case "release.sh":
                    return scripts.includes(file);
                case ".gitattributes": // keeps LF line endings in shell scripts
                    return scripts.some(script => script.endsWith(".sh"));
                default:
                    return true;
            }
        },
    });
    for (const file of scripts)
        if (file.endsWith(".sh"))
            fs.chmodSync(path.join(projectDir, file), 0o755);
}

function fillInPlaceholders(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            fillInPlaceholders(file);
            continue;
        }
        const content = fs.readFileSync(file);
        if (content.includes(0)) // binary file, e.g. an image
            continue;
        const lines = content.toString("utf-8").split("\n")
            .filter(line => [...line.matchAll(placeholder)].every(([, key]) => values[key]))
            .map(line => line.replace(placeholder, (_, key) => values[key]));
        fs.writeFileSync(file, lines.join("\n"));
    }
}

/*
 * PROJECT SETUP
 */

try {

    // copy template
    console.log("Copying project files...");
    copyTemplate();

    // replace placeholders
    console.log("Filling in placeholders...");
    fillInPlaceholders(projectDir);

    // initialise git repository and exclude the files in gitExclude
    console.log("Initialising git repository...");
    execSync("git init", { cwd: projectDir, stdio: "inherit" });
    if (gitExclude.length) {
        const gitExcludePath = path.join(projectDir, ".git", "info", "exclude");
        fs.mkdirSync(path.dirname(gitExcludePath), { recursive: true });
        fs.appendFileSync(gitExcludePath, gitExclude.map(pattern => `${pattern}\n`).join(""));
    }

    // update dependencies, but not to new major versions
    console.log("Updating dependencies...");
    execSync("npx npm-check-updates --upgrade --target minor", { cwd: projectDir, stdio: "inherit" });

    // install dependencies
    console.log("Installing dependencies...");
    execSync("npm install", { cwd: projectDir, stdio: "inherit" });

    // build develop
    console.log("Building development plug-in file...");
    execSync("npm run build-develop", { cwd: projectDir, stdio: "inherit" });

    // done
    console.log(`\nProject setup complete: ${projectDir}`);
    if (values.BUILD_SCRIPT)
        console.log(`Run ${values.BUILD_SCRIPT} to build the plug-in and copy the development file into ${config.pluginFolder}.`);
    else
        console.log(`To try the plug-in, copy build/openrct2-${id}-develop.js into the plugin folder of OpenRCT2.`);
    console.log("You may want to add and commit now.");

} catch (error) {
    console.error("Error during project setup:", error);
    process.exitCode = 1;
}
