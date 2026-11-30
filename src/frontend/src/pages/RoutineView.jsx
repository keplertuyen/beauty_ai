import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sun, Moon, Sparkles, ShieldCheck, ShoppingBag, Bookmark,
  RotateCcw, Plus, Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { generateRoutine, saveRoutine, getMyRoutines, deleteRoutine } from '../services/api';
import { getProductImage, DEFAULT_PRODUCT_IMAGE } from '../utils/productImages';
import ProductCard from '../components/ProductCard';
import './RoutineView.css';

export default function RoutineView() {
  const navigate = useNavigate();
  const { user, addItemToCart, addItemsToCart, t } = useApp();

  const [skinType, setSkinType] = useState(
    user?.skin_type || user?.skinProfile?.skinType || user?.skinProfile?.skin_type || 'Normal'
  );
  const [budgetLevel, setBudgetLevel] = useState(
    user?.budget_level || user?.skinProfile?.budgetLevel || user?.skinProfile?.budget_level || 'Medium'
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [routineResult, setRoutineResult] = useState(null);
  const [savedRoutines, setSavedRoutines] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  const hasUserSkinId = Boolean(
    user && (user.skin_type || user.skinProfile?.skinType || user.skinProfile?.skin_type)
  );

  // Sync user defaults when user logs in
  useEffect(() => {
    const resolvedSkin = user?.skin_type || user?.skinProfile?.skinType || user?.skinProfile?.skin_type;
    const resolvedBudget = user?.budget_level || user?.skinProfile?.budgetLevel || user?.skinProfile?.budget_level;
    if (resolvedSkin) setSkinType(resolvedSkin);
    if (resolvedBudget) setBudgetLevel(resolvedBudget);
  }, [user]);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    try {
      const res = await generateRoutine({
        skinType,
        budgetLevel
      });
      setRoutineResult(res.data);
      toast.success(t('routine_toast_ready'), { id: 'routine-ready' });
    } catch (err) {
      toast.error(err.response?.data?.message || t('routine_toast_generate_failed'));
    } finally {
      setLoading(false);
    }
  }, [skinType, budgetLevel]);

  // Load initial routine on mount
  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  // Load user saved routines
  const loadSaved = useCallback(async () => {
    if (!user) return;
    setLoadingSaved(true);
    try {
      const res = await getMyRoutines();
      setSavedRoutines(res.data || []);
    } catch {
      setSavedRoutines([]);
    } finally {
      setLoadingSaved(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadSaved();
  }, [user, loadSaved]);

  // Chat-to-Cart: Add entire AM + PM routine to cart in 1 click
  const handleAddEntireRoutineToCart = () => {
    if (!routineResult) return;
    const all = [...(routineResult.amRoutine || []), ...(routineResult.pmRoutine || [])];
    const unique = [];
    const seen = new Set();
    all.forEach(p => {
      if (p && !seen.has(p.id)) {
        seen.add(p.id);
        unique.push(p);
      }
    });

    if (addItemsToCart(unique)) {
      toast.success(t('routine_toast_added_all').replace('{count}', String(unique.length)), { id: 'routine-cart-all' });
    }
  };

  const handleSaveRoutine = async () => {
    if (!user) {
      toast.error(t('routine_toast_login_to_save'));
      window.dispatchEvent(new CustomEvent('open-auth-modal'));
      return;
    }
    if (!routineResult) return;

    const all = [...(routineResult.amRoutine || []), ...(routineResult.pmRoutine || [])];
    const ids = Array.from(new Set(all.map(p => p.id)));

    setSaving(true);
    try {
      await saveRoutine({
        routineName: `${skinType} Skincare Routine (${budgetLevel} Tier)`,
        routineType: 'Morning',
        productIds: ids,
        notes: `Generated routine (${skinType}, ${budgetLevel}). Total $${routineResult.totalCostUsd}`
      });
      toast.success(t('routine_toast_saved'));
      loadSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || t('routine_toast_save_failed'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSaved = async (id) => {
    try {
      await deleteRoutine(id);
      toast.success(t('routine_toast_removed'));
      loadSaved();
    } catch {
      toast.error(t('routine_toast_delete_failed'));
    }
  };

  const amSteps = routineResult?.detailedSteps?.filter(s => s.timing === 'AM') || [];
  const pmSteps = routineResult?.detailedSteps?.filter(s => s.timing === 'PM') || [];
  const amProductIds = new Set(amSteps.map(s => s.product?.id).filter(Boolean));
  const hasSharedAmPmProducts = pmSteps.some(s => s.product?.id && amProductIds.has(s.product.id));

  return (
    <div className="routine-view-page">
      <div className="routine-container">
        {/* Hero Section */}
        <div className="routine-hero">
          <div className="routine-hero-badge">
            <Sparkles size={16} />
            <span>{t('routine_badge')}</span>
          </div>
          <h1 className="routine-hero-title">
            {t('routine_title')}
          </h1>
          <p className="routine-hero-sub">
            {hasUserSkinId ? t('routine_sub_skin_id') : t('routine_sub_guest')}
            {!user && (
              <>
                {' '}
                <button
                  type="button"
                  className="routine-guest-signin-link"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-auth-modal'))}
                >
                  {t('routine_guest_signin_cta')}
                </button>
              </>
            )}
          </p>
        </div>

        {/* Quick Filters — unified full container width */}
        <div className="routine-filter-card glass-card">
          <div className="routine-filter-group">
            <label>{t('routine_skin_type_label')}</label>
            <div className="routine-pill-group">
              {['Normal', 'Dry', 'Oily', 'Combination', 'Sensitive'].map(st => (
                <button
                  key={st}
                  type="button"
                  className={`routine-pill ${skinType.toLowerCase() === st.toLowerCase() ? 'active' : ''}`}
                  onClick={() => setSkinType(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="routine-filter-group">
            <label>{t('routine_budget_label')}</label>
            <div className="routine-pill-group">
              {['Low', 'Medium', 'High'].map(bg => (
                <button
                  key={bg}
                  type="button"
                  className={`routine-pill ${budgetLevel.toLowerCase() === bg.toLowerCase() ? 'active' : ''}`}
                  onClick={() => setBudgetLevel(bg)}
                >
                  {bg === 'Low' ? t('routine_budget_low') : bg === 'Medium' ? t('routine_budget_medium') : t('routine_budget_high')}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary routine-generate-btn"
            onClick={handleGenerate}
            disabled={loading}
          >
            <RotateCcw size={16} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? t('routine_synthesizing') : t('routine_regenerate_btn')}</span>
          </button>
        </div>

        {/* Safety & Conflict Banner */}
        {routineResult && (
          <>
            <div className="routine-safety-banner animate-fadeIn">
              <div className="safety-badge-left">
                <ShieldCheck size={24} className="safety-banner-icon" />
                <div className="safety-banner-copy">
                  <h4 className="safety-banner-title">
                    {routineResult.internalConflicts?.length === 0
                      ? t('routine_conflicts_none_title')
                      : t('routine_conflicts_found_title')}
                  </h4>
                  <p className="safety-banner-desc">
                    {routineResult.internalConflicts?.length === 0
                      ? t('routine_conflicts_none_desc')
                      : t('routine_conflicts_found_desc')}
                  </p>
                </div>
              </div>

              {/* Chat-to-Cart Action Bar */}
              <div className="routine-cta-wrap">
                <div className="routine-total-price">
                  <span className="price-label">{t('routine_complete_regimen')}:</span>
                  <span className="price-val">${routineResult.totalCostUsd?.toFixed(2)}</span>
                  {hasSharedAmPmProducts && (
                    <span className="price-note">{t('routine_total_once_note')}</span>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-chat-to-cart"
                  onClick={handleAddEntireRoutineToCart}
                >
                  <ShoppingBag size={18} />
                  <span>{t('routine_add_entire_btn')}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-save-routine"
                  onClick={handleSaveRoutine}
                  disabled={saving}
                >
                  <Bookmark size={16} />
                  <span>{saving ? '...' : t('routine_save_btn')}</span>
                </button>
              </div>
            </div>
            <p className="routine-disclaimer">{t('routine_disclaimer')}</p>
          </>
        )}

        {/* Morning & Evening Columns */}
        {routineResult && (
          <div className="routine-columns-grid">
            {/* AM ROUTINE */}
            <div className="routine-column-card routine-column-card--am glass-card animate-fadeIn">
              <div className="routine-column-header am-header">
                <div className="routine-col-heading">
                  <Sun size={22} className="routine-col-icon routine-col-icon--am" />
                  <div className="routine-col-heading-text">
                    <h3 className="routine-col-title">
                      {t('routine_am_title')}
                    </h3>
                    <span className="routine-col-subtitle">
                      {t('routine_am_subtitle')}
                    </span>
                  </div>
                </div>
                <span className="routine-step-count">
                  {t('routine_steps_count').replace('{count}', String(routineResult.amRoutine?.length || 0))}
                </span>
              </div>

              <div className="routine-steps-list">
                {routineResult.detailedSteps?.filter(s => s.timing === 'AM').map((step, idx) => (
                  <div
                    key={idx}
                    className="routine-step-item"
                    aria-label={`${t('routine_am_title')} — ${t('routine_step_label').replace('{order}', String(step.stepOrder))}: ${step.stepName}`}
                  >
                    <div className="step-num-badge">
                      {t('routine_step_label').replace('{order}', String(step.stepOrder))}
                    </div>
                    <div className="step-content">
                      <div className="step-title-row">
                        <span className="step-name">{step.stepName}</span>
                      </div>
                      <p className="step-desc">{step.description}</p>
                      {step.product && (
                        <div className="step-product-mini">
                          <Link to={`/products/${step.product.id || step.product.code}`} className="step-prod-link">
                            <img
                              src={getProductImage(step.product)}
                              alt={step.product.name}
                              className="step-prod-img"
                              onError={(e) => { e.currentTarget.src = DEFAULT_PRODUCT_IMAGE; }}
                            />
                            <div className="step-prod-info">
                              <span className="step-prod-brand">{step.product.brandName}</span>
                              <span className="step-prod-name" title={step.product.name}>{step.product.name}</span>
                              <span className="step-prod-price">${step.product.priceUsd?.toFixed(2)}</span>
                            </div>
                          </Link>
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary step-cart-btn"
                            aria-label={t('routine_add_item_aria').replace('{name}', step.product.name)}
                            title={t('routine_add_item_aria').replace('{name}', step.product.name)}
                            onClick={() => {
                              addItemToCart(step.product, 1);
                              toast.success(t('routine_toast_added_one').replace('{name}', step.product.name));
                            }}
                          >
                            <Plus size={14} aria-hidden="true" />
                            <span className="step-cart-label">{t('routine_add_btn')}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* PM ROUTINE */}
            <div className="routine-column-card routine-column-card--pm glass-card animate-fadeIn">
              <div className="routine-column-header pm-header">
                <div className="routine-col-heading">
                  <Moon size={22} className="routine-col-icon routine-col-icon--pm" />
                  <div className="routine-col-heading-text">
                    <h3 className="routine-col-title">
                      {t('routine_pm_title')}
                    </h3>
                    <span className="routine-col-subtitle">
                      {t('routine_pm_subtitle')}
                    </span>
                  </div>
                </div>
                <span className="routine-step-count">
                  {t('routine_steps_count').replace('{count}', String(routineResult.pmRoutine?.length || 0))}
                </span>
              </div>

              <div className="routine-steps-list">
                {pmSteps.map((step, idx) => {
                  const isSharedWithAm = Boolean(step.product?.id && amProductIds.has(step.product.id));
                  return (
                    <div
                      key={idx}
                      className="routine-step-item"
                      aria-label={`${t('routine_pm_title')} — ${t('routine_step_label').replace('{order}', String(step.stepOrder))}: ${step.stepName}`}
                    >
                      <div className="step-num-badge pm-step-num">
                        {t('routine_step_label').replace('{order}', String(step.stepOrder))}
                      </div>
                      <div className="step-content">
                        <div className="step-title-row">
                          <span className="step-name">{step.stepName}</span>
                          {isSharedWithAm && (
                            <span className="step-shared-badge">{t('routine_used_both_badge')}</span>
                          )}
                        </div>
                        <p className="step-desc">{step.description}</p>
                        {step.product && (
                          <div className="step-product-mini">
                            <Link to={`/products/${step.product.id || step.product.code}`} className="step-prod-link">
                              <img
                                src={getProductImage(step.product)}
                                alt={step.product.name}
                                className="step-prod-img"
                                onError={(e) => { e.currentTarget.src = DEFAULT_PRODUCT_IMAGE; }}
                              />
                              <div className="step-prod-info">
                                <span className="step-prod-brand">{step.product.brandName}</span>
                                <span className="step-prod-name" title={step.product.name}>{step.product.name}</span>
                                <span className="step-prod-price">${step.product.priceUsd?.toFixed(2)}</span>
                              </div>
                            </Link>
                            <button
                              type="button"
                              className="btn btn-sm btn-secondary step-cart-btn"
                              aria-label={t('routine_add_item_aria').replace('{name}', step.product.name)}
                              title={t('routine_add_item_aria').replace('{name}', step.product.name)}
                              onClick={() => {
                                addItemToCart(step.product, 1);
                                toast.success(t('routine_toast_added_one').replace('{name}', step.product.name));
                              }}
                            >
                              <Plus size={14} aria-hidden="true" />
                              <span className="step-cart-label">{t('routine_add_btn')}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Saved Routines Drawer/Section */}
        {user && savedRoutines.length > 0 && (
          <div className="routine-saved-section animate-fadeIn">
            <h3 className="saved-section-title">
              <Bookmark size={20} color="var(--accent)" />
              <span>{t('routine_saved_title')}</span>
            </h3>

            <div className="saved-routines-grid">
              {savedRoutines.map(sr => (
                <div key={sr.id} className="saved-routine-card glass-card">
                  <div className="saved-routine-top">
                    <div>
                      <h4 className="saved-routine-name">{sr.routineName}</h4>
                      <span className="saved-routine-date">
                        {new Date(sr.createdAtUtc).toLocaleDateString('en-US')}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-delete-saved"
                      onClick={() => handleDeleteSaved(sr.id)}
                      title={t('routine_delete_saved_title')}
                      aria-label={t('routine_delete_saved_title')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="saved-routine-thumbs">
                    {sr.products?.slice(0, 5).map(p => (
                      <img
                        key={p.id}
                        src={getProductImage(p)}
                        alt={p.name}
                        title={p.name}
                        className="saved-thumb-img"
                        onError={(e) => { e.currentTarget.src = DEFAULT_PRODUCT_IMAGE; }}
                      />
                    ))}
                    {(sr.products?.length || 0) > 5 && (
                      <span className="saved-thumb-more">+{sr.products.length - 5}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm saved-routine-cart-btn"
                    onClick={() => {
                      if (addItemsToCart(sr.products || [])) {
                        toast.success(t('routine_toast_added_saved').replace('{count}', String(sr.products.length)), { id: 'routine-cart-saved' });
                      }
                    }}
                  >
                    <ShoppingBag size={14} />
                    <span>{t('prod_add_to_cart')}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
