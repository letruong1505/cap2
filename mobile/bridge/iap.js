// Mua khóa học qua Apple (In-App Purchase) trên bản iPhone/iPad. Plugin gốc NLStore (mobile/ios/App/App/NLStorePlugin.swift) lo
// phần StoreKit; tệp này nối giao dịch với máy chủ đơn hàng: gửi mã giao dịch, nhận khóa NL1, kích hoạt, rồi mới báo Apple "finish".
// Mất mạng giữa chừng thì giao dịch vẫn chưa finish, lần mở app sau (hoặc bấm Khôi phục) gửi lại.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NLMobileIap = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var PREFIX = 'vn.namlinh.educenter.';
  // Mã sản phẩm App Store chỉ nhận chữ, số, dấu chấm và gạch dưới: van-hoa-9 → vn.namlinh.educenter.van_hoa_9
  function productIdFor(id) { return PREFIX + String(id).replace(/-/g, '_'); }
  function itemFor(productId) {
    var p = String(productId || '');
    return p.indexOf(PREFIX) === 0 ? p.slice(PREFIX.length).replace(/_/g, '-') : null;
  }
  // appAccountToken gắn giao dịch với mã máy: UUID lấy từ SHA-512('nl-appstore-v1|' + mã máy). Máy chủ tính lại để kiểm tra.
  function tokenFor(machineId, nacl) {
    var b = nacl.hash(new TextEncoder().encode('nl-appstore-v1|' + String(machineId))).slice(0, 16);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = ''; for (var i = 0; i < 16; i++) h += ('0' + b[i].toString(16)).slice(-2);
    return (h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20)).toUpperCase();
  }

  // o: { plugin (NLStore), client (api.js), machineId, nacl, activate(key) → license }
  function create(o) {
    var plugin = o.plugin;
    var busy = {};
    function deliver(tx, info) {
      if (!tx || !tx.transactionId) return Promise.resolve({ ok: false, error: 'Không có mã giao dịch.' });
      if (busy[tx.transactionId]) return busy[tx.transactionId];
      info = info || {};
      var p = o.client.appStorePurchase({ transactionId: tx.transactionId, name: info.name, phone: info.phone }).then(function (r) {
        if (!r.ok || !r.data || !r.data.key) return { ok: false, offline: !!r.offline, error: r.error || 'Chưa nhận được khóa từ máy chủ. Mở lại app khi có mạng, khóa sẽ tự về.' };
        var license = o.activate(r.data.key);
        return Promise.resolve(plugin.finish({ transactionId: tx.transactionId })).catch(function () {}).then(function () {
          return { ok: true, license: license, code: r.data.code, item: itemFor(tx.productId) };
        });
      }).then(function (res) { delete busy[tx.transactionId]; return res; }, function (e) { delete busy[tx.transactionId]; throw e; });
      busy[tx.transactionId] = p;
      return p;
    }
    var api = {
      // Giá và tên khóa theo App Store (giá Apple có thể khác giá niêm yết trên máy tính).
      products: function (ids) {
        var map = {}; (ids || []).forEach(function (id) { map[productIdFor(id)] = id; });
        return plugin.products({ ids: Object.keys(map) }).then(function (r) {
          return ((r && r.products) || []).filter(function (p) { return map[p.id]; }).map(function (p) { return { id: map[p.id], title: p.title, price: p.price }; });
        });
      },
      buy: function (id, info) {
        return plugin.purchase({ productId: productIdFor(id), token: tokenFor(o.machineId, o.nacl) }).then(function (r) {
          if (!r || r.status === 'cancelled') return { ok: false, cancelled: true };
          if (r.status === 'pending') return { ok: false, pending: true, error: 'Giao dịch đang chờ duyệt (ví dụ chờ phụ huynh đồng ý trong Chia sẻ trong gia đình). Khi được duyệt, khóa sẽ tự về.' };
          if (r.status !== 'purchased') return { ok: false, error: 'Giao dịch chưa hoàn tất.' };
          return deliver(r, info);
        });
      },
      // Khôi phục: đồng bộ với App Store rồi nhận khóa cho mọi khóa học Apple ID này đã mua.
      restore: function (info) {
        return Promise.resolve(plugin.sync()).catch(function () {}).then(function () { return plugin.owned(); }).then(function (r) {
          var list = ((r && r.transactions) || []).filter(function (t) { return !t.revoked && itemFor(t.productId); });
          var out = { ok: true, total: list.length, restored: 0, errors: [] };
          return list.reduce(function (p, t) {
            return p.then(function () { return deliver(t, info).then(function (x) { if (x.ok) out.restored++; else out.errors.push(x.error); }); });
          }, Promise.resolve()).then(function () { return out; });
        });
      },
      // Gửi lại các giao dịch đã trả tiền mà chưa nhận khóa (mở app lại sau khi mất mạng, hoặc giao dịch đến muộn).
      resume: function () {
        return plugin.unfinished().then(function (r) {
          var list = (r && r.transactions) || [];
          return list.reduce(function (p, t) { return p.then(function () { return deliver(t).catch(function () {}); }); }, Promise.resolve()).then(function () { return list.length; });
        });
      },
      deliver: deliver,
    };
    if (plugin.addListener) plugin.addListener('transaction', function (t) { if (t && !t.revoked) deliver(t).catch(function () {}); });
    return api;
  }

  return { create: create, productIdFor: productIdFor, itemFor: itemFor, tokenFor: tokenFor, PREFIX: PREFIX };
});
