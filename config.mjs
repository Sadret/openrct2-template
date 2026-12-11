// Settings for setup.mjs, see readme.md. Edit them here and commit them.
// A setting that is null is not used: everything that needs it is skipped.
// Example: https://github.com/Sadret/openrct2-template/blob/personal/config.mjs

export default {

    // your name, for package.json, registerPlugin and the copyright notices
    author: "Sadret",

    // your GitHub user name, for links to the repository github.com/{githubUser}/openrct2-{ID}, its releases and issues
    githubUser: "Sadret",

    // the plugin folder of your OpenRCT2 user directory, e.g. "C:\\Users\\Jane\\Documents\\OpenRCT2\\plugin" or "/home/jane/.config/OpenRCT2/plugin"
    // the build scripts copy the development file into this folder, see scripts
    pluginFolder: "F:\\Dokumente\\OpenRCT2\\plugin",

    // helper scripts for new projects: "bat" (Windows), "sh" (Linux), "both", or null for none
    // release.bat/.sh: npm version and git push; build.bat/.sh: build and copy into pluginFolder, only if that is set
    scripts: "bat",

    // files that are excluded from git in new projects, in .git/info/exclude, e.g. ["notes.txt", "*.bat", "*.sh"]
    gitExclude: ["notes.txt", "*.bat", "*.sh"],

};
