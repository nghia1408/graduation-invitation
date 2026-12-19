// Thông tin và bộ 12 ảnh tốt nghiệp đã được chủ thiệp xác nhận.
// Sự kiện: 27/12/2026, 14:00–16:00.
const photos = [
  {
    src: "/images/khanh-ngan/imgl5978.webp",
    alt: "Khánh Ngân mỉm cười, chạm nhẹ vào mũ tốt nghiệp",
    caption: "Một chương mới bắt đầu",
    width: 1067, height: 1600,
  },
  {
    src: "/images/khanh-ngan/imgl6050.webp",
    alt: "Khánh Ngân trong áo tốt nghiệp trên thảm cỏ xanh",
    caption: "Giữ lại một ngày thật xanh",
    width: 1600, height: 1067,
  },
  {
    src: "/images/khanh-ngan/imgl6069.webp",
    alt: "Khánh Ngân mặc áo tốt nghiệp, ngồi bên những bậc đá",
    caption: "Thanh xuân ở lại trong từng khoảnh khắc",
    width: 1067, height: 1600,
  },
  {
    src: "/images/khanh-ngan/imgl6855.webp",
    alt: "Khánh Ngân mỉm cười trong váy trắng và khăn tốt nghiệp",
    caption: "Cảm ơn vì đã cùng mình đi qua những ngày đẹp nhất",
    width: 1067, height: 1600,
  },
  {
    src: "/images/khanh-ngan/imgl6017.webp",
    alt: "Khánh Ngân cầm khăn tốt nghiệp có tên của mình",
    caption: "Tự hào với hành trình đã qua",
    width: 1067, height: 1600,
  },
  {
    src: "/images/khanh-ngan/imgl6059.webp",
    alt: "Chân dung Khánh Ngân đội mũ tốt nghiệp trên nền cỏ xanh",
    caption: "Nụ cười cho một cột mốc đáng nhớ",
    width: 1600, height: 1067,
  },
  {
    src: "/images/khanh-ngan/imgl6175.webp",
    alt: "Khánh Ngân trong váy trắng giữa hành lang đá",
    caption: "Một chút dịu dàng giữa những ngày rực rỡ",
    width: 1067, height: 1600,
  },
  {
    src: "/images/khanh-ngan/imgl6257.webp",
    alt: "Chân dung Khánh Ngân mỉm cười trong nắng",
    caption: "Mang theo nắng trên hành trình mới",
    width: 1067, height: 1600,
  },
  {
    src: "/images/khanh-ngan/imgl6449.webp",
    alt: "Khánh Ngân ngoảnh lại bên lan can và tường đá",
    caption: "Ngoảnh lại, chỉ thấy những điều thương",
    width: 1067, height: 1600,
  },
  {
    src: "/images/khanh-ngan/imgl6558.webp",
    alt: "Khánh Ngân nhìn lại, cầm khăn tốt nghiệp dưới tán cây",
    caption: "Gửi lại một lời chào thanh xuân",
    width: 1067, height: 1600,
  },
  {
    src: "/images/khanh-ngan/imgl5787.webp",
    alt: "Khánh Ngân trong váy trắng giữa không gian ánh đèn ấm",
    caption: "Những ước mơ vẫn đang lấp lánh",
    width: 1067, height: 1600,
  },
  {
    src: "/images/khanh-ngan/imgl6830.webp",
    alt: "Khánh Ngân đưa khăn tốt nghiệp về phía máy ảnh",
    caption: "Hẹn gặp nhau ở một chương thật đẹp",
    width: 1067, height: 1600,
  },
];

export const invitation = {
  isDemo: false,
  student: {
    fullName: "Huỳnh Khánh Ngân",
    signature: "Khánh Ngân",
    initials: "KN",
    major: "Khai thác vận tải",
    classYears: "2023 — 2026",
  },
  university: {
    name: "Trường Đại học Giao thông vận tải TP. Hồ Chí Minh",
    coverName: "ĐH Giao thông vận tải TP.HCM",
    englishName: "University of Transport Ho Chi Minh City",
    logo: "/logo/uth-transparent.png",
  },
  event: {
    date: "2026-12-27",
    time: "14:00",
    endTime: "16:00",
    timezone: "Asia/Ho_Chi_Minh",
    venue: "Cơ sở Võ Oanh",
    address: "Số 2, đường Võ Oanh, P. Thạnh Mỹ Tây, TP. HCM",
    mapsUrl: "https://www.google.com/maps?cid=13475147582304102812",
    mapsEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.0878860737325!2d106.71436180983827!3d10.804580658630785!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317528a3fbdbffff%3A0xbb015754eb33299c!2zVFLGr-G7nE5HIMSQ4bqgSSBI4buMQyBHSUFPIFRIw5RORyBW4bqsTiBU4bqiSSBUUC4gSENNIFBow7JuZyBDw7RuZyB0w6FjIFNpbmggdmnDqm4!5e0!3m2!1svi!2s!4v1797388182688!5m2!1svi!2s",
  },
  defaultGuest: "Bạn thương mến",
  invitationText:
    "Một hành trình khép lại, ngàn ước mơ mở ra. Mình rất mong có bạn bên cạnh trong khoảnh khắc đặc biệt này — ngày mình chính thức tốt nghiệp.",
  letter: {
    greeting: "Gửi những người mình thương,",
    paragraphs: [
      "Vậy là những ngày tháng đại học đã sắp trở thành một miền ký ức. Mình vẫn nhớ những buổi sáng vội đến giảng đường, những đêm cùng nhau chạy deadline, và cả những lần bật cười vì những điều thật nhỏ.",
      "Cảm ơn gia đình đã luôn là nơi để trở về. Cảm ơn thầy cô vì những bài học không chỉ nằm trên trang sách. Và cảm ơn bạn — vì đã xuất hiện, đồng hành và khiến thanh xuân của mình trở nên đáng nhớ.",
      "Ngày tốt nghiệp không chỉ là dấu chấm hết của một hành trình, mà còn là lời chào dành cho những điều mới mẻ. Mình mong được cùng bạn lưu lại một tấm hình, một cái ôm và một kỷ niệm thật đẹp trong ngày hôm ấy.",
    ],
    closing: "Với tất cả yêu thương,",
  },
  thankYou:
    "Cảm ơn bạn đã là một phần trong hành trình của mình. Hẹn gặp bạn trong ngày thật đặc biệt nhé!",
  photos,
  heroImage: photos[0],
  groupImage: photos[1],
  memoryPortrait: photos[2],
  thankYouImage: photos[3],
  galleryPhotos: [photos[4], photos[6], photos[7], photos[8], photos[9], photos[11]],
  filmPhotos: [photos[4], photos[7], photos[8], photos[9], photos[10], photos[11]],
  music: {
    src: "/music/a-new-chapter.mp3",
    title: "A new chapter · Nhạc không lời",
  },
  playback: { speed: 55, delay: 1800 }, // Tốc độ px/giây và thời gian chờ lúc bắt đầu (ms).
  seo: {
    title: "Huỳnh Khánh Ngân · Thiệp mời tốt nghiệp UTH",
    description:
      "Cùng Huỳnh Khánh Ngân lưu giữ khoảnh khắc tốt nghiệp ngành Khai thác vận tải tại Trường Đại học Giao thông vận tải TP. Hồ Chí Minh.",
    image: photos[5].src,
    siteUrl: "https://totnghiep.minhnghia.click/",
  },
};
