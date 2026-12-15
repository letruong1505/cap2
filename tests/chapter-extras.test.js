// Ôn tập chương, Bài nâng cao 3 mức theo dạng bài, liên kết Gia sư AI từ lớp 7.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const X = require('../renderer/chapter-extras.js');
const P = require('../renderer/progress.js');
const B = require('../renderer/badges.js');

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const seeded = (s) => () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const content = path.join(__dirname, '..', 'content', 'toan8');
const manifest = JSON.parse(fs.readFileSync(path.join(content, 'manifest.json'), 'utf8'));
const load = (rel) => JSON.parse(fs.readFileSync(path.join(content, rel), 'utf8'));

test('chương lấy từ manifest, gắn Bài nâng cao cùng tên chương và số câu từng mức', () => {
  const chs = X.chapters(manifest, 'toan8');
  assert.ok(chs.every((c) => c.book !== X.NC_BOOK), 'không coi phần Bài tập nâng cao là một chương');
  const c2 = chs.find((c) => c.id === 'chuong-2');
  assert.equal(c2.reviewPath, 'toan8/@on-chuong/chuong-2');
  assert.equal(c2.lessons.length, 4);
  assert.equal(c2.lessons[0].no, 'Bài 6');
  assert.deepEqual(c2.nc.tiers, [8, 8, 8]);
  assert.equal(c2.nc.groups, 6);
  assert.deepEqual(X.chapters(manifest, 'toan8').find((c) => c.id === 'chuong-9').nc.tiers, [8, 8, 8]);
  assert.deepEqual(X.splitChapter(c2.title), { short: 'Chương II', name: 'Hằng đẳng thức đáng nhớ và ứng dụng' });
});

test('đường dẫn ảo của Ôn tập chương và từng mức nâng cao', () => {
  assert.deepEqual(X.parsePath('toan8/@on-chuong/chuong-9'), { kind: 'review', subject: 'toan8', chapterId: 'chuong-9' });
  assert.deepEqual(X.parsePath('toan8/nang-cao/chuong-9.json#m2'), { kind: 'tier', file: 'toan8/nang-cao/chuong-9.json', tier: 2 });
  assert.equal(X.parsePath('toan8/tap1/chuong-2/bai-6.json'), null);
  assert.equal(X.realPath('toan8/nang-cao/chuong-9.json#m3'), 'toan8/nang-cao/chuong-9.json');
  assert.equal(X.realPath('toan8/@on-chuong/chuong-9'), null);
});

test('đề Ôn tập chương chia đều các bài, đủ mức, ghi bài gốc, không lấy câu Nâng cao', () => {
  const c2 = X.findChapter(manifest, 'toan8', 'chuong-2');
  const sources = c2.lessons.map((l) => ({ relPath: l.relPath, title: l.title, lesson: load(l.relPath.replace('toan8/', '')) }));
  const L = X.buildReview(c2, sources, { rand: seeded(7) });
  assert.equal(L.kind, 'chapter-review');
  assert.equal(L.items.length, 30);
  assert.equal(new Set(L.items.map((i) => i.id)).size, 30, 'mã câu không trùng');
  const per = {};
  L.items.forEach((it) => { per[it.srcNo] = (per[it.srcNo] || 0) + 1; });
  const counts = Object.values(per);
  assert.equal(counts.length, 4);
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, 'các bài có số câu gần bằng nhau');
  assert.ok(L.items.every((it) => ['Biết', 'Hiểu', 'Vận dụng'].includes(it.level)));
  assert.ok(new Set(L.items.map((i) => i.level)).size >= 2);
  assert.ok(L.items.every((it) => it.srcId && it.srcLessonId && it.id === `r${sources.findIndex((s) => s.relPath === it.srcLessonId)}-${it.srcId}`));
  // Mỗi lượt 10 câu đều có câu của nhiều bài.
  const rounds = X.reviewRounds(L.items.length);
  assert.deepEqual(rounds.map((r) => r.length), [10, 10, 10]);
  rounds.forEach((r) => assert.ok(new Set(r.map((i) => L.items[i].srcNo)).size >= 3));
  const bd = X.breakdown(L, (it) => it.srcNo !== 'Bài 7');
  assert.equal(bd.length, 4);
  assert.equal(bd.find((x) => x.no === 'Bài 7').pct, 0);
  assert.equal(bd.find((x) => x.no === 'Bài 6').pct, 100);
});

test('Làm đề khác ưu tiên câu chưa gặp; đề đang làm dựng lại đúng từ mã câu', () => {
  const c2 = X.findChapter(manifest, 'toan8', 'chuong-2');
  const sources = c2.lessons.map((l) => ({ relPath: l.relPath, title: l.title, lesson: load(l.relPath.replace('toan8/', '')) }));
  const pool = X.reviewPoolSize(sources);
  assert.ok(pool >= 40);
  const first = X.buildReview(c2, sources, { rand: seeded(3) });
  const k1 = X.reviewKeys(first.items);
  const again = X.buildReview(c2, sources, { keys: k1, set: 1 });
  assert.deepEqual(X.reviewKeys(again.items), k1, 'làm tiếp đúng đề cũ');
  assert.deepEqual(again.items.map((i) => i.stem), first.items.map((i) => i.stem));
  const second = X.buildReview(c2, sources, { avoid: new Set(k1), rand: seeded(9), set: 2 });
  const overlap = X.reviewKeys(second.items).filter((k) => k1.includes(k)).length;
  assert.equal(overlap, Math.max(0, second.items.length - (pool - k1.length)), 'chỉ dùng lại câu cũ khi hết câu mới');
  assert.equal(second.set, 2);
  assert.equal(X.reviewFromKeys(sources, ['toan8/khong-co.json#x']), null);
  assert.deepEqual(X.reviewRounds(12), [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]);
  assert.deepEqual(X.reviewRounds(20).map((r) => r.length), [10, 10]);
});

