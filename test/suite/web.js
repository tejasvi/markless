// Runs the tests in the web worker extension host, the one VS Code for the Web uses. test/runTest.js
// bundles this file with the tests, as that host cannot load files from node_modules.
require('mocha/mocha'); // mocha's browser build, which defines the `mocha` global

function run() {
	return new Promise((resolve, reject) => {
		// Fail rather than test the Node.js build again if VS Code did not start the web worker host
		if (!globalThis.WorkerGlobalScope) throw new Error('The tests are not running in the web worker extension host');
		mocha.setup({ ui: 'tdd', reporter: undefined, timeout: 30000 });
		require('./extension.test.js');
		mocha.run(failures => {
			if (failures > 0) {
				reject(new Error(`${failures} tests failed.`));
			} else {
				resolve();
			}
		});
	});
}

module.exports = {
	run
};
