const { app, BrowserWindow, ipcMain, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { loadManifest, loadLesson, productInfo, setPackReader } = require('./content-loader');
const { createPackStore } = require('./pack-store');
const lic = require('./license');
const orders = require('./orders');
const { createUpdater } = require('./updater');
const { createStore } = require('./persist');
const { createHeartbeat } = require('./heartbeat');

const APP_TITLE = productInfo().title;


// build-info.json do workflow tạo khi build (số phiên bản và mã commit). Chạy dev thì không có file này.
function readBuildInfo() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'build-info.json'), 'utf8'));
  } catch {
    return { version: 'dev', commit: 'local' };
  }
}

// Khoá bản quyền lưu trong thư mục dữ liệu của app (không nằm cạnh file exe).
const licenseStoreDir = () => app.getPath('userData');
const licenseNow = () => lic.currentLicense(licenseStoreDir());

// Bản build mới chỉ giữ mục lục và 2 bài học thử; nội dung còn lại tải về theo lớp đã mua (main/content-mode.json do tools/build-packs.js tạo).
const packsMode = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'content-mode.json'), 'utf8')).mode === 'packs'; } catch { return false; } })();
let packStore = null;
const getPackStore = () => packStore || (packStore = createPackStore({
  dir: path.join(app.getPath('appData'), 'Nam Linh Educenter'), licenseDir: licenseStoreDir(), client: orders, lic, enabled: packsMode,
  send: (st) => BrowserWindow.getAllWindows().forEach((w) => { if (!w.isDestroyed()) w.webContents.send('packs:status', st); }),
}));
const syncPacks = () => { if (packsMode) getPackStore().sync().catch(() => {}); };

ipcMain.handle('manifest:load', (_event, subject) => lic.annotateManifest(licenseNow(), subject, loadManifest(subject)));
ipcMain.handle('lesson:load', (_event, relPath) => {
  // Chặn ở tiến trình chính: bài bị khoá thì không trả nội dung dù giao diện bị chỉnh sửa.
  const [subject, ...parts] = String(relPath).split('/');
  if (!lic.canOpen(licenseNow(), subject, loadManifest(subject), parts.join('/'))) {
    throw new Error('LOCKED');
  }
  return loadLesson(relPath);
});
ipcMain.handle('packs:status', () => getPackStore().status());
ipcMain.handle('packs:sync', () => getPackStore().sync());
// Nội dung khóa Kỹ năng (Tư duy & lập trình, Gia sư AI, AI cho người đi làm): chỉ trả khi bản quyền có đúng khóa đó. Bản build đầy đủ
// (không tách gói) đã có sẵn nội dung trong giao diện nên trả rỗng.
ipcMain.handle('course:content', (_event, id) => {
  const courseId = String(id || '');
  if (!lic.hasCourse(licenseNow(), courseId)) return { ok: false, error: 'LOCKED' };
  if (!packsMode) return { ok: true, files: {} };
  const files = getPackStore().readCourse(courseId);
  return files ? { ok: true, files } : { ok: false, error: 'NOT_DOWNLOADED' };
});
ipcMain.handle('app:info', () => readBuildInfo());
ipcMain.handle('product:info', () => productInfo());


// Dữ liệu người dùng (PIN, câu sai, tiến độ...) lưu ra file trong thư mục cố định, không phụ thuộc tên ứng dụng hay bản cài.
let userStore = null;
const getUserStore = () => userStore || (userStore = createStore(path.join(app.getPath('appData'), 'Nam Linh Educenter')));
ipcMain.on('store:all', (event) => { try { event.returnValue = getUserStore().all(); } catch { event.returnValue = {}; } });
ipcMain.on('store:set', (_event, key, value) => { try { getUserStore().set(key, value); } catch { /* bỏ qua */ } });

