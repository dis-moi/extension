// ramda 0.26 exports a function named `then`, which makes the module itself
// look like a promise to anything that awaits it — and the test runner
// awaits every module it imports. The runtime then calls `R.then` with the
// promise's own resolvers and ramda answers "`then` expected a Promise".
//
// The specs get ramda without that one export, which nothing in the
// repository uses. This file goes away with the upgrade to a ramda that no
// longer exports it under that name.
const { then, ...ramda } = require('ramda');

module.exports = ramda;
