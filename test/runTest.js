const fs = require('fs');
const os = require('os');
const path = require('path');

const esbuild = require('esbuild');
const { runTests } = require('@vscode/test-electron');

async function main() {
	try {
		// The folder containing the Extension Manifest package.json
		// Passed to `--extensionDevelopmentPath`
		const extensionDevelopmentPath = path.resolve(__dirname, '../');

		// A new profile each time, so that settings changed by a failed test do not stay
		const launchArgs = () => [path.resolve(__dirname, 'fixtures'), '--disable-extensions', '--disable-workspace-trust', `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'markless-test-'))}`];

		// Download VS Code, unzip it and run the integration test
		await runTests({
			extensionDevelopmentPath,
			// The path to the extension test script
			// Passed to --extensionTestsPath
			extensionTestsPath: path.resolve(__dirname, './suite/index'),
			launchArgs: launchArgs(),
		});

		// The same tests in the web worker extension host of VS Code for the Web, where the extension
		// runs out/web.js. That host only loads single files, so the tests are bundled too.
		const webTests = path.resolve(__dirname, 'out/web.js');
		await esbuild.build({
			entryPoints: [path.resolve(__dirname, 'suite/web.js')],
			bundle: true,
			outfile: webTests,
			format: 'cjs',
			platform: 'browser',
			external: ['vscode'],
			alias: { assert: path.resolve(__dirname, 'suite/web-assert.js') },
			logLevel: 'warning',
		});
		await runTests({
			extensionDevelopmentPath,
			extensionTestsPath: webTests,
			launchArgs: [...launchArgs(), '--extensionDevelopmentKind=web'],
		});
	} catch (err) {
		console.error('Failed to run tests', err);
		process.exit(1);
	}
}

main();