ipcMain.handle('license:load', () => licenseNow());
let heartbeat = null;
ipcMain.handle('license:activate', (_event, key) => {
  const r = lic.activate(licenseStoreDir(), key);
  if (heartbeat) heartbeat.beat().catch(() => {}); // báo ngay cho máy chủ biết máy đã kích hoạt
  if (r && r.status === 'ok') syncPacks(); // tự tải nội dung các lớp vừa kích hoạt
  return r;
});
ipcMain.handle('order:create', (_event, order) => orders.createOrder(order));
// Nhận khóa cho máy tính này từ đơn mua trên điện thoại, kích hoạt luôn và báo máy chủ.
ipcMain.handle('device:claim', async (_event, o) => {
  const r = await orders.claimDevice(o);
  if (r.ok && r.data && r.data.key) {
    r.license = lic.activate(licenseStoreDir(), r.data.key);
    if (heartbeat) heartbeat.beat().catch(() => {});
    syncPacks();
  }
  return r;
});
// Dùng thử toàn bộ nội dung: nhận khóa có hạn từ máy chủ, kích hoạt luôn, báo máy chủ và tải nội dung.
ipcMain.handle('seller:register', (_event, o) => orders.sellerRegister(o));
ipcMain.handle('seller:summary', (_event, o) => orders.sellerSummary(o));
ipcMain.handle('trial:offer', () => orders.trialOffer());
ipcMain.handle('license:trial', async (_event, o) => {
  const r = await orders.startTrial(o);
  if (r.ok && r.data && r.data.key) {
    r.license = lic.activate(licenseStoreDir(), r.data.key);
    if (heartbeat) heartbeat.beat().catch(() => {});
    syncPacks();
  }
  return r;
});
// Nhận khóa các đơn phụ huynh mua cho gia đình (mã gia đình); kích hoạt từng khóa. Không có mạng thì trả offline, lần sau thử lại.
ipcMain.handle('family:sync', async (_event, o) => {
  const r = await orders.familySync(o);
  if (!r.ok) return r;
  const keys = Array.isArray(r.data && r.data.keys) ? r.data.keys : [];
  let activated = 0;
  for (const k of keys) { if (k && lic.activate(licenseStoreDir(), k.key).status === 'ok') activated++; }
  if (activated && heartbeat) heartbeat.beat().catch(() => {});
  if (activated) syncPacks();
  return { ok: true, activated, total: keys.length, full: (r.data && r.data.full) || 0 };
});
// Khách tự đăng ký các khóa cũ (cấp bằng USB) của máy này vào hệ thống bằng số điện thoại phụ huynh; giao diện không gửi khóa.
ipcMain.handle('license:register-legacy', async (_event, o) => {
  const keys = lic.registrableKeys(licenseStoreDir());
  if (!keys.length) return { ok: false, error: 'Máy này chưa có khóa nào cần đăng ký.' };
  let last = { ok: false, error: 'Không đăng ký được.' };
  for (const key of keys) {
    last = await orders.registerLegacy({ key, phone: o && o.phone });
    if (!last.ok) return last;
  }
  if (heartbeat) heartbeat.beat().catch(() => {});
  return last;
});
ipcMain.handle('progress:settings', (_event, o) => orders.progressSettings(o));
ipcMain.handle('progress:push', (_event, o) => orders.progressPush(o));
ipcMain.handle('progress:view', (_event, o) => orders.progressView(o));
ipcMain.handle('pin:reset', (_event, o) => orders.pinReset(o));
ipcMain.handle('order:status', (_event, code) => orders.orderStatus(code));
ipcMain.handle('license:remove', () => { lic.deactivate(licenseStoreDir()); return licenseNow(); });

let updater = null;
function setupUpdater(win) {
  let url = '';
  try { url = JSON.parse(fs.readFileSync(path.join(__dirname, 'update-config.json'), 'utf8')).url; } catch { /* không có cấu hình thì tắt cập nhật */ }
  let autoUpdater = null;
  if (app.isPackaged && productInfo().id === 'nam-linh-educenter') {
    try { ({ autoUpdater } = require('electron-updater')); } catch { autoUpdater = null; }
  }
  updater = createUpdater({
    autoUpdater,
    enabled: !!autoUpdater,
    url,
    send: (st) => { if (!win.isDestroyed()) win.webContents.send('update:status', st); },
  });
  // Kiểm tra sau khi mở 8 giây, rồi lặp lại mỗi 2 giờ khi phần mềm vẫn đang mở.
  if (updater.active) {
    setTimeout(() => updater.check(), 8000);
    setInterval(() => updater.check(), 2 * 60 * 60 * 1000);
  }
}
ipcMain.handle('update:status', () => (updater ? updater.status() : { state: 'off' }));
ipcMain.handle('update:check', () => (updater ? updater.check() : { state: 'off' }));
ipcMain.handle('update:download', () => (updater ? updater.download() : { state: 'off' }));
ipcMain.handle('update:install', () => (updater ? updater.install() : false));

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: APP_TITLE,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.setMenuBarVisibility(false);
  // Liên kết https (ví dụ trang đối soát của người bán) mở bằng trình duyệt của máy, không mở cửa sổ mới trong app.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  setupUpdater(win);
}

app.whenReady().then(() => {
  createWindow();
  heartbeat = createHeartbeat({ dir: licenseStoreDir(), client: orders, lic, version: readBuildInfo().version,
    onChange: () => { if (packsMode) { try { getPackStore().prune(); } catch { /* bỏ qua */ } } BrowserWindow.getAllWindows().forEach((w) => w.webContents.send('license:changed')); } });
  heartbeat.start();
  // Nạp đọc gói nội dung đã tải; mở app thì tải bù các lớp đã có bản quyền mà chưa có nội dung, rồi kiểm tra lại mỗi 6 giờ.
  if (packsMode) {
    setPackReader((rel) => getPackStore().read(rel));
    setTimeout(syncPacks, 4000);
    // Hết hạn dùng thử / thu hồi: xóa nội dung đã tải ngay cả khi đang offline hoặc đang mở app qua đêm (kiểm tra mỗi 30 phút).
    setInterval(() => { try { getPackStore().prune(); } catch { /* bỏ qua */ } }, 30 * 60 * 1000).unref();
    setInterval(syncPacks, 6 * 60 * 60 * 1000).unref();
  }
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
