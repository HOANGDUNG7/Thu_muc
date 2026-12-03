import React, { useEffect, useMemo, useState } from 'react';
import '../styles/shop.css';
import { Link, useLocation } from 'react-router-dom';
import { SITE } from '../config/site.js';
import { money } from '../lib/format.js';
import { useCatalog } from '../context/CatalogContext.jsx';
import { Breadcrumbs } from '../components/ui/common.jsx';
import Icon from '../components/ui/Icon.jsx';

const QUICK_SEARCH_TAGS = [
  'Miễn phí vận chuyển',
  'VietQR',
  'VNPAY',
  'Hủy đơn hàng',
  'Bảo hành 1 đổi 1',
  'Hóa đơn A4',
];

const TOPIC_CARDS = [
  {
    id: 'van-chuyen',
    icon: 'truck',
    title: 'Vận chuyển & Giao nhận',
    desc: 'Biểu phí, thời gian giao hàng và quy định đồng kiểm.',
  },
  {
    id: 'thanh-toan',
    icon: 'creditCard',
    title: 'Thanh toán & Hóa đơn',
    desc: 'COD, chuyển khoản VietQR 24/7, VNPAY và in hóa đơn A4.',
  },
  {
    id: 'huy-don',
    icon: 'rotateCcw',
    title: 'Hủy đơn & Đổi trả',
    desc: 'Chủ động hủy đơn trực tuyến và đổi mới 15 ngày đầu.',
  },
  {
    id: 'bao-hanh',
    icon: 'shieldCheck',
    title: 'Bảo hành chính hãng',
    desc: 'Bảo hành 12–24 tháng, quy trình tiếp nhận 3 bước.',
  },
  {
    id: 'bao-mat',
    icon: 'lock',
    title: 'Bảo vệ dữ liệu cá nhân',
    desc: 'Cam kết an toàn thông tin theo Nghị định 13/2023/NĐ-CP.',
  },
  {
    id: 'lien-he',
    icon: 'phone',
    title: 'Liên hệ & Showroom',
    desc: 'Tổng đài tư vấn, email CSKH và địa chỉ tiếp nhận.',
  },
];

const SIDEBAR_ITEMS = [
  { id: 'faq', label: 'Câu hỏi thường gặp (FAQ)', icon: 'helpCircle' },
  { id: 'van-chuyen', label: 'Vận chuyển & Giao nhận', icon: 'truck' },
  { id: 'thanh-toan', label: 'Thanh toán & Hóa đơn', icon: 'creditCard' },
  { id: 'huy-don', label: 'Hủy đơn & Đổi trả', icon: 'rotateCcw' },
  { id: 'bao-hanh', label: 'Bảo hành chính hãng', icon: 'shieldCheck' },
  { id: 'bao-mat', label: 'Bảo vệ dữ liệu cá nhân', icon: 'lock' },
  { id: 'lien-he', label: 'Liên hệ & Showroom', icon: 'phone' },
];

