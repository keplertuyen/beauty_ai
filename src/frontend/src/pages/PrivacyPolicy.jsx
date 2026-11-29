import React from 'react';
import { Link } from 'react-router-dom';

export default function PrivacyPolicy() {
  return (
    <div className="container" style={{ maxWidth: '820px', padding: '48px 20px 80px' }}>
      <h1 className="display-font" style={{ marginBottom: '8px', color: '#2C2018' }}>
        Privacy Policy
      </h1>
      <p style={{ color: '#6B5E55', fontSize: '0.9rem', marginBottom: '28px' }}>
        Last updated: November 29, 2026
      </p>

      <section style={{ marginBottom: '24px', lineHeight: 1.7, color: '#3D312A' }}>
        <h2 style={{ fontSize: '1.15rem', color: '#2C2018', marginBottom: '8px' }}>
          1. Information We Collect
        </h2>
        <p>
          BeautyAI collects only the information needed to provide personalized cosmetic formula
          analysis and order fulfillment: your account details (name, email, shipping address),
          order history, and your optional Digital Skin ID (skin type, skincare concerns, and
          personal allergy blacklist).
        </p>
      </section>

      <section style={{ marginBottom: '24px', lineHeight: 1.7, color: '#3D312A' }}>
        <h2 style={{ fontSize: '1.15rem', color: '#2C2018', marginBottom: '8px' }}>
          2. How Your Skin ID Is Used
        </h2>
        <p>
          Your Digital Skin ID and Allergy Blacklist are treated as personal sensitive data. They
          are used exclusively to cross-check product INCI ingredient lists and surface personalized
          compatibility verdicts for your account. We do not sell your personal data to third parties.
        </p>
      </section>

      <section style={{ marginBottom: '24px', lineHeight: 1.7, color: '#3D312A' }}>
        <h2 style={{ fontSize: '1.15rem', color: '#2C2018', marginBottom: '8px' }}>
          3. Your Choices &amp; Contact
        </h2>
        <p>
          You may update or clear your Skin ID and allergy preferences at any time from your{' '}
          <Link to="/profile" style={{ color: '#8F5B42', fontWeight: 600 }}>Profile</Link>. For
          privacy questions or deletion requests, contact us at{' '}
          <a href="mailto:uyenhdt2712@gmail.com" style={{ color: '#8F5B42', fontWeight: 600 }}>
            uyenhdt2712@gmail.com
          </a>{' '}
          or <a href="tel:+84326073135" style={{ color: '#8F5B42', fontWeight: 600 }}>0326 073 135</a>.
        </p>
      </section>
    </div>
  );
}
