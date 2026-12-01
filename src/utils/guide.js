// Thư viện hướng dẫn sử dụng: dữ liệu tĩnh và tìm kiếm không phân biệt dấu.
export const guideCategories = [
  {
    id: 'bat-dau',
    title: 'Bắt đầu',
    summary: 'Tài khoản, đăng nhập và giao diện.',
    articles: [
      {
        id: 'tao-tai-khoan',
        title: 'Tạo tài khoản mới',
        steps: [
          'Ở trang Đăng nhập, bấm "Tạo tài khoản".',
          'Nhập Tên hiển thị (1–100 ký tự). Tên này hiện với mọi người trong cuộc họp.',
          'Nhập Tên đăng nhập 3–50 ký tự, chỉ gồm chữ a-z, số và dấu . _ -.',
          'Nhập mật khẩu 8–200 ký tự, nhập lại cho khớp rồi bấm "Tạo tài khoản".',
        ],
        tips: [
          'Báo "Tên đăng nhập đã tồn tại" nghĩa là tên đó đã có người dùng, hãy chọn tên khác.',
          'Tài khoản tự đăng ký có hạng Thường.',
        ],
        keywords: 'đăng ký register signup',
      },
      {
        id: 'dang-nhap',
        title: 'Đăng nhập và đăng xuất',
        steps: [
          'Nhập Tên đăng nhập và Mật khẩu, bấm "Đăng nhập →".',
          'Để đăng xuất, bấm vào tên của bạn ở góc trên bên phải rồi chọn "Đăng xuất".',
        ],
        tips: [
          'Khi thấy "Phiên đăng nhập đã hết hạn", hãy đăng nhập lại. Nếu bạn đang mở link mời, hệ thống sẽ đưa bạn trở lại cuộc họp đó.',
        ],
        keywords: 'login logout mật khẩu phiên',
      },
      {
        id: 'hang-tai-khoan',
        title: 'Hạng tài khoản: Thường, Pro, Quản trị',
        steps: [
          'Xem hạng hiện tại trong menu tài khoản (bấm vào tên ở góc trên).',
          'Thường: tạo được cuộc họp ngay, mỗi cuộc họp tối đa 15 phút, chưa dùng được Lên lịch.',
          'Pro: không bị giới hạn 15 phút.',
          'Quản trị: như Pro, thêm quyền tạo tài khoản và đổi hạng tài khoản.',
        ],
        tips: ['Muốn nâng hạng, hãy liên hệ quản trị viên của đơn vị.'],
        keywords: 'basic pro admin giới hạn 15 phút nâng cấp',
      },
      {
        id: 'doi-thong-tin',
        title: 'Đổi tên hiển thị hoặc mật khẩu',
        steps: [
          'Mở menu tài khoản, chọn "Tài khoản của tôi".',
          'Sửa thông tin cần đổi. Khi đổi mật khẩu, bạn cần nhập mật khẩu hiện tại.',
          'Lưu thay đổi.',
        ],
        keywords: 'hồ sơ profile account password',
      },
      {
        id: 'giao-dien',
        title: 'Chuyển giao diện sáng / tối',
        steps: [
          'Bấm biểu tượng mặt trời / mặt trăng ở góc trên.',
          'Lựa chọn được ghi nhớ trên trình duyệt này.',
        ],
        keywords: 'theme dark light sáng tối',
      },
    ],
  },
  {
    id: 'cuoc-hop',
    title: 'Tạo và tham gia cuộc họp',
    summary: 'Mở phòng, mời người khác và vào phòng.',
    articles: [
      {
        id: 'tao-cuoc-hop',
        title: 'Tạo cuộc họp mới',
        steps: [
          'Ở trang chủ, bấm "Cuộc họp mới".',
          'Nhập Tiêu đề cuộc họp và Số người tối đa.',
          'Tùy chọn: tìm và thêm đồng chủ trì để họ cùng quản lý phòng.',
          'Giữ "Bật phòng chờ" nếu muốn duyệt từng người trước khi vào.',
          'Bấm "Tạo và vào phòng →". Bạn là chủ trì của cuộc họp.',
        ],
        tips: ['Tài khoản Thường: cuộc họp tự kết thúc sau 15 phút, có cảnh báo khi còn 2 phút.'],
        keywords: 'new meeting tạo phòng host chủ trì',
      },
      {
        id: 'moi-nguoi',
        title: 'Mời người khác vào cuộc họp',
        steps: [
          'Ở trang chủ, bấm "Sao chép link mời" trên thẻ cuộc họp; hoặc trong phòng, mở Người tham gia và bấm "Mời".',
          'Gửi link cho người được mời qua chat, email…',
        ],
        tips: ['Người nhận không cần tài khoản: họ có thể vào với tư cách khách.'],
        keywords: 'invite link chia sẻ mã',
      },
      {
        id: 'tham-gia',
        title: 'Tham gia bằng link hoặc mã',
        steps: [
          'Mở link mời trực tiếp trên trình duyệt; hoặc ở trang chủ bấm "Tham gia".',
          'Dán link hoặc nhập mã cuộc họp, bấm "Tham gia →".',
          'Các cuộc họp bạn đang tham gia cũng hiện ở mục "Cuộc họp đang diễn ra", bấm "Vào".',
        ],
        keywords: 'join mã code link',
      },
      {
        id: 'tham-gia-khach',
        title: 'Tham gia với tư cách khách (không cần tài khoản)',
        steps: [
          'Mở link mời, chọn "Tham gia với tư cách khách".',
          'Nhập tên của bạn rồi bấm "Tham gia".',
          'Nếu phòng bật phòng chờ, hãy đợi chủ trì cho vào. Bấm "Hủy chờ" nếu muốn thôi.',
        ],
        tips: ['Khách không được cấp quyền đồng chủ trì hay nhận chuyển chủ trì.'],
        keywords: 'guest khách phòng chờ',
      },
      {
        id: 'xem-truoc',
        title: 'Kiểm tra mic và camera trước khi vào',
        steps: [
          'Trước khi vào phòng luôn có bước xem trước, mic và camera mặc định tắt.',
          'Bấm "Bật tiếng" / "Bật video" để thử, chọn thiết bị nếu máy có nhiều mic/camera.',
          'Bấm "Vào cuộc họp".',
        ],
        tips: ['Nút bị khóa kèm lý do "Chủ trì đã khóa quyền…" nghĩa là chủ trì chưa cho phép bật.'],
        keywords: 'preview micro camera thiết bị',
      },
    ],
  },
  {
    id: 'trong-phong',
    title: 'Trong phòng họp',
    summary: 'Các nút trên thanh công cụ.',
    articles: [
      {
        id: 'mic-camera',
        title: 'Bật/tắt mic, camera và đổi thiết bị',
        steps: [
          'Bấm Mic hoặc Camera ở thanh công cụ phía dưới để bật/tắt.',
          'Bấm mũi tên nhỏ cạnh nút để chọn micro, loa hoặc camera khác.',
        ],
        tips: ['Không nghe thấy âm thanh? Bấm "Bấm để nghe âm thanh cuộc họp" nếu thông báo này hiện.'],
        keywords: 'mute unmute loa speaker microphone',
      },
      {
        id: 'bo-cuc',
        title: 'Đổi bố cục Người nói / Lưới',
        steps: [
          'Dùng menu bố cục ở thanh trên cùng.',
          'Người nói: phóng to người đang nói. Lưới: chia đều tất cả các ô video.',
        ],
        keywords: 'layout gallery speaker view',
      },
      {
        id: 'chia-se-man-hinh',
        title: 'Chia sẻ màn hình',
        steps: [
          'Bấm "Chia sẻ màn hình", chọn cửa sổ, tab hoặc toàn màn hình rồi xác nhận.',
          'Bấm "Mở rộng" để phóng to vùng trình chiếu, "Thu gọn hàng camera" để ẩn hàng video.',
          'Bấm "Dừng chia sẻ" khi xong.',
        ],
        tips: ['Trên điện thoại, trình duyệt thường không hỗ trợ chia sẻ màn hình.'],
        keywords: 'share screen trình chiếu present',
      },
      {
        id: 'tro-chuyen',
        title: 'Trò chuyện trong phòng',
        steps: [
          'Bấm "Trò chuyện" để mở bảng tin nhắn.',
          'Gõ nội dung, nhấn Enter để gửi; Shift + Enter để xuống dòng.',
        ],
        tips: ['"Chỉ xem" nghĩa là chủ trì đã tắt quyền gửi tin nhắn.'],
        keywords: 'chat tin nhắn message',
      },
      {
        id: 'gio-tay',
        title: 'Giơ tay phát biểu',
        steps: ['Bấm "Giơ tay". Chủ trì sẽ thấy biểu tượng ✋ cạnh tên bạn.', 'Bấm "Hạ tay" khi xong.'],
        keywords: 'raise hand phát biểu',
      },
      {
        id: 'roi-phong',
        title: 'Rời cuộc họp',
        steps: [
          'Bấm nút đỏ "Rời".',
          'Chủ trì bấm "Kết thúc" sẽ có hai lựa chọn: Rời cuộc họp, hoặc Kết thúc cuộc họp cho mọi người (cần xác nhận).',
        ],
        keywords: 'leave end thoát kết thúc',
      },
    ],
  },
  {
    id: 'chu-tri',
    title: 'Dành cho chủ trì',
    summary: 'Quản lý người tham gia và bảo mật phòng.',
    articles: [
      {
        id: 'phong-cho',
        title: 'Duyệt người trong phòng chờ',
        steps: [
          'Khi có người xin vào, thông báo hiện ở trên; bấm "Xem".',
          'Trong bảng Người tham gia, mục Phòng chờ ở đầu: bấm "Cho vào" hoặc "Xóa".',
        ],
        keywords: 'waiting room lobby duyệt admit',
      },
      {
        id: 'quan-ly-nguoi-tham-gia',
        title: 'Quản lý người tham gia',
        steps: [
          'Mở "Người tham gia", rê chuột (hoặc chạm) vào một người.',
          'Chọn Tắt mic, hoặc mở "Thêm ▾" để: Tắt camera, Khóa/Mở quyền phát, Cấp/Thu hồi đồng chủ trì, Hạ tay, Mời ra khỏi phòng, Chuyển chủ trì.',
          'Ở chân bảng: "Tắt tiếng tất cả", "Hạ tay tất cả".',
        ],
        tips: ['Chỉ chủ trì chuyển được quyền chủ trì, và chỉ cho người có tài khoản (không phải khách).'],
        keywords: 'kick mute all cohost đồng chủ trì chuyển quyền',
      },
      {
        id: 'bao-mat',
        title: 'Bảo mật & cài đặt phòng',
        steps: [
          'Bấm "Bảo mật" trên thanh công cụ.',
          'Bật/tắt: Khóa phòng, Bật phòng chờ, Cho phép bật mic, Cho phép bật camera, Cho phép chia sẻ màn hình, Cho phép gửi tin nhắn.',
        ],
        keywords: 'security lock khóa cài đặt settings quyền',
      },
    ],
  },
  {
    id: 'quan-tri',
    title: 'Quản trị hệ thống',
    summary: 'Chỉ dành cho tài khoản Quản trị.',
    articles: [
      {
        id: 'tao-tai-khoan-quan-tri',
        title: 'Tạo tài khoản cho người khác',
        steps: ['Mở menu tài khoản, chọn "Tạo tài khoản".', 'Điền thông tin, chọn hạng và lưu.'],
        keywords: 'admin create user',
      },
      {
        id: 'doi-hang',
        title: 'Tìm tài khoản và đổi hạng',
        steps: [
          'Mở menu tài khoản, chọn "Quản lý tài khoản".',
          'Nhập tên hoặc tên đăng nhập để tìm.',
          'Chọn hạng mới ở cột Hạng; thay đổi được lưu ngay.',
        ],
        tips: ['Hệ thống luôn phải còn ít nhất một quản trị viên.'],
        keywords: 'admin role phân quyền nâng hạng',
      },
    ],
  },
  {
    id: 'su-co',
    title: 'Khắc phục sự cố',
    summary: 'Các lỗi thường gặp.',
    articles: [
      {
        id: 'khong-co-mic-camera',
        title: 'Không bật được mic hoặc camera',
        steps: [
          'Bấm biểu tượng ổ khóa trên thanh địa chỉ, cho phép Micro và Camera, rồi tải lại trang.',
          'Đóng các ứng dụng khác đang dùng camera (Zalo, Teams…).',
          'Kiểm tra quyền của trình duyệt trong cài đặt hệ điều hành (macOS: Cài đặt hệ thống → Quyền riêng tư & Bảo mật).',
          'Nếu nút bị khóa có lý do "Chủ trì đã tắt tính năng này", hãy nhờ chủ trì mở quyền.',
        ],
        keywords: 'permission denied quyền không thấy hình không nghe',
      },
      {
        id: 'khong-vao-duoc',
        title: 'Không vào được cuộc họp',
        steps: [
          'Kiểm tra link/mã đúng và đầy đủ.',
          '"Cuộc họp chưa bắt đầu": hãy để trang mở, bạn sẽ được vào tự động khi tới giờ.',
          'Đang chờ lâu ở phòng chờ: nhắn chủ trì để được duyệt.',
          'Phòng có thể đã bị khóa hoặc đã đủ số người tối đa.',
        ],
        keywords: 'join lỗi locked full chờ',
      },
      {
        id: 'mang-yeu',
        title: 'Hình ảnh giật, âm thanh chập chờn',
        steps: [
          'Tắt camera để giảm băng thông.',
          'Dùng mạng ổn định, tránh tải file lớn trong lúc họp.',
          'Dùng phiên bản mới của Chrome, Edge, Safari hoặc Firefox.',
        ],
        keywords: 'lag mạng chậm network',
      },
    ],
  },
]

export function normalizeText(value = '') {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}

function articleText(category, article) {
  return normalizeText(
    [category.title, article.title, ...article.steps, ...(article.tips || []), article.keywords || ''].join(' '),
  )
}

// Trả về danh mục chỉ gồm các bài khớp mọi từ trong truy vấn (bỏ dấu tiếng Việt).
export function searchGuide(query, categories = guideCategories) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean)
  if (!words.length) return categories
  return categories
    .map((category) => ({
      ...category,
      articles: category.articles.filter((article) => {
        const text = articleText(category, article)
        return words.every((word) => text.includes(word))
      }),
    }))
    .filter((category) => category.articles.length)
}
