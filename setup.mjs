import { execSync } from "child_process";
import * as fs from "fs";
import * as readline from "node:readline/promises";
import * as path from "path";
import { fileURLToPath } from "url";

/*
 * Creates a new plug-in project from this template: node setup.mjs
 *
 * New projects get the newest minor and patch versions of all packages automatically.
 * Major versions need manual testing, so update them in this template:
 * run "ncu -u" here, then create a test project and run build-develop and build-release in it.
 */

/*
 * HELPER FUNCTIONS
 */

function replacePlaceholders(dir, placeholder, replacement) {
    for (const item of fs.readdirSync(dir)) {
        const itemPath = path.join(dir, item);
        const stats = fs.statSync(itemPath);

        if (stats.isDirectory()) {
            replacePlaceholders(itemPath, placeholder, replacement);
        } else {
            const content = fs.readFileSync(itemPath, "utf-8");
            const updatedContent = content.replace(new RegExp(placeholder, "g"), replacement);
            fs.writeFileSync(itemPath, updatedContent);
        }
    }
}

/*
 * GET PROJECT AND DIRECTORY INFORMATION
 */

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});
const name = await rl.question("Enter the project name (e.g. 'Scenery Manager'): ");
const id = name.toLowerCase().replaceAll(" ", "-");
rl.close();

const filename = fileURLToPath(import.meta.url);
const currentDir = path.dirname(filename);
const newProjectDir = path.join(path.dirname(currentDir), `openrct2-${id}`);

/*
 * PROJECT SETUP
 */

try {

    // copy directory, except setup file, git repository and files generated when testing the template
    console.log("Copying project files...");
    fs.cpSync(currentDir, newProjectDir, {
        recursive: true, filter: src => {
            switch (src) {
                case path.join(currentDir, ".git"):
                case path.join(currentDir, "setup.mjs"):
                case path.join(currentDir, "node_modules"):
                case path.join(currentDir, "build"):
                case path.join(currentDir, "package-lock.json"):
                    return false;
                default:
                    return true;
            }
        }
    });

    // replace placeholders
    console.log("Setting up new project files...");
    replacePlaceholders(newProjectDir, "{NAME}", name);
    replacePlaceholders(newProjectDir, "{ID}", id);
    replacePlaceholders(newProjectDir, "{YEAR}", new Date().getFullYear());

    // initialise git repository
    console.log("Initialising git repository...");
    execSync("git init", { cwd: newProjectDir, stdio: "inherit" });
    const gitExcludePath = path.join(newProjectDir, ".git", "info", "exclude");
    fs.appendFileSync(gitExcludePath, "*.bat\n");
    fs.appendFileSync(gitExcludePath, "notes.txt\n");

    // update dependencies, but not to new major versions
    console.log("Updating dependencies...");
    execSync("npx npm-check-updates --upgrade --target minor", { cwd: newProjectDir, stdio: "inherit" });

    // install dependencies
    console.log("Installing dependencies...");
    execSync("npm install", { cwd: newProjectDir, stdio: "inherit" });

    // build develop
    console.log("Building development plugin file...");
    execSync("npm run build-develop", { cwd: newProjectDir, stdio: "inherit" });

    // done
    console.log(`\nProject setup complete: ${newProjectDir}\nYou may want to add and commit now.`);

} catch (error) {
    console.error("Error during project setup:", error);
}