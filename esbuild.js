// Bundles the extension twice: out/main.js for the Node.js extension host of VS Code desktop and
// out/web.js for the web worker extension host of VS Code for the Web, which has no Node.js
// modules. Also copies mermaid for the diagram view. Flags: --minify, --sourcemap, --watch.
const esbuild = require('esbuild');
const fs = require('fs');

const flags = new Set(process.argv.slice(2));

const common = {
	entryPoints: ['./src/extension.js'],
	bundle: true,
	format: 'cjs',
	minify: flags.has('--minify'),
	sourcemap: flags.has('--sourcemap'),
	logLevel: 'info',
};

const builds = [
	{ ...common, outfile: 'out/main.js', platform: 'node', target: 'node18', external: ['vscode'] },
	// Extensions run in a web worker, without a DOM: the `worker` condition picks the builds of
	// dependencies made for that (decode-named-character-reference's `browser` build needs
	// `document`). `module` is esbuild's default condition. src/util.js only uses fs where it exists.
	{ ...common, outfile: 'out/web.js', platform: 'browser', target: 'es2020', conditions: ['worker', 'module'], external: ['vscode', 'fs'], alias: { path: 'path-browserify' } },
];

async function main() {
	fs.mkdirSync('out', { recursive: true });
	fs.copyFileSync(require.resolve('mermaid/dist/mermaid.min.js'), 'out/mermaid.min.js');
	const contexts = await Promise.all(builds.map(options => esbuild.context(options)));
	if (flags.has('--watch')) {
		await Promise.all(contexts.map(context => context.watch()));
	} else {
		await Promise.all(contexts.map(context => context.rebuild()));
		await Promise.all(contexts.map(context => context.dispose()));
	}
}

main().catch(error => {
	// esbuild has already reported its own errors
	if (!error.errors) console.error(error);
	process.exit(1);
});
