#!/usr/bin/env python3
"""Giáo trình khóa "Công dân số" (học sinh 16–18 tuổi), tự học trên phần mềm, có hình minh họa SVG vẽ sẵn (tools/cds_figs.py).
Góc nhìn xã hội: quyền, nghĩa vụ, nhà nước số, dư luận, AI và đóng góp cho cộng đồng; tách với khóa Ranh giới số (góc nhìn cá nhân).
Ghi renderer/cong-dan-so-content.js (window.CONG_DAN_SO). Chạy: python3 tools/build-cong-dan-so.py"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from cds_figs import F  # noqa: E402


def tsum(text, items):
    return '<div class="tsum"><div class="tsum-l">Học xong bài này, bạn sẽ</div><p>' + text + '</p><ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul></div>'


def card(n, title, inner, extra=''):
    return f'<section class="tcard{extra}"><h4><span class="tn">{n}</span>{title}</h4>{inner}</section>'


def ul(items):
    return '<ul class="tl">' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'


def ol(items):
    return '<ol class="tl">' + ''.join(f'<li>{i}</li>' for i in items) + '</ol>'


def case(text):
    return f'<div class="card hmds-story"><div class="lbl">Tình huống mở đầu</div><p>{text}</p></div>'


def law(items):
    return '<div class="card warn"><div class="lbl">Pháp luật liên quan</div>' + ul(items) + '<p class="hmds-note">Quy định có thể được sửa đổi; khi cần, hãy đối chiếu văn bản gốc và ngày hiệu lực trên trang chính thức của cơ quan nhà nước.</p></div>'


def practice(items, extra=''):
    return card('✎', 'Làm ngay', ol(items) + extra)


def quiz(items, title='Tình huống thảo luận'):
    inner = '<p>Tự trả lời trước, rồi mới bấm xem gợi ý.</p>'
    for i, (q, a) in enumerate(items, 1):
        inner += f'<div class="hmds-q"><p><b>Tình huống {i}.</b> {q}</p><details><summary>Xem gợi ý</summary><p>{a}</p></details></div>'
    return f'<section class="tcard tprac"><h4><span class="tn">★</span>{title}</h4>{inner}</section>'


def act(example):
    return (f'<div class="card goal hmds-chant"><div class="lbl">Việc làm của công dân số</div><p>{example}</p></div>'
            '<p class="hmds-note">Đây là một ví dụ. Viết một câu cam kết của riêng bạn vào sổ tay; ở bài Tổng kết, bạn gom 12 câu thành trang cam kết công dân số.</p>')


L = {}

L['tongquan'] = {
    'title': 'Mở đầu · Công dân của hai không gian',
    'sub': 'Quyền và nghĩa vụ ngoài đời có theo bạn lên mạng không? Các mốc 14, 16, 18 tuổi',
    'html': tsum('Bạn hiểu công dân số là gì, biết các mốc tuổi quan trọng và tự chấm hồ sơ công dân số lần 1.', [
        'Hiểu ba vai trò: được bảo vệ, có trách nhiệm, biết đóng góp.', 'Biết điều gì thay đổi ở tuổi 14, 16, 18.', 'Tự chấm hồ sơ công dân số theo 4 trục.'])
    + case('Một bạn 17 tuổi đăng video chê một quán ăn, kèm ảnh nhân viên và lời lẽ xúc phạm. Video lan truyền, quán bị tẩy chay, nhân viên bị đuổi việc; sau đó mới biết bạn ấy nhầm quán. Bạn ấy nói: “Mình chỉ nói lên suy nghĩ của mình thôi mà.”')
    + card(1, 'Không gian mạng không phải “vùng không luật”',
           '<p>Quyền và nghĩa vụ của bạn ngoài đời đi theo bạn lên mạng. Bạn vẫn có quyền riêng tư, quyền được thông tin, quyền khiếu nại; và vẫn có nghĩa vụ tôn trọng pháp luật, tôn trọng danh dự người khác.</p>'
           '<p>Khóa Ranh giới số giúp bạn tự bảo vệ mình. Khóa này nhìn rộng hơn: bạn là <b>một công dân</b>, sống trong một cộng đồng có luật chơi chung, có nhà nước số, có dư luận, và có thể làm cho cộng đồng tốt hơn.</p>')
    + F['ba-vai-tro'] + F['moc-tuoi']
    + card(2, 'Bốn phần của khóa học', ul(['<b>Quyền và nghĩa vụ trên mạng:</b> Tự do ngôn luận và giới hạn, luật chơi của không gian mạng, bản quyền.',
                                         '<b>Nhà nước số và kinh tế số:</b> Danh tính số, dịch vụ công trực tuyến, người tiêu dùng và người kinh doanh số.',
                                         '<b>Thông tin, dư luận và AI:</b> Báo chí và KOL, dư luận được tạo ra thế nào, AI tác động tới xã hội.',
                                         '<b>Đóng góp:</b> Văn hóa mạng, lên tiếng đúng kênh, và một dự án công dân số của riêng bạn.']))
    + F['ban-do'] + F['ho-so']
    + practice(['Kẻ bảng như hình trên. Tự chấm mỗi trục từ 1 đến 5: Hiểu quyền, Hiểu nghĩa vụ, Dùng dịch vụ số, Đóng góp.',
                'Viết một dòng: Chuyện gì trên mạng gần đây làm bạn thấy “lẽ ra phải khác”? Giữ lại, bạn sẽ dùng nó cho dự án ở Bài 12.'])
    + '<div class="card warn"><div class="lbl">Khi cần giúp đỡ</div><p>Bị lừa, bị đe dọa trên mạng: Giữ bằng chứng, báo công an (gọi <b>113</b> khi khẩn cấp). Người dưới 16 tuổi gặp chuyện: Gọi <b>111</b>, Tổng đài quốc gia bảo vệ trẻ em, miễn phí.</p></div>'
    + act('“Trước khi đăng, mình tự hỏi: Nếu người trong bài là bạn thân của mình, mình có đăng như vậy không?”'),
}

L['bai1'] = {
    'title': 'Bài 1 · Tự do ngôn luận và giới hạn của nó',
    'sub': 'Bạn được nói gì trên mạng? Phản biện khác xuyên tạc, kích động ở đâu?',
    'html': tsum('Bạn phân biệt được góp ý, phản biện với xúc phạm, xuyên tạc và biết các kênh góp ý chính thức.', [
        'Hiểu quyền tự do ngôn luận và giới hạn theo luật.', 'Xếp được một phát ngôn vào thang 5 mức.', 'Viết được một góp ý có lý lẽ, gửi đúng kênh.'])
    + case('Trường thông báo cấm mang điện thoại vào lớp. Trên nhóm học sinh xuất hiện ba kiểu bài: (1) bài phân tích ưu, nhược điểm và đề xuất cách làm khác; (2) bài chế ảnh thầy hiệu trưởng kèm lời lẽ thô tục; (3) bài bịa rằng “trường thu điện thoại để bán”.')
    + card(1, 'Quyền có thật, giới hạn cũng có thật',
           ul(['Hiến pháp ghi nhận quyền tự do ngôn luận, tự do báo chí, quyền tiếp cận thông tin của công dân (Điều 25).',
               'Quyền con người, quyền công dân chỉ có thể bị hạn chế theo quy định của luật trong trường hợp cần thiết vì lý do quốc phòng, an ninh quốc gia, trật tự, an toàn xã hội, đạo đức xã hội, sức khỏe cộng đồng (Điều 14).',
               'Ba ranh giới thường gặp: <b>sự thật</b> (không bịa đặt), <b>danh dự người khác</b> (không xúc phạm, vu khống), <b>trật tự xã hội</b> (không kích động bạo lực, thù hằn, không xuyên tạc gây hoang mang).',
               'Góp ý, phản biện chính sách có lý lẽ là quyền và cũng là đóng góp. Bài (1) ở tình huống trên là ví dụ tốt.']))
    + F['thang-ngon-luan']
    + card(2, 'Nói đúng kênh để được lắng nghe',
           '<p>Đăng lên mạng làm nhiều người biết, nhưng chưa chắc đến được người có thẩm quyền giải quyết. Bắt đầu từ kênh gần nhất: lớp, trường, chính quyền; khi cần mới đến báo chí. Một góp ý tốt có: vấn đề cụ thể, lý do, bằng chứng, đề xuất thay thế.</p>')
    + F['kenh-gop-y']
    + law(['<b>Hiến pháp 2013</b>, Điều 14 và Điều 25.', '<b>Bộ luật Hình sự:</b> Điều 155 (Làm nhục người khác), Điều 156 (Vu khống), Điều 331 (Lợi dụng các quyền tự do dân chủ xâm phạm lợi ích của Nhà nước, quyền, lợi ích hợp pháp của tổ chức, cá nhân).',
           '<b>Nghị định 174/2026/NĐ-CP</b> (hiệu lực từ 1/7/2026): Xử phạt việc cung cấp, chia sẻ thông tin sai sự thật, xúc phạm danh dự, nhân phẩm người khác trên mạng xã hội.'])
    + practice(['Tìm 6 bài đăng về một chính sách của trường hoặc địa phương.', 'Xếp mỗi bài vào thang 5 mức ở hình trên.',
                'Chọn một bài ở mức “chưa có căn cứ”, viết lại thành một góp ý có lý lẽ, số liệu và đề xuất.', 'Ghi rõ bạn sẽ gửi góp ý đó qua kênh nào.'])
    + quiz([('Bạn không đồng ý với quy định mới của trường. Nên nói ở đâu, nói thế nào?', 'Gửi qua lớp trưởng, đoàn trường hoặc hòm thư góp ý: nêu vấn đề, lý do, đề xuất cách làm khác. Đăng mạng chỉ sau khi đã thử kênh chính thức, và vẫn giữ lời lẽ tôn trọng.'),
            ('Một bài phê bình chính sách nhưng dùng số liệu sai. Có nên chia sẻ?', 'Không chia sẻ nguyên bài. Nếu đồng ý với ý chính, hãy viết lại với số liệu đúng và ghi nguồn.'),
            ('Bạn bè rủ “cùng vào bình luận cho trang kia sập”.', 'Đó là quấy rối tập thể, không phải bày tỏ ý kiến. Mỗi người tự chịu trách nhiệm về bình luận của mình.'),
            ('Bạn muốn chế ảnh thầy hiệu trưởng cho vui để phản đối quy định.', 'Phản đối quy định là được; nhắm vào con người bằng ảnh chế xúc phạm thì vượt ranh giới và có thể bị xử lý.')])
    + act('“Khi không đồng ý, mình góp ý bằng lý lẽ, đúng kênh, và không nhắm vào con người.”'),
}

L['bai2'] = {
    'title': 'Bài 2 · Luật chơi của không gian mạng Việt Nam',
    'sub': 'Luật An ninh mạng 2025 bảo vệ ai, cấm gì? Người dùng, nền tảng và nhà nước chịu trách nhiệm gì?',
    'html': tsum('Bạn nắm khung pháp luật chính về không gian mạng và biết tự tra cứu văn bản gốc.', [
        'Biết ai chịu trách nhiệm gì: người dùng, nền tảng, nhà nước.', 'Biết các mốc luật mới 2024–2026.', 'Tra được số hiệu, ngày hiệu lực của một văn bản.'])
    + case('Một bạn bị khóa khả năng bình luận vì tài khoản chưa xác thực số điện thoại; bạn khác bị nền tảng gỡ video vì dùng AI ghép mặt ca sĩ. Cả hai thắc mắc: “Ai có quyền làm vậy?”')
    + F['ba-ben']
    + card(1, 'Những quy định chính',
           ul(['<b>Luật An ninh mạng 2025</b> (số 116/2025/QH15, hiệu lực từ 1/7/2026): Khung chung về bảo vệ an ninh mạng và quyền, nghĩa vụ của cơ quan, tổ chức, cá nhân; tăng cường bảo vệ trẻ em trên mạng: Trẻ em dùng mạng xã hội phải đăng ký tài khoản bằng thông tin của cha, mẹ hoặc người giám hộ.',
               '<b>Nghị định 147/2024/NĐ-CP</b> (hiệu lực từ 25/12/2024): Chỉ tài khoản đã xác thực bằng số điện thoại hoặc số định danh cá nhân mới được đăng bài, bình luận, livestream, chia sẻ trên mạng xã hội; có quy định giới hạn thời gian chơi game với người dưới 18 tuổi.',
               '<b>Luật Chuyển đổi số</b> (hiệu lực từ 1/7/2026): Hướng tới nguyên tắc người dân chỉ khai báo thông tin một lần, cơ quan nhà nước tự chia sẻ dữ liệu.',
               'Quy định đang thay đổi nhanh; ví dụ đang có dự thảo sửa đổi Nghị định 147 về tài khoản của người dưới 16 tuổi. Vì vậy, kỹ năng quan trọng nhất là <b>tra văn bản gốc</b> thay vì tin tin đồn “luật mới”.']))
    + F['moc-luat']
    + law(['Luật An ninh mạng 2025 (116/2025/QH15).', 'Nghị định 147/2024/NĐ-CP về quản lý, cung cấp, sử dụng dịch vụ Internet và thông tin trên mạng.', 'Luật Chuyển đổi số.'])
    + practice(['Vẽ sơ đồ “ai chịu trách nhiệm gì” cho một vụ việc: Một video giả mạo lan truyền trên một nền tảng. Người đăng làm gì sai? Nền tảng phải làm gì? Cơ quan nhà nước xử lý thế nào?',
                'Tra một văn bản trong bài trên Cổng thông tin điện tử Chính phủ hoặc trang của bộ, ngành. Ghi lại: số hiệu, ngày ban hành, ngày hiệu lực.',
                'Kiểm tra tài khoản mạng xã hội chính của bạn đã xác thực số điện thoại chưa.'])
    + quiz([('Một bài viết “Từ tháng sau cấm học sinh dùng mạng xã hội” lan truyền.', 'Tìm văn bản gốc: Số hiệu, ai ban hành, ngày hiệu lực, nội dung thật. Nhiều tin “luật mới” chỉ là dự thảo hoặc bị hiểu sai.'),
            ('Vì sao luật yêu cầu xác thực tài khoản? Có điều gì khiến bạn băn khoăn?', 'Lợi ích: giảm tài khoản ảo, dễ truy trách nhiệm. Băn khoăn: dữ liệu cá nhân phải được bảo vệ tốt. Cả hai đều chính đáng; hãy tìm hiểu quyền của mình theo Luật Bảo vệ dữ liệu cá nhân.'),
            ('Nền tảng gỡ video của bạn mà bạn cho là gỡ nhầm.', 'Dùng chức năng kháng nghị của nền tảng, giữ bằng chứng là nội dung của bạn hợp pháp.')])
    + act('“Trước khi tin một tin ‘luật mới’, mình tìm văn bản gốc và ngày hiệu lực.”'),
}

L['bai3'] = {
    'title': 'Bài 3 · Sở hữu trí tuệ: dùng và sáng tạo',
    'sub': 'Được dùng ảnh, nhạc, bài của người khác đến đâu? Sản phẩm AI tạo có bản quyền không?',
    'html': tsum('Bạn biết khi nào được dùng tác phẩm của người khác, cách ghi nguồn, xin phép và dùng tài nguyên mở.', [
        'Trả lời được 4 câu hỏi trước khi dùng một tác phẩm.', 'Hiểu quy định mới về sản phẩm do AI tạo.', 'Làm lại một bài đăng cho đúng luật.'])
    + case('Một nhóm học sinh làm video giới thiệu trường, dùng nhạc của ca sĩ nổi tiếng và ảnh lấy trên mạng. Video bị tắt tiếng, kênh nhận cảnh cáo bản quyền.')
    + card(1, 'Bản quyền hoạt động thế nào',
           ul(['Tác phẩm (bài viết, ảnh, nhạc, video, phần mềm) được bảo hộ quyền tác giả <b>ngay khi được tạo ra</b>, không cần đăng ký.',
               'Một số trường hợp được dùng không cần xin phép, không trả tiền, nhưng phải ghi tên tác giả, nguồn: Trích dẫn hợp lý để bình luận, minh họa, giảng dạy, nghiên cứu, không làm sai ý tác giả.',
               '<b>Tài nguyên mở:</b> Ảnh, nhạc có giấy phép mở (như Creative Commons) hoặc thư viện miễn phí của nền tảng; đọc kỹ điều kiện (ghi công, không thương mại…).',
               '“Reup” video người khác kèm ghi nguồn vẫn có thể vi phạm: Ghi nguồn không thay cho việc xin phép.']))
    + F['ban-quyen']
    + card(2, 'AI và bản quyền',
           ul(['<b>Luật Sở hữu trí tuệ sửa đổi 2025</b> (số 131/2025/QH15, hiệu lực từ 1/4/2026): Sản phẩm hoàn toàn do AI tạo ra, không có sáng tạo thực chất của con người, không được bảo hộ.',
               'Luật cho phép dùng dữ liệu đã công bố hợp pháp để nghiên cứu, huấn luyện AI trong phạm vi và điều kiện luật định.',
               'Luật bổ sung cơ chế yêu cầu gỡ bỏ nội dung vi phạm trên môi trường số.',
               'Khi tự sáng tạo: Lưu bản gốc, ghi tên, chọn giấy phép nếu muốn chia sẻ.']))
    + law(['Luật Sở hữu trí tuệ (sửa đổi 2025, số 131/2025/QH15).', 'Nghị định 174/2026/NĐ-CP: Xử phạt việc chia sẻ tác phẩm không được phép của chủ thể quyền trên mạng.'])
    + practice(['Mở một bài đăng cũ của bạn có dùng ảnh, nhạc của người khác.', 'Trả lời 4 câu hỏi trong hình.', 'Làm lại cho đúng: Thay bằng tài nguyên mở, ghi nguồn, hoặc xin phép.'])
    + quiz([('Bạn dùng AI vẽ logo câu lạc bộ. Ai là tác giả?', 'Nếu chỉ gõ một câu lệnh, sản phẩm có thể không được bảo hộ. Nếu bạn chỉnh sửa, sáng tạo thực chất, phần sáng tạo của bạn mới là của bạn. Hãy ghi rõ có dùng AI.'),
            ('Bạn chụp lại bài giảng của thầy rồi bán tài liệu.', 'Không được. Bài giảng là tác phẩm của thầy; bán lại cần sự đồng ý của tác giả.'),
            ('Bạn trích 2 câu trong một bài báo để bình luận, có ghi tên báo.', 'Đây là trích dẫn hợp lý. Giữ đúng nguyên văn và không làm sai ý.')])
    + act('“Mình ghi nguồn mọi thứ mình không tự làm, và tôn trọng công sức người sáng tạo như mình muốn được tôn trọng.”'),
}

L['bai4'] = {
    'title': 'Bài 4 · Danh tính số: căn cước, VNeID, chữ ký số',
    'sub': 'Danh tính số của bạn gồm những gì và bảo vệ thế nào?',
    'html': tsum('Bạn hiểu các lớp của danh tính số, dùng VNeID an toàn và nhận ra trò giả mạo.', [
        'Biết danh tính số gồm những lớp nào.', 'Biết quy định về thẻ căn cước và VNeID.', 'Nhận ra tin nhắn, cuộc gọi giả mạo cơ quan nhà nước.'])
    + case('Một bạn nhận tin nhắn “Cập nhật VNeID mức 2 để tránh bị khóa, bấm đường dẫn sau”. Bạn ấy cài ứng dụng lạ từ đường dẫn đó, cho quyền truy cập màn hình. Vài giờ sau, tài khoản ngân hàng của bố mẹ (đăng nhập trên cùng máy) bị rút tiền.')
    + F['danh-tinh']
    + card(1, 'Những điều cần biết',
           ul(['Theo <b>Luật Căn cước 2023</b>, công dân từ đủ 14 tuổi phải làm thẻ căn cước; người dưới 14 tuổi làm theo nhu cầu. Thẻ phải đổi khi đủ 14, 25, 40 và 60 tuổi.',
               'Tài khoản định danh điện tử mức 2 là mức cao nhất trên ứng dụng VNeID.',
               'VNeID dùng để: Xuất trình căn cước điện tử, tích hợp một số giấy tờ, thông báo lưu trú, làm một số thủ tục hành chính, tố giác tội phạm.',
               'Chữ ký số cá nhân có giá trị như chữ ký tay trong giao dịch điện tử: Ai cầm được nó là ký được thay bạn.']))
    + F['vneid-gia']
    + card(2, 'Ba quy tắc vàng', ol(['Chỉ cài VNeID từ kho ứng dụng chính thức.', 'Cơ quan nhà nước không gửi đường dẫn yêu cầu cài ứng dụng hay “cập nhật để tránh khóa”.',
                                    'Không cho ai biết mật khẩu, mã kích hoạt, mã OTP của VNeID, kể cả người xưng là công an, cán bộ.']))
    + law(['Luật Căn cước 2023.', 'Luật Giao dịch điện tử 2023.', 'Luật Bảo vệ dữ liệu cá nhân 2025 (hiệu lực từ 1/1/2026).'])
    + practice(['Nếu đã có VNeID: Kiểm tra mức định danh, giấy tờ đã tích hợp; bật khóa ứng dụng bằng mật khẩu riêng; xem lịch sử đăng nhập.',
                'Nếu chưa có: Cùng bố mẹ tìm hiểu thủ tục đăng ký tại công an xã, phường.', 'Kể cho một người lớn trong nhà 3 quy tắc vàng.'])
    + quiz([('Người xưng công an gọi video, yêu cầu bạn mở VNeID để “đối chiếu”.', 'Cúp máy. Công an không làm việc qua cuộc gọi video để đòi xem, điều khiển ứng dụng của bạn. Nếu lo lắng, đến trụ sở công an gần nhất.'),
            ('Bạn của bạn nhờ mượn VNeID để thuê xe.', 'Không cho mượn. VNeID là danh tính của bạn; mọi việc làm bằng nó đứng tên bạn.'),
            ('Một trang web xin chụp mặt bạn qua camera để “xác minh nhận học bổng”.', 'Dừng lại. Kiểm tra trên trang chính thức của trường hoặc quỹ học bổng; ảnh khuôn mặt có thể bị dùng để mở tài khoản, vay tiền.')])
    + act('“Danh tính số của mình chỉ mình dùng; mọi yêu cầu qua đường dẫn, cuộc gọi lạ, mình tự kiểm tra trên kênh chính thức.”'),
}

L['bai5'] = {
    'title': 'Bài 5 · Dịch vụ công trực tuyến',
    'sub': 'Những việc nào bạn tự làm được trên mạng? Phản ánh, kiến nghị ở đâu?',
    'html': tsum('Bạn tự làm được thủ tục trên mạng và viết được một phản ánh gửi chính quyền.', [
        'Biết các bước của một thủ tục trực tuyến.', 'Biết 5 yếu tố của một phản ánh tốt.', 'Nhận ra trang giả mạo dịch vụ công.'])
    + case('Đỗ đại học ở thành phố khác, một bạn được chủ trọ nhắc phải khai báo tạm trú. Bạn ấy nghĩ phải xin nghỉ học để lên công an phường, cho đến khi bạn cùng phòng chỉ cách làm trên điện thoại trong 10 phút.')
    + card(1, 'Làm thủ tục không cần đến cơ quan',
           ul(['Cổng Dịch vụ công quốc gia và ứng dụng VNeID cho phép làm nhiều thủ tục: Đăng ký tạm trú, lưu trú, cấp đổi căn cước, một số giấy tờ hộ tịch, nộp phí, lệ phí.',
               'Học sinh lớp 12 đăng ký dự thi tốt nghiệp THPT và xét tuyển đại học trực tuyến trên hệ thống của Bộ Giáo dục và Đào tạo.',
               'Cẩn thận trang giả mạo: Kiểm tra tên miền chính thức (đuôi .gov.vn), không trả phí qua tài khoản cá nhân, không dùng “dịch vụ làm hộ” xin ảnh căn cước.']))
    + F['thu-tuc']
    + card(2, 'Phản ánh, kiến nghị: tiếng nói của công dân',
           '<p>Thấy đèn đường hỏng, ổ gà, rác thải, bạn có thể gửi phản ánh qua mục phản ánh kiến nghị của Cổng Dịch vụ công hoặc ứng dụng, tổng đài của tỉnh, thành phố. Phản ánh cụ thể và có bằng chứng thì dễ được xử lý.</p>')
    + F['phan-anh']
    + law(['Luật Cư trú (khai báo tạm trú, lưu trú).', 'Luật Chuyển đổi số (hiệu lực từ 1/7/2026).', 'Luật Giao dịch điện tử 2023.'])
    + practice(['Làm thử (hoặc xem hướng dẫn từng bước) thủ tục đăng ký tạm trú khi đi học xa.',
                'Viết một phản ánh mẫu về một vấn đề thật ở khu phố của bạn, đủ 5 yếu tố.', 'Giúp một người lớn tuổi trong nhà làm một việc trên VNeID hoặc Cổng Dịch vụ công.'])
    + quiz([('Một trang “dịch vụ làm hộ giấy tờ nhanh” thu 500.000đ và xin ảnh căn cước.', 'Không dùng. Tự làm trên kênh chính thức; ảnh căn cước gửi cho người lạ có thể bị lạm dụng.'),
            ('Phản ánh của bạn sau 2 tuần chưa được trả lời.', 'Kiểm tra trạng thái trên hệ thống, gửi bổ sung thông tin; liên hệ đường dây nóng của địa phương.'),
            ('Bạn được nhắn “nộp lệ phí thi” vào số tài khoản cá nhân.', 'Lệ phí nhà nước nộp qua kênh thanh toán chính thức trên cổng dịch vụ công, không qua tài khoản cá nhân.')])
    + act('“Mình tự làm thủ tục của mình trên kênh chính thức, và giúp một người lớn tuổi trong nhà làm được như vậy.”'),
}

L['bai6'] = {
    'title': 'Bài 6 · Người tiêu dùng và người kinh doanh số',
    'sub': 'Quyền của bạn khi mua online? Bán hàng, làm nội dung có thu nhập thì cần biết gì?',
    'html': tsum('Bạn biết đòi quyền lợi khi mua online và biết những điều cần tuân thủ khi tự kinh doanh trên mạng.', [
        'Biết thứ tự khiếu nại và giữ bằng chứng.', 'Biết quy định mới về bán hàng, livestream.', 'Hiểu mốc doanh thu 500 triệu đồng/năm.'])
    + case('Một bạn mua tai nghe trên mạng, nhận hàng lỗi, shop chặn tin nhắn. Cùng lúc, chị gái bạn ấy mở shop quần áo online và hỏi: “Doanh thu bao nhiêu thì phải nộp thuế?”')
    + card(1, 'Khi bạn là người mua',
           ul(['Bạn có quyền được cung cấp thông tin trung thực về sản phẩm, giá, điều kiện đổi trả; được khiếu nại, yêu cầu bồi thường khi hàng lỗi, sai mô tả.',
               'Giữ lại đơn hàng, tin nhắn, video mở hàng làm bằng chứng.', 'Mua qua tin nhắn riêng, chuyển khoản trước cho người lạ là cách dễ mất tiền nhất.']))
    + F['khieu-nai']
    + card(2, 'Khi bạn là người bán, người làm nội dung',
           ul(['<b>Luật Thương mại điện tử 2025</b> (số 122/2025/QH15, hiệu lực từ 1/7/2026): Người bán trên sàn phải xác thực danh tính; luật quy định rõ trách nhiệm của người bán, sàn, người livestream bán hàng và người làm tiếp thị liên kết.',
               'Từ năm 2026, hộ và cá nhân kinh doanh có doanh thu từ 500 triệu đồng/năm trở xuống không phải nộp thuế giá trị gia tăng và thuế thu nhập cá nhân, nhưng vẫn phải khai doanh thu và ghi sổ.',
               'Bán trên sàn có chức năng thanh toán: Sàn khấu trừ và nộp thuế thay; nếu cả năm doanh thu dưới ngưỡng, người bán được hoàn số đã nộp.',
               'Dưới 18 tuổi muốn kinh doanh, ký hợp đồng với nhãn hàng: Làm cùng bố mẹ, đọc kỹ điều kiện của nền tảng.']))
    + F['thue']
    + law(['Luật Bảo vệ quyền lợi người tiêu dùng 2023.', 'Luật Thương mại điện tử 2025 (122/2025/QH15).', 'Luật Thuế thu nhập cá nhân (sửa đổi 2025) và Nghị định 117/2025/NĐ-CP về quản lý thuế với kinh doanh trên nền tảng số.'])
    + practice(['Viết một đơn khiếu nại mẫu gửi sàn thương mại điện tử cho tình huống tai nghe lỗi: Mã đơn, mô tả lỗi, bằng chứng, yêu cầu cụ thể.',
                'Lập bảng kiểm “trước khi mở cửa hàng online”: Danh tính, nguồn hàng, giấy tờ sản phẩm, chính sách đổi trả, sổ doanh thu.'])
    + quiz([('Bạn được trả hoa hồng để giới thiệu một loại thực phẩm chức năng.', 'Phải nói rõ đây là quảng cáo và không nói quá công dụng. Thực phẩm chức năng còn có quy định quảng cáo riêng.'),
            ('Bạn mua hàng qua tin nhắn riêng, chuyển khoản trước rồi bị chặn.', 'Giữ bằng chứng chuyển khoản, tin nhắn; báo ngân hàng và trình báo công an. Lần sau mua qua sàn để được bảo vệ.'),
            ('Shop online của bạn bán được 200 triệu đồng trong năm.', 'Dưới ngưỡng 500 triệu nên không phải nộp thuế GTGT, TNCN, nhưng vẫn khai doanh thu và ghi sổ theo hướng dẫn.')])
    + act('“Khi mua, mình giữ bằng chứng và khiếu nại đúng nơi; khi bán, mình minh bạch về sản phẩm và về việc được trả tiền để giới thiệu.”'),
}

L['bai7'] = {
    'title': 'Bài 7 · Báo chí, mạng xã hội và người có ảnh hưởng',
    'sub': 'Ai được làm báo? KOL quảng cáo phải chịu trách nhiệm gì?',
    'html': tsum('Bạn phân biệt được báo chí, trang cá nhân và kênh KOL, và nhận ra quảng cáo đội lốt chia sẻ.', [
        'Hỏi được 3 câu với mọi nguồn tin.', 'Biết trách nhiệm của KOL khi quảng cáo.', 'So sánh cách đưa tin của 3 loại nguồn.'])
    + case('Một tai nạn giao thông xảy ra gần trường. Trong 2 giờ, có một bài báo ngắn, hàng chục bài của trang cá nhân với các con số khác nhau, và một KOL livestream “phân tích” kèm bán bảo hiểm xe máy.')
    + F['ba-nguon']
    + card(1, 'Ai chịu trách nhiệm với thông tin',
           ul(['Báo chí hoạt động theo giấy phép, có tổng biên tập và người chịu trách nhiệm trước pháp luật. Trang cá nhân, fanpage không phải là báo chí, dù đăng nhanh hơn.',
               '<b>Luật Quảng cáo sửa đổi 2025</b> (số 75/2025/QH15, hiệu lực từ 1/1/2026) lần đầu xác định trách nhiệm của KOL, KOC khi quảng cáo trên mạng, với khái niệm “người chuyển tải sản phẩm quảng cáo”. Người quảng cáo phải thông báo rõ đây là quảng cáo ngay trước và trong khi quảng cáo; quảng cáo sai sự thật có thể bị xử phạt và phải bồi thường.',
               'Dấu hiệu quảng cáo đội lốt “trải nghiệm cá nhân”: Mã giảm giá riêng, đường dẫn tiếp thị, chỉ khen không chê.']))
    + law(['Luật Báo chí.', 'Luật Quảng cáo sửa đổi 2025 (75/2025/QH15).', 'Luật Thương mại điện tử 2025 (livestream bán hàng).'])
    + practice(['Chọn một sự kiện trong tuần. So sánh cách đưa tin trên một tờ báo, một trang cá nhân và một kênh KOL theo bảng: Nguồn, số liệu, cảm xúc, lợi ích của người đăng.',
                'Tìm 3 video “review” trên bảng tin của bạn. Video nào có ghi rõ là quảng cáo?'])
    + quiz([('KOL bạn thích quảng cáo kem trị mụn “khỏi trong 3 ngày”.', 'Lời hứa quá mức là dấu hiệu quảng cáo sai sự thật. Tìm thông tin từ bác sĩ, nguồn y tế chính thống.'),
            ('Bạn có 5.000 người theo dõi và được nhãn hàng gửi quà để đăng bài.', 'Nhận quà, tiền để giới thiệu thì nên nói rõ đó là quảng cáo hoặc hợp tác; người xem có quyền được biết.'),
            ('Một trang cá nhân đưa tin nhanh hơn báo 1 tiếng, nhưng số người bị thương khác nhau.', 'Nhanh không có nghĩa là đúng. Chờ nguồn chính thức trước khi chia sẻ con số.')])
    + act('“Mình tách tin tức khỏi quảng cáo, và nếu được trả tiền để giới thiệu, mình nói rõ.”'),
}

L['bai8'] = {
    'title': 'Bài 8 · Dư luận được tạo ra như thế nào',
    'sub': 'Bot, tài khoản ảo, chiến dịch dẫn dắt hoạt động ra sao? Tranh luận văn minh là gì?',
    'html': tsum('Bạn nhận ra dư luận bị chế tạo và tranh luận văn minh trong không gian công cộng.', [
        'Biết dấu hiệu của dư luận chế tạo.', 'Hiểu hiệu ứng “buồng vang”.', 'Viết quy tắc tranh luận cho lớp.'])
    + case('Một trường đại học bị một làn sóng đánh giá 1 sao và bình luận giống hệt nhau trong một đêm. Sau đó mới lộ ra một nhóm đã thuê người “tấn công” vì mâu thuẫn cá nhân.')
    + F['du-luan']
    + card(1, 'Cơ chế',
           ul(['Dư luận trên mạng có thể bị <b>chế tạo</b>: Tài khoản ảo, cài bình luận (“seeding”), mua lượt thích, nhóm kín điều phối cùng đăng một nội dung.',
               'Dấu hiệu nhận ra: Nhiều tài khoản mới lập, câu chữ giống nhau, cùng đăng trong thời gian ngắn, chỉ có cảm xúc, không có bằng chứng.',
               'Hiệu ứng “buồng vang”: Nhóm cùng quan điểm chỉ nghe nhau, càng ngày càng cực đoan.',
               'Kích động bạo lực, thù hằn dân tộc, tôn giáo, vùng miền trên mạng là hành vi bị cấm.']))
    + card(2, 'Tranh luận văn minh', ol(['Tấn công lập luận, không tấn công người.', 'Thừa nhận điểm đúng của bên kia.', 'Đưa bằng chứng, nêu nguồn.', 'Hỏi lại khi chưa hiểu, thay vì đoán ý.', 'Dừng lại khi cuộc nói chuyện thành chửi nhau.']))
    + law(['Luật An ninh mạng 2025.', 'Nghị định 174/2026/NĐ-CP.', 'Bộ Quy tắc ứng xử trên mạng xã hội (Quyết định 874/QĐ-BTTTT).'])
    + practice(['Chọn một vấn đề của trường (đồng phục, giờ vào lớp, căng tin). Viết 3 lý lẽ mạnh nhất cho phía bạn <b>không</b> chọn.',
                'Viết 5 quy tắc tranh luận cho nhóm lớp của bạn.', 'Tìm một bài có rất nhiều bình luận giống nhau; kiểm tra 10 tài khoản bình luận: lập khi nào, có ảnh thật không?'])
    + quiz([('Một nhóm rủ bạn “đánh giá 1 sao” quán ăn của đối thủ để trả đũa.', 'Từ chối. Đánh giá sai sự thật để hạ uy tín người khác là hành vi sai trái và có thể bị xử lý.'),
            ('Một bài viết có 10.000 bình luận đồng tình. Như vậy đã đủ chứng minh là đúng?', 'Chưa. Số đông không thay cho bằng chứng; có thể là tài khoản ảo hoặc buồng vang.'),
            ('Tranh luận trong nhóm lớp bắt đầu có lời lẽ xúc phạm.', 'Đề nghị tạm dừng, chuyển sang nói chuyện riêng hoặc trực tiếp; nhắc quy tắc nhóm.')])
    + act('“Mình không góp tay vào đám đông khi chưa tự kiểm tra, và mình tranh luận với ý kiến, không với con người.”'),
}

L['bai9'] = {
    'title': 'Bài 9 · AI và xã hội',
    'sub': 'Giả mạo bằng AI, thiên lệch của thuật toán, việc làm trong thời AI: công dân cần biết gì?',
    'html': tsum('Bạn hiểu tác động của AI tới xã hội và trách nhiệm khi đăng nội dung AI công khai.', [
        'Biết quy định mới của Luật Trí tuệ nhân tạo.', 'Nhận ra thiên lệch trong kết quả của AI.', 'Đặt quy tắc dùng AI cho nhóm của bạn.'])
    + case('Một video giả bằng AI cho thấy một thầy giáo nói lời xúc phạm học sinh. Video lan khắp các nhóm phụ huynh trước khi bị xác định là giả; thầy giáo phải nghỉ dạy một tuần vì áp lực.')
    + F['ai-xa-hoi']
    + card(1, 'Những điều công dân cần biết về AI',
           ul(['<b>Luật Trí tuệ nhân tạo 2025</b> (số 134/2025/QH15, hiệu lực từ 1/3/2026) là đạo luật riêng đầu tiên về AI của Việt Nam. Luật yêu cầu gắn nhãn nội dung do AI tạo khi dùng ở môi trường công cộng; cấm dùng AI để lừa dối, thao túng nhận thức, khai thác điểm yếu của trẻ em, người già, người khuyết tật, và cấm tạo hoặc phổ biến nội dung giả mạo gây nguy hại nghiêm trọng.',
               '<b>Thiên lệch:</b> AI học từ dữ liệu cũ nên có thể lặp lại định kiến về giới, vùng miền, ngoại hình. Ví dụ, công cụ tạo ảnh có thể vẽ “bác sĩ” toàn nam, “y tá” toàn nữ.',
               '<b>Việc làm:</b> Nhiều công việc đang thay đổi; kỹ năng khó thay thế là tư duy phản biện, giao tiếp, sáng tạo và biết dùng AI có trách nhiệm.',
               'Ghép mặt, giả giọng người thật mà không có sự đồng ý có thể xâm phạm quyền của cá nhân đối với hình ảnh và vi phạm pháp luật.']))
    + F['nhan-ai']
    + law(['Luật Trí tuệ nhân tạo 2025 (134/2025/QH15).', 'Luật An ninh mạng 2025.', 'Luật Sở hữu trí tuệ sửa đổi 2025.', 'Bộ luật Dân sự: Quyền của cá nhân đối với hình ảnh.'])
    + practice(['Dùng một công cụ tạo ảnh AI với 5 nghề: bác sĩ, kỹ sư, y tá, giáo viên mầm non, phi công. Ghi lại giới tính, tuổi, ngoại hình của người trong ảnh.',
                'Thảo luận với một người bạn: Thiên lệch ở đâu, vì sao?', 'Viết 5 quy tắc dùng AI cho câu lạc bộ hoặc nhóm học tập của bạn.'])
    + quiz([('Bạn dùng AI làm ảnh chế hài hước về một ca sĩ.', 'Gắn nhãn là nội dung AI, không gây hiểu nhầm là thật, không xúc phạm. Tốt nhất không dùng mặt người thật khi chưa được phép.'),
            ('Một ứng dụng AI “đoán tính cách qua khuôn mặt” đang hot.', 'Cân nhắc kỹ: Bạn đang đưa dữ liệu sinh trắc học cho một bên lạ, và kết quả “đoán tính cách” không có cơ sở khoa học vững chắc.'),
            ('Bạn nhận được video “thầy giáo nói lời xúc phạm” như tình huống mở đầu.', 'Không chia sẻ tiếp. Kiểm tra nguồn, báo nhà trường để xác minh; nếu là giả, báo cáo video.')])
    + act('“Nội dung AI mình đăng công khai, mình ghi rõ là AI; mình không dùng mặt, giọng người thật khi chưa được đồng ý.”'),
}

L['bai10'] = {
    'title': 'Bài 10 · Văn hóa mạng và Bộ Quy tắc ứng xử',
    'sub': 'Bộ Quy tắc ứng xử trên mạng xã hội yêu cầu gì? Vì sao chuẩn mực quan trọng như luật?',
    'html': tsum('Bạn hiểu chuẩn mực ứng xử trên mạng và tự xây quy tắc cho cộng đồng mạng mình tham gia.', [
        'Biết 4 quy tắc chung của Bộ Quy tắc ứng xử.', 'Biết một cộng đồng mạng tốt cần gì.', 'Viết bộ quy tắc cho nhóm lớp hoặc câu lạc bộ.'])
    + case('Nhóm chat 300 thành viên của khối 11 ngày nào cũng có cãi nhau, ảnh chế, tin rác. Ban cán sự muốn lập quy tắc nhưng không biết bắt đầu từ đâu.')
    + F['bon-quy-tac']
    + card(1, 'Chuẩn mực chung',
           ul(['<b>Bộ Quy tắc ứng xử trên mạng xã hội</b> (Quyết định 874/QĐ-BTTTT ngày 17/6/2021) không phải là văn bản xử phạt, mà là chuẩn mực chung cho người dùng, tổ chức và nhà cung cấp dịch vụ.',
               'Với người dùng: Chia sẻ thông tin có nguồn chính thống; không đăng nội dung vi phạm pháp luật, xúc phạm người khác, ngôn từ phản cảm; bảo vệ thông tin cá nhân của mình và người khác.',
               'Quản trị viên nhóm, người có nhiều người theo dõi có ảnh hưởng lớn hơn đến chuẩn mực chung.',
               'Một cộng đồng mạng tốt có: Mục đích rõ, quy tắc ngắn, người quản trị công bằng, cách xử lý vi phạm minh bạch.']))
    + law(['Quyết định 874/QĐ-BTTTT (Bộ Quy tắc ứng xử trên mạng xã hội).', 'Nghị định 147/2024/NĐ-CP.'])
    + practice(['Viết bộ quy tắc ứng xử tối đa 7 điều cho nhóm lớp hoặc fanpage câu lạc bộ.', 'Ghi cách xử lý khi vi phạm: Nhắc nhở, xóa bài, tạm khóa.',
                'Gửi cho ban cán sự hoặc quản trị viên nhóm để cùng góp ý.'])
    + quiz([('Quản trị viên có nên xóa bài chê nhà trường?', 'Nếu bài góp ý có lý lẽ, lời lẽ tôn trọng thì không nên xóa. Chỉ xử lý khi bài xúc phạm, bịa đặt hoặc vi phạm quy tắc nhóm đã công bố.'),
            ('Một thành viên liên tục đăng ảnh chế người khác “chỉ để vui”.', 'Nhắc riêng trước, áp dụng đúng quy tắc nhóm; hỏi ý kiến người bị chế.'),
            ('Nhóm có quá nhiều tin rác, quảng cáo.', 'Thêm quy tắc về quảng cáo, đặt quyền duyệt bài, giao người quản trị theo ca.')])
    + act('“Mình góp phần làm cho cộng đồng mạng mình tham gia tốt hơn, bắt đầu từ bài đăng của chính mình.”'),
}

L['bai11'] = {
    'title': 'Bài 11 · Lên tiếng đúng kênh',
    'sub': 'Thấy vi phạm, lừa đảo, bắt nạt thì báo ở đâu? Bảo vệ nạn nhân và chính mình thế nào?',
    'html': tsum('Bạn biết báo cáo đúng nơi và hỗ trợ nạn nhân mà không làm họ tổn thương thêm.', [
        'Có danh bạ báo cáo cho 6 tình huống.', 'Biết hỗ trợ nạn nhân đúng cách.', 'Biết tự bảo vệ khi lên tiếng.'])
    + case('Một bạn phát hiện trang mạo danh trường đang thu tiền “phí nhập học sớm”. Bạn ấy đăng bài tố cáo lên trang cá nhân, kèm ảnh chụp tin nhắn có tên và số điện thoại của một nạn nhân.')
    + F['bao-dung-noi']
    + card(1, 'Ba nơi để báo',
           ul(['<b>Trên nền tảng:</b> Chức năng báo cáo cho nội dung giả mạo, lừa đảo, quấy rối, ảnh riêng tư bị phát tán.',
               '<b>Nhà trường:</b> Thầy cô chủ nhiệm, đoàn trường, bộ phận tư vấn tâm lý cho chuyện xảy ra giữa học sinh.',
               '<b>Cơ quan chức năng:</b> Công an xã, phường; tố giác tội phạm qua ứng dụng VNeID; gọi <b>113</b> khi khẩn cấp; <b>111</b> (Tổng đài quốc gia bảo vệ trẻ em) khi người bị hại dưới 16 tuổi; trang cảnh báo, tiếp nhận phản ánh lừa đảo của Trung tâm Giám sát an toàn không gian mạng quốc gia.']))
    + card(2, 'Hỗ trợ nạn nhân và bảo vệ chính mình',
           ul(['Hỏi họ cần gì trước. Không đăng lại thông tin, hình ảnh của họ (bài tố cáo ở tình huống mở đầu đã vô tình làm điều này).',
               'Giúp họ giữ bằng chứng: Ảnh chụp màn hình có ngày giờ, đường dẫn, tên tài khoản.',
               'Lên tiếng về sự việc, không đoán bừa thủ phạm; không tự “xử lý” bằng cách bêu tên, công khai thông tin người khác.',
               'Người có ý định tự hại: Ở bên họ, báo ngay người lớn tin cậy, gọi <b>115</b> nếu nguy cấp.']))
    + law(['Bộ luật Tố tụng hình sự: Quyền tố giác tội phạm của công dân.', 'Luật Trẻ em.', 'Luật An ninh mạng 2025.'])
    + practice(['Lập “danh bạ báo cáo đúng nơi” của riêng bạn cho 6 tình huống trong hình, ghi rõ kênh và việc làm trước tiên.',
                'Tìm và ghi lại vị trí chức năng báo cáo trên 2 mạng xã hội bạn dùng nhiều nhất.'])
    + quiz([('Bạn thấy livestream một vụ đánh nhau ở cổng trường. Có nên chia sẻ để “cảnh báo”?', 'Không. Chia sẻ làm nạn nhân tổn thương thêm. Báo nhà trường, công an; giữ đường dẫn làm bằng chứng nếu cần.'),
            ('Bạn báo cáo một trang lừa đảo nhiều lần nhưng trang vẫn còn.', 'Báo thêm cho cơ quan chức năng (công an, trang tiếp nhận phản ánh lừa đảo) và cảnh báo người quen bằng cách không lộ thông tin nạn nhân.'),
            ('Bạn của bạn nhắn tin có ý định làm hại bản thân.', 'Trả lời ngay, hỏi bạn đang ở đâu, báo người lớn tin cậy; nếu nguy cấp gọi 115. Đây không phải chuyện giữ bí mật.')])
    + act('“Thấy sai, mình báo đúng nơi; mình giúp nạn nhân mà không phơi bày họ thêm lần nữa.”'),
}

L['bai12'] = {
    'title': 'Bài 12 · Dự án công dân số',
    'sub': 'Bạn có thể làm gì có ích cho trường, địa phương bằng kỹ năng số?',
    'html': tsum('Bạn tự làm một dự án nhỏ có ích thật, trong 2–3 tuần.', [
        'Chọn được một vấn đề thật.', 'Lập kế hoạch 6 bước có mục tiêu đo được.', 'Làm, đo kết quả và chia sẻ bài học.'])
    + card(1, 'Gợi ý dự án (làm cá nhân, 2–3 tuần; có thể nhờ bạn bè, người thân góp ý)',
           ul(['Hướng dẫn người lớn tuổi trong khu phố dùng VNeID và nhận diện cuộc gọi lừa đảo.',
               'Chiến dịch truyền thông “Kiểm chứng trước khi chia sẻ” cho trường: video ngắn, bài đăng.',
               'Bản đồ số các điểm cần sửa ở địa phương (đèn đường, ổ gà, rác thải) gửi kèm phản ánh tới chính quyền.',
               'Kho tài nguyên mở (ảnh, nhạc, mẫu thiết kế được phép dùng) cho câu lạc bộ truyền thông của trường.',
               'Bộ quy tắc ứng xử và quy trình xử lý vi phạm cho nhóm chat của khối.']))
    + F['du-an']
    + card(2, 'Kế hoạch của bạn',
           ol(['<b>Vấn đề:</b> Dùng dòng bạn viết ở phần Mở đầu, hoặc chọn từ danh sách trên.', '<b>Người bị ảnh hưởng:</b> Hỏi ít nhất 3 người: Họ gặp khó khăn gì?',
               '<b>Mục tiêu đo được:</b> Ví dụ “10 người lớn tuổi tự mở được VNeID”, “300 lượt xem video, 20 người làm bài kiểm tra nhỏ”.',
               '<b>Làm:</b> Chia thành việc nhỏ theo tuần.', '<b>Đo kết quả:</b> So với mục tiêu; ghi lại điều chưa đạt.', '<b>Chia sẻ:</b> Quay video 5 phút kể lại dự án.']))
    + '<div class="card warn"><div class="lbl">Yêu cầu bắt buộc</div><p>Có sự đồng ý của người xuất hiện trong ảnh, video; ghi nguồn mọi tài nguyên; không thu thập dữ liệu cá nhân quá mức cần cho dự án; người dưới 18 tuổi làm dự án ngoài cộng đồng nên có bố mẹ biết và đồng ý.</p></div>'
    + quiz([('Bạn muốn làm video hướng dẫn và quay mặt các cụ trong khu phố.', 'Hỏi ý kiến và xin phép từng người trước khi quay và đăng; ai không đồng ý thì không quay mặt.'),
            ('Dự án của bạn sau 2 tuần chỉ đạt một nửa mục tiêu.', 'Vẫn là kết quả đáng giá. Ghi lại vì sao, điều chỉnh mục tiêu hoặc cách làm; kể thật trong video tổng kết.'),
            ('Bạn muốn thu thập số điện thoại người tham gia để gửi nhắc nhở.', 'Chỉ thu khi thật cần, nói rõ mục đích, được họ đồng ý, và xóa khi dự án kết thúc.')])
    + act('“Mình dùng kỹ năng số để làm một việc có ích thật cho người quanh mình.”'),
}

BANK = [
    ('Bạn muốn chế ảnh thầy hiệu trưởng để phản đối quy định.', 'Bài 1', 'Phản đối quy định thì được, xúc phạm con người thì không.'),
    ('Tin “từ tháng sau cấm học sinh dùng mạng xã hội” lan truyền.', 'Bài 2', 'Tìm văn bản gốc, số hiệu, ngày hiệu lực.'),
    ('Reup video người khác kèm ghi nguồn.', 'Bài 3', 'Ghi nguồn không thay cho xin phép.'),
    ('Người xưng công an gọi video đòi mở VNeID.', 'Bài 4', 'Cúp máy, không đưa mã, mật khẩu.'),
    ('Tin nhắn “cập nhật VNeID mức 2, bấm link”.', 'Bài 4', 'Giả mạo: Chỉ cài từ kho ứng dụng chính thức.'),
    ('Trang làm hộ giấy tờ thu 500.000đ, xin ảnh căn cước.', 'Bài 5', 'Tự làm trên kênh chính thức .gov.vn.'),
    ('Mua hàng lỗi, shop chặn tin nhắn.', 'Bài 6', 'Khiếu nại lên sàn kèm bằng chứng.'),
    ('Shop online bán 200 triệu đồng/năm.', 'Bài 6', 'Dưới 500 triệu: không nộp thuế GTGT, TNCN, vẫn khai và ghi sổ.'),
    ('Nhãn hàng gửi quà để bạn đăng bài.', 'Bài 7', 'Nói rõ là quảng cáo, hợp tác.'),
    ('Bài viết có 10.000 bình luận đồng tình.', 'Bài 8', 'Số đông không thay cho bằng chứng.'),
    ('Nhóm rủ đánh giá 1 sao quán của đối thủ.', 'Bài 8', 'Từ chối: đánh giá sai sự thật là sai trái.'),
    ('Video AI “thầy giáo nói lời xúc phạm”.', 'Bài 9', 'Không chia sẻ, báo nhà trường xác minh.'),
    ('Quản trị viên định xóa mọi bài chê trường.', 'Bài 10', 'Chỉ xử lý bài vi phạm quy tắc, không xóa góp ý có lý lẽ.'),
    ('Livestream đánh nhau ở cổng trường.', 'Bài 11', 'Không chia sẻ; báo nhà trường, công an.'),
    ('Muốn quay mặt các cụ cho video dự án.', 'Bài 12', 'Xin phép từng người trước.'),
]

L['tongket'] = {
    'title': 'Tổng kết · Hồ sơ công dân số',
    'sub': 'Thử thách 15 tình huống, video dự án và trang cam kết công dân số',
    'html': tsum('Bạn ôn lại cả khóa, tổng kết dự án và thấy mình đã trưởng thành thế nào.', [
        'Làm 15 tình huống tổng hợp.', 'Quay video 5 phút trình bày dự án.', 'Chấm lại hồ sơ công dân số và viết trang cam kết.'])
    + '<section class="tcard tprac"><h4><span class="tn">★</span>15 tình huống tổng hợp</h4><p>Tự trả lời trước khi xem gợi ý. Đúng từ 12 tình huống trở lên là bạn đã sẵn sàng làm một công dân số tích cực.</p>'
    + ''.join(f'<div class="hmds-q"><p><b>{i}.</b> {q}</p><details><summary>Xem gợi ý</summary><p><b>{b}.</b> {a}</p></details></div>' for i, (q, b, a) in enumerate(BANK, 1))
    + '</section>'
    + F['ho-so']
    + card(1, 'Ba việc hoàn thành khóa học',
           ol(['<b>Video dự án 5 phút:</b> Vấn đề, việc đã làm, kết quả so với mục tiêu, điều bạn học được.', '<b>Chấm lại hồ sơ:</b> Tự chấm 4 trục và so với lần 1 ở phần Mở đầu.',
               '<b>Trang cam kết công dân số:</b> Gom 12 câu “Việc làm của công dân số” thành một trang; giữ ở nơi dễ thấy.']))
    + '<div class="card ok"><div class="lbl">Tự đánh giá</div><p>Tô 1 đến 3 ngôi sao: ★ Chưa chắc · ★★ Khá tự tin · ★★★ Rất tự tin.</p>'
    + ul(['Mình phân biệt được góp ý với xúc phạm, xuyên tạc.', 'Mình biết tra văn bản luật gốc.', 'Mình dùng tác phẩm của người khác đúng luật.', 'Mình bảo vệ được danh tính số.',
          'Mình tự làm được thủ tục trực tuyến.', 'Mình biết đòi quyền lợi người tiêu dùng.', 'Mình nhận ra quảng cáo đội lốt.', 'Mình nhận ra dư luận chế tạo.',
          'Mình dùng và đăng nội dung AI có trách nhiệm.', 'Mình góp phần vào văn hóa mạng tốt.', 'Mình biết báo cáo đúng nơi.', 'Mình đã làm một dự án có ích.'])
    + '<p>Câu nào chỉ có 1 sao, bạn mở lại bài đó học thêm một lần.</p></div>',
}

L['phuhuynh'] = {
    'title': 'Dành cho phụ huynh · Từ con trong nhà đến công dân ngoài xã hội',
    'sub': 'Đồng hành khi con tự làm thủ tục, kiếm tiền và lên tiếng trên mạng',
    'html': '<div class="tsum"><div class="tsum-l">Điều quan trọng nhất</div><p>Tuổi 16–18, con quan tâm đến lẽ phải, thích tranh luận và muốn được đối xử như người lớn. Tranh luận với con về vấn đề xã hội là cơ hội để con học suy nghĩ có căn cứ, không phải thách thức với bố mẹ.</p></div>'
    + F['bo-me']
    + card(1, 'Khi tranh luận với con', ul(['Hỏi “con lấy thông tin ở đâu?” trước khi nói con đúng hay sai.', 'Đưa thêm một góc nhìn, không ép con theo.',
                                           'Chấp nhận con có quan điểm khác, nhưng cùng thống nhất ranh giới pháp luật: Không xúc phạm, không bịa đặt, không kích động.']))
    + card(2, 'Khi con tự làm thủ tục', ul(['Hướng dẫn một lần, rồi để con tự làm: Căn cước, VNeID, đăng ký thi, tạm trú khi đi học xa.',
                                           'Dặn con không bao giờ đưa mã OTP, mật khẩu VNeID cho ai, kể cả người xưng là cơ quan nhà nước.']))
    + card(3, 'Khi con kiếm tiền trên mạng', ul(['Cùng con đọc hợp đồng với nhãn hàng, điều kiện của nền tảng.', 'Nhắc con ghi rõ khi nội dung là quảng cáo; giữ sổ doanh thu.',
                                                'Người dưới 18 tuổi ký hợp đồng, kinh doanh nên có bố mẹ cùng tham gia.']))
    + card(4, 'Khi con lên tiếng trên mạng', ul(['Khuyến khích con nói đúng kênh, có căn cứ.', 'Nhắc con rằng từ đủ 16 tuổi, con chịu trách nhiệm hình sự về mọi tội phạm; lời nói trên mạng cũng có hậu quả thật.']))
    + card(5, 'Dấu hiệu cần chú ý', ul(['Con bị cuốn vào nhóm cực đoan, có lời lẽ thù hằn.', 'Con bị tấn công tập thể trên mạng, thu mình, lo âu.',
                                      'Con được lôi kéo tham gia “chiến dịch” đăng bài, bình luận có trả tiền.'])
           + '<p>Khi thấy dấu hiệu, hãy nói chuyện riêng và lắng nghe trước. Nếu con bị đe dọa, lừa đảo: Giữ bằng chứng, cùng con báo công an. Người dưới 16 tuổi có thể gọi <b>111</b>.</p>')
    + card(6, 'Cách đồng hành với khóa học', ul(['Mỗi tuần 2 bài là vừa. Bố mẹ có thể học cùng Bài 4, 5, 6 vì đây cũng là việc người lớn làm hằng ngày.',
                                               'Hỏi con về một tình huống trong bài thay vì hỏi “học đến đâu rồi”.', 'Xem video dự án của con ở bài Tổng kết, khen nỗ lực, không chấm điểm.'])),
}

ORDER = ['tongquan', 'bai1', 'bai2', 'bai3', 'bai4', 'bai5', 'bai6', 'bai7', 'bai8', 'bai9', 'bai10', 'bai11', 'bai12', 'tongket', 'phuhuynh']
out = {k: {'title': L[k]['title'], 'sub': L[k]['sub'], 'html': L[k]['html']} for k in ORDER}

text = ' '.join(re.sub(r'<[^>]+>', ' ', v['html']) for v in out.values())
for bad in ['Chia nhóm', 'phiếu học tập', 'nhóm 3–5 bạn']:
    assert bad not in text, bad
for k, v in out.items():
    assert v['html'].count('<svg') == v['html'].count('aria-label='), k

js = ('// Giáo trình "Công dân số" (học sinh 16–18 tuổi): mở đầu, 12 bài, tổng kết và phần dành cho phụ huynh; có hình minh họa SVG.\n'
      '// Sinh bởi tools/build-cong-dan-so.py (hình trong tools/cds_figs.py); đừng sửa tay.\n'
      'window.CONG_DAN_SO = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
(ROOT / 'renderer/cong-dan-so-content.js').write_text(js, encoding='utf8')
print({k: (len(v['html']), v['html'].count('<svg')) for k, v in out.items()})
