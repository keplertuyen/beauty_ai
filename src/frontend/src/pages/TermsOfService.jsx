import React from 'react';

export default function TermsOfService() {
  return (
    <div className="container" style={{ maxWidth: '820px', padding: '48px 20px 80px' }}>
      <h1 className="display-font" style={{ marginBottom: '8px', color: '#2C2018' }}>
        Terms of Service
      </h1>
      <p style={{ color: '#6B5E55', fontSize: '0.9rem', marginBottom: '28px' }}>
        Last updated: November 29, 2026
      </p>

      <section style={{ marginBottom: '24px', lineHeight: 1.7, color: '#3D312A' }}>
        <h2 style={{ fontSize: '1.15rem', color: '#2C2018', marginBottom: '8px' }}>
          1. Informational Formula Analysis Only
        </h2>
        <p>
          BeautyAI provides cosmetic ingredient transparency and personalized compatibility checks
          based on manufacturer-declared INCI lists and your self-reported Digital Skin ID. All
          verdicts, cautions, and AI consultations are for informational purposes only and do not
          constitute medical or dermatological advice.
        </p>
      </section>

      <section style={{ marginBottom: '24px', lineHeight: 1.7, color: '#3D312A' }}>
        <h2 style={{ fontSize: '1.15rem', color: '#2C2018', marginBottom: '8px' }}>
          2. Ingredient Accuracy &amp; Patch Testing
        </h2>
        <p>
          Cosmetic brands may update product formulations without notice. Always verify the physical
          packaging ingredient list before use and patch-test new products, especially if you have
          known allergies or reactive skin.
        </p>
      </section>

      <section style={{ marginBottom: '24px', lineHeight: 1.7, color: '#3D312A' }}>
        <h2 style={{ fontSize: '1.15rem', color: '#2C2018', marginBottom: '8px' }}>
          3. Contact
        </h2>
        <p>
          Questions regarding these Terms may be directed to{' '}
          <a href="mailto:uyenhdt2712@gmail.com" style={{ color: '#8F5B42', fontWeight: 600 }}>
            uyenhdt2712@gmail.com
          </a>{' '}
          or <a href="tel:+84326073135" style={{ color: '#8F5B42', fontWeight: 600 }}>0326 073 135</a>.
        </p>
      </section>
    </div>
  );
}
