// Same cause as vitest.ramda.cjs: ramda-adjunct exports a `then` of its own,
// which makes the module pass for a promise when the test runner awaits it.
const { then, ...adjunct } = require('ramda-adjunct');

module.exports = adjunct;
