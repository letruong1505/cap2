#!/usr/bin/env python3
"""Giáo trình khóa "Ranh giới số" (học sinh THPT và tân sinh viên), tự học trên phần mềm, có hình minh họa SVG vẽ sẵn (tools/rgs_figs.py).
Giọng văn ngang hàng, xưng "bạn"; hình theo phong cách đồ họa thông tin, không dùng nhân vật hoạt hình.
Ghi renderer/ranh-gioi-so-content.js (window.RANH_GIOI_SO). Chạy: python3 tools/build-ranh-gioi-so.py"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from rgs_figs import F  # noqa: E402


# ---------- Khối nội dung ----------
def tsum(text, items):
    return '<div class="tsum"><div class="tsum-l">Học xong bài này, bạn sẽ</div><p>' + text + '</p><ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul></div>'


def card(n, title, inner, extra=''):
    return f'<section class="tcard{extra}"><h4><span class="tn">{n}</span>{title}</h4>{inner}</section>'


def ul(items):
    return '<ul class="tl">' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'


def ol(items):
    return '<ol class="tl">' + ''.join(f'<li>{i}</li>' for i in items) + '</ol>'


def case(text, label='Chuyện thường gặp'):
    return f'<div class="card hmds-story"><div class="lbl">{label}</div><p>{text}</p></div>'


def law(items):
    return '<div class="card warn"><div class="lbl">Ranh giới pháp lý</div>' + ul(items) + '<p class="hmds-note">Quy định có thể được sửa đổi; khi cần, hãy đối chiếu văn bản gốc hoặc hỏi luật sư, cơ quan chức năng.</p></div>'


def practice(items, extra=''):
    return card('✎', 'Thực hành ngay trên máy của bạn', ol(items) + extra)


def quiz(items, title='Tình huống: Bạn sẽ làm gì?'):
    inner = '<p>Tự trả lời trước, rồi mới bấm xem gợi ý.</p>'
    for i, (q, a) in enumerate(items, 1):
        inner += f'<div class="hmds-q"><p><b>Tình huống {i}.</b> {q}</p><details><summary>Xem gợi ý</summary><p>{a}</p></details></div>'
    return f'<section class="tcard tprac"><h4><span class="tn">★</span>{title}</h4>{inner}</section>'


def mine(example):
    return (f'<div class="card goal hmds-chant"><div class="lbl">Ranh giới của bạn</div><p>{example}</p></div>'
            '<p class="hmds-note">Đây là một ví dụ. Hãy viết một câu của riêng bạn vào sổ tay; ở bài Tổng kết, bạn gom 12 câu thành Bản đồ ranh giới.</p>')


L = {}

L['tongquan'] = {
    'title': 'Mở đầu · Bạn đã là người lớn trên mạng',
    'sub': 'Từ đủ 16 tuổi, điều gì thay đổi? Vì sao từ đây bạn phải tự vạch ranh giới?',
    'html': tsum('Bạn biết khóa học giúp gì, hiểu mốc trách nhiệm pháp lý theo tuổi và vẽ bản đồ ranh giới lần 1.', [
        'Biết 4 phần của khóa và cách học.', 'Hiểu từ đủ 16 tuổi, rồi đủ 18 tuổi, trách nhiệm của bạn thay đổi thế nào.', 'Tự chấm điểm “bản đồ ranh giới” của mình lần đầu.'])
    + card(1, 'Không còn ai đứng giữa bạn và thế giới số',
           '<p>Vài năm tới, bạn sẽ lần đầu tự quản lý tiền, tự mở tài khoản ngân hàng, đi học xa nhà, tìm việc làm thêm, ký hợp đồng thuê trọ. Bố mẹ và thầy cô không còn đọc tin nhắn hay duyệt từng quyết định của bạn nữa.</p>'
           '<p>Khóa học này không dạy “đừng làm thế này, đừng làm thế kia”. Mỗi bài đưa ra <b>dữ kiện thật, cơ chế thật và hậu quả thật</b>, rồi để bạn tự quyết. Cuối mỗi bài, bạn tự viết một câu ranh giới cho mình.</p>')
    + F['tuoi']
    + card(2, 'Bốn ranh giới của khóa học',
           ul(['<b>Sự thật:</b> Bộ não dễ bị lừa thế nào, tin giả được làm ra sao, và ranh giới giữa bày tỏ ý kiến với vi phạm pháp luật.',
               '<b>Bản thân:</b> Dữ liệu cá nhân, các mối quan hệ trên mạng và sức khỏe của chính bạn.',
               '<b>Đồng tiền:</b> Việc làm thêm, tài khoản ngân hàng, vay tín chấp, thẻ tín dụng và các kiểu “tiền nhanh”.',
               '<b>Lập thân:</b> Dùng AI ở trường đại học mà không gian lận, và hồ sơ số để xin học bổng, xin việc.']))
    + F['ban-do']
    + card(3, 'Cách học mỗi bài',
           ol(['Đọc một chuyện thường gặp với học sinh, sinh viên Việt Nam.', 'Hiểu cơ chế: Vì sao chuyện đó xảy ra, kẻ xấu hay nền tảng đã dùng chiêu gì.',
               'Đọc phần “Ranh giới pháp lý”: Điều luật liên quan, viết ngắn gọn.', 'Thực hành ngay trên điện thoại, tài khoản của bạn.',
               'Tự trả lời các tình huống trước khi xem gợi ý.', 'Viết một câu “Ranh giới của bạn”.']))
    + practice(['Lấy một tờ giấy, kẻ 12 ô theo hình bản đồ ở trên.',
                'Chấm mỗi ô từ 1 đến 5: 1 là “mình chưa nghĩ tới bao giờ”, 5 là “mình đã có nguyên tắc rõ ràng”.',
                'Cất tờ giấy đi. Cuối khóa bạn chấm lại và so sánh.'])
    + '<div class="card warn"><div class="lbl">Khi cần giúp đỡ</div><p>Bị lừa, bị đe dọa, bị tống tiền: <b>Không phải lỗi của bạn</b>. Giữ lại bằng chứng, không chuyển tiền, báo cơ quan công an gần nhất (gọi <b>113</b> khi khẩn cấp). Bạn dưới 16 tuổi, hoặc biết một em nhỏ gặp chuyện: Gọi <b>111</b>, Tổng đài quốc gia bảo vệ trẻ em, miễn phí.</p></div>'
    + mine('“Trước mỗi quyết định quan trọng trên mạng, mình tự hỏi: Nếu chuyện này lên báo, mình có ngại không?”'),
}

L['bai1'] = {
    'title': 'Bài 1 · Bộ não dễ bị lừa',
    'sub': 'Vì sao người thông minh vẫn tin tin giả? Thiên kiến xác nhận, hiệu ứng đám đông, hiệu ứng mỏ neo',
    'html': tsum('Bạn hiểu ba “lỗi cài sẵn” của bộ não và tự bắt quả tang chúng trên chính mình.', [
        'Gọi tên được thiên kiến xác nhận, hiệu ứng đám đông, hiệu ứng mỏ neo.', 'Làm 6 thí nghiệm nhỏ trên bản thân.', 'Có một câu hỏi “phanh” trước khi tin hoặc chia sẻ.'])
    + case('Một bạn lớp 12 rất giỏi Toán chia sẻ bài “Trường X sẽ bỏ thi giữa kỳ từ tháng sau” vì bạn ấy đang mong điều đó. Bài viết không có nguồn, nhưng có 3.000 lượt chia sẻ. Hai ngày sau, nhà trường thông báo đó là tin sai. Bạn ấy không ngốc: Bộ não của bạn ấy chỉ làm đúng việc nó vẫn làm.')
    + card(1, 'Cơ chế: Bộ não thích đường tắt',
           ul(['Não phải xử lý hàng nghìn thông tin mỗi ngày, nên nó dùng <b>đường tắt</b>. Đường tắt giúp ta nhanh, nhưng cũng là chỗ kẻ xấu khai thác.',
               '<b>Thiên kiến xác nhận:</b> Ta dễ tin điều khớp với điều mình đã tin hoặc đang mong, và lướt qua bằng chứng ngược lại.',
               '<b>Hiệu ứng đám đông:</b> Thấy nhiều người tin, nhiều lượt thích, nhiều bình luận, ta nghĩ “chắc là thật”. Lượt thích có thể mua được; tài khoản ảo có thể tạo hàng loạt.',
               '<b>Hiệu ứng mỏ neo:</b> Con số đầu tiên ta thấy kéo theo mọi phán đoán sau. Giá “gốc” 2 triệu gạch đi còn 990.000đ làm ta thấy rẻ, dù món đồ chỉ đáng 300.000đ.',
               'Người thông minh không miễn nhiễm: Họ còn giỏi tìm lý lẽ để bảo vệ điều mình đã tin.']))
    + F['thien-kien']
    + card(2, '6 thí nghiệm “bắt quả tang” chính mình',
           ol(['<b>Lịch sử chia sẻ:</b> Mở trang cá nhân, xem 10 bài gần nhất bạn chia sẻ. Bao nhiêu bài bạn đã kiểm tra nguồn trước khi bấm?',
               '<b>Tìm phe ngược:</b> Chọn một điều bạn tin chắc. Tìm 3 bài viết nghiêm túc nói ngược lại. Bạn thấy khó chịu ở đâu?',
               '<b>Đếm cảm xúc:</b> Lướt mạng 10 phút, đếm bao nhiêu bài làm bạn giận hoặc sợ. Bài nào cũng muốn bạn bấm chia sẻ?',
               '<b>Thử mỏ neo:</b> Hỏi hai người bạn đoán giá một chiếc áo. Với người thứ nhất, nói trước “áo hiệu này thường 1 triệu”. Hai câu trả lời khác nhau bao nhiêu?',
               '<b>Lượt thích:</b> Tìm một bài 50.000 lượt thích. Bấm vào xem ai thích: Có bao nhiêu tài khoản không ảnh, tên lạ?',
               '<b>Ghi dự đoán:</b> Ghi lại một dự đoán của bạn về tuần tới. Cuối tuần xem lại: Bạn có “nhớ lại” theo hướng mình đúng không?']))
    + card(3, 'Câu hỏi phanh',
           '<p>Mỗi khi một thông tin làm bạn <b>rất muốn tin</b> hoặc <b>rất tức giận</b>, đó là lúc bộ não đang đi đường tắt. Tự hỏi: “Nếu tin này nói điều ngược lại, mình có đòi xem bằng chứng không?” Nếu có, hãy đòi bằng chứng ngay bây giờ.</p>')
    + law(['Tin nhầm là chuyện của bộ não; <b>chia sẻ</b> tin sai lại là hành vi có hậu quả pháp lý. Mức xử phạt theo Nghị định 174/2026/NĐ-CP được nói ở Bài 3.',
           'Luật Bảo vệ quyền lợi người tiêu dùng cấm cung cấp thông tin gian dối, gây nhầm lẫn cho người mua, ví dụ “giá gốc” ảo để giá khuyến mãi trông rẻ. Bạn có thể phản ánh với sàn thương mại điện tử hoặc cơ quan quản lý.'])
    + quiz([('Một bài viết chê trường đại học mà bạn không thích. Bạn muốn chia sẻ ngay.', 'Đó là thiên kiến xác nhận. Kiểm tra nguồn như với một bài khen trường đó.'),
            ('Một sản phẩm có 12.000 đánh giá 5 sao trên trang bán hàng.', 'Đánh giá có thể là ảo. Đọc các đánh giá 1–3 sao và đánh giá có ảnh thật; xem tài khoản đánh giá có lịch sử mua hàng không.'),
            ('Khóa học online “giá gốc 5.000.000đ, hôm nay 499.000đ, chỉ còn 2 suất”.', 'Mỏ neo cộng với sợ bỏ lỡ. Tự hỏi: Mình có cần khóa này không, nếu giá ban đầu chỉ ghi 499.000đ?'),
            ('Cả nhóm lớp đều nói một bạn “chắc chắn đã gian lận”, nhưng không ai có bằng chứng.', 'Hiệu ứng đám đông. Đông người nói không thay cho bằng chứng; đừng góp thêm một tiếng nói.')])
    + mine('“Tin càng khớp ý mình, mình càng kiểm tra kỹ.”'),
}

L['bai2'] = {
    'title': 'Bài 2 · Giải phẫu một tin giả',
    'sub': 'Cắt ghép ngữ cảnh, video giả bằng AI, tài khoản ảo, chiến dịch dẫn dắt dư luận hoạt động ra sao',
    'html': tsum('Bạn nhìn ra các kỹ thuật làm tin giả và kiểm chứng được một tin trong vài phút.', [
        'Nhận ra 4 kỹ thuật thường gặp.', 'Biết tìm ảnh ngược và tìm nguồn gốc một tin.', 'Dùng bảng kiểm chứng 5 bước.'])
    + case('Một video lan truyền cảnh đường ngập nặng, kèm dòng chữ “Sáng nay ở quận Y, mọi người tránh đi”. Hàng nghìn người chia sẻ. Một bạn sinh viên tìm ảnh ngược và thấy video đã được đăng 3 năm trước, ở một thành phố khác. Hình ảnh là thật; chỉ có câu chuyện là giả.')
    + F['giai-phau']
    + card(1, 'Cơ chế: Tin giả không cần bịa từ đầu',
           ul(['<b>Cắt ghép ngữ cảnh:</b> Dùng ảnh, video thật nhưng gắn vào thời gian, địa điểm, sự việc khác. Đây là kiểu phổ biến nhất vì khó bị bóc ngay.',
               '<b>Giả bằng AI:</b> Ảnh, video, giọng nói của người nổi tiếng hoặc người quen được tạo bằng AI. Dấu hiệu: Khẩu hình lệch tiếng, tay và chữ trong ảnh méo, ánh sáng không tự nhiên. Nhưng AI ngày càng giỏi, nên đừng chỉ trông vào mắt; hãy kiểm tra nguồn.',
               '<b>Tài khoản ảo và “chiến dịch”:</b> Hàng trăm tài khoản cùng đăng, cùng bình luận một nội dung để tạo cảm giác “ai cũng nói thế”. Thường là tài khoản mới lập, ít bạn bè, ảnh đại diện lấy trên mạng.',
               '<b>Tiêu đề kích động:</b> “SỐC”, “KHẨN”, “chia sẻ ngay trước khi bị xóa”. Mục tiêu là làm bạn hết bình tĩnh để bỏ qua bước kiểm tra.',
               'Người làm tin giả kiếm được gì? Lượt xem để bán quảng cáo, kéo người vào trang lừa đảo, bán hàng, hoặc dẫn dắt dư luận theo ý họ.']))
    + F['kiem-chung']
    + card(2, 'Công cụ kiểm chứng',
           ul(['<b>Tìm ảnh ngược:</b> Tải ảnh (hoặc chụp màn hình một khung hình video) lên Google Hình ảnh hoặc Google Lens. Xem ảnh đã xuất hiện lần đầu khi nào, ở đâu.',
               '<b>Tìm cụm từ chính:</b> Gõ nội dung chính kèm tên một tờ báo chính thống, hoặc tìm trên trang của cơ quan nhà nước liên quan.',
               '<b>Xem trang đăng:</b> Lập từ bao giờ? Đã đổi tên mấy lần? Có địa chỉ, số điện thoại, người chịu trách nhiệm không?',
               '<b>Với video người nổi tiếng kêu gọi đầu tư, nhận quà:</b> Mặc định là giả cho đến khi thấy trên trang chính thức của chính người đó.']))
    + law(['Tạo tài khoản giả mạo, dùng tên, ảnh của tổ chức hay người khác trên mạng có thể bị xử phạt hành chính theo Nghị định 174/2026/NĐ-CP.',
           'Dùng ảnh, video, giọng nói giả để chiếm đoạt tiền là tội lừa đảo chiếm đoạt tài sản (Bộ luật Hình sự, Điều 174), dù công cụ là AI.',
           'Người chia sẻ tin giả cũng có thể bị xử lý, không chỉ người làm ra nó (xem Bài 3).'])
    + practice(['Chọn 3 tin đang lan truyền trong nhóm lớp hoặc trên bảng tin của bạn.', 'Áp dụng bảng kiểm chứng 5 bước cho từng tin. Ghi lại: Tin gốc đầu tiên ở đâu, ai đăng, ngày nào?',
                'Xếp mỗi tin vào một trong ba loại: Đúng, Sai, Chưa đủ căn cứ.', 'Nếu có tin sai, hãy nhắn riêng cho người đã chia sẻ, kèm đường dẫn nguồn đúng, bằng giọng lịch sự.'])
    + quiz([('Ảnh “văn bản” có dấu đỏ thông báo nghỉ học 2 tuần.', 'Kiểm tra trang chính thức của trường hoặc sở giáo dục. Dấu đỏ trong ảnh làm giả rất dễ.'),
            ('Video một ca sĩ nổi tiếng mời đầu tư “lãi 30% mỗi tháng”.', 'Gần như chắc chắn là video giả bằng AI để lừa đảo. Không bấm đường dẫn; báo cáo video.'),
            ('Bạn thân gửi ghi âm giọng mẹ bạn ấy nhờ chuyển tiền gấp.', 'Giọng nói có thể bị làm giả. Gọi lại đúng số quen thuộc, hoặc hỏi một câu chỉ người thật mới biết.'),
            ('Tin đúng nhưng đã cũ 5 năm, được đăng lại như mới.', 'Vẫn là tin gây hiểu sai. Không chia sẻ, hoặc chia sẻ kèm ghi rõ thời điểm.')])
    + mine('“Chưa tìm được nguồn gốc thì mình chưa chia sẻ, dù tin có hay đến đâu.”'),
}

L['bai3'] = {
    'title': 'Bài 3 · Trước khi bấm Chia sẻ',
    'sub': 'Ranh giới giữa bày tỏ ý kiến và xúc phạm, vu khống, lan truyền tin sai. Người chia sẻ chịu trách nhiệm gì?',
    'html': tsum('Bạn phân biệt được bình luận nào được nói, nên nói khác, hay đã vi phạm pháp luật.', [
        'Biết ba mức xanh, vàng, đỏ của một bình luận.', 'Biết hậu quả pháp lý của việc chia sẻ tin sai và xúc phạm người khác.', 'Có cách nói “không đồng ý” mà không vượt ranh giới.'])
    + case('Một nhóm sinh viên đăng ảnh một bạn cùng lớp kèm lời đồn “ăn cắp tiền quỹ lớp”. Bài viết bị chia sẻ khắp các nhóm của trường. Sau đó nhà trường xác minh lời đồn là sai. Không chỉ người viết đầu tiên, cả những người chia sẻ kèm bình luận xúc phạm cũng bị mời lên làm việc.')
    + F['den-chia-se']
    + card(1, 'Cơ chế: Vì sao trên mạng người ta dễ nói quá lời',
           ul(['Không nhìn thấy mặt người bị nói, ta mất đi “phanh” tự nhiên khi thấy người khác buồn hay tổn thương.',
               'Đám đông cùng hùa làm mỗi người thấy trách nhiệm của mình nhỏ đi. Nhưng trước pháp luật, mỗi người tự chịu trách nhiệm cho bài đăng, bình luận của mình.',
               'Bấm chia sẻ là <b>bạn đưa thông tin đến thêm nhiều người</b>, không phải chỉ “đọc lại”.',
               'Phê bình ý kiến, sản phẩm, quyết định công khai là quyền của bạn. Xúc phạm con người, bịa chuyện về họ, đăng đời tư của họ thì không.']))
    + law(['<b>Nghị định 174/2026/NĐ-CP</b> (có hiệu lực từ 1/7/2026, thay phần lớn Nghị định 15/2020): Cung cấp, chia sẻ thông tin giả mạo, sai sự thật, xúc phạm danh dự, nhân phẩm người khác trên mạng xã hội có thể bị phạt tiền hàng chục triệu đồng; mức phạt cao hơn khi gây hoang mang hoặc thiệt hại. Kèm theo là buộc gỡ bỏ thông tin, có thể bị khóa tài khoản.',
           '<b>Bộ luật Hình sự, Điều 155 (Làm nhục người khác) và Điều 156 (Vu khống):</b> Dùng mạng máy tính, mạng viễn thông để thực hiện là tình tiết tăng nặng.',
           '<b>Bộ luật Hình sự, Điều 288:</b> Đưa hoặc sử dụng trái phép thông tin trên mạng máy tính, mạng viễn thông có thể bị xử lý hình sự khi gây hậu quả theo luật định.',
           'Người bị xúc phạm, vu khống còn có quyền yêu cầu bồi thường thiệt hại theo Bộ luật Dân sự.'])
    + card(2, 'Nói “không đồng ý” mà không vượt ranh giới',
           ul(['Nói về <b>việc làm, ý kiến</b>, không nói về con người: “Mình nghĩ quyết định này chưa ổn vì…” thay vì “Người này ngu”.',
               'Đưa lý do hoặc nguồn. Không đoán mò rồi viết như khẳng định.', 'Không đăng ảnh, tên, trường, nhà của người khác khi họ chưa đồng ý.',
               'Lỡ chia sẻ tin sai: Gỡ bài, đăng đính chính, xin lỗi người bị ảnh hưởng. Sửa sai sớm giảm hậu quả cho cả bạn và họ.']))
    + practice(['Mở một bài đang gây tranh cãi trên bảng tin. Chọn 10 bình luận.', 'Xếp mỗi bình luận vào: Được nói, Nên nói khác, Vi phạm.',
                'Với mỗi bình luận ở mức vàng, viết lại thành một câu ở mức xanh mà vẫn giữ ý chính.', 'Xem lại 20 bình luận gần nhất của chính bạn. Có câu nào bạn muốn sửa hoặc xóa không?'])
    + quiz([('Bạn không thích một thầy giáo và muốn đăng bài kể “thầy nhận tiền học sinh” dù chỉ nghe đồn.', 'Không đăng. Bịa hoặc lan truyền chuyện chưa có căn cứ về người khác có thể là vu khống. Nếu có bằng chứng, báo nhà trường hoặc cơ quan chức năng.'),
            ('Nhóm chat lớp gửi ảnh chế một bạn, ai cũng thả “haha”.', 'Không thả cảm xúc, không chia sẻ tiếp. Nhắn riêng hỏi thăm bạn bị chế; nếu nặng, báo cố vấn học tập.'),
            ('Bạn lỡ chia sẻ một tin sai về dịch bệnh.', 'Gỡ ngay, đăng đính chính kèm nguồn đúng. Thông tin sai về dịch bệnh, thiên tai có thể gây hoang mang và bị xử phạt.'),
            ('Một quán ăn phục vụ tệ, bạn muốn đánh giá 1 sao.', 'Được: Kể đúng trải nghiệm của bạn (món ăn, thời gian chờ, giá). Tránh chửi bới, tránh đăng ảnh nhân viên kèm lời xúc phạm.')])
    + mine('“Mình chỉ viết trên mạng những câu mình dám nói thẳng trước mặt người đó.”'),
}

L['bai4'] = {
    'title': 'Bài 4 · Riêng tư và công khai',
    'sub': 'Dữ liệu của bạn nằm ở đâu? Ai được xem? Bạn có quyền gì với dữ liệu của mình?',
    'html': tsum('Bạn biết dữ liệu của mình nằm ở đâu, khóa các cửa quan trọng nhất và biết quyền của mình theo luật.', [
        'Lập được bản đồ dữ liệu của bản thân.', 'Bật xác thực hai lớp cho tài khoản chính.', 'Biết các quyền theo Luật Bảo vệ dữ liệu cá nhân.'])
    + case('Một tân sinh viên đăng ảnh “check-in” phòng trọ mới, thấy rõ số nhà, kèm ảnh thẻ sinh viên. Vài ngày sau, bạn ấy nhận cuộc gọi tự xưng “phòng đào tạo”, đọc đúng họ tên, mã sinh viên, yêu cầu đóng “phí nhập học bổ sung” vào một tài khoản lạ.')
    + F['du-lieu']
    + card(1, 'Cơ chế: Từng mảnh vô hại, ghép lại nguy hiểm',
           ul(['Kẻ lừa đảo hiếm khi “hack” bạn. Họ <b>ghép</b> những gì bạn tự đăng: Trường, lớp, ảnh thẻ, ngày sinh, tên bố mẹ, số điện thoại, địa chỉ trọ.',
               'Có đủ mảnh ghép, họ gọi điện đọc đúng thông tin của bạn để tạo lòng tin, rồi mới đòi tiền hoặc mã OTP.',
               'Ứng dụng miễn phí thường xin quyền đọc danh bạ, ảnh, micro, vị trí. Nhiều quyền không cần cho việc ứng dụng làm.',
               'Mật khẩu dùng chung cho nhiều trang: Một trang bị lộ, kẻ xấu thử mật khẩu đó với email, mạng xã hội, ví điện tử của bạn.']))
    + F['hai-lop']
    + law(['<b>Luật Bảo vệ dữ liệu cá nhân 2025</b> (có hiệu lực từ 1/1/2026): Bạn có quyền được biết dữ liệu của mình được dùng làm gì, đồng ý hoặc rút lại đồng ý, xem, sửa và yêu cầu xóa dữ liệu của mình.',
           'Mua bán dữ liệu cá nhân là hành vi bị cấm. Nếu thấy thông tin của mình bị rao bán hoặc bị dùng sai mục đích, bạn có thể yêu cầu tổ chức đó xóa và báo cơ quan chức năng.',
           'Đăng ảnh, thông tin đời tư của người khác khi họ chưa đồng ý có thể xâm phạm quyền về đời tư (Bộ luật Dân sự, Điều 38).'])
    + practice(['Liệt kê 5 ứng dụng bạn dùng nhiều nhất. Vào cài đặt điện thoại, xem mỗi ứng dụng đang có quyền gì (vị trí, danh bạ, ảnh, micro). Tắt quyền không cần thiết.',
                'Bật xác thực hai lớp cho: Email chính, mạng xã hội chính, ví điện tử, ứng dụng ngân hàng (nếu có).',
                'Đổi mật khẩu email chính thành một mật khẩu dài, không dùng ở đâu khác. Cân nhắc dùng trình quản lý mật khẩu.',
                'Xem lại ảnh đã đăng 1 năm qua: Ảnh nào lộ số nhà, biển số xe, thẻ sinh viên, vé máy bay? Ẩn hoặc xóa.',
                'Đặt chế độ ai được xem ngày sinh, số điện thoại, danh sách bạn bè thành “Chỉ mình tôi” hoặc “Bạn bè”.'])
    + quiz([('Một trang khảo sát hứa tặng thẻ cào 50.000đ nếu điền họ tên, ngày sinh, số căn cước và ảnh hai mặt căn cước.', 'Không điền. Ảnh căn cước hai mặt đủ để kẻ xấu mở tài khoản, vay tiền đứng tên bạn.'),
            ('Người gọi tự xưng nhân viên ngân hàng, đọc đúng tên bạn, xin mã OTP “để hủy giao dịch lạ”.', 'Ngân hàng không bao giờ xin mã OTP. Cúp máy, tự gọi tổng đài in sau thẻ hoặc trên ứng dụng chính thức.'),
            ('Bạn cùng phòng mượn điện thoại để đăng nhập Facebook của họ.', 'Được, nhưng nhắc bạn ấy đăng xuất và không bấm “lưu mật khẩu”. Ngược lại, bạn cũng đừng đăng nhập tài khoản của mình trên máy người khác.'),
            ('Bạn muốn yêu cầu một cửa hàng online xóa thông tin của mình sau khi không mua nữa.', 'Đó là quyền của bạn. Gửi yêu cầu qua kênh chăm sóc khách hàng, lưu lại tin nhắn làm bằng chứng.')])
    + mine('“Thứ gì đủ để người lạ tìm đến nhà mình hoặc giả làm mình, mình không đăng công khai.”'),
}

L['bai5'] = {
    'title': 'Bài 5 · Ranh giới trong các mối quan hệ',
    'sub': 'Quan tâm hay kiểm soát? Đòi mật khẩu, theo dõi vị trí, xin ảnh riêng tư, đe dọa tung ảnh',
    'html': tsum('Bạn phân biệt được quan tâm với kiểm soát và biết cách nói “không”, rời đi an toàn.', [
        'Dùng thang xanh, vàng, đỏ để nhìn một mối quan hệ.', 'Có câu nói “không” giữ được thể diện.', 'Biết làm gì khi bị đe dọa tung ảnh.'])
    + case('Một bạn nữ năm nhất được người yêu đòi mật khẩu Facebook “vì yêu thì không có gì phải giấu”. Dần dần bạn ấy phải gửi ảnh mỗi khi đi đâu, bị giận khi trả lời tin nhắn chậm. Khi bạn ấy muốn chia tay, người kia dọa đăng tin nhắn riêng tư lên mạng.')
    + F['thang-quan-he']
    + card(1, 'Cơ chế: Kiểm soát thường đội lốt quan tâm',
           ul(['Kiểm soát hiếm khi bắt đầu bằng điều tồi tệ. Nó bắt đầu bằng những câu nghe ngọt ngào: “Anh chỉ lo cho em”, “Bạn thân thì phải biết mật khẩu nhau”.',
               'Mỗi lần nhượng bộ một chút, ranh giới lùi thêm một chút. Đến khi nhận ra, bạn đã mất bạn bè, mất thời gian riêng, mất cả quyền với điện thoại của mình.',
               '<b>Đồng thuận</b> phải tự nguyện, rõ ràng và có thể rút lại bất cứ lúc nào. Im lặng, ngại từ chối, hay đã đồng ý lần trước đều không phải là đồng ý.',
               'Ảnh riêng tư đã gửi đi thì bạn không còn kiểm soát được: Có thể bị chụp lại, lưu lại, gửi tiếp, hoặc dùng để tống tiền.',
               'Kẻ tống tiền bằng ảnh thường đòi tiền nhiều lần. Trả tiền <b>không</b> làm họ dừng lại.']))
    + card(2, 'Nói “không” và rời đi an toàn',
           ul(['Câu ngắn, rõ, không cần giải thích dài: “Mình không chia sẻ mật khẩu, với ai cũng vậy.” “Mình không gửi ảnh như thế.”',
               'Nếu người kia giận, dọa bỏ đi, hoặc nói “không tin nhau à?”: Đó chính là dấu hiệu vàng chuyển đỏ.',
               'Chia tay: Đổi mật khẩu các tài khoản, tắt chia sẻ vị trí, đăng xuất khỏi mọi thiết bị lạ trong phần cài đặt bảo mật.',
               'Kể với một người tin cậy: Bạn thân, anh chị, bố mẹ, cố vấn học tập, phòng tư vấn tâm lý của trường.']))
    + law(['<b>Đe dọa tung ảnh để đòi tiền:</b> Có thể bị xử lý về tội cưỡng đoạt tài sản (Bộ luật Hình sự, Điều 170).',
           '<b>Đăng, gửi ảnh riêng tư của người khác khi chưa được đồng ý:</b> Xâm phạm quyền về đời tư; tùy mức độ có thể bị xử phạt hoặc xử lý hình sự (ví dụ tội làm nhục người khác).',
           '<b>Ảnh nhạy cảm của người dưới 18 tuổi:</b> Tạo ra, lưu giữ hay gửi đi đều có thể vi phạm pháp luật hình sự, kể cả khi chính người trong ảnh tự gửi.',
           'Tự ý cài định vị, đọc trộm tin nhắn của người khác là xâm phạm bí mật thư tín, đời tư.'])
    + card(3, 'Nếu bị đe dọa tung ảnh',
           ol(['<b>Không trả tiền, không gửi thêm ảnh.</b>', 'Chụp màn hình toàn bộ tin nhắn, tài khoản, số điện thoại, đường dẫn. Không xóa.',
               'Chặn và báo cáo tài khoản trên nền tảng; nhiều nền tảng có mục báo cáo riêng cho ảnh riêng tư bị phát tán.',
               'Báo cơ quan công an gần nhất. Bạn dưới 16 tuổi hoặc người bị hại dưới 16 tuổi: Gọi thêm 111.',
               'Nói với một người tin cậy. Chuyện này <b>không phải lỗi của bạn</b>.']))
    + practice(['Đặt mối quan hệ gần nhất của bạn (người yêu, bạn thân) lên thang xanh, vàng, đỏ. Có dấu hiệu nào ở mức vàng không?',
                'Mở cài đặt bảo mật của tài khoản chính: Xem danh sách thiết bị đang đăng nhập. Đăng xuất thiết bị lạ.',
                'Kiểm tra ứng dụng nào đang chia sẻ vị trí của bạn với người khác (bản đồ, mạng xã hội, ứng dụng gia đình).',
                'Viết sẵn 3 câu từ chối của riêng bạn vào sổ tay.'])
    + quiz([('Người yêu nói: “Nếu yêu thật thì cho anh xem điện thoại.”', 'Mức vàng. Tin tưởng không cần kiểm tra điện thoại. Nói rõ ranh giới; nếu bị ép tiếp, đó là kiểm soát.'),
            ('Bạn quen trên mạng 2 tuần xin ảnh “chỉ mình anh xem”.', 'Từ chối. Ảnh đã gửi thì không thu lại được. Người thật lòng sẽ tôn trọng lời từ chối.'),
            ('Người yêu cũ dọa đăng tin nhắn riêng nếu bạn không quay lại.', 'Mức đỏ. Lưu bằng chứng, chặn, kể với người tin cậy; nếu bị đe dọa tiếp, báo công an.'),
            ('Bạn thân bật chia sẻ vị trí 24/7 với bạn và muốn bạn làm giống vậy.', 'Không bắt buộc. Có thể thỏa thuận chia sẻ khi đi chơi xa, đi đêm, rồi tắt.')])
    + mine('“Người quan tâm mình sẽ tôn trọng khi mình nói không. Mình không giao mật khẩu và ảnh riêng tư cho bất kỳ ai.”'),
}

L['bai6'] = {
    'title': 'Bài 6 · Sức khỏe số',
    'sub': 'Giấc ngủ, so sánh, cuộn vô tận ảnh hưởng đến học tập và tâm trạng thế nào? Khi nào nên tìm hỗ trợ?',
    'html': tsum('Bạn hiểu màn hình tác động đến giấc ngủ, tâm trạng và thiết kế lại điện thoại cho mùa thi.', [
        'Biết mình cần ngủ bao nhiêu và vì sao điện thoại ban đêm hại học tập.', 'Theo dõi 7 ngày thói quen màn hình.', 'Biết khi nào nên tìm người hỗ trợ.'])
    + case('Mùa ôn thi, một bạn lớp 12 mỗi tối định “nghỉ 5 phút” lướt video, thường ngẩng lên đã quá 1 giờ sáng. Sáng hôm sau mệt, học không vào, tối lại lướt để “xả stress”. Sau ba tuần, bạn ấy thấy lo âu, dễ cáu và điểm thi thử giảm.')
    + card(1, 'Cơ chế: Ba cái bẫy với sức khỏe',
           ul(['<b>Giấc ngủ:</b> Tuổi 16–18 cần khoảng 8–10 tiếng mỗi đêm; từ 18 tuổi khoảng 7–9 tiếng. Ngủ 6 tiếng mỗi đêm là thiếu 10–14 tiếng mỗi tuần. Trí nhớ được “ghi” trong lúc ngủ, nên thức khuya ôn bài thường làm điểm thấp đi.',
               '<b>Cuộn vô tận:</b> Bảng tin không có điểm dừng, video tự chạy tiếp. Không có điểm dừng thì não không có lúc tự hỏi “đủ chưa”.',
               '<b>So sánh:</b> Bạn so “hậu trường” của mình (mệt, mụn, điểm kém) với “sân khấu” của người khác (ảnh đẹp nhất, tin vui nhất). Kết quả luôn là thấy mình kém hơn.',
               'Lướt để “xả stress” cho cảm giác dễ chịu ngắn, nhưng thường để lại mệt hơn. Vận động, nói chuyện với người thật, ngủ đủ giúp phục hồi thật.']))
    + F['dien-thoai']
    + card(2, 'Thiết kế lại điện thoại cho mùa thi',
           ul(['Tắt mọi thông báo không đến từ người thật (thích, đề xuất, khuyến mãi). Chấm đỏ là cái móc kéo bạn quay lại.',
               'Đưa ứng dụng tốn giờ nhất ra khỏi màn hình chính, hoặc đặt giới hạn thời gian.',
               'Bật chế độ màn hình xám vào buổi tối: Màu xám làm video và ảnh kém hấp dẫn hẳn.',
               'Hẹn giờ “Tập trung” hoặc “Ngủ” tự bật, ví dụ 21:30–6:00. Sạc điện thoại ngoài giường ngủ.',
               'Học theo khối 25–45 phút, điện thoại để phòng khác hoặc úp mặt xuống ngoài tầm tay.']))
    + practice(['Ghi 7 ngày: Giờ ngủ, giờ dậy, tổng thời gian màn hình (xem trong cài đặt “Thời gian sử dụng”), ứng dụng dùng nhiều nhất, tâm trạng cuối ngày từ 1 đến 5.',
                'Ngày thứ 8, nhìn lại: Ngày nào ngủ ít nhất? Ngày đó tâm trạng thế nào? Ứng dụng nào “ăn” giờ ngủ?',
                'Chọn 2 thay đổi trong phần “Thiết kế lại điện thoại” và làm ngay hôm nay.'])
    + '<div class="card warn"><div class="lbl">Khi nào nên tìm hỗ trợ</div><p>Nếu kéo dài hơn 2 tuần các dấu hiệu như: Buồn chán, mất hứng thú với mọi thứ, mất ngủ hoặc ngủ li bì, lo âu đến mức không học được, thấy mình vô giá trị, hoặc có ý nghĩ làm hại bản thân, hãy nói ngay với một người tin cậy và tìm đến phòng tư vấn tâm lý của trường, bác sĩ hoặc cơ sở y tế. Tìm giúp đỡ là việc làm của người mạnh mẽ, giống như đi khám khi bị gãy tay. Khi có nguy hiểm tức thì, gọi <b>115</b> (cấp cứu) hoặc <b>113</b>.</p></div>'
    + quiz([('Còn 2 tuần thi, bạn định thức đến 2 giờ sáng mỗi đêm để ôn.', 'Ngủ đủ mới nhớ được bài. Ôn tập trung ban ngày, đi ngủ sớm hơn; điện thoại ra khỏi phòng ngủ.'),
            ('Lướt ảnh bạn bè đi du lịch, bạn thấy cuộc sống mình nhàm chán.', 'Đó là so “hậu trường” với “sân khấu”. Nghỉ lướt vài ngày, bỏ theo dõi tài khoản làm bạn thấy tệ, làm một việc nhỏ bạn thích.'),
            ('Bạn thân gần đây nói “chẳng muốn làm gì nữa”, bỏ ăn, nghỉ học.', 'Hỏi thăm thật lòng, lắng nghe không phán xét, khuyến khích bạn ấy gặp chuyên gia; nếu có dấu hiệu nguy hiểm, báo ngay người lớn tin cậy.'),
            ('Bạn đặt giới hạn 1 giờ nhưng cứ bấm “Bỏ qua giới hạn”.', 'Thay đổi môi trường dễ hơn trông vào ý chí: Xóa ứng dụng khỏi màn hình chính, nhờ bạn cùng phòng giữ mật khẩu giới hạn.')])
    + mine('“Sau 23 giờ, điện thoại của mình nằm ngoài giường ngủ.”'),
}

L['bai7'] = {
    'title': 'Bài 7 · Việc làm thêm hay cái bẫy?',
    'sub': 'Việc nhẹ lương cao, cộng tác viên chốt đơn, đặt cọc nhận việc, việc lương cao ở nước ngoài',
    'html': tsum('Bạn nhận ra tin tuyển dụng lừa đảo và tìm việc làm thêm an toàn.', [
        'Hiểu kịch bản “việc nhẹ lương cao” từng bước.', 'Thuộc 7 dấu hiệu tuyển dụng lừa đảo.', 'Biết cách kiểm tra một nơi tuyển dụng.'])
    + case('Một tân sinh viên được mời vào nhóm “làm nhiệm vụ thả tim sản phẩm, nhận 30.000đ mỗi lượt”. Ba nhiệm vụ đầu được trả tiền thật. Đến “nhiệm vụ VIP” phải nạp 500.000đ, được hoàn 650.000đ. Lần thứ ba phải nạp 5 triệu, rồi hệ thống báo “sai thao tác, nạp thêm 10 triệu để rút”. Bạn ấy đã vay bạn bè để nạp trước khi nhóm biến mất.')
    + F['bay-viec-lam']
    + card(1, 'Cơ chế: Trả tiền thật để lấy lòng tin',
           ul(['Kẻ lừa đảo sẵn sàng trả bạn vài chục, vài trăm nghìn lúc đầu. Đó là “tiền mồi” để bạn tin và nạp số tiền lớn hơn.',
               'Trong nhóm có nhiều “thành viên” khoe đã rút được tiền. Phần lớn là tài khoản của chính kẻ lừa đảo.',
               'Khi bạn đã nạp nhiều, họ dùng tâm lý “tiếc tiền”: Nạp thêm một lần nữa mới rút được hết. Mỗi lần nạp thêm là mất thêm.',
               'Các biến thể khác: Cộng tác viên chốt đơn phải tự trả tiền hàng trước; đặt cọc “phí đồng phục, phí hồ sơ” để nhận việc; việc lương cao ở nước ngoài, bao vé máy bay, rồi bị giữ giấy tờ và ép làm việc phi pháp.']))
    + card(2, '7 dấu hiệu tuyển dụng lừa đảo',
           ol(['Lương cao bất thường so với công việc đơn giản, không cần kinh nghiệm.', 'Phải nộp tiền trước dưới bất kỳ tên gọi nào: Cọc, phí hồ sơ, phí kích hoạt, nạp để “mở khóa nhiệm vụ”.',
               'Chỉ liên hệ qua Telegram, Zalo cá nhân; không có địa chỉ, không phỏng vấn trực tiếp.', 'Giục làm ngay, “chỉ còn 3 suất hôm nay”.',
               'Xin ảnh căn cước, ảnh khuôn mặt, thông tin tài khoản ngân hàng ngay từ đầu.', 'Việc ở nước ngoài lương nghìn đô, bao hết chi phí, không cần ngoại ngữ.',
               'Yêu cầu mở tài khoản ngân hàng mới hoặc “cho mượn” tài khoản để nhận lương, nhận hàng (xem Bài 8).']))
    + law(['Chiếm đoạt tiền bằng thủ đoạn gian dối là tội lừa đảo chiếm đoạt tài sản (Bộ luật Hình sự, Điều 174). Người bị lừa là nạn nhân, hãy trình báo.',
           'Người lao động không phải nộp tiền đặt cọc hay giữ giấy tờ tùy thân cho người sử dụng lao động khi giao kết hợp đồng (Bộ luật Lao động, Điều 17).',
           'Đi làm việc ở nước ngoài hợp pháp phải qua doanh nghiệp được cấp phép đưa người lao động đi làm việc ở nước ngoài; có thể tra danh sách trên trang của Bộ quản lý lĩnh vực lao động.'])
    + practice(['Tìm 5 tin tuyển dụng làm thêm trên các nhóm sinh viên. Với mỗi tin, đếm bao nhiêu dấu hiệu trong 7 dấu hiệu.',
                'Chọn tin có vẻ ổn nhất. Kiểm tra: Tên công ty có trên trang đăng ký doanh nghiệp quốc gia không? Có địa chỉ thật, số điện thoại bàn, đánh giá từ người từng làm không?',
                'Viết sẵn tin nhắn hỏi lại nhà tuyển dụng: Công việc cụ thể, địa chỉ làm việc, cách trả lương, có hợp đồng không. Nơi đàng hoàng sẽ trả lời rõ.'])
    + quiz([('Nhóm “đánh giá khách sạn nhận tiền” vừa trả bạn 90.000đ thật cho 3 nhiệm vụ.', 'Đây đúng là bước 1 của cầu thang lừa đảo. Rời nhóm, không nạp bất cứ khoản nào.'),
            ('Quán cà phê tuyển phục vụ, yêu cầu cọc 500.000đ “phí đồng phục”.', 'Người lao động không phải đặt cọc. Hỏi lại; nếu họ vẫn đòi, bỏ qua.'),
            ('Một người quen giới thiệu việc ở nước ngoài lương 2.000 USD/tháng, bao vé, đi ngay tuần sau.', 'Dấu hiệu rất nguy hiểm. Kiểm tra doanh nghiệp có giấy phép đưa người đi làm việc ở nước ngoài, có hợp đồng rõ; bàn với gia đình trước.'),
            ('Bạn đã nạp 2 triệu và nhóm đòi nạp 5 triệu mới cho rút.', 'Dừng ngay, không nạp thêm. Lưu bằng chứng (tin nhắn, số tài khoản nhận tiền), báo ngân hàng và trình báo công an.')])
    + mine('“Việc làm nào đòi mình nộp tiền trước, mình không làm.”'),
}

L['bai8'] = {
    'title': 'Bài 8 · Tài khoản và danh tính không phải hàng hóa',
    'sub': 'Cho thuê, cho mượn, bán tài khoản ngân hàng, ảnh khuôn mặt, đứng tên hộ: vì sao là tiếp tay cho tội phạm?',
    'html': tsum('Bạn hiểu vì sao tài khoản ngân hàng của bạn có giá với kẻ lừa đảo và hậu quả khi cho thuê.', [
        'Vẽ được chuỗi tiền đi qua một tài khoản cho thuê.', 'Biết mức phạt và trách nhiệm hình sự liên quan.', 'Biết làm gì nếu đã lỡ giao tài khoản.'])
    + case('Báo chí đã đưa nhiều vụ công an xử lý học sinh, sinh viên bán hoặc cho thuê tài khoản ngân hàng. Ví dụ, Công an tỉnh Tuyên Quang đã xử phạt 9 trường hợp với tổng số tiền gần 800 triệu đồng. Kịch bản thường gặp: Một người lạ nhắn “mở giúp tài khoản ngân hàng, xác thực khuôn mặt, mình trả 500.000đ”, hoặc “cho thuê tài khoản không dùng tới, 1 triệu mỗi tháng”.', 'Chuyện có thật')
    + F['chuoi-tai-khoan']
    + card(1, 'Cơ chế: Vì sao kẻ lừa đảo cần tài khoản của bạn',
           ul(['Kẻ lừa đảo không dám nhận tiền vào tài khoản đứng tên chính mình. Chúng cần những tài khoản <b>đứng tên người khác</b> để nhận tiền của nạn nhân, rồi chuyển đi nhiều lớp trong vài phút.',
               'Tài khoản của học sinh, sinh viên được săn nhiều vì dễ dụ, ít bị nghi ngờ.',
               'Ngân hàng nay xác thực bằng khuôn mặt, nên kẻ xấu còn mua <b>ảnh, video khuôn mặt</b> của bạn để vượt qua bước xác thực.',
               'Khi công an truy vết dòng tiền, người đầu tiên bị gọi làm việc là <b>người đứng tên tài khoản</b>, tức là bạn.',
               '“Đứng tên hộ” công ty, sim điện thoại, xe máy, khoản vay cũng giống vậy: Bạn chịu trách nhiệm pháp lý cho thứ đứng tên mình.']))
    + law(['<b>Nghị định 340/2025/NĐ-CP, Điều 30</b> (có hiệu lực từ 9/2/2026): Thuê, cho thuê, mượn, cho mượn tài khoản thanh toán, mua, bán thông tin tài khoản thanh toán từ 1 đến dưới 10 tài khoản có thể bị phạt tiền 100–150 triệu đồng; từ 10 tài khoản trở lên phạt 150–200 triệu đồng, kèm buộc nộp lại số tiền thu lợi.',
           '<b>Bộ luật Hình sự, Điều 291:</b> Thu thập, tàng trữ, trao đổi, mua bán, công khai hóa trái phép thông tin về tài khoản ngân hàng có thể bị xử lý hình sự khi đủ yếu tố cấu thành.',
           'Biết tài khoản được dùng để nhận tiền lừa đảo mà vẫn cho thuê, người đứng tên có thể bị xem xét là <b>đồng phạm</b> của tội lừa đảo chiếm đoạt tài sản.',
           'Ngân hàng Nhà nước đã có văn bản cảnh báo (Văn bản 4932/NHNN-TT) về việc dụ học sinh, sinh viên mở tài khoản rồi giao lại kèm thu dữ liệu khuôn mặt.'])
    + card(2, 'Nếu bạn đã lỡ giao tài khoản',
           ol(['Gọi ngay tổng đài ngân hàng hoặc ra quầy, đề nghị khóa tài khoản, khóa ứng dụng, đổi thông tin đăng nhập.',
               'Không nhận thêm tiền từ người kia, không chuyển tiếp bất kỳ khoản nào đã vào tài khoản.',
               'Lưu lại tin nhắn, thông tin người thuê, số tiền đã nhận.', 'Chủ động trình báo công an. Chủ động khai báo sớm là điều có lợi cho bạn.']))
    + practice(['Mở ứng dụng ngân hàng: Xem lịch sử giao dịch 3 tháng gần nhất, có khoản nào lạ không?',
                'Kiểm tra số tài khoản, ví điện tử đang đứng tên bạn. Tài khoản nào không dùng nữa thì đến ngân hàng đóng hẳn.',
                'Kiểm tra số sim đang đứng tên bạn (cú pháp tra cứu do nhà mạng hướng dẫn). Sim lạ thì yêu cầu hủy.',
                'Bật thông báo biến động số dư cho mọi tài khoản.'])
    + quiz([('Một bạn trong nhóm “việc làm thêm” trả 800.000đ để bạn mở tài khoản mới và giao lại thẻ, mật khẩu.', 'Từ chối. Đây là mua bán tài khoản, có thể bị phạt 100–150 triệu đồng và liên quan tội phạm.'),
            ('Người lạ nhờ bạn “nhận giúp” 20 triệu vào tài khoản rồi chuyển tiếp, trả công 300.000đ.', 'Rất có thể là tiền lừa đảo. Không nhận; nếu tiền đã vào, báo ngân hàng, không chuyển tiếp.'),
            ('Anh họ nhờ bạn đứng tên một khoản vay trả góp điện thoại.', 'Người đứng tên là người chịu nợ và chịu nợ xấu nếu không trả. Chỉ đồng ý khi bạn sẵn sàng tự trả toàn bộ.'),
            ('Một ứng dụng lạ xin quay video khuôn mặt “để nhận quà”.', 'Không làm. Video khuôn mặt có thể dùng để mở tài khoản, vay tiền đứng tên bạn.')])
    + mine('“Tài khoản, khuôn mặt và tên của mình không cho thuê, không cho mượn, không bán.”'),
}

SCHED = [(1, '1.300.750', '952.852', '58%'), (9, '1.099.874', '1.153.728', '49%'), (27, '479.292', '1.774.310', '21%'), (36, '53.249', '2.200.353', '2%')]

L['bai9'] = {
    'title': 'Bài 9 · Tín dụng, tín chấp và những điều cần biết',
    'sub': 'Vay thế chấp, tín chấp, thẻ tín dụng, trả góp tính lãi và phí ra sao? Lịch sử tín dụng (CIC) theo bạn bao lâu?',
    'html': tsum('Bạn đọc được một hợp đồng vay, tự tính tổng tiền phải trả và biết giữ lịch sử tín dụng sạch.', [
        'Phân biệt vay thế chấp, tín chấp, thẻ tín dụng, mua trước trả sau.', 'Hiểu vì sao kỳ đầu trả chủ yếu là lãi và vì sao vay càng lâu trả càng nhiều.',
        'Bóc tách được bảo hiểm, phí thu hộ, phí phạt, phí tất toán.', 'Biết nợ xấu là gì và tự tra CIC.'])
    + case('Dưới đây là số liệu của một hợp đồng vay tiêu dùng thật của một công ty tài chính (đã ẩn tên người vay, số hợp đồng và tên bên cho vay). Người vay nhận 50.000.000đ, kỳ hạn 36 tháng, lãi 2,42%/tháng (hợp đồng ghi “tương đương 29%/năm”), mỗi tháng trả 2.264.000đ.', 'Một hợp đồng thật')
    + F['the-chap']
    + card(1, 'Ba kiểu vay bạn sẽ gặp sớm nhất',
           ul(['<b>Vay thế chấp:</b> Có tài sản bảo đảm (nhà, xe, sổ tiết kiệm). Lãi thường thấp hơn; không trả được thì bị xử lý tài sản.',
               '<b>Vay tín chấp:</b> Không cần tài sản, chỉ dựa vào giấy tờ và thu nhập. Lãi cao hơn nhiều; không trả được thì thành nợ xấu và bị đòi nợ.',
               '<b>Thẻ tín dụng, mua trước trả sau:</b> Tiêu trước, trả sau. Trả đủ đúng hạn thường được miễn lãi; chỉ trả tối thiểu hoặc trả thiếu thì lãi và phí rất cao. Dễ tiêu quá tay vì không thấy tiền rời khỏi ví.',
               'Trả góp “0%” khi mua điện thoại, xe máy: Đọc kỹ phí hồ sơ, bảo hiểm, và giá bán có cao hơn giá trả thẳng không.']))
    + F['pheu-chi-phi']
    + card(2, 'Bảo hiểm khoản vay được cộng thêm, không trừ đi',
           '<p>Hợp đồng ở trên có hai phần: Khoản vay tiêu dùng 50.000.000đ và khoản vay mua bảo hiểm 3.750.000đ (7,5%). Bạn chỉ nhận 50 triệu, nhưng nợ là <b>53.750.000đ</b>, và lãi được tính trên cả con số này suốt 36 kỳ.</p>'
           + ul(['Tổng phải trả: 36 kỳ × 2.264.000đ = <b>81.504.000đ</b>, tức trả thêm <b>31.504.000đ</b> so với số tiền thực nhận.',
                 'Tính trên 50 triệu thực nhận, chi phí thật khoảng <b>2,92%/tháng (khoảng 35%/năm)</b>, cao hơn con số 29% ghi trên hợp đồng.',
                 'Chưa tính: Phạt trả chậm (lãi quá hạn thường tới 150% lãi trong hạn), phí tất toán sớm, phí thu hộ mỗi lần thanh toán.',
                 'Hỏi rõ trước khi ký: Bảo hiểm có bắt buộc không? Có được hoàn phần chưa dùng khi trả sớm không?']))
    + F['pheu-goc-lai']
    + card(3, 'Vì sao kỳ đầu gần như toàn trả lãi',
           '<p>Khoản vay này trả góp đều: Mỗi kỳ trả cùng một số tiền. Lãi mỗi kỳ tính trên <b>dư nợ còn lại</b>. Đầu kỳ hạn dư nợ lớn nên lãi lớn, phần còn lại mới trừ vào gốc. Gốc giảm dần thì lãi giảm dần.</p>'
           + '<table class="hmds-tbl"><tr><th>Kỳ</th><th>Trả lãi</th><th>Trả gốc</th><th>Tỉ lệ lãi</th></tr>'
           + ''.join(f'<tr><td>{k}</td><td>{a}đ</td><td>{b}đ</td><td>{c}</td></tr>' for k, a, b, c in SCHED) + '</table>'
           + '<p>Phép tính lịch trả này cho dư nợ trước kỳ 27 là 19.805.454đ; ứng dụng của bên cho vay hiển thị 19.802.920đ. Hai con số chỉ lệch khoảng 2.500đ, nên lịch trả là đúng với hợp đồng.</p>'
           + '<p><b>Hệ quả:</b> Nếu năm đầu bạn muốn trả hết sớm, phần lớn tiền đã trả là lãi, nợ gốc vẫn còn gần như nguyên.</p>')
    + F['vay-lau']
    + card(4, 'Vay càng lâu, trả càng nhiều',
           '<p>Cùng khoản nợ 53,75 triệu và cùng lãi suất, kéo kỳ hạn từ 12 lên 48 kỳ thì mỗi kỳ nhẹ hơn khoảng 2,7 lần, nhưng tiền lãi và phí trả thêm tăng từ 9,0 triệu lên 38,3 triệu. Lời mời “trả góp nhẹ nhàng mỗi tháng” thường là kéo dài kỳ hạn. Phép tính giữ nguyên khoản bảo hiểm; thực tế phí bảo hiểm thường còn tăng theo kỳ hạn.</p>')
    + F['tat-toan']
    + card(5, 'Tất toán sớm: Đọc kỹ con số tổng',
           '<p>Trước kỳ 27, ứng dụng báo số tiền tất toán 21.188.000đ nhưng không ghi rõ gồm những gì. Tách ra: Dư nợ gốc 19.802.920đ, lãi kỳ này khoảng 472.100đ, <b>phí tất toán sớm 901.151đ</b> (đúng bằng 5% dư nợ còn lại sau kỳ này) và phí thu hộ 12.000đ. Trả tiếp 10 kỳ thì hết 22.640.000đ. Tất toán ngay rẻ hơn 1.452.000đ, nhưng phí tất toán đã lấy lại khoảng 900.000đ.</p>'
           + '<p>Những chỗ ứng dụng cho vay hay không ghi rõ:</p>'
           + ol(['Số tiền vay hiển thị khác nhau giữa các màn hình (chỗ ghi 50 triệu, chỗ ghi 53,75 triệu).', 'Lịch trả từng kỳ hiển thị số lãi, số gốc không khớp với hợp đồng.',
                 'Mục “Tổng tiền thanh toán các kỳ” để trống, người vay phải tự nhân.', 'Số tiền tất toán chỉ có con số tổng, không có bảng kê từng khoản.',
                 'Phí phạt, phí tất toán và quyền hoàn bảo hiểm nằm trong bản điều khoản đính kèm, không hiện trên màn hình trả nợ.']))
    + F['nhom-no']
    + card(6, 'Lịch sử tín dụng (CIC) và nợ xấu',
           ul(['Mọi khoản vay ở ngân hàng, công ty tài chính đều được báo về <b>Trung tâm Thông tin tín dụng Quốc gia (CIC)</b>. Lần sau bạn vay, nơi cho vay sẽ xem lịch sử này.',
               'Khoản vay được xếp vào 5 nhóm nợ; nhóm 3, 4, 5 là <b>nợ xấu</b>. Trễ hạn hơn 90 ngày là đã vào nhóm 3.',
               'Lịch sử nợ xấu có thể còn được cung cấp tới 5 năm sau khi trả hết. Một khoản trả góp điện thoại vài triệu bị bỏ quên có thể làm bạn khó vay mua xe, mua nhà nhiều năm sau.',
               'Tự tra lịch sử của mình trên ứng dụng CIC Credit Connect hoặc trang cic.gov.vn; mỗi năm thường được tra miễn phí ít nhất một lần.']))
    + law(['<b>Bộ luật Dân sự 2015, Điều 468:</b> Lãi suất vay giữa các bên do thỏa thuận nhưng không quá 20%/năm; phần vượt không có hiệu lực. Ngân hàng, công ty tài chính áp dụng quy định riêng của ngành ngân hàng, nên mức 29%/năm ở trên vẫn có thể hợp pháp. Vì vậy bạn phải tự tính tổng chi phí trước khi ký.',
           'Từ đủ 18 tuổi, bạn tự ký và tự chịu trách nhiệm cho hợp đồng vay. Đọc hết bản điều khoản đính kèm, không chỉ trang tóm tắt.',
           '<b>Thông tư 31/2024/TT-NHNN</b> quy định cách phân loại nợ; nợ nhóm 3–5 là nợ xấu.',
           'Bên đòi nợ không được đe dọa, làm nhục, gọi điện quấy rối người thân, đồng nghiệp của bạn; gặp trường hợp này, lưu bằng chứng và trình báo.'])
    + practice(['<b>Tự tính một khoản vay:</b> Vay tín chấp 10 triệu, cộng bảo hiểm 7% thành 10,7 triệu, lãi 2,42%/tháng, 12 kỳ trả góp đều. Mỗi kỳ trả khoảng 1.038.000đ; tổng 12 kỳ khoảng 12.457.000đ; trả thêm khoảng 2.457.000đ so với 10 triệu thực nhận. Thử lại với 24 kỳ bằng một ứng dụng tính khoản vay trực tuyến của ngân hàng.',
                '<b>Đọc một hợp đồng mẫu</b> (của bố mẹ, người quen, hoặc hợp đồng mẫu trên trang của ngân hàng): Gạch chân lãi suất, các khoản phí, mức phạt trả chậm, phí tất toán.',
                '<b>Ba câu hỏi trước khi ký</b>, đề nghị trả lời bằng văn bản: Tổng số tiền phải trả sau cả kỳ hạn là bao nhiêu? Bảo hiểm có bắt buộc, có được hoàn khi trả sớm không? Tất toán sớm mất phí bao nhiêu?',
                'Nếu bạn đã từ 18 tuổi và từng vay hoặc dùng thẻ tín dụng: Tra CIC của chính mình.'])
    + quiz([('Nhân viên tư vấn nói: “Mỗi tháng chỉ 2,2 triệu thôi em, nhẹ lắm.”', 'Hỏi tổng tiền phải trả sau cả kỳ hạn, không chỉ số tiền mỗi tháng. 2,2 triệu × 36 kỳ là hơn 80 triệu.'),
            ('Khi ký vay, bạn được nói “bảo hiểm là bắt buộc”.', 'Hỏi rõ bằng văn bản, đọc điều khoản. Nhớ rằng bảo hiểm được cộng vào nợ và bị tính lãi.'),
            ('Thẻ tín dụng báo “thanh toán tối thiểu 5%”.', 'Chỉ trả tối thiểu thì phần còn lại bị tính lãi rất cao. Cố gắng trả đủ toàn bộ dư nợ sao kê.'),
            ('Bạn quên một kỳ trả góp điện thoại 1,5 triệu đã 4 tháng.', 'Khoản này có thể đã là nợ xấu. Trả ngay cả gốc lẫn phạt, xin xác nhận đã tất toán, rồi tra lại CIC.'),
            ('Bạn có tiền thưởng và muốn tất toán sớm khoản vay đang ở kỳ 30/36.', 'Tính kỹ: Lãi còn lại đã rất ít, phí tất toán có thể ăn gần hết phần tiết kiệm. Hỏi số tiền tất toán chi tiết từng khoản.')])
    + mine('“Trước khi vay, mình tính tổng tiền phải trả sau cả kỳ hạn và chỉ ký khi biết rõ từng khoản phí.”'),
}

L['bai10'] = {
    'title': 'Bài 10 · Tiền nhanh',
    'sub': 'Cờ bạc trá hình, “đầu tư” tiền ảo, đa cấp, vay qua ứng dụng và tín dụng đen: toán học phía sau',
    'html': tsum('Bạn dùng toán để thấy vì sao “tiền nhanh” gần như luôn làm người chơi mất tiền.', [
        'Tính được lãi thật của một khoản vay “0 đồng phí”.', 'Hiểu lợi thế nhà cái và toán học của mô hình kim tự tháp.', 'Biết ngưỡng lãi suất mà luật cho phép.'])
    + case('Một bạn sinh viên cần 5 triệu đóng học phí, vay qua một ứng dụng quảng cáo “duyệt 5 phút, không thế chấp, 0 đồng phí”. Bạn ấy chỉ nhận 3,5 triệu vì bị trừ “phí dịch vụ”, và phải trả đủ 5 triệu sau 7 ngày. Trễ một ngày, cả danh bạ điện thoại nhận tin nhắn bôi nhọ.')
    + F['lai-that']
    + card(1, 'Vay qua ứng dụng và tín dụng đen',
           ul(['Nhận 3,5 triệu, sau 7 ngày trả 5 triệu: Tiền lãi 1,5 triệu trên 3,5 triệu trong 7 ngày là khoảng <b>43% mỗi tuần</b>, tính ra khoảng <b>2.235% mỗi năm</b>.',
               'Ứng dụng vay đòi quyền đọc danh bạ, ảnh, vị trí ngay khi cài. Đó là công cụ để đòi nợ bằng cách bôi nhọ bạn với người thân, bạn bè.',
               'Vay chỗ này đắp chỗ kia (vay app B trả app A) là cách nợ tăng nhanh nhất.',
               'Gặp khó khăn tiền học, hãy hỏi phòng công tác sinh viên về học bổng, chính sách miễn giảm, vay vốn sinh viên theo chính sách nhà nước, hoặc nói chuyện với gia đình trước.']))
    + F['nha-cai']
    + card(2, 'Cờ bạc trá hình: Nhà cái luôn thắng',
           ul(['Game bài, tài xỉu, cá độ bóng đá, “vòng quay may mắn” ăn tiền thật đều được thiết kế để nhà cái có lợi thế. Mỗi ván, trung bình bạn mất một ít.',
               'Thắng vài ván đầu không có nghĩa bạn giỏi. Chơi càng nhiều ván, kết quả càng gần với con số mất trung bình.',
               'Nhiều trang cờ bạc trực tuyến còn gian lận, không cho rút tiền khi bạn thắng lớn.',
               'Cờ bạc trá hình hay đội lốt game giải trí, nhóm “soi kèo”, “đầu tư nhị phân”.']))
    + F['da-cap']
    + card(3, 'Đa cấp biến tướng và “đầu tư” lãi cao',
           ul(['Mô hình kiếm tiền chủ yếu từ việc kéo người mới (không phải bán sản phẩm thật cho người dùng thật) chắc chắn sụp, vì số người cần tăng gấp nhiều lần sau mỗi tầng.',
               '“Đầu tư” tiền ảo, sàn ngoại hối không phép hứa lãi 1% mỗi ngày, 30% mỗi tháng: Tiền lãi trả cho người cũ chính là tiền của người mới. Khi hết người mới, sàn “bảo trì” rồi biến mất.',
               'Dấu hiệu: Lãi cố định rất cao, “không rủi ro”, thưởng lớn khi giới thiệu người, rút tiền ngày càng khó.']))
    + law(['<b>Bộ luật Dân sự, Điều 468:</b> Lãi vay giữa cá nhân không quá 20%/năm; phần vượt không có hiệu lực.',
           '<b>Bộ luật Hình sự, Điều 201:</b> Cho vay với lãi suất gấp 5 lần mức cao nhất của Bộ luật Dân sự trở lên (tức từ 100%/năm) có thể bị truy cứu tội cho vay lãi nặng.',
           '<b>Bộ luật Hình sự, Điều 321 và 322:</b> Đánh bạc và tổ chức đánh bạc trái phép, kể cả trên mạng, có thể bị xử lý hình sự khi đủ mức luật định; dưới mức đó bị xử phạt hành chính.',
           '<b>Bộ luật Hình sự, Điều 217a:</b> Vi phạm quy định về kinh doanh theo phương thức đa cấp.',
           'Bị đòi nợ bằng cách đe dọa, bôi nhọ, gửi tin nhắn cho người thân: Lưu bằng chứng và trình báo công an.'])
    + practice(['Tìm một quảng cáo vay tiền trên mạng. Ghi lại: Số tiền vay, số tiền thực nhận, số tiền phải trả, thời hạn. Tự tính lãi suất thật theo năm.',
                'So con số đó với 20%/năm và 100%/năm trong hình trên.',
                'Gỡ mọi ứng dụng vay tiền, cá cược bạn không còn dùng. Kiểm tra lại quyền danh bạ, ảnh của các ứng dụng còn lại.',
                'Viết ra một “quỹ khẩn cấp” nhỏ của riêng bạn: Mỗi tháng để riêng bao nhiêu? Ai là người bạn có thể hỏi khi kẹt tiền?'])
    + quiz([('Bạn thua 2 triệu tiền cá độ và nghĩ “đánh thêm vài trận gỡ lại”.', 'Gỡ là cái bẫy lớn nhất. Dừng hẳn, gỡ ứng dụng, nói với người tin cậy; nếu có nợ, tìm cách trả bằng thu nhập thật.'),
            ('Bạn cùng lớp rủ vào một sàn “lãi 1,5% mỗi ngày, rút được thật”.', 'Lãi như vậy là dấu hiệu lừa đảo kiểu kim tự tháp. Rút được vài lần đầu chỉ là mồi.'),
            ('Ứng dụng vay đòi quyền đọc danh bạ mới cho vay.', 'Không vay. Quyền danh bạ được dùng để đòi nợ bằng cách bôi nhọ.'),
            ('Bạn đang nợ 3 ứng dụng, bị nhắn tin dọa đăng ảnh lên mạng.', 'Không vay thêm để đắp nợ. Nói với gia đình, lưu bằng chứng, trình báo công an về hành vi đe dọa.')])
    + mine('“Lời hứa càng nhanh, càng chắc, càng nhiều tiền, mình càng không tham gia.”'),
}

L['bai11'] = {
    'title': 'Bài 11 · AI: học thật hay gian lận?',
    'sub': 'Liêm chính học thuật khi dùng AI ở trường và đại học: ghi nguồn, khai báo, tự hiểu',
    'html': tsum('Bạn dùng AI để học giỏi hơn mà không vượt ranh giới gian lận.', [
        'Phân biệt ba vùng: học thật, phải khai báo, gian lận.', 'Biết cách ghi nguồn và khai báo khi dùng AI.', 'Đặt quy tắc dùng AI của riêng bạn.'])
    + case('Một sinh viên năm nhất nộp bài tiểu luận do AI viết gần như toàn bộ. Bài có hai trích dẫn sách không tồn tại vì AI tự bịa. Giảng viên hỏi lại vài câu về nội dung, bạn ấy không trả lời được. Bài bị điểm 0 và bạn ấy bị lập biên bản vi phạm quy chế.')
    + F['ai-vung']
    + card(1, 'Cơ chế: AI giỏi viết, không phải giỏi đúng',
           ul(['AI tạo văn bản bằng cách đoán từ tiếp theo hợp lý nhất. Nó viết trơn tru cả khi sai, và có thể <b>bịa</b> số liệu, trích dẫn, tên sách.',
               'Bài tập ở trường để luyện cho <b>não của bạn</b>. Để AI làm thay giống nhờ người khác tập thể dục hộ.',
               'Trường đại học ngày càng có quy định riêng về AI: Có môn cho dùng, có môn cấm, có môn yêu cầu khai báo. Không biết quy định không phải lý do được miễn.',
               'Kỳ thi, phỏng vấn, công việc thật sẽ kiểm tra bạn khi không có AI bên cạnh.']))
    + card(2, 'Dùng AI để học thật',
           ul(['Nhờ AI <b>giải thích</b> chỗ chưa hiểu bằng ví dụ khác, rồi tự làm lại bài.', 'Nhờ AI <b>hỏi vặn</b> bạn: “Hãy đặt 5 câu hỏi kiểm tra xem mình hiểu chương này chưa.”',
               'Tự viết bản nháp trước, rồi nhờ AI chỉ lỗi lập luận, lỗi diễn đạt; tự sửa.', 'Kiểm tra lại mọi số liệu, trích dẫn AI đưa ra bằng nguồn gốc.',
               '<b>Khai báo</b> khi môn học cho phép dùng: Ghi rõ dùng công cụ nào, cho phần nào, bằng câu lệnh gì. Khóa <b>Gia sư AI</b> trong phần mềm này hướng dẫn chi tiết cách xây trợ lý học tập cho riêng bạn.']))
    + law(['Quy chế đào tạo và quy định về liêm chính học thuật của từng trường đại học có hình thức xử lý cho đạo văn, nhờ người hoặc công cụ làm thay: Từ trừ điểm, điểm 0 đến đình chỉ học tập.',
           'Dùng thiết bị, công cụ hỗ trợ trái phép trong phòng thi bị xử lý theo quy chế thi; thi tốt nghiệp THPT có thể bị đình chỉ thi.',
           'Văn bản, hình ảnh do AI tạo có thể chứa nội dung vi phạm bản quyền của người khác; bạn là người nộp nên bạn chịu trách nhiệm.'])
    + practice(['Đọc quy định về dùng AI của trường hoặc môn học bạn đang học (thường có trong đề cương môn học). Nếu chưa có, hỏi thầy cô.',
                'Chọn một bài tập sắp nộp. Tự làm trước 30 phút, rồi mới dùng AI để hỏi chỗ vướng. Ghi lại AI đã giúp ở đâu.',
                'Viết 5 dòng “Quy tắc dùng AI của mình”: Dùng cho việc gì, không dùng cho việc gì, kiểm tra kết quả thế nào, khai báo ra sao.'])
    + quiz([('Môn Văn cho viết bài nghị luận ở nhà, không nói gì về AI.', 'Hỏi thầy cô trước. Nếu được dùng, chỉ nhờ AI góp ý bản nháp của bạn và khai báo.'),
            ('AI đưa ra một trích dẫn rất hay kèm tên sách và số trang.', 'Kiểm tra sách đó có thật và câu đó có thật không trước khi dùng. AI hay bịa trích dẫn.'),
            ('Bạn cùng nhóm nộp phần của mình do AI viết, không sửa gì.', 'Nói với nhóm: Cả nhóm chịu trách nhiệm bài nộp. Đề nghị bạn ấy tự viết lại hoặc khai báo.'),
            ('Bạn hiểu bài nhưng lười viết, định để AI viết rồi “sửa vài chữ”.', 'Vẫn là nộp bài không phải của mình. Viết bản của bạn, dùng AI chỉ để soát lỗi nếu được phép.')])
    + mine('“Bài mình nộp, mình phải tự giải thích được từng đoạn khi không có AI.”'),
}

L['bai12'] = {
    'title': 'Bài 12 · Hồ sơ số để lập nghiệp',
    'sub': 'Nhà tuyển dụng, hội đồng học bổng thấy gì khi tìm tên bạn? Xây thương hiệu cá nhân thế nào?',
    'html': tsum('Bạn dọn dẹp dấu chân số và dựng được hồ sơ trực tuyến đầu tiên.', [
        'Biết người khác thấy gì khi tìm tên bạn.', 'Dọn dẹp những gì có thể gây hại.', 'Dựng một hồ sơ hoặc portfolio dùng được ngay.'])
    + case('Hai bạn cùng nộp hồ sơ xin học bổng với điểm gần bằng nhau. Hội đồng tìm tên trên mạng: Một bạn có trang giới thiệu dự án robot nhặt rác, video thuyết trình, thư giới thiệu của câu lạc bộ. Bạn còn lại có những bình luận chửi bới công khai từ mấy năm trước. Hội đồng chọn bạn thứ nhất.')
    + F['tim-ten']
    + card(1, 'Cơ chế: Mạng nhớ lâu hơn bạn',
           ul(['Nhà tuyển dụng, hội đồng học bổng, đối tác thường tìm tên bạn trước khi gặp. Họ không chỉ xem bạn giỏi gì, mà xem bạn cư xử thế nào.',
               'Những gì công khai từ năm lớp 8 vẫn có thể hiện ra khi bạn 22 tuổi.',
               'Bạn không xóa được hết, nhưng có thể <b>dọn dẹp</b> và tạo nhiều kết quả tốt để <b>đẩy</b> kết quả cũ xuống.',
               'Hồ sơ số tốt không cần hào nhoáng: Ảnh đại diện rõ mặt, giới thiệu ngắn, vài dự án thật, cách liên hệ chuyên nghiệp.']))
    + card(2, 'Dọn dẹp dấu chân số',
           ol(['Tìm tên đầy đủ của bạn (có dấu và không dấu, kèm tên trường) trên Google; xem cả phần Hình ảnh.',
               'Mở từng tài khoản mạng xã hội: Ẩn hoặc xóa bài, ảnh, bình luận bạn không muốn người tuyển dụng thấy.',
               'Đổi tên đăng nhập kiểu trẻ con thành tên thật hoặc tên dễ đọc; tạo email theo dạng ho.ten@… cho việc học, việc làm.',
               'Bài viết của người khác có ảnh, thông tin của bạn: Nhờ họ gỡ; nếu không được, dùng chức năng báo cáo của nền tảng. Luật Bảo vệ dữ liệu cá nhân cho bạn quyền yêu cầu xóa dữ liệu của mình trong nhiều trường hợp.']))
    + card(3, 'Dựng hồ sơ số đầu tiên',
           ul(['<b>Hồ sơ nghề nghiệp</b> trên một mạng nghề nghiệp: Ảnh rõ mặt, một câu giới thiệu, học vấn, kỹ năng, hoạt động.',
               '<b>Portfolio</b> (trang giới thiệu sản phẩm): Bài viết, thiết kế, dự án lập trình, video thuyết trình, giải thưởng, mỗi sản phẩm kèm 2–3 câu bạn đã làm gì.',
               '<b>Bằng chứng thật:</b> Chứng chỉ, thư giới thiệu, đường dẫn đến sản phẩm chạy được.',
               'Cập nhật mỗi học kỳ một lần. Không bịa, không thổi phồng: Người tuyển dụng sẽ hỏi lại.']))
    + law(['<b>Luật Bảo vệ dữ liệu cá nhân 2025:</b> Bạn có quyền xem, sửa và yêu cầu xóa dữ liệu cá nhân của mình trong các trường hợp luật định.',
           'Khai gian bằng cấp, chứng chỉ trong hồ sơ xin việc, xin học bổng có thể bị hủy kết quả; dùng giấy tờ giả còn có thể bị xử lý hình sự.',
           'Đăng sản phẩm làm chung nhóm: Ghi rõ phần việc của bạn và tên các thành viên khác.'])
    + practice(['Tìm tên bạn trên Google, chụp lại trang kết quả đầu tiên.', 'Dọn dẹp ít nhất 3 thứ bạn không muốn người lạ thấy.',
                'Tạo email chuyên nghiệp và một hồ sơ trực tuyến (hồ sơ nghề nghiệp hoặc một trang portfolio đơn giản) với ít nhất 2 sản phẩm thật.',
                'Nhờ một người lớn (thầy cô, anh chị đi làm) xem hồ sơ và góp ý một điều nên sửa.'])
    + quiz([('Bạn có một tài khoản phụ hay đăng bình luận gay gắt, nghĩ là “ẩn danh”.', 'Tài khoản ẩn danh vẫn có thể bị lần ra. Viết như thể tên thật của bạn đứng ở đó.'),
            ('Bạn được giải nhì cuộc thi khoa học cấp trường nhưng ngại khoe.', 'Đưa vào portfolio kèm mô tả dự án. Kể sự thật về thành tích không phải khoe khoang.'),
            ('Bạn muốn ghi “thành thạo tiếng Anh” dù mới học cơ bản.', 'Ghi đúng mức độ, hoặc ghi chứng chỉ cụ thể. Phỏng vấn sẽ kiểm tra ngay.'),
            ('Ảnh say xỉn năm lớp 11 vẫn còn trên trang của bạn bè.', 'Nhắn bạn bè gỡ hoặc bỏ gắn thẻ tên bạn; đặt lại quyền ai được gắn thẻ bạn.')])
    + mine('“Mỗi thứ mình đăng công khai, mình chấp nhận để thầy cô, nhà tuyển dụng tương lai đọc được.”'),
}

BANK = [
    ('Bài viết chê đúng thứ bạn vốn không thích, không có nguồn.', 'Bài 1', 'Thiên kiến xác nhận: Kiểm tra như mọi tin khác.'),
    ('Khóa học “giá gốc 5 triệu, hôm nay 499.000đ, còn 2 suất”.', 'Bài 1', 'Mỏ neo và sợ bỏ lỡ: Tự hỏi có cần không.'),
    ('Video người nổi tiếng mời đầu tư lãi 30% mỗi tháng.', 'Bài 2', 'Gần như chắc chắn là giả bằng AI: Không bấm đường dẫn, báo cáo.'),
    ('Ảnh ngập lụt “sáng nay” nhưng tìm ảnh ngược thấy từ 3 năm trước.', 'Bài 2', 'Cắt ghép ngữ cảnh: Không chia sẻ.'),
    ('Muốn đăng lời đồn “thầy nhận tiền học sinh”.', 'Bài 3', 'Chưa có căn cứ thì không đăng; có bằng chứng thì báo nhà trường.'),
    ('Người tự xưng ngân hàng xin mã OTP để “hủy giao dịch lạ”.', 'Bài 4', 'Ngân hàng không xin OTP: Cúp máy, tự gọi tổng đài chính thức.'),
    ('Người yêu đòi xem điện thoại “nếu yêu thật”.', 'Bài 5', 'Mức vàng: Nói rõ ranh giới; bị ép tiếp là kiểm soát.'),
    ('Bị dọa tung ảnh nếu không chuyển tiền.', 'Bài 5', 'Không trả, lưu bằng chứng, chặn, báo công an.'),
    ('Còn 2 tuần thi, định thức đến 2 giờ sáng mỗi đêm.', 'Bài 6', 'Ngủ đủ mới nhớ bài; điện thoại ra khỏi phòng ngủ.'),
    ('Nhóm “thả tim nhận tiền” vừa trả bạn 90.000đ thật.', 'Bài 7', 'Bước 1 của lừa đảo: Rời nhóm, không nạp.'),
    ('Được trả 800.000đ để mở tài khoản ngân hàng và giao lại.', 'Bài 8', 'Mua bán tài khoản: Phạt 100–150 triệu, có thể liên quan tội phạm.'),
    ('Tư vấn viên nói “mỗi tháng chỉ 2,2 triệu thôi”.', 'Bài 9', 'Hỏi tổng tiền sau cả kỳ hạn và từng khoản phí.'),
    ('Quên một kỳ trả góp 4 tháng.', 'Bài 9', 'Có thể đã là nợ xấu: Trả ngay, xin xác nhận, tra CIC.'),
    ('Ứng dụng vay “0 đồng phí” trừ trước 30%, đòi quyền đọc danh bạ.', 'Bài 10', 'Lãi thật hàng nghìn phần trăm: Không vay.'),
    ('AI đưa trích dẫn kèm tên sách và số trang.', 'Bài 11', 'Kiểm tra sách và câu đó có thật không trước khi dùng.'),
]

L['tongket'] = {
    'title': 'Tổng kết · Bản đồ ranh giới của bạn',
    'sub': 'Thử thách 15 tình huống, gom 12 câu ranh giới và so với bản đồ lần 1',
    'html': tsum('Bạn ôn lại cả khóa, hoàn thiện Bản đồ ranh giới và thấy mình đã thay đổi thế nào.', [
        'Làm 15 tình huống tổng hợp.', 'Gom 12 câu “Ranh giới của bạn” thành một bản đồ.', 'Chấm lại bản đồ và so với lần 1 ở phần Mở đầu.'])
    + '<section class="tcard tprac"><h4><span class="tn">★</span>15 tình huống tổng hợp</h4><p>Tự trả lời trước khi xem gợi ý. Đúng từ 12 tình huống trở lên là bạn đã vạch ranh giới khá rõ.</p>'
    + ''.join(f'<div class="hmds-q"><p><b>{i}.</b> {q}</p><details><summary>Xem gợi ý</summary><p><b>{b}.</b> {a}</p></details></div>' for i, (q, b, a) in enumerate(BANK, 1))
    + '</section>'
    + F['ban-do-ranh-gioi']
    + card(1, 'Hoàn thiện Bản đồ ranh giới',
           ol(['Mở sổ tay, đọc lại 12 câu “Ranh giới của bạn”. Sửa câu nào chưa đúng với bạn bây giờ.', 'Chép vào 12 ô của bản đồ. Câu nào cũng phải là việc bạn làm được, không phải khẩu hiệu.',
               'Lấy lại tờ chấm điểm ở phần Mở đầu. Chấm lại từng ô từ 1 đến 5. Ô nào tăng nhiều nhất? Ô nào vẫn thấp?',
               'Chụp ảnh bản đồ, đặt làm ảnh nền hoặc lưu ở nơi dễ thấy. Xem lại mỗi đầu học kỳ.']))
    + card(2, 'Ba thói quen mang theo sau khóa học',
           ul(['<b>Dừng 10 giây</b> trước khi tin, chia sẻ, chuyển tiền hoặc ký bất cứ thứ gì.', '<b>Tính tổng</b>: Tổng tiền phải trả, tổng thời gian bỏ ra, tổng rủi ro, chứ không chỉ con số đầu tiên.',
               '<b>Hỏi một người tin cậy</b> khi thấy lạ. Hỏi không phải là yếu, mà là cách người trưởng thành ra quyết định.']))
    + '<div class="card ok"><div class="lbl">Tự đánh giá</div><p>Tô 1 đến 3 ngôi sao: ★ Chưa chắc · ★★ Khá tự tin · ★★★ Rất tự tin.</p>'
    + ul(['Mình nhận ra khi bộ não đang đi đường tắt.', 'Mình kiểm chứng được một tin trước khi chia sẻ.', 'Mình biết ranh giới giữa góp ý và xúc phạm.', 'Mình đã khóa các cửa dữ liệu quan trọng.',
          'Mình nói “không” được trong các mối quan hệ.', 'Mình giữ được giấc ngủ trong mùa thi.', 'Mình nhận ra tin tuyển dụng lừa đảo.', 'Mình không cho thuê, cho mượn tài khoản.',
          'Mình tự tính được tổng tiền của một khoản vay.', 'Mình thấy được toán học phía sau “tiền nhanh”.', 'Mình dùng AI để học thật.', 'Mình có hồ sơ số dùng được.'])
    + '<p>Câu nào chỉ có 1 sao, bạn mở lại bài đó học thêm một lần.</p></div>',
}

L['phuhuynh'] = {
    'title': 'Dành cho phụ huynh · Buông tay đúng lúc',
    'sub': 'Từ giám sát sang cố vấn: con 16–20 tuổi cần được tin tưởng và cần biết luôn có chỗ để hỏi',
    'html': '<div class="tsum"><div class="tsum-l">Điều quan trọng nhất</div><p>Ở tuổi này, bố mẹ không còn kiểm soát được điện thoại, tiền bạc hay các mối quan hệ của con. Điều bố mẹ còn giữ được và quý nhất là: Con tin rằng khi gặp chuyện, con có thể kể với bố mẹ mà không bị mắng trước.</p></div>'
    + F['buong-tay']
    + card(1, 'Con 16–20 tuổi đang thay đổi thế nào',
           ul(['<b>Muốn được đối xử như người lớn:</b> Giọng răn dạy làm con đóng cửa. Hãy đưa dữ kiện, hỏi ý con, để con tự quyết những việc vừa sức.',
               '<b>Tư duy phản biện đã có, nhưng vẫn bị cảm xúc và bạn bè kéo đi:</b> Con có thể giỏi phân tích người khác mà vẫn tin tin giả, vẫn bị cuốn vào “cơ hội kiếm tiền”.',
               '<b>Từ đủ 16 tuổi chịu trách nhiệm hình sự về mọi tội phạm, đủ 18 tuổi tự ký hợp đồng:</b> Một lần cho thuê tài khoản ngân hàng hay đứng tên khoản vay hộ có thể theo con nhiều năm.',
               '<b>Áp lực tiền bạc, thi cử, so sánh:</b> Lo âu, mất ngủ khá phổ biến; nhiều con ngại nói vì sợ bố mẹ lo hoặc thất vọng.']))
    + card(2, 'Các bẫy tiền bạc con dễ gặp khi đi học xa',
           ul(['Tin tuyển dụng “việc nhẹ lương cao”, làm nhiệm vụ nạp tiền (Bài 7).', 'Người lạ trả tiền để con mở và giao lại tài khoản ngân hàng, quay video khuôn mặt (Bài 8): Phạt hành chính 100–150 triệu đồng, có thể bị xử lý hình sự.',
               'Vay tín chấp, trả góp, thẻ tín dụng, mua trước trả sau mà không tính tổng tiền phải trả (Bài 9).', 'Ứng dụng vay “0 đồng phí”, cá độ, “đầu tư” lãi cao, đa cấp (Bài 10).',
               'Cuộc gọi giả “phòng đào tạo”, “công an”, “ngân hàng” đọc đúng thông tin cá nhân của con để đòi tiền hoặc mã OTP.']))
    + card(3, 'Thỏa thuận trước khi con đi học xa',
           ol(['Một quy tắc chung của cả nhà: Không ai trong nhà chuyển tiền gấp theo cuộc gọi, tin nhắn mà không gọi lại xác minh. Đặt một “câu hỏi bí mật” của gia đình.',
               'Con không cho mượn, cho thuê tài khoản, không đứng tên vay hộ ai; bố mẹ cũng không nhờ con đứng tên.',
               'Trước khi ký vay, mua trả góp, hãy tính tổng tiền phải trả cùng nhau (dùng bảng tính ở Bài 9).',
               'Một khoản “quỹ khẩn cấp” nhỏ và lời hứa: Kẹt tiền thì hỏi bố mẹ trước khi hỏi ứng dụng vay.']))
    + card(4, 'Dấu hiệu con có thể đang gặp chuyện',
           ul(['Hỏi vay tiền gấp nhiều lần, lý do không rõ; hoặc đột nhiên có nhiều tiền không giải thích được.', 'Nhận nhiều cuộc gọi lạ, tin nhắn đòi nợ; người quen báo nhận tin nhắn bôi nhọ con.',
               'Lo âu, mất ngủ, bỏ học, thu mình kéo dài; nói những câu tiêu cực về bản thân.', 'Giấu điện thoại, xóa lịch sử, nói về một “cơ hội kiếm tiền” hay một người mới quen trên mạng một cách bí mật.'])
           + '<p>Khi thấy dấu hiệu, hãy hỏi riêng và lắng nghe trước. Nếu con bị lừa, bị đe dọa, tống tiền: Giữ bằng chứng, <b>không trả tiền</b> cho kẻ đe dọa, cùng con báo công an. Nếu con có dấu hiệu muốn làm hại bản thân, đưa con đến cơ sở y tế hoặc gọi <b>115</b>; với người dưới 16 tuổi có thể gọi thêm <b>111</b>.</p>')
    + card(5, 'Hỗ trợ mà không phán xét',
           ol(['Cảm ơn con đã kể, dù chuyện có tệ đến đâu.', 'Hỏi “Con cần bố mẹ giúp gì?” trước khi đưa ra lời khuyên.', 'Tách hành vi khỏi con người: “Việc này sai” khác với “Con hư”.',
               'Cùng con sửa: Gọi ngân hàng, trình báo, trả nợ theo kế hoạch.', 'Sau khi xong việc, cùng con rút ra một “ranh giới” mới, như cách khóa học làm ở cuối mỗi bài.']))
    + card(6, 'Cách đồng hành với khóa học',
           ul(['Mỗi tuần 2 bài là vừa. Bố mẹ có thể học cùng Bài 8, 9, 10 vì đây cũng là những bẫy người lớn hay gặp.',
               'Hỏi con về một tình huống trong bài thay vì hỏi “học đến đâu rồi”.', 'Bài Tổng kết là lúc con có Bản đồ ranh giới của riêng mình. Bố mẹ hãy xem như một bản cam kết con tự viết, không chấm điểm.'])),
}

ORDER = ['tongquan', 'bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7', 'bai8', 'bai9', 'bai10', 'bai11', 'bai12', 'tongket', 'phuhuynh']
out = {k: {'title': L[k]['title'], 'sub': L[k]['sub'], 'html': L[k]['html']} for k in ORDER}

text = ' '.join(re.sub(r'<[^>]+>', ' ', v['html']) for v in out.values())
for bad in ['Giáo viên hướng dẫn', 'Chia nhóm', 'phiếu học tập', 'SHB', 'S+Cash', 'LE VAN TRUONG', '14240923']:
    assert bad not in text, bad
for k, v in out.items():
    assert v['html'].count('<svg') == v['html'].count('aria-label='), k

js = ('// Giáo trình "Ranh giới số" (học sinh THPT và tân sinh viên): mở đầu, 12 bài, tổng kết và phần dành cho phụ huynh; có hình minh họa SVG.\n'
      '// Sinh bởi tools/build-ranh-gioi-so.py (hình trong tools/rgs_figs.py); đừng sửa tay.\n'
      'window.RANH_GIOI_SO = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
(ROOT / 'renderer/ranh-gioi-so-content.js').write_text(js, encoding='utf8')
print({k: (len(v['html']), v['html'].count('<svg')) for k, v in out.items()})
