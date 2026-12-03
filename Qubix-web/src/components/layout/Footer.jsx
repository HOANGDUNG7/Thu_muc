import React from 'react';
import { Link } from 'react-router-dom';
import { SITE } from '../../config/site.js';
import { useCatalog } from '../../context/CatalogContext.jsx';
import Icon from '../ui/Icon.jsx';

const PAYMENT_BADGES = [
  { code: 'COD', label: 'Tiền mặt', tone: 'neutral' },
  { code: 'VietQR', label: '24/7', tone: 'vietqr' },
  { code: 'VNPAY', label: 'QR / ATM', tone: 'vnpay' },
  { code: 'NAPAS', label: 'Nội địa', tone: 'neutral' },
  { code: 'VISA', label: 'Mastercard', tone: 'neutral' },
];

const SHIPPING_PARTNERS = ['GHN', 'GHTK', 'Viettel Post', 'J&T Express'];

export default function Footer() {
  const { categories, config } = useCatalog();
  const clean = (val, fallback) => {
    const text = String(val || '').trim();
    if (!text || /\(cập nhật\)/i.test(text)) return fallback;
    return text.replace(/novatek/gi, SITE.name);
  };
  const hotline = clean(config?.hotline, SITE.contact.hotline);
  const email = clean(config?.email, SITE.contact.email);
  const address = clean(config?.address, SITE.contact.address);
  const storeName = clean(config?.storeName, SITE.name);
  const logoSrc = config?.logoUrl || '/qubix-logo.png';
  const telHref = `tel:${hotline.replace(/\s+/g, '')}`;

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand-head" aria-label={`${storeName}, về trang chủ`}>
              <span className="footer-logo-box" aria-hidden="true">
                <img src={logoSrc} alt="" className="logo-img" decoding="async" />
              </span>
              <div>
                <strong className="footer-brand-name">{storeName}</strong>
                <span className="footer-brand-sub">Công nghệ chính hãng</span>
              </div>
            </Link>
            <p className="footer-brand-desc">
              Hệ thống bán lẻ Laptop, Gaming Gear và Phụ kiện công nghệ chính hãng. Xuất hóa đơn VAT đầy đủ, giao hàng toàn quốc.
            </p>

            <div className="footer-hotlines">
              <div className="footer-hotline-row">
                <span className="footer-hotline-label">Tư vấn &amp; Mua hàng</span>
                <a className="footer-hotline-num" href={telHref}>{hotline}</a>
                <small>{SITE.contact.hours}</small>
              </div>
              <div className="footer-hotline-row">
                <span className="footer-hotline-label">Bảo hành &amp; CSKH</span>
                <a className="footer-hotline-num" href={telHref}>{hotline}</a>
                <small>Nhánh 2 · Hỗ trợ đổi trả &amp; kỹ thuật</small>
              </div>
            </div>

            <ul className="footer-contact-list">
              <li>
                <Icon name="mail" size={14} />
                <a href={`mailto:${email}`}>{email}</a>
              </li>
              <li>
                <Icon name="mapPin" size={14} />
                <span>{address}</span>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Chính sách &amp; Hỗ trợ</h3>
            <Link to="/ho-tro#van-chuyen">Chính sách vận chuyển</Link>
            <Link to="/ho-tro#thanh-toan">Thanh toán &amp; Hóa đơn VAT</Link>
            <Link to="/ho-tro#bao-hanh">Bảo hành chính hãng</Link>
            <Link to="/ho-tro#huy-don">Hủy đơn &amp; Đổi trả</Link>
            <Link to="/ho-tro#bao-mat">Bảo vệ dữ liệu cá nhân</Link>
            <Link to="/ho-tro#faq">Câu hỏi thường gặp (FAQ)</Link>
          </div>

          <div className="footer-col">
            <h3>Danh mục sản phẩm</h3>
            {categories.map((c) => (
              <Link key={c.slug} to={`/danh-muc/${c.slug}`}>
                {c.name}
              </Link>
            ))}
            <Link to="/san-pham">Tất cả sản phẩm</Link>
            <Link to="/so-sanh">So sánh sản phẩm</Link>
          </div>

          <div className="footer-col">
            <h3>Tài khoản &amp; Tiện ích</h3>
            <Link to="/tai-khoan/don-hang">Tra cứu đơn hàng</Link>
            <Link to="/tai-khoan">Hồ sơ tài khoản</Link>
            <Link to="/tai-khoan/dia-chi">Sổ địa chỉ nhận hàng</Link>
            <Link to="/gio-hang">Giỏ hàng của tôi</Link>
            <Link to="/ho-tro">Trung tâm hỗ trợ</Link>
            <Link to="/ho-tro#lien-he">Hệ thống cửa hàng</Link>
          </div>

          <div className="footer-col footer-trust-col">
            <h3>Phương thức thanh toán</h3>
            <div className="footer-badge-grid" aria-label="Phương thức thanh toán hỗ trợ">
              {PAYMENT_BADGES.map((item) => (
                <span key={item.code} className={`footer-pay-badge tone-${item.tone}`}>
                  <strong>{item.code}</strong>
                  <small>{item.label}</small>
                </span>
              ))}
            </div>

            <h3 className="footer-sub-heading">Đơn vị vận chuyển</h3>
            <div className="footer-ship-grid" aria-label="Đơn vị vận chuyển liên kết">
              {SHIPPING_PARTNERS.map((partner) => (
                <span key={partner} className="footer-ship-pill">
                  <Icon name="truck" size={12} />
                  <span>{partner}</span>
                </span>
              ))}
            </div>

            <h3 className="footer-sub-heading">Kết nối với {storeName}</h3>
            <div className="footer-social-row">
              <Link to="/ho-tro#lien-he" className="footer-social-btn" aria-label="Kênh Facebook Qubix" title="Facebook">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H8v3h2.3V21h3.2z" />
                </svg>
              </Link>
              <Link to="/ho-tro#lien-he" className="footer-social-btn" aria-label="Kênh YouTube Qubix" title="YouTube">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
                </svg>
              </Link>
              <Link to="/ho-tro#lien-he" className="footer-social-btn" aria-label="Kênh TikTok Qubix" title="TikTok">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M19.3 8.1a4.7 4.7 0 0 1-3.5-1.6v7a5.4 5.4 0 1 1-4.7-5.3v2.8a2.7 2.7 0 1 0 1.9 2.6V3h2.8a4.7 4.7 0 0 0 3.5 2.4v2.7z" />
                </svg>
              </Link>
              <a href={telHref} className="footer-social-btn footer-social-zalo" aria-label="Gọi tư vấn nhanh" title={`Hotline ${hotline}`}>
                <span>Zalo</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-legal">
            <p className="footer-copyright">
              © {new Date().getFullYear()} Công ty TNHH Công nghệ {storeName}. Bảo lưu mọi quyền.
            </p>
            <p className="footer-legal-meta">
              Trụ sở: {address} · Hotline: {hotline} · Email: {email}
            </p>
          </div>
          <div className="footer-cert-group">
            <span className="footer-cert-pill">
              <Icon name="shieldCheck" size={14} />
              <span>Thanh toán bảo mật SSL</span>
            </span>
            <span className="footer-cert-pill">
              <Icon name="checkCircle" size={14} />
              <span>Chính hãng 100% · VAT</span>
            </span>
            <span className="footer-locale">Việt Nam / Tiếng Việt</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
