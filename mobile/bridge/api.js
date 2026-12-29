// Gọi máy chủ đơn hàng (Cloudflare Worker) từ điện thoại. Cùng quy tắc với main/orders.js: lỗi mạng hoặc máy chủ 5xx thì trả offline.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NLMobileApi = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var PLATFORM = 'android';

  function makeClient(o) {
    var baseUrl = o.baseUrl; var fetchFn = o.fetchFn; var machineId = o.machineId;
    var timeoutMs = o.timeoutMs || 10000;

    function call(method, route, body) {
      var base = String(baseUrl() || '').replace(/\/+$/, '');
      if (!base) return Promise.resolve({ ok: false, offline: true });
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, timeoutMs) : null;
      return fetchFn(base + route, { method: method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: ctl ? ctl.signal : undefined })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (data) {
            if (r.ok) return { ok: true, data: data };
            if (r.status >= 500) return { ok: false, offline: true, detail: 'máy chủ lỗi ' + r.status + (data && data.error ? ': ' + String(data.error).slice(0, 80) : '') };
            return { ok: false, error: data.error || 'Không xử lý được yêu cầu.' };
          });
        })
        .catch(function (e) { return { ok: false, offline: true, detail: e && e.name === 'AbortError' ? 'hết thời gian chờ' : 'không kết nối được (' + String((e && e.message) || 'lỗi mạng').slice(0, 60) + ')' }; })
        .then(function (res) { if (timer) clearTimeout(timer); return res; });
    }
    var s = function (v) { return String(v == null ? '' : v); };
    return {
      createOrder: function (x) {
        x = x || {};
        return call('POST', '/api/orders', {
          name: s(x.name), phone: s(x.phone), ids: Array.isArray(x.ids) ? x.ids.map(String) : [],
          partnerCode: s(x.partnerCode).trim().slice(0, 20), family: x.family ? s(x.family).slice(0, 12) : undefined, child: x.child ? s(x.child).slice(0, 16) : undefined,
          terms: { version: s(x.terms && x.terms.version), at: s(x.terms && x.terms.at) }, machineId: machineId(), platform: PLATFORM,
        });
      },
      // Dùng thử 3 ngày toàn bộ nội dung: họ tên + số điện thoại phụ huynh; máy chủ cấp khóa có hạn. Ưu đãi sau dùng thử xem theo mã máy.
      startTrial: function (x) { x = x || {}; return call('POST', '/api/trial', { name: s(x.name), phone: s(x.phone), machineId: machineId(), platform: PLATFORM }); },
      // Người bán lẻ: đăng ký (phụ huynh xác nhận) và xem doanh số. Mã máy do ứng dụng tự thêm.
      sellerRegister: function (x) { x = x || {}; var t = x.terms || {}; return call('POST', '/api/seller/register', { name: s(x.name), guardian: s(x.guardian), phone: s(x.phone), bankName: s(x.bankName), bankAccount: s(x.bankAccount), bankHolder: s(x.bankHolder), guardianConfirmed: x.guardianConfirmed === true, consent: x.consent === true, terms: { version: s(t.version), at: s(t.at) }, machineId: machineId() }); },
      sellerSummary: function (x) { x = x || {}; return call('POST', '/api/seller/summary', { code: s(x.code), token: s(x.token) }); },
      trialOffer: function () { return call('GET', '/api/trial-offer?machine=' + encodeURIComponent(machineId())); },
      // Phụ huynh xin mã gia đình (app Phụ huynh); máy của con gọi familySync để nhận khóa các đơn phụ huynh mua cho gia đình.
      familyCreate: function (x) { x = x || {}; return call('POST', '/api/family/create', { phone: s(x.phone), machineId: machineId() }); },
      familySync: function (x) { x = x || {}; return call('POST', '/api/family/sync', { fcode: s(x.fcode), machineId: machineId(), platform: PLATFORM }); },
      pinReset: function (x) { x = x || {}; return call('POST', '/api/pin-reset', { phone: s(x.phone), code: s(x.code), machineId: machineId() }); },
      // Nhận khóa cho thiết bị này từ một đơn đã mua trên thiết bị khác: nhập mã đơn + số điện thoại đã mua.
      claimDevice: function (x) { x = x || {}; return call('POST', '/api/claim-device', { phone: s(x.phone), code: s(x.code), machineId: machineId(), platform: PLATFORM }); },
      progressSettings: function (x) { x = x || {}; return call('POST', '/api/progress/settings', { code: s(x.code), machineId: machineId(), enabled: typeof x.enabled === 'boolean' ? x.enabled : undefined, purge: x.purge === true ? true : undefined, goals: x.goals && typeof x.goals === 'object' ? { daily: Number(x.goals.daily), weekend: Number(x.goals.weekend), weekly: Number(x.goals.weekly), pass: Number(x.goals.pass) || undefined, passBy: x.goals.passBy && typeof x.goals.passBy === 'object' ? x.goals.passBy : undefined } : undefined, reward: x && x.reward && typeof x.reward === 'object' ? x.reward : undefined, timetable: x && x.timetable && typeof x.timetable === 'object' ? x.timetable : undefined, orientation: x && Array.isArray(x.orientation) ? x.orientation.slice(0, 3).map(String) : undefined, redo: x && x.redo && typeof x.redo === 'object' ? x.redo : undefined, quiz: x && Array.isArray(x.quiz) ? x.quiz.slice(0, 5).map((q) => ({ id: String(q && q.id), p: Number(q && q.p) })) : undefined, badges: x && x.badges && typeof x.badges === 'object' ? x.badges : undefined }); },
      progressPush: function (x) { x = x || {}; return call('POST', '/api/progress/push', { code: s(x.code), machineId: machineId(), days: Array.isArray(x.days) ? x.days : [], usage: Array.isArray(x.usage) ? x.usage.slice(0, 400) : [] }); },
      progressView: function (x) { x = x || {}; return call('POST', '/api/progress/view', { code: s(x.code), phone: s(x.phone), machineId: machineId(), from: s(x.from), to: s(x.to), grade: Number(x.grade) || 0, child: x.child ? s(x.child).slice(0, 16) : undefined }); },
      // Phụ huynh nhiều con: danh sách con và máy, thêm/đổi tên/xóa con, gán đơn cho con, gỡ máy (action: list|add|rename|remove|assign|release).
      children: function (x) { x = x || {}; return call('POST', '/api/children', { code: s(x.code), phone: s(x.phone), machineId: machineId(), action: s(x.action || 'list'), name: x.name != null ? s(x.name).slice(0, 60) : undefined, cid: x.cid != null ? s(x.cid).slice(0, 16) : undefined, order: x.order ? s(x.order).slice(0, 10) : undefined, platform: x.platform ? s(x.platform) : undefined, machine: x.machine ? s(x.machine).slice(0, 20) : undefined, linkCode: x.linkCode ? s(x.linkCode).slice(0, 12) : undefined, linkPhone: x.linkPhone ? s(x.linkPhone).slice(0, 16) : undefined, other: x.other ? s(x.other).slice(0, 16) : undefined }); },
      // Xin khoá giải mã gói nội dung các lớp đang có bản quyền (khớp main/orders.js).
      packKeys: function (x) { x = x || {}; return call('POST', '/api/pack/keys', { machineId: machineId(), keys: Array.isArray(x.keys) ? x.keys.slice(0, 10).map(String) : [] }); },
      ping: function (x) { x = x || {}; return call('POST', '/api/ping', { machineId: machineId(), ids: Array.isArray(x.ids) ? x.ids.map(String) : [], version: s(x.version) }); },
      // Bản iPhone/iPad: gửi mã giao dịch App Store, máy chủ hỏi Apple rồi cấp khóa cho chỗ điện thoại của đơn (tên, số điện thoại không bắt buộc).
      appStorePurchase: function (x) { x = x || {}; return call('POST', '/api/appstore/purchase', { transactionId: s(x.transactionId).slice(0, 30), machineId: machineId(), name: s(x.name).slice(0, 80), phone: s(x.phone).slice(0, 15) }); },
      orderStatus: function (code) { return call('GET', '/api/orders/' + encodeURIComponent(s(code).slice(0, 6)) + '/status?machine=' + encodeURIComponent(machineId())); },
    };
  }
  return { makeClient: makeClient, PLATFORM: PLATFORM };
});
