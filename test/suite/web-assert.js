// The part of Node's assert that the tests use, for the web worker extension host, which has no
// Node.js modules. test/runTest.js puts it in place of `assert` when it bundles the tests.

class AssertionError extends Error {
	constructor(message, actual, expected) {
		super(message);
		this.name = 'AssertionError';
		this.actual = actual;
		this.expected = expected;
	}
}

function show(value) {
	try {
		return JSON.stringify(value);
	} catch {
		return String(value);
	}
}

function isDeepStrictEqual(a, b) {
	if (Object.is(a, b)) return true;
	if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null || Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
	const keys = Object.keys(a);
	return keys.length === Object.keys(b).length && keys.every(key => Object.prototype.hasOwnProperty.call(b, key) && isDeepStrictEqual(a[key], b[key]));
}

function ok(value, message) {
	if (!value) throw new AssertionError(message || `Expected a truthy value, got ${show(value)}`, value, true);
}

function strictEqual(actual, expected, message) {
	if (!Object.is(actual, expected)) throw new AssertionError(message || `Expected ${show(actual)} to be ${show(expected)}`, actual, expected);
}

function deepStrictEqual(actual, expected, message) {
	if (!isDeepStrictEqual(actual, expected)) throw new AssertionError(message || `Expected ${show(actual)} to deeply equal ${show(expected)}`, actual, expected);
}

module.exports = Object.assign(ok, { ok, strictEqual, deepStrictEqual, AssertionError });