test('Bài nâng cao tách theo mức và giữ thứ tự dạng bài', () => {
  const L = load('nang-cao/chuong-9.json');
  assert.ok(X.hasTiers(L));
  assert.deepEqual(X.tierCounts(L), [8, 8, 8]);
  const t2 = X.tierLesson(L, 2);
  assert.equal(t2.items.length, 8);
  assert.deepEqual(t2.groups.map((g) => g.id), ['g2', 'g3']);
  assert.equal(X.groupNo(L.groups, 'g3'), 3);
  // Câu đã xáo: sắp lại theo dạng bài, giữ thứ tự bên trong mỗi dạng.
  const order = X.orderByGroup(t2, [5, 0, 2, 7, 1, 6, 4, 3]);
  assert.deepEqual(order.map((q) => t2.items[q].group), ['g2', 'g2', 'g2', 'g2', 'g3', 'g3', 'g3', 'g3']);
  assert.deepEqual(order, [0, 2, 1, 3, 5, 7, 6, 4]);
  assert.equal(X.tierNames(8)[2], 'Học sinh giỏi');
  assert.equal(X.tierNames(11)[2], 'Ôn thi THPT và đánh giá năng lực');
});

test('câu sắp xếp bước chứng minh: xáo khác thứ tự đúng, chấm đúng sai, chỉ dòng sai đầu tiên', () => {
  for (let s = 1; s < 30; s++) {
    const p = X.shuffleOrder(4, seeded(s));
    assert.notDeepEqual(p, [0, 1, 2, 3]);
    assert.deepEqual(p.slice().sort(), [0, 1, 2, 3]);
  }
  assert.ok(X.orderCorrect('0,1,2,3', 4));
  assert.ok(!X.orderCorrect('0,2,1,3', 4));
  assert.ok(!X.orderCorrect(null, 4));
  assert.equal(X.firstWrong('0,2,1,3'), 1);
  assert.equal(X.firstWrong('0,1,2,3'), -1);
});

test('Gia sư AI chỉ hiện từ lớp 7, câu lệnh mẫu nêu đúng chương và chỗ còn sai', () => {
  assert.equal(X.aiAllowed(6), false);
  assert.equal(X.aiAllowed(7), true);
  assert.equal(X.aiCard({ grade: 6, h: () => { throw new Error('không được dựng'); } }), null);
  const p = X.aiPrompt({ grade: 8, subjectLabel: 'Toán', chapter: 'Chương IX. Tam giác đồng dạng', weak: 'Bài 36', where: 'nang-cao', proof: true });
  assert.match(p, /^Em học lớp 8 môn Toán, đang làm Bài nâng cao Chương IX Tam giác đồng dạng, còn sai ở phần Bài 36\./);
  assert.match(p, /Đừng đưa đáp án ngay/);
  assert.match(p, /hai tam giác nào có góc bằng nhau/);
});

test('câu sai trong Ôn tập chương vào Sổ câu sai đúng bài gốc; câu sắp xếp không vào sổ', () => {
  const data = P.load(mem());
  const wrong = [
    { id: 'r1-b7-03', srcId: 'b7-03', srcLessonId: 'toan8/tap1/chuong-2/bai-7.json', srcLesson: 'Bài 7. Lập phương của một tổng', type: 'fill', stem: 'x', answer: '1' },
    { id: 'n9-g2-1', type: 'order', stem: 'y', lines: ['a', 'b', 'c'] },
  ];
  P.recordAttempt(data, { subject: 'toan', grade: 8, lessonId: 'toan8/@on-chuong/chuong-2', lesson: 'Ôn tập chương', correct: 13, total: 15 }, wrong, [], 1000);
  assert.equal(data.notebook.length, 1);
  const n = data.notebook[0];
  assert.equal(n.key, 'toan8/tap1/chuong-2/bai-7.json#b7-03');
  assert.equal(n.lessonId, 'toan8/tap1/chuong-2/bai-7.json');
  assert.equal(n.item.id, 'b7-03');
  // Làm đúng câu đó trong bài gốc thì nâng hộp đúng mục trong sổ.
  P.recordAttempt(data, { subject: 'toan', grade: 8, lessonId: 'toan8/tap1/chuong-2/bai-7.json', lesson: 'Bài 7', correct: 1, total: 1 }, [], [{ id: 'b7-03', type: 'fill' }], 2000);
  assert.equal(data.notebook[0].box, 1);
});

test('huy hiệu Cao thủ chương đếm số chương đã đạt đủ các mức nâng cao', () => {
  const data = P.load(mem());
  P.noteFeat(data, 'masters', 'toan8/nang-cao/chuong-9.json');
  P.noteFeat(data, 'masters', 'toan8/nang-cao/chuong-9.json');
  assert.equal(Object.keys(P.cleanFeats(data.feats).masters).length, 1);
  const r = B.update(data, { now: new Date(2026, 11, 15, 10).getTime() });
  assert.ok(r.earned.some((x) => x.id === 'cao-thu' && x.tier === 0));
  const d = B.describe(r.state.items.find((x) => x.id === 'cao-thu'));
  assert.equal(d.name, 'Cao thủ chương');
});
