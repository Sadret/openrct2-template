import resolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import esbuild from "rollup-plugin-esbuild";
import license from "rollup-plugin-license";

const { version } = JSON.parse(readFileSync("./package.json", "utf-8"));

// esbuild ignores the target in tsconfig.json, keep both in sync
const target = "es2023";

// only the release file is distributed, so its preamble links to the repository for the licence texts
const licenceFile = "./third_party_licence.txt";
const preamble = dependencies => [
	"// Copyright (c) {YEAR} {AUTHOR}",
	"// This software is licensed under the GNU General Public License version 3.",
	...dependencies.map(({ name, author, license }) =>
		`// This software uses ${name}${author ? ` by ${author.name}` : ""}, which is licensed under ${license}.`
	),
	`// The full text of ${dependencies.length ? "these licenses" : "the license"} can be found here: https://github.com/{GITHUB_USER}/openrct2-{ID}`,
].join("\n");

// develop: npm run build-develop (rollup -c)
// release: npm run build-release (rollup -c --configRelease)
export default ({ configRelease: release = false }) => ({
	input: "./src/main.ts",
	output: {
		format: "iife",
		file: `./build/openrct2-{ID}-${release ? version : "develop"}.js`,
	},
	plugins: [
		// __VERSION__ in the source code is replaced by the version from package.json, see src/globals.d.ts
		esbuild({ target, define: { __VERSION__: JSON.stringify(version) } }),
		resolve(),
		...release ? [
			terser(),
			// after terser, so that the preamble is not minified away
			license({
				banner: {
					commentStyle: "none",
					// the banner is a lodash template, this is the only way to access the bundled dependencies
					content: "<%= data.preamble(dependencies) %>",
					data: { preamble },
				},
				thirdParty: {
					// all of these are compatible with GPL-3.0, the build fails for any other licence
					allow: {
						test: "(MIT OR ISC OR 0BSD OR BSD-2-Clause OR BSD-3-Clause OR Apache-2.0 OR GPL-3.0-or-later)",
						failOnUnlicensed: true,
						failOnViolation: true,
					},
					// no licence file if no third-party package is bundled
					output: dependencies => dependencies.length
						? writeFileSync(licenceFile, dependencies.map(dependency => dependency.text()).join("\n\n---\n\n") + "\n")
						: rmSync(licenceFile, { force: true }),
				},
			}),
		] : [],
	],
});
