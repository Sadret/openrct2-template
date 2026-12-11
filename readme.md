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

To try it, copy `build/openrct2-scenery-manager-develop.js` into the `plugin` subfolder of your OpenRCT2 user directory and open a park. On Windows, the folder is usually at `C:\Users\{User}\Documents\OpenRCT2\plugin`. The plug-in does nothing yet: your code goes into `src/main.ts`.

This works without any configuration. With [Configuration](#configuration), the script also fills in your name and links, and creates a build script that copies the plug-in into OpenRCT2.

## What the Setup Script Does

1. Reads the settings from `config.mjs`.
2. Asks for the project name and derives the project ID from it: lower case, with every run of other characters than letters and digits replaced by a hyphen. `Scenery Manager` becomes `scenery-manager`.
3. Creates the folder `openrct2-{ID}` next to the template folder. It stops if that folder already exists.
4. Copies the files from `template/` into it.
5. Fills in the placeholders.
6. Initialises a git repository, without remote and without commit, and excludes `notes.txt` and `*.bat` from it.
7. Updates all packages to their newest minor version with [npm-check-updates](https://github.com/raineorshine/npm-check-updates). It runs through `npx`, which may ask to download it first.
8. Installs the packages and builds the development version.

## Configuration

The settings are in [`config.mjs`](config.mjs). Edit them there and commit them, see [Keeping Your Changes](#keeping-your-changes). [My own settings](https://github.com/Sadret/openrct2-template/blob/personal/config.mjs) are an example.

All settings are optional. The script skips everything that needs a setting that is `null`.

| Setting | Example | Used for | If not set |
|---|---|---|---|
| `author` | `"Jane Doe"` | `author` in `package.json`, `authors` in `registerPlugin`, and the copyright notices in `main.ts`, `readme.md` and the release file | these lines are left out |
| `githubUser` | `"janedoe"` | links to the repository, its releases and issues in `readme.md` and the release file, assuming the repository `github.com/{githubUser}/openrct2-{ID}` | these lines are left out |
| `pluginFolder` | `"C:\\Users\\Jane\\Documents\\OpenRCT2\\plugin"` | `build.bat`, which builds the development version and moves it into this folder | no `build.bat` |

Backslashes in paths must be doubled, as in the example.

## Customisation

The files in `template/` are copied into every new project. Change them as you like and commit the changes, for example:

- `readme.md`: sections, contact information, links to your other projects
- `notes.txt`: your release checklist
- `src/main.ts`: your usual starting code
- the licence, see [Opinions and Assumptions](#opinions-and-assumptions)

[My own changes](https://github.com/Sadret/openrct2-template/compare/master...personal) are an example.

The script replaces these placeholders in all copied text files:

| Placeholder | Value |
|---|---|
| `{NAME}` | the project name, e.g. `Scenery Manager` |
| `{ID}` | the project ID, e.g. `scenery-manager` |
| `{YEAR}` | the current year |
| `{AUTHOR}` | the setting `author` |
| `{GITHUB_USER}` | the setting `githubUser` |
| `{PLUGIN_FOLDER}` | the setting `pluginFolder` |

A line that contains a placeholder whose setting is not set is removed. Keep that in mind when you add placeholders: `authors` in `src/main.ts` spans three lines, so that only the line with the author goes and the array stays.

## Keeping Your Changes

Commit your settings and changes in your clone. To update the template, rebase them onto its latest version:

```
git pull --rebase
```

The settings in `config.mjs` are separated by blank lines, so that new settings do not conflict with yours. Conflicts in the template files are usually small.

If you publish your clone, your settings become public, too. Check whether `pluginFolder` contains your user name.

I keep my settings and changes on the branch [`personal`](https://github.com/Sadret/openrct2-template/tree/personal). It is checked out in a second folder with `git worktree add ../openrct2-template-personal personal`. That way, I work on the template in `master` and create projects from the other folder. After changes to `master`, I rebase `personal` onto it.

## The Generated Project

```
openrct2-scenery-manager/
├── build/                    build output, ignored by git
├── src/
│   └── main.ts               plug-in code, starts with registerPlugin
├── .gitignore
├── build.bat                 only with pluginFolder, excluded from git
├── changelog.txt
├── licence.txt               GPL-3.0
├── notes.txt                 private notes and release checklist, excluded from git
├── package.json
├── package-lock.json
├── readme.md
├── rollup.config.js
├── third_party_licence.txt   only after a release build with bundled packages
└── tsconfig.json
```

| Command | Output |
|---|---|
| `npm run build-develop` | `build/openrct2-{ID}-develop.js`, readable |
| `npm run build-release` | `build/openrct2-{ID}-{version}.js`, minified, with a copyright notice at the top |

Both commands first check the types with `tsc` and stop if there are errors. Then [esbuild](https://esbuild.github.io/) compiles the TypeScript and [rollup](https://rollupjs.org/) bundles it into a single file, together with all npm packages you import, such as [OpenRCT2-FlexUI](https://github.com/Basssiiie/OpenRCT2-FlexUI).

Tip: with `enable_hot_reloading = true` under `[plugin]` in OpenRCT2's `config.ini`, the game reloads the plug-in whenever its file in the `plugin` folder changes.

### Licences of Bundled Packages

The release build collects the licences of all bundled packages with [rollup-plugin-license](https://github.com/mjeanroy/rollup-plugin-license):

- It writes their licence texts into `third_party_licence.txt`, or deletes that file if no package is bundled.
- It names them in the copyright notice at the top of the release file, which links to the repository for the full texts.
- It stops if a package has a licence other than MIT, ISC, 0BSD, BSD-2-Clause, BSD-3-Clause, Apache-2.0, or GPL-3.0 or later. All of these are compatible with GPL-3.0. The list is `allow` in `rollup.config.js`.

## Opinions and Assumptions

- **Plug-ins are licensed under GPL-3.0.** For a different licence, change `licence.txt`, `license` in `package.json`, `licence` in `registerPlugin`, the licence notices in `main.ts`, `readme.md` and `rollup.config.js`, and the allowed licences of bundled packages in `rollup.config.js`.
- **Plug-ins need OpenRCT2 0.5.0 or newer.** `minApiVersion` and `targetApiVersion` are 111, the API version of 0.5.0. The code is compiled to ES2023, which needs the QuickJS engine that OpenRCT2 uses since 0.5.0. The plug-in type is `local`.
- **Releases consist of the release file only.** Its copyright notice links to the GitHub repository for the licence texts, so `licence.txt` and `third_party_licence.txt` are committed.
- **Private files stay out of git.** `notes.txt` is for private notes, ideas and brainstorming, and holds the release checklist. `build.bat` contains a local path. Both are excluded in `.git/info/exclude`, which itself is not committed: in another clone of your project, exclude them again. `package-lock.json` is committed, `build/` and `node_modules/` are ignored.
- **The version number appears in several places:** `package.json`, `main.ts`, `changelog.txt` and `readme.md`. The checklist in `notes.txt` lists them. The name of the release file takes the version from `package.json`.
- **Type errors stop every build,** including the development build.
- **Packages are updated when a project is created,** to their newest minor version. New major versions are taken over into the template after testing.
- **Names start with `openrct2-`:** the project folder, the npm package, the plug-in files, and the GitHub repository that `githubUser` links to.
- **New projects are created next to the template folder.**
- **`build.bat` is for Windows.** On other systems, leave `pluginFolder` unset and copy the plug-in file yourself.
- **File names use British spelling,** e.g. `licence.txt`.

## Updating the Template

To update the packages to new major versions, run `npx npm-check-updates -u` in `template/`. Then create a test project and run `npm run build-develop` and `npm run build-release` in it.

Add new settings at the end of `config.mjs`, each followed by a blank line. Then rebasing changed settings onto the new version does not conflict.

## Licence

This repository is licensed under the MIT License, see [licence.txt](licence.txt).\
`template/licence.txt` contains the GPL-3.0 text that new projects use as their licence. It does not apply to this repository.
