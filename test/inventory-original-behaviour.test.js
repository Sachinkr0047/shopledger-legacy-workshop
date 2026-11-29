var test = require('node:test');
var assert = require('node:assert/strict');
var execFileSync = require('node:child_process').execFileSync;
var vm = require('node:vm');

// Load the inventory module as it existed immediately before the Issue #2 fix.
// This intentionally reads only the source blob from Git, never the shop data file.
var originalSource = execFileSync('git', ['show', 'ec643cf^:lib/inventory.js'], {
  encoding: 'utf8'
});
var historicalModule = { exports: {} };
var historicalContext = {
  module: historicalModule,
  exports: historicalModule.exports,
  require: function (name) {
    if (name === '../config') return { inventory: { defaultReorderLevel: 10 } };
    throw new Error('Unexpected historical module dependency: ' + name);
  }
};
vm.runInNewContext(originalSource, historicalContext, {
  filename: 'historical/lib/inventory.js'
});
var originalInventory = historicalModule.exports;

function product(stock, reserved) {
  return { id: 1, name: 'Test product', stock: stock, reserved: reserved || 0 };
}

test('CURRENT BEHAVIOUR — original code rejects exact-stock sales', function () {
  var products = [product(5, 2)];
  var result = originalInventory.check(products, [{ id: 1, qty: 3 }]);

  assert.equal(result.ok, false);
  assert.match(result.msg, /3 sellable available/);
});

test('CURRENT BEHAVIOUR — original code rejects quantities above available stock', function () {
  var products = [product(5, 2)];
  var result = originalInventory.check(products, [{ id: 1, qty: 4 }]);

  assert.equal(result.ok, false);
  assert.match(result.msg, /3 sellable available/);
});

test('CURRENT BEHAVIOUR — original code rejects sales when sellable stock is zero', function () {
  var products = [product(2, 2)];
  var result = originalInventory.check(products, [{ id: 1, qty: 1 }]);

  assert.equal(result.ok, false);
  assert.match(result.msg, /0 sellable available/);
});