function normalizeKeyword(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export default function Support() {
  const { config } = useCatalog();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState('faq-ship');
  const [activeSection, setActiveSection] = useState('faq');

  const clean = (val, fallback) => {
    const text = String(val || '').trim();
    if (!text || /\(cập nhật\)/i.test(text)) return fallback;
    return text.replace(/novatek/gi, SITE.name);
  };

  const storeName = clean(config?.storeName, SITE.name);
  const hotline = clean(config?.hotline, SITE.contact.hotline);
  const email = clean(config?.email, SITE.contact.email);
  const address = clean(config?.address, SITE.contact.address);
  const telHref = `tel:${hotline.replace(/\s+/g, '')}`;

  const shippingFee = Number(config?.shippingFee ?? 30000);
  const freeThreshold = Number(config?.freeShippingThreshold ?? 500000);
  const transferHours = Number(config?.bankTransferDeadlineHours ?? 24);

  const faqItems = useMemo(
    () => [
      {
        id: 'faq-ship',
        category: 'Vận chuyển',
        question: 'Đơn hàng bao nhiêu thì được miễn phí vận chuyển toàn quốc?',
        answer:
          freeThreshold > 0
            ? `Phí vận chuyển tiêu chuẩn là ${money(shippingFee)}/đơn hàng. Mọi đơn hàng có giá trị từ ${money(freeThreshold)} trở lên đều được miễn phí vận chuyển toàn quốc và hệ thống tự động áp dụng ngay tại bước Giỏ hàng & Thanh toán.`
            : `Phí vận chuyển tiêu chuẩn là ${money(shippingFee)}/đơn hàng và được hiển thị minh bạch tại bước Giỏ hàng trước khi bạn xác nhận đặt mua.`,
      },
      {
        id: 'faq-check',
        category: 'Giao nhận',
        question: 'Tôi có được kiểm tra sản phẩm trước khi thanh toán COD không?',
        answer:
          'Có. Qubix hỗ trợ đồng kiểm ngoại quan cùng nhân viên giao nhận trước khi thanh toán. Quý khách vui lòng kiểm tra đúng mẫu mã, phiên bản màu sắc/cấu hình, tình trạng hộp nguyên vẹn và hóa đơn đi kèm (không bóc seal nhà sản xuất đối với sản phẩm nguyên seal trước khi nhận).',
      },
      {
        id: 'faq-payment',
        category: 'Thanh toán',
        question: 'Chuyển khoản VietQR 24/7 hoặc thanh toán VNPAY có an toàn không? Quá hạn thì sao?',
        answer: `Khi chọn chuyển khoản VietQR, hệ thống tạo mã QR điền sẵn số tài khoản, số tiền và mã đơn hàng giúp hạn chế sai sót. Với VNPAY, giao dịch được xác thực qua cổng thanh toán bảo mật và cập nhật trạng thái tự động. Đơn chuyển khoản chưa hoàn tất sau ${transferHours} giờ sẽ tự động hủy để hoàn lại tồn kho.`,
      },
      {
        id: 'faq-cancel',
        category: 'Đơn hàng',
        question: 'Làm thế nào để hủy đơn hàng đã đặt trên Qubix?',
        answer:
          'Bạn truy cập mục Tài khoản → Đơn hàng của tôi, chọn đơn hàng đang ở trạng thái “Chờ xác nhận” và nhấn “Hủy đơn hàng”. Tồn kho sẽ được hoàn lại ngay lập tức. Nếu đơn đã chuyển sang “Đã xác nhận”, “Đang đóng gói” hoặc “Đang giao hàng”, vui lòng gọi Hotline để CSKH hỗ trợ xử lý.',
      },
      {
        id: 'faq-warranty',
        category: 'Bảo hành',
        question: 'Sản phẩm gặp lỗi phần cứng trong 15 ngày đầu được xử lý ra sao?',
        answer:
          'Qubix áp dụng chính sách 1 đổi 1 trong 15 ngày đầu tiên nếu sản phẩm phát sinh lỗi phần cứng từ nhà sản xuất (có xác nhận kỹ thuật). Sản phẩm cần giữ đầy đủ hộp, phụ kiện đi kèm và không bị rơi vỡ, móp méo hay vào chất lỏng.',
      },
      {
        id: 'faq-invoice',
        category: 'Hóa đơn',
        question: 'Tôi có thể xem và in hóa đơn mua hàng A4 hoặc yêu cầu hóa đơn VAT ở đâu?',
        answer:
          'Ngay sau khi đặt hàng, bạn có thể mở chi tiết đơn trong mục “Đơn hàng của tôi” và nhấn “In hóa đơn” để xuất phiếu hóa đơn chuẩn khổ A4. Nếu cần xuất hóa đơn VAT điện tử cho doanh nghiệp, hãy ghi chú mã số thuế khi đặt hàng hoặc gửi mã đơn về email CSKH trong vòng 24 giờ.',
      },
      {
        id: 'faq-serial',
        category: 'Bảo hành',
        question: 'Đi bảo hành có cần mang phiếu bảo hành giấy không?',
        answer:
          'Không bắt buộc. Qubix quản lý bảo hành điện tử theo mã đơn hàng, số điện thoại đặt mua và số Serial/IMEI của thiết bị. Bạn chỉ cần cung cấp số điện thoại hoặc mã đơn hàng khi liên hệ trung tâm hỗ trợ hoặc mang máy tới cửa hàng.',
      },
    ],
    [shippingFee, freeThreshold, transferHours]
  );

  const filteredFaqs = useMemo(() => {
    const q = normalizeKeyword(query);
    if (!q) return faqItems;
    return faqItems.filter((item) =>
      normalizeKeyword(`${item.category} ${item.question} ${item.answer}`).includes(q)
    );
  }, [faqItems, query]);

  useEffect(() => {
    const rawHash = (location.hash || '').replace(/^#/, '');
    if (!rawHash) return;
    const normalizedId = rawHash === 'doi-tra' ? 'huy-don' : rawHash;
    setActiveSection(normalizedId);
    const el = document.getElementById(normalizedId);
    if (el) {
      window.setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [location.hash]);

  const jumpTo = (id) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleQuickTag = (tag) => {
    setQuery(tag);
    jumpTo('faq');
  };

  return (
    <main className="standalone-page support-page">
      <Breadcrumbs items={[{ label: 'Trang chủ', to: '/' }, { label: 'Trung tâm hỗ trợ' }]} />

      <section className="support-hero">
        <div className="support-hero-inner">
          <span className="support-hero-eyebrow">
            <Icon name="support" size={14} />
            <span>Hỗ trợ khách hàng chính thức</span>
          </span>
          <h1>Trung tâm hỗ trợ {storeName}</h1>
          <p className="support-hero-sub">
            Tra cứu nhanh chính sách giao hàng, thanh toán, đổi trả, bảo hành chính hãng và các câu hỏi thường gặp.
          </p>

          <div className="support-search-box" role="search">
            <Icon name="search" size={18} className="support-search-icon" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nhập từ khóa cần tìm: vận chuyển, VietQR, VNPAY, hủy đơn, bảo hành, hóa đơn..."
              aria-label="Tìm kiếm câu hỏi hỗ trợ"
            />
            {query && (
              <button
                type="button"
                className="support-search-clear"
                onClick={() => setQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
              >
                ×
              </button>
            )}
          </div>

          <div className="support-quick-tags" aria-label="Chủ đề tìm kiếm phổ biến">
            <span>Phổ biến:</span>
            {QUICK_SEARCH_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                className={query === tag ? 'active' : ''}
                onClick={() => handleQuickTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="support-hero-actions">
            <Link to="/tai-khoan/don-hang" className="support-hero-btn primary-btn">
              <Icon name="orders" size={16} />
              <span>Tra cứu đơn hàng của tôi</span>
            </Link>
            <a href={telHref} className="support-hero-btn ghost-btn">
              <Icon name="phone" size={16} />
              <span>Tổng đài: {hotline}</span>
            </a>
          </div>
        </div>
      </section>

      <nav className="support-topic-grid" aria-label="Danh mục hỗ trợ nhanh">
        {TOPIC_CARDS.map((card) => (
          <a
            key={card.id}
            href={`#${card.id}`}
            className={`support-topic-card${activeSection === card.id ? ' active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              jumpTo(card.id);
            }}
          >
            <span className="support-topic-icon" aria-hidden="true">
              <Icon name={card.icon} size={20} />
            </span>
            <div className="support-topic-copy">
              <strong>{card.title}</strong>
              <p>{card.desc}</p>
            </div>
            <Icon name="chevronRight" size={16} className="support-topic-arrow" />
          </a>
        ))}
      </nav>

      <div className="support-layout">
        <aside className="support-sidebar" aria-label="Mục lục trang hỗ trợ">
          <div className="support-side-card">
            <strong className="support-side-title">Danh mục chính sách</strong>
            <nav className="support-side-nav">
              {SIDEBAR_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={activeSection === item.id ? 'active' : ''}
                  onClick={(e) => {
                    e.preventDefault();
                    jumpTo(item.id);
                  }}
                >
                  <Icon name={item.icon} size={15} />
                  <span>{item.label}</span>
                </a>
              ))}
            </nav>
          </div>

          <div className="support-side-hotline">
            <span className="support-side-badge">Hỗ trợ nhanh</span>
            <strong>Cần tư vấn trực tiếp?</strong>
            <p>Đội ngũ kỹ thuật &amp; CSKH {storeName} luôn sẵn sàng giải đáp mọi thắc mắc về cấu hình và đơn hàng.</p>
            <a href={telHref} className="support-side-phone">
              <Icon name="phone" size={16} />
              <span>{hotline}</span>
            </a>
            <small>{SITE.contact.hours}</small>
          </div>
        </aside>

        <div className="support-content">
          {/* 1. FAQ */}
          <section className="support-card" id="faq">
            <div className="support-card-head">
              <div>
                <span className="support-section-kicker">Giải đáp nhanh</span>
                <h2>Câu hỏi thường gặp (FAQ)</h2>
              </div>
              {query && (
                <span className="support-filter-pill">
                  Tìm thấy {filteredFaqs.length} kết quả cho “{query}”
                </span>
              )}
            </div>

            {filteredFaqs.length === 0 ? (
              <div className="support-faq-empty">
                <p>Không tìm thấy câu hỏi nào khớp với từ khóa “{query}”.</p>
                <button type="button" className="secondary" onClick={() => setQuery('')}>
                  Hiển thị toàn bộ câu hỏi
                </button>
              </div>
            ) : (
              <div className="support-faq-list">
                {filteredFaqs.map((item) => {
                  const isOpen = query ? true : openFaqId === item.id;
                  return (
                    <div key={item.id} className={`support-faq-item${isOpen ? ' open' : ''}`}>
                      <button
                        type="button"
                        className="support-faq-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen && !query ? '' : item.id)}
                      >
                        <span className="support-faq-cat">{item.category}</span>
                        <span className="support-faq-q">{item.question}</span>
                        <Icon name="chevronDown" size={17} className="support-faq-chevron" />
                      </button>
                      {isOpen && (
                        <div className="support-faq-body">
                          <p>{item.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Vận chuyển */}
          <section className="support-card" id="van-chuyen">
            <div className="support-card-head">
              <div>
                <span className="support-section-kicker">Chính sách 01</span>
                <h2>Vận chuyển &amp; Giao nhận</h2>
              </div>
            </div>
            <p className="support-lead">
              {storeName} liên kết cùng các đơn vị vận chuyển uy tín (GHN, GHTK, Viettel Post, J&amp;T Express) giao hàng tận nơi trên 63 tỉnh thành. Phí vận chuyển được tính tự động, minh bạch ngay tại giỏ hàng trước khi đặt mua.
            </p>

            <div className="support-table-wrap">
              <table className="support-table">
                <thead>
                  <tr>
                    <th>Khu vực giao hàng</th>
                    <th>Thời gian dự kiến</th>
                    <th>Biểu phí tiêu chuẩn</th>
                    <th>Ưu đãi miễn phí ship</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Nội thành Hà Nội &amp; TP. Hồ Chí Minh</strong></td>
                    <td>1 – 2 ngày làm việc</td>
                    <td>{money(shippingFee)}</td>
                    <td>
                      {freeThreshold > 0 ? (
                        <span className="support-ok-tag">Miễn phí đơn từ {money(freeThreshold)}</span>
                      ) : (
                        'Theo đơn hàng'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Các tỉnh thành khác trên toàn quốc</strong></td>
                    <td>2 – 5 ngày làm việc</td>
                    <td>{money(shippingFee)}</td>
                    <td>
                      {freeThreshold > 0 ? (
                        <span className="support-ok-tag">Miễn phí đơn từ {money(freeThreshold)}</span>
                      ) : (
                        'Theo đơn hàng'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="support-callout">
              <Icon name="checkCircle" size={18} />
              <div>
                <strong>Quy định đồng kiểm khi nhận hàng:</strong> Quý khách được kiểm tra ngoại quan hộp hàng, đúng model/màu sắc/SKU cùng nhân viên giao nhận trước khi thanh toán. Nếu phát hiện thùng hàng móp méo bất thường hoặc giao sai sản phẩm, quý khách có quyền từ chối nhận và báo ngay cho Hotline <b>{hotline}</b>.
              </div>
            </div>
          </section>

          {/* 3. Thanh toán */}
          <section className="support-card" id="thanh-toan">
            <div className="support-card-head">
              <div>
                <span className="support-section-kicker">Chính sách 02</span>
                <h2>Thanh toán &amp; Hóa đơn VAT</h2>
              </div>
            </div>
            <p className="support-lead">
              Hỗ trợ đa dạng phương thức thanh toán an toàn, đối soát nhanh chóng và cung cấp đầy đủ hóa đơn mua hàng.
            </p>

            <div className="support-method-grid">
              <article className="support-method-card">
                <span className="support-method-badge">Phổ biến</span>
                <h3>Thanh toán khi nhận hàng (COD)</h3>
                <p>
                  Thanh toán trực tiếp bằng tiền mặt cho nhân viên giao hàng sau khi kiểm tra ngoại quan kiện hàng. Không phát sinh phụ phí thu hộ.
                </p>
              </article>

              <article className="support-method-card">
                <span className="support-method-badge tone-orange">Nhanh 24/7</span>
                <h3>Chuyển khoản VietQR</h3>
                <p>
                  Hệ thống tự sinh mã VietQR điền sẵn số tiền và nội dung mã đơn hàng. Đơn chưa thanh toán sau <b>{transferHours} giờ</b> sẽ tự động hủy để hoàn lại tồn kho.
                </p>
              </article>

              <article className="support-method-card">
                <span className="support-method-badge tone-blue">Tự động</span>
                <h3>Cổng thanh toán VNPAY</h3>
                <p>
                  Thanh toán qua ứng dụng ngân hàng (VNPAY-QR) hoặc thẻ ATM nội địa. Giao dịch mã hóa bảo mật và tự động cập nhật trạng thái đơn hàng.
                </p>
              </article>
            </div>

            <div className="support-callout muted">
              <Icon name="fileText" size={18} />
              <div>
                <strong>Hóa đơn A4 &amp; Hóa đơn VAT:</strong> Bạn có thể mở chi tiết đơn hàng tại mục{' '}
                <Link to="/tai-khoan/don-hang">Đơn hàng của tôi</Link> để in phiếu hóa đơn chuẩn khổ A4 bất kỳ lúc nào. Khách hàng doanh nghiệp cần xuất hóa đơn VAT vui lòng cung cấp thông tin công ty &amp; MST qua ghi chú đơn hàng hoặc email <b>{email}</b>.
              </div>
            </div>
          </section>

          {/* 4. Hủy đơn & Đổi trả */}
          <section className="support-card" id="huy-don">
            <div className="support-card-head">
              <div>
                <span className="support-section-kicker">Chính sách 03</span>
                <h2>Hủy đơn hàng &amp; Đổi trả</h2>
              </div>
            </div>

            <div className="support-timeline">
              <div className="support-step">
                <span className="support-step-num">1</span>
                <strong>Chờ xác nhận</strong>
                <p>Khách hàng chủ động bấm “Hủy đơn” trực tiếp trên website. Tồn kho được hoàn lại hệ thống ngay lập tức.</p>
              </div>
              <div className="support-step">
                <span className="support-step-num">2</span>
                <strong>Đã xác nhận / Đóng gói</strong>
                <p>Đơn đang được chuẩn bị xuất kho. Vui lòng gọi Hotline {hotline} để nhân viên hỗ trợ điều chỉnh hoặc hủy kịp thời.</p>
              </div>
              <div className="support-step">
                <span className="support-step-num">3</span>
                <strong>Đang giao hàng</strong>
                <p>Hàng đã bàn giao cho đơn vị vận chuyển. Không thể hủy tự động trên web; liên hệ CSKH nếu cần thay đổi lịch nhận.</p>
              </div>
              <div className="support-step">
                <span className="support-step-num">4</span>
                <strong>Hoàn thành (15 ngày)</strong>
                <p>Hỗ trợ <b>1 đổi 1 trong 15 ngày đầu</b> nếu có lỗi phần cứng từ nhà sản xuất (giữ đủ hộp, phụ kiện &amp; hóa đơn).</p>
              </div>
            </div>

            <p className="support-note-row">
              Quản lý và theo dõi trạng thái đơn hàng theo thời gian thực tại{' '}
              <Link to="/tai-khoan/don-hang" className="support-inline-link">
                Đơn hàng của tôi →
              </Link>
            </p>
          </section>

          {/* 5. Bảo hành */}
          <section className="support-card" id="bao-hanh">
            <div className="support-card-head">
              <div>
                <span className="support-section-kicker">Chính sách 04</span>
                <h2>Bảo hành chính hãng</h2>
              </div>
            </div>
            <p className="support-lead">
              100% Laptop, Bàn phím cơ, Chuột và Phụ kiện tại {storeName} là sản phẩm chính hãng nguyên seal, bảo hành tiêu chuẩn từ <b>12 – 24 tháng</b> theo chính sách nhà sản xuất, đi kèm dịch vụ hỗ trợ cài đặt phần mềm cơ bản và vệ sinh máy miễn phí tại cửa hàng.
            </p>

            <div className="support-warranty-steps">
              <div>
                <span>Bước 1</span>
                <strong>Tiếp nhận &amp; Kiểm tra</strong>
                <p>Cung cấp mã đơn hàng hoặc số Serial/IMEI qua Hotline hoặc trực tiếp tại cửa hàng.</p>
              </div>
              <div>
                <span>Bước 2</span>
                <strong>Xử lý / Đổi mới tại hãng</strong>
                <p>Kỹ thuật viên kiểm tra lỗi; áp dụng đổi mới trong 15 ngày đầu hoặc gửi trung tâm bảo hành ủy quyền.</p>
              </div>
              <div>
                <span>Bước 3</span>
                <strong>Bàn giao &amp; Hậu mãi</strong>
                <p>Thông báo hoàn tất, bàn giao tận nơi hoặc tại cửa hàng và tiếp tục thời hạn bảo hành còn lại.</p>
              </div>
            </div>

            <div className="support-compare-cols">
              <div className="support-col-box good">
                <h3>
                  <Icon name="checkCircle" size={16} />
                  <span>Điều kiện được bảo hành</span>
                </h3>
                <ul>
                  <li>Sản phẩm chính hãng phân phối bởi {storeName}, còn trong thời hạn bảo hành.</li>
                  <li>Lỗi kỹ thuật phần cứng phát sinh từ nhà sản xuất trong điều kiện sử dụng bình thường.</li>
                  <li>Còn nguyên số Serial/IMEI, tem niêm phong của hãng hoặc nhà phân phối.</li>
                </ul>
              </div>

              <div className="support-col-box warn">
                <h3>
                  <Icon name="alertCircle" size={16} />
                  <span>Trường hợp ngoài phạm vi bảo hành</span>
                </h3>
                <ul>
                  <li>Sản phẩm bị rơi vỡ, va đập, móp méo, vào nước hoặc chất lỏng, côn trùng xâm nhập.</li>
                  <li>Hư hỏng do cháy nổ, sử dụng sai nguồn điện/sạc không đạt chuẩn hoặc thiên tai.</li>
                  <li>Tự ý tháo mở, can thiệp phần cứng hoặc sửa chữa tại đơn vị không được ủy quyền.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 6. Bảo vệ dữ liệu */}
          <section className="support-card" id="bao-mat">
            <div className="support-card-head">
              <div>
                <span className="support-section-kicker">Chính sách 05</span>
                <h2>Bảo vệ dữ liệu cá nhân</h2>
              </div>
            </div>
            <p className="support-lead">
              {storeName} tuân thủ nghiêm ngặt quy định về bảo vệ dữ liệu cá nhân theo <b>Nghị định 13/2023/NĐ-CP</b> và áp dụng các tiêu chuẩn bảo mật kỹ thuật để bảo vệ thông tin tài khoản của khách hàng.
            </p>
            <div className="support-privacy-grid">
              <div>
                <strong>Mục đích sử dụng minh bạch</strong>
                <p>Thông tin họ tên, số điện thoại, email và địa chỉ chỉ dùng để xác nhận đơn hàng, giao nhận, kích hoạt bảo hành điện tử và chăm sóc sau bán.</p>
              </div>
              <div>
                <strong>Bảo mật kỹ thuật</strong>
                <p>Mật khẩu được mã hóa một chiều (BCrypt), phiên đăng nhập bảo vệ bằng token xác thực và kết nối truyền tải được mã hóa an toàn.</p>
              </div>
              <div>
                <strong>Cam kết không chia sẻ</strong>
                <p>Không bán hoặc trao đổi dữ liệu khách hàng cho bên thứ ba, ngoại trừ đơn vị vận chuyển và cổng thanh toán trực tiếp xử lý đơn hàng của bạn.</p>
              </div>
            </div>
          </section>

          {/* 7. Liên hệ */}
          <section className="support-card support-contact-section" id="lien-he">
            <div className="support-card-head">
              <div>
                <span className="support-section-kicker">Kết nối trực tiếp</span>
                <h2>Liên hệ &amp; Showroom {storeName}</h2>
              </div>
            </div>

            <div className="support-contact-grid">
              <div className="support-contact-tile">
                <span className="support-contact-icon">
                  <Icon name="phone" size={20} />
                </span>
                <h3>Tổng đài CSKH &amp; Tư vấn</h3>
                <a href={telHref} className="support-contact-value">{hotline}</a>
                <p>{SITE.contact.hours}</p>
                <a href={telHref} className="support-tile-btn">Gọi ngay</a>
              </div>

              <div className="support-contact-tile">
                <span className="support-contact-icon">
                  <Icon name="mail" size={20} />
                </span>
                <h3>Email hỗ trợ &amp; Hóa đơn VAT</h3>
                <a href={`mailto:${email}`} className="support-contact-value">{email}</a>
                <p>Phản hồi yêu cầu trong vòng 2 – 4 giờ làm việc.</p>
                <a href={`mailto:${email}`} className="support-tile-btn">Gửi email</a>
              </div>

              <div className="support-contact-tile">
                <span className="support-contact-icon">
                  <Icon name="mapPin" size={20} />
                </span>
                <h3>Cửa hàng &amp; Điểm bảo hành</h3>
                <span className="support-contact-value static">{address}</span>
                <p>Trải nghiệm sản phẩm, tiếp nhận bảo hành &amp; hỗ trợ kỹ thuật trực tiếp.</p>
                <Link to="/tai-khoan/don-hang" className="support-tile-btn">Tra cứu đơn hàng</Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
