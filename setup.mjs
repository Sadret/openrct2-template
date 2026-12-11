import { execSync } from "child_process";
import * as fs from "fs";
import * as readline from "node:readline/promises";
import * as path from "path";
import { fileURLToPath } from "url";

/*
 * Creates a new OpenRCT2 plug-in project from the files in ./template, see readme.md.
 *
 * Usage: node setup.mjs [config file]
 * The config file defaults to ./config.json.
 *
 * New projects get the newest minor and patch versions of all packages automatically.
 * Major versions need manual testing, so update them in the template:
 * run "ncu -u" in ./template, then create a test project and run build-develop and build-release in it.
 */

const repoDir = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.join(repoDir, "template");

/*
 * READ CONFIG
 */

const configFile = path.resolve(process.argv[2] ?? path.join(repoDir, "config.json"));
const config = JSON.parse(fs.readFileSync(configFile, "utf-8"));
for (const key of Object.keys(config))
    if (!["author", "githubUser", "pluginFolder", "customFiles"].includes(key))
        console.warn(`Unknown setting in ${configFile}: ${key}`);

// a relative path is relative to the config file
const customDir = config.customFiles && path.resolve(path.dirname(configFile), config.customFiles);
if (customDir && !fs.existsSync(customDir)) {
    console.error(`The folder with custom files does not exist: ${customDir}`);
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

// a line that contains a placeholder without a value is removed
const values = {
    NAME: name,
    ID: id,
    YEAR: String(new Date().getFullYear()),
    AUTHOR: config.author,
    GITHUB_USER: config.githubUser,
    PLUGIN_FOLDER: config.pluginFolder,
};
const placeholder = new RegExp(`\\{(${Object.keys(values).join("|")})\\}`, "g");

/*
 * HELPER FUNCTIONS
 */

// copies all files from dir into the project folder, except files that are generated when testing the template
function copyFiles(dir) {
    fs.cpSync(dir, projectDir, {
        recursive: true, filter: src => {
            switch (path.relative(dir, src)) {
                case "node_modules":
                case "build":
                case "package-lock.json":
                    return false;
                case "build.bat":
                    return !!config.pluginFolder;
                default:
                    return true;
            }
        },
    });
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

    // copy template, then custom files, which replace template files with the same path
    console.log("Copying project files...");
    copyFiles(templateDir);
    if (customDir)
        copyFiles(customDir);

    // replace placeholders
    console.log("Filling in placeholders...");
    fillInPlaceholders(projectDir);

    // initialise git repository, notes.txt is for private notes and build.bat contains a local path
    console.log("Initialising git repository...");
    execSync("git init", { cwd: projectDir, stdio: "inherit" });
    const gitExcludePath = path.join(projectDir, ".git", "info", "exclude");
    fs.appendFileSync(gitExcludePath, "*.bat\n");
    fs.appendFileSync(gitExcludePath, "notes.txt\n");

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
    if (config.pluginFolder)
        console.log(`Run build.bat to build the plug-in and move it into ${config.pluginFolder}.`);
    console.log("You may want to add and commit now.");

} catch (error) {
    console.error("Error during project setup:", error);
    process.exitCode = 1;
}
