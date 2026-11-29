var test = require('node:test');
var assert = require('node:assert/strict');

var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

function product(stock, reserved) {
  return {
    id: 1,
    name: 'Test product',
    stock: stock,
    reserved: reserved || 0
  };
}

function orderDb(options) {
  var opts = options || {};
  return {
    products: [product(opts.stock == null ? 5 : opts.stock, opts.reserved)],
    orders: [{
      id: 101,
      status: opts.status || 'completed',
      paymentMode: opts.paymentMode || 'cash',
      customerId: opts.customerId || null,
      total: opts.total == null ? 20 : opts.total,
      items: [{ id: 1, sku: 'TEST-001', name: 'Test product', price: 10, qty: 2 }]
    }],
    customers: opts.customers || [],
    nextOrderId: 102
  };
}

test('allows selling the exact available stock', function () {
  var products = [product(5, 2)];
  var result = inventory.check(products, [{ id: 1, qty: 3 }]);

  assert.deepEqual(result, { ok: true });
  inventory.reserve(products, [{ id: 1, qty: 3 }]);
  assert.equal(inventory.getSellableStock(products[0]), 0);
});

test('rejects selling more than available stock', function () {
  var products = [product(5, 2)];
  var result = inventory.check(products, [{ id: 1, qty: 4 }]);

  assert.equal(result.ok, false);
  assert.match(result.msg, /3 sellable available/);
});

test('rejects a sale when no sellable stock is available', function () {
  var products = [product(2, 2)];
  var result = inventory.check(products, [{ id: 1, qty: 1 }]);

  assert.equal(result.ok, false);
  assert.match(result.msg, /0 sellable available/);
});

test('restores physical stock when an order is cancelled without changing reserved stock', function () {
  var db = orderDb({ stock: 3, reserved: 1 });

  var result = orders.cancel(db, 101);

  assert.equal(result.ok, true);
  assert.equal(db.products[0].stock, 5);
  assert.equal(db.products[0].reserved, 1);
});

test('restores stock only once if cancellation is attempted twice', function () {
  var db = orderDb({ stock: 3 });

  assert.equal(orders.cancel(db, 101).ok, true);
  var secondResult = orders.cancel(db, 101);

  assert.equal(secondResult.ok, false);
  assert.match(secondResult.error, /already cancelled/);
  assert.equal(db.products[0].stock, 5);
});

test('cancelling a Khata order restores stock and reverses the customer ledger debit', function () {
  var db = orderDb({
    stock: 3,
    paymentMode: 'khata',
    customerId: 7,
    total: 20,
    customers: [{
      id: 7,
      openingBalance: 10,
      totalBilled: 50,
      totalSettled: 15,
      balance: 45
    }]
  });

  var result = orders.cancel(db, 101);

  assert.equal(result.ok, true);
  assert.equal(db.products[0].stock, 5);
  assert.equal(db.customers[0].totalBilled, 30);
  assert.equal(db.customers[0].balance, 25);
});

test('an unknown order is rejected without changing stock', function () {
  var db = orderDb({ stock: 3 });

  var result = orders.cancel(db, 999);

  assert.deepEqual(result, { ok: false, error: 'Order not found' });
  assert.equal(db.products[0].stock, 3);
});

test('restoring an order item for a missing product is safely skipped', function () {
  var products = [product(3)];

  inventory.restoreSoldItems(products, [{ id: 999, qty: 2 }]);

  assert.equal(products[0].stock, 3);
});

