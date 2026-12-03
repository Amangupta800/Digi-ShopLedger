const { test } = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function makeProduct(stock, reserved) {
  return { id: 1, sku: 'RICE-1', name: 'Rice', hsn: '1006', price: 100, stock, reserved };
}

function makeLineItem(product, qty) {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty
  };
}

test('check accepts qty 1 when sellable is 1', function () {
  const product = makeProduct(1, 0);
  assert.deepEqual(inventory.check([product], [makeLineItem(product, 1)]), { ok: true });
});

test('check rejects qty 2 when sellable is 1', function () {
  const product = makeProduct(1, 0);
  assert.deepEqual(inventory.check([product], [makeLineItem(product, 2)]), {
    ok: false,
    msg: 'Rice is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: check accepts qty 0 when sellable is 1', function () {
  const product = makeProduct(1, 0);
  assert.deepEqual(inventory.check([product], [makeLineItem(product, 0)]), { ok: true });
});

test('stock 4 reserved 3 leaves 1 sellable and check accepts qty 1', function () {
  const product = makeProduct(4, 3);
  assert.equal(inventory.getSellableStock(product), 1);
  assert.deepEqual(inventory.check([product], [makeLineItem(product, 1)]), { ok: true });
});

test('cancelling a pending order restores deducted physical stock', function () {
  const product = makeProduct(6, 2);
  const items = [makeLineItem(product, 2)];
  const order = { id: 1001, status: 'pending', paymentMode: 'cash', items };
  const db = { products: [product], orders: [] };

  const beforeOrder = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, items);
  db.orders.push(order);
  const afterReserve = { stock: product.stock, reserved: product.reserved };

  const result = orders.cancel(db, order.id, 'Cancelled from order desk');
  const afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.equal(result.ok, true);
  assert.equal(order.status, 'cancelled');
  assert.deepEqual({ beforeOrder, afterReserve, afterCancel }, {
    beforeOrder: { stock: 6, reserved: 2 },
    afterReserve: { stock: 4, reserved: 2 },
    afterCancel: { stock: 6, reserved: 2 }
  });
});

test('check accepts exactly the remaining sellable stock across lines', function () {
  const product = makeProduct(5, 2);
  const items = [makeLineItem(product, 2), makeLineItem(product, 1)];

  assert.deepEqual(inventory.check([product], items), { ok: true });
  assert.deepEqual(inventory.check([product], [makeLineItem(product, 3)]), { ok: true });
});

test('check rejects a combined quantity above sellable stock', function () {
  const product = makeProduct(5, 2);
  const items = [makeLineItem(product, 2), makeLineItem(product, 2)];

  assert.deepEqual(inventory.check([product], items), {
    ok: false,
    msg: 'Rice is out of stock (3 sellable available)'
  });
});

test('cancel restores all order items exactly once without changing reserved stock', function () {
  const rice = makeProduct(6, 2);
  const dal = { ...makeProduct(3, 1), id: 2, sku: 'DAL-1', name: 'Dal', hsn: '0713' };
  const items = [makeLineItem(rice, 1), makeLineItem(dal, 1), makeLineItem(rice, 2)];
  const order = { id: 1001, status: 'pending', paymentMode: 'cash', items };
  const db = { products: [rice, dal], orders: [order] };

  inventory.reserve(db.products, items);
  assert.deepEqual(db.products.map(({ stock, reserved }) => ({ stock, reserved })), [
    { stock: 3, reserved: 2 },
    { stock: 2, reserved: 1 }
  ]);

  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.equal(order.status, 'cancelled');
  assert.equal(orders.cancel(db, order.id).ok, false);
  assert.deepEqual(db.products.map(({ stock, reserved }) => ({ stock, reserved })), [
    { stock: 6, reserved: 2 },
    { stock: 3, reserved: 1 }
  ]);
});
