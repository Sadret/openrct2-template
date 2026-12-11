# OpenRCT2 Plug-In Template

A template and setup script for OpenRCT2 plug-ins written in TypeScript. One command creates a new project that is ready to build: TypeScript with the OpenRCT2 API types, bundling into a single plug-in file, a git repository, and licence handling for bundled packages.

This is the setup I use for my own plug-ins, so it is opinionated. [Opinions and Assumptions](#opinions-and-assumptions) lists what it decides for you.

## Requirements

- [Node.js](https://nodejs.org/) 20 or newer, including npm
- [Git](https://git-scm.com/)
- OpenRCT2 0.5.0 or newer, to run the plug-ins

## Quick Start

```
git clone https://github.com/Sadret/openrct2-template.git
cd openrct2-template
node setup.mjs
```

Enter a project name, for example `Scenery Manager`. The script creates the project in `../openrct2-scenery-manager`, next to the template folder, installs its packages and builds it once.

To try it, copy `build/openrct2-scenery-manager-develop.js` into the `plugin` subfolder of your OpenRCT2 user directory and open a park. The folder is usually at `C:\Users\{User}\Documents\OpenRCT2\plugin` on Windows and at `~/.config/OpenRCT2/plugin` on Linux. The plug-in does nothing yet: your code goes into `src/main.ts`.

This works without any configuration. With [Configuration](#configuration), the script also fills in your name and links, and can create helper scripts for building and releasing.

## What the Setup Script Does

1. Reads the settings from `config.mjs`.
2. Asks for the project name and derives the project ID from it: lower case, with every run of other characters than letters and digits replaced by a hyphen. `Scenery Manager` becomes `scenery-manager`.
3. Creates the folder `openrct2-{ID}` next to the template folder. It stops if that folder already exists.
4. Copies the files from `template/` into it, with the [helper scripts](#helper-scripts) that the setting `scripts` selects.
5. Fills in the placeholders.
6. Initialises a git repository, without remote and without commit, and excludes the files in the setting `gitExclude` from it.
7. Updates all packages to their newest minor version with [npm-check-updates](https://github.com/raineorshine/npm-check-updates). It runs through `npx`, which may ask to download it first.
8. Installs the packages and builds the development version.

## Configuration

The settings are in [`config.mjs`](config.mjs). Edit them there and commit them, see [Keeping Your Changes](#keeping-your-changes). [My own settings](https://github.com/Sadret/openrct2-template/blob/personal/config.mjs) are an example.

All settings are optional. The script skips everything that needs a setting that is `null`.

| Setting | Example | Used for | If not set |
|---|---|---|---|
| `author` | `"Jane Doe"` | `author` in `package.json`, `authors` in `registerPlugin`, and the copyright notices in `main.ts`, `readme.md` and the release file | these lines are left out |
| `githubUser` | `"janedoe"` | links to the repository, its releases and issues in `readme.md` and the release file, assuming the repository `github.com/{githubUser}/openrct2-{ID}` | these lines are left out |
| `pluginFolder` | `"C:\\Users\\Jane\\Documents\\OpenRCT2\\plugin"` | the build scripts, which build the development version and copy it into this folder | no build scripts |
| `scripts` | `"bat"` | the [helper scripts](#helper-scripts) of new projects: `"bat"` for Windows, `"sh"` for Linux, or `"both"` | no helper scripts |
| `gitExclude` | `["notes.txt", "*.bat", "*.sh"]` | files that are excluded from git in new projects, in `.git/info/exclude` | nothing is excluded |

Backslashes in Windows paths must be doubled, as in the example. On Linux, `pluginFolder` is usually `"/home/{user}/.config/OpenRCT2/plugin"`.

## Customisation

The files in `template/` are copied into every new project. Change them as you like and commit the changes, for example:

- `readme.md`: sections, contact information, links to your other projects
- `notes.txt`: your development workflow
- `src/main.ts`: your usual starting code
- the licence, see [Opinions and Assumptions](#opinions-and-assumptions)

[My own changes](https://github.com/Sadret/openrct2-template/compare/main...personal) are an example.

The script replaces these placeholders in all copied text files:

| Placeholder | Value |
|---|---|
| `{NAME}` | the project name, e.g. `Scenery Manager` |
| `{ID}` | the project ID, e.g. `scenery-manager` |
| `{YEAR}` | the current year |
| `{AUTHOR}` | the setting `author` |
| `{GITHUB_USER}` | the setting `githubUser` |
| `{PLUGIN_FOLDER}` | the setting `pluginFolder` |
| `{BUILD_SCRIPT}` | the build scripts of the project, e.g. `build.bat` or `build.bat or build.sh` |
| `{RELEASE_SCRIPT}` | the release scripts of the project, e.g. `release.sh` |

A line that contains a placeholder without a value is removed: its setting is not set, or the project has no such scripts. Keep that in mind when you add placeholders: `authors` in `src/main.ts` spans three lines, so that only the line with the author goes and the array stays. `notes.txt` mentions the helper scripts in lines of their own, which go if the project has none.

## Keeping Your Changes

Commit your settings and changes in your clone. To update the template, rebase them onto its latest version:

```
git pull --rebase
```

The settings in `config.mjs` are separated by blank lines, so that new settings do not conflict with yours. Conflicts in the template files are usually small.

If you publish your clone, your settings become public, too. Check whether `pluginFolder` contains your user name.

I keep my settings and changes on the branch [`personal`](https://github.com/Sadret/openrct2-template/tree/personal). It is checked out in a second folder with `git worktree add ../openrct2-template-personal personal`. That way, I work on the template in `main` and create projects from the other folder. After changes to `main`, I rebase `personal` onto it.

## The Generated Project

```
openrct2-scenery-manager/
├── build/                    build output, ignored by git
├── src/
│   ├── globals.d.ts          declares __VERSION__, the version from package.json
│   └── main.ts               plug-in code, starts with registerPlugin
├── .gitattributes            LF line endings for .sh files, only with .sh scripts
├── .gitignore
├── .npmrc                    message of release commits
├── build.bat, build.sh       helper scripts, only with scripts and pluginFolder
├── changelog.txt
├── licence.txt               GPL-3.0
├── notes.txt                 development workflow, and room for your notes
├── package.json
├── package-lock.json
├── readme.md
├── release.bat, release.sh   helper scripts, only with scripts
├── release.mjs               changelog and readme updates for releases
├── rollup.config.js
├── third_party_licence.txt   only after a release build with bundled packages
└── tsconfig.json
```

| Command | Does |
|---|---|
| `npm run build-develop` | builds `build/openrct2-{ID}-develop.js`, readable |
| `npm run build-release` | builds `build/openrct2-{ID}-{version}.js`, minified, with a copyright notice at the top |
| `npm version patch`, `minor` or `major` | releases a new version, see [Releases](#releases) |

Both build commands first check the types with `tsc` and stop if there are errors. Then [esbuild](https://esbuild.github.io/) compiles the TypeScript and [rollup](https://rollupjs.org/) bundles it into a single file, together with all npm packages you import, such as [OpenRCT2-FlexUI](https://github.com/Basssiiie/OpenRCT2-FlexUI).

To test the development version, build it and copy it into the `plugin` folder of OpenRCT2. On Linux:

```
npm run build-develop
cp build/openrct2-scenery-manager-develop.js ~/.config/OpenRCT2/plugin
```

On Windows, in the command prompt:

```
npm run build-develop
copy build\openrct2-scenery-manager-develop.js "%USERPROFILE%\Documents\OpenRCT2\plugin"
```

The [build scripts](#helper-scripts) do both in one step.

Tip: with `enable_hot_reloading = true` under `[plugin]` in OpenRCT2's `config.ini`, the game reloads the plug-in whenever its file in the `plugin` folder changes.

### Licences of Bundled Packages

The release build collects the licences of all bundled packages with [rollup-plugin-license](https://github.com/mjeanroy/rollup-plugin-license):

- It writes their licence texts into `third_party_licence.txt`, or deletes that file if no package is bundled.
- It names them in the copyright notice at the top of the release file, which links to the repository for the full texts.
- It stops if a package has a licence other than MIT, ISC, 0BSD, BSD-2-Clause, BSD-3-Clause, Apache-2.0, or GPL-3.0 or later. All of these are compatible with GPL-3.0. The list is `allow` in `rollup.config.js`.

### Releases

The version number is only in `package.json`, which starts at 0.0.0. The build inserts it into `registerPlugin` and into the name of the release file.

To publish a new version, add its changes to `changelog.txt` under "Unreleased", commit, and run:

```
npm version patch
git push --follow-tags
```

Use `minor` or `major` instead of `patch` as appropriate. The first release is `major`, from 0.0.0 to 1.0.0. [`npm version`](https://docs.npmjs.com/cli/commands/npm-version) runs the scripts in `package.json`, which use `release.mjs`, and:

1. stops if there are uncommitted changes, type errors or no changes under "Unreleased", before it changes anything,
2. increments the version in `package.json` and `package-lock.json`,
3. builds the release file,
4. dates the changes in `changelog.txt` with the new version,
5. updates the version in the download links in `readme.md`,
6. commits as "release X.Y.Z" and tags the commit as `vX.Y.Z`,
7. starts a new "Unreleased" entry in `changelog.txt`, which is not committed: it goes into the commit with your next changes.

`git push --follow-tags` pushes the commit and the tag. It needs a branch that was pushed before, e.g. with `git push -u origin main`. Then create the GitHub release for the new tag and attach the release file.

If the build fails in step 3, for example because of the licence of a bundled package, undo the new version with `git restore package.json package-lock.json`.

Because of step 7, `changelog.txt` is modified after a release. Commands that need a clean working tree, such as `git pull --rebase`, refuse to run until you commit or discard that change.

`changelog.txt` lists the versions from newest to oldest. Each starts with a line for the version and a line of dashes, followed by one line per change:

```
Unreleased
------------------------------------------------------------------------
- new feature

1.0.0 (2026-01-31)
------------------------------------------------------------------------
- initial release
```

### Helper Scripts

The helper scripts are shortcuts for the commands above. With the setting `scripts`, the setup script creates them for the Windows command prompt (`.bat`), for Linux (`.sh`), or both:

| Script | Runs |
|---|---|
| `build.bat`, `build.sh` | `npm run build-develop`, then copies the development file into `pluginFolder`, only if `pluginFolder` is set |
| `release.bat patch`, `release.sh patch` | `npm version patch`, then `git push --follow-tags`, also with `minor` or `major` |

Run them in the project folder: `build.bat` on Windows, `./build.sh` on Linux.

The project does not need them, so they do not need to be committed: they are your shortcuts, and the build scripts contain your `pluginFolder`, which is of no use to anyone else. To keep them out of git, add them to the setting `gitExclude`, e.g. `["*.bat", "*.sh"]`. If you commit `.sh` scripts, `.gitattributes` keeps their LF line endings in checkouts on Windows.

With `"both"`, both build scripts copy into the same `pluginFolder`. If the folder is different on your other system, change it in one of them.

## Opinions and Assumptions

- **Plug-ins are licensed under GPL-3.0.** For a different licence, change `licence.txt`, `license` in `package.json`, `licence` in `registerPlugin`, the licence notices in `main.ts`, `readme.md` and `rollup.config.js`, and the allowed licences of bundled packages in `rollup.config.js`.
- **Plug-ins need OpenRCT2 0.5.0 or newer.** `minApiVersion` and `targetApiVersion` are 111, the API version of 0.5.0. The code is compiled to ES2023, which needs the QuickJS engine that OpenRCT2 uses since 0.5.0. The plug-in type is `local`.
- **Releases consist of the release file only.** Its copyright notice links to the GitHub repository for the licence texts, so `licence.txt` and `third_party_licence.txt` are committed.
- **Local files are excluded from git in `.git/info/exclude`,** not in `.gitignore`, see the setting `gitExclude`. That way, the repository does not even name them. `.git/info/exclude` itself is not committed: in another clone of your project, exclude them again. `package-lock.json` is committed, `build/` and `node_modules/` are ignored.
- **`notes.txt` is a place for notes** and starts with a short reminder of the development workflow. I keep private notes and ideas in it and exclude it from git, together with the helper scripts, see [my settings](https://github.com/Sadret/openrct2-template/blob/personal/config.mjs).
- **The version number is only in `package.json`.** The download links in `readme.md` start with 1.0.0, the first release, and every release updates them.
- **Releases follow a fixed pattern:** changes are collected under "Unreleased" in `changelog.txt`, release commits are named "release X.Y.Z" and tagged `vX.Y.Z`, and the release scripts push right away.
- **Type errors stop every build,** including the development build.
- **Packages are updated when a project is created,** to their newest minor version. New major versions are taken over into the template after testing.
- **Names start with `openrct2-`:** the project folder, the npm package, the plug-in files, and the GitHub repository that `githubUser` links to.
- **New projects are created next to the template folder.**
- **File names use British spelling,** e.g. `licence.txt`.

## Updating the Template

To update the packages to new major versions, run `npx npm-check-updates -u` in `template/`. Then create a test project and run `npm run build-develop` and `npm run build-release` in it.

Add new settings at the end of `config.mjs`, each followed by a blank line. Then rebasing changed settings onto the new version does not conflict.

## Licence

This repository is licensed under the MIT License, see [licence.txt](licence.txt).\
`template/licence.txt` contains the GPL-3.0 text that new projects use as their licence. It does not apply to this repository.
