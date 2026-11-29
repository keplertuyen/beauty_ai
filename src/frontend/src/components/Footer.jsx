import React from 'react';
import { Link } from 'react-router-dom';
import {
  Droplets, Mail, Phone, Heart,
  Package, Layers,
  MessageSquare, LifeBuoy, ClipboardList, Shield, FileText
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import './Footer.css';

export default function Footer() {
  const { t } = useApp();

  return (
    <footer className="footer">
      <div className="footer-inner container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <div className="logo-icon">
              <Droplets size={18} />
            </div>
            <span className="logo-text">
              Beauty<span className="logo-accent">AI</span>
            </span>
          </Link>
          <p className="footer-desc">
            {t('footer_desc')}
          </p>
        </div>

        <div className="footer-col">
          <h4 className="footer-title">{t('nav_explore')}</h4>
          <ul className="footer-links">
            <li><Link to="/products"><Package size={14} />{t('nav_products')}</Link></li>
            <li><Link to="/ingredient-analyzer"><Layers size={14} />{t('nav_ingredient')}</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-title">{t('nav_support')}</h4>
          <ul className="footer-links">
            <li><Link to="/expert-consult"><MessageSquare size={14} />{t('nav_consult')}</Link></li>
            <li><Link to="/support"><LifeBuoy size={14} />{t('nav_support_center')}</Link></li>
            <li><Link to="/profile"><ClipboardList size={14} />{t('nav_my_orders')}</Link></li>
            <li><Link to="/privacy"><Shield size={14} />Privacy Policy</Link></li>
            <li><Link to="/terms"><FileText size={14} />Terms of Service</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-title">{t('sc_contact_title')}</h4>
          <ul className="footer-contact">
            <li>
              <Phone size={16} />
              <a href="tel:+84326073135" style={{ color: 'inherit', textDecoration: 'none' }}>0326 073 135</a>
            </li>
            <li>
              <Mail size={16} />
              <a href="mailto:uyenhdt2712@gmail.com" style={{ color: 'inherit', textDecoration: 'none' }}>uyenhdt2712@gmail.com</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p className="copyright">
            © {new Date().getFullYear()} BeautyAI. {t('footer_rights')}
          </p>
          <p className="made-with">
            {t('footer_made_with')} <Heart size={12} className="heart-icon" /> {t('footer_by')}
          </p>
        </div>
      </div>
    </footer>
  );
}
