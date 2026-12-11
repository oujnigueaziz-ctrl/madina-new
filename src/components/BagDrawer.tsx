import { useEffect, useState } from 'react';
import {
  buildMoroccanArabicOrderMessage,
  buildWhatsAppUrl,
  calculateCityDelivery,
  DeliveryInfo,
  FRAGRANCES,
  FragranceId,
  HERO_COFFRET_IMAGE,
  openWhatsAppLink,
  PACK_PRICE_MAD,
  validateCustomerDelivery,
  WHATSAPP_DISPLAY,
  WhatsAppOrderLine,
} from '../data/fragrances';
import { ResilientImage } from './ResilientImage';

export type BagItem =
  | {
      kind: 'pack4';
      key: string;
      selectedIds: FragranceId[];
      unitPrice: number;
      qty: number;
    }
  | {
      kind: 'single';
      key: string;
      fragranceId: FragranceId;
      unitPrice: number;
      qty: number;
    };

export interface WhatsAppHandoff {
  waUrl: string;
  messagePreview: string;
  customerName: string;
  phone: string;
  city: string;
  addressSummary: string;
  subtotal: number;
  deliveryFee: number;
  deliverySummaryLabel: string;
  finalTotal: number;
  itemCount: number;
  fromCart: boolean;
}

interface BagDrawerProps {
  open: boolean;
  bag: BagItem[];
  delivery: DeliveryInfo;
  externalHandoff?: WhatsAppHandoff | null;
  onChangeDelivery: (next: DeliveryInfo) => void;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

export function describeBoxFragrances(selectedIds: FragranceId[]): string {
  return selectedIds
    .map((id) => FRAGRANCES.find((f) => f.id === id)?.name ?? id)
    .join('، ');
}

export function BagDrawer({
  open,
  bag,
  delivery,
  externalHandoff = null,
  onChangeDelivery,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'handoff'>('bag');
  const [formError, setFormError] = useState('');
  const [localHandoff, setLocalHandoff] = useState<WhatsAppHandoff | null>(null);

  useEffect(() => {
    if (!open) {
      setLocalHandoff(null);
      setStep('bag');
      setFormError('');
    }
  }, [open]);

  const activeHandoff = externalHandoff ?? localHandoff;
  const effectiveStep = activeHandoff ? 'handoff' : step;

  const subtotal = bag.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const deliveryCalc = calculateCityDelivery(delivery.city);
  const finalTotal = subtotal + deliveryCalc.fee;

  const handleClose = () => {
    setLocalHandoff(null);
    setStep('bag');
    setFormError('');
    onClose();
  };

  const handleConfirmWhatsAppOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (bag.length === 0) {
      setFormError('السلة ديالك خاوية دابا.');
      return;
    }

    const invalidBox = bag.find(
      (item) => item.kind === 'pack4' && new Set(item.selectedIds).size !== 4
    );
    if (invalidBox) {
      setFormError('كل باك خاص يكون فيه بالضبط 4 عطور مختلفة.');
      return;
    }

    const validationError = validateCustomerDelivery(delivery);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const freshSubtotal = bag.reduce(
      (sum, item) => sum + item.unitPrice * item.qty,
      0
    );
    const freshDeliveryCalc = calculateCityDelivery(delivery.city);
    const freshFinalTotal = freshSubtotal + freshDeliveryCalc.fee;

    const lines: WhatsAppOrderLine[] = bag.map((item) => {
      if (item.kind === 'pack4') {
        return {
          labelAr: `باك 4 عطور 30 مل (${describeBoxFragrances(item.selectedIds)})`,
          qty: item.qty,
          unitPrice: item.unitPrice,
          lineTotal: item.unitPrice * item.qty,
        };
      }
      const frag = FRAGRANCES.find((f) => f.id === item.fragranceId);
      return {
        labelAr: `عطر ${frag?.name ?? item.fragranceId} (30 مل)`,
        qty: item.qty,
        unitPrice: item.unitPrice,
        lineTotal: item.unitPrice * item.qty,
      };
    });

    const message = buildMoroccanArabicOrderMessage({
      lines,
      delivery,
      subtotal: freshSubtotal,
    });
    const waUrl = buildWhatsAppUrl(message);

    setFormError('');
    setLocalHandoff({
      waUrl,
      messagePreview: message,
      customerName: delivery.fullName.trim(),
      phone: delivery.phone.trim(),
      city: delivery.city.trim(),
      addressSummary: `${delivery.address.trim()}، ${delivery.city.trim()}`,
      subtotal: freshSubtotal,
      deliveryFee: freshDeliveryCalc.fee,
      deliverySummaryLabel: freshDeliveryCalc.summaryLabel,
      finalTotal: freshFinalTotal,
      itemCount: totalQty,
      fromCart: true,
    });
    setStep('handoff');
    openWhatsAppLink(waUrl);
  };

  return (
    <>
      <div className="drawer-backdrop" hidden={!open} onClick={handleClose} />
      <aside
        className="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!open}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            {effectiveStep === 'bag'
              ? 'السلة ديالك'
              : effectiveStep === 'checkout'
              ? 'معلومات التوصيل'
              : 'الإرسال عبر واتساب'}
          </h2>
          <button
            type="button"
            className="drawer-close-btn"
            aria-label="سد السلة"
            onClick={handleClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M18 6L6 18M6 6L18 18"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          {effectiveStep === 'handoff' && activeHandoff ? (
            <div className="receipt-box">
              <div className="meta-line">
                <span>آخر خطوة</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr">{WHATSAPP_DISPLAY}</span>
              </div>
              <h3 className="receipt-title">صيفط الرسالة فـ واتساب</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                الطلبية مازال ما تسجلاتش حتى تصيفط الرسالة الجاهزة فـ واتساب.
                إلى ما تحلّش واتساب أوتوماتيكياً، برك على الزر التحتاني:
              </p>

              <div className="receipt-row">
                <span>الزبون</span>
                <span style={{ textAlign: 'end', fontWeight: 500 }}>
                  {activeHandoff.customerName} ({activeHandoff.phone})
                </span>
              </div>
              <div className="receipt-row">
                <span>المدينة</span>
                <span style={{ textAlign: 'end', fontWeight: 500 }}>
                  {activeHandoff.city}
                </span>
              </div>
              <div className="receipt-row">
                <span>العنوان</span>
                <span style={{ textAlign: 'end', fontWeight: 500 }}>
                  {activeHandoff.addressSummary}
                </span>
              </div>
              <div className="receipt-row">
                <span>ثمن المنتجات</span>
                <span className="tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                  {activeHandoff.subtotal} DH
                </span>
              </div>
              <div className="receipt-row">
                <span>{activeHandoff.deliverySummaryLabel || 'التوصيل'}</span>
                <span className="tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                  {activeHandoff.deliveryFee} DH
                </span>
              </div>
              <div className="receipt-row">
                <span>المجموع النهائي</span>
                <span
                  className="tabular-nums"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    color: 'var(--accent)',
                  }}
                >
                  {activeHandoff.finalTotal} DH
                </span>
              </div>

              <div className="whatsapp-message-preview">
                {activeHandoff.messagePreview}
              </div>

              <a
                href={activeHandoff.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-full"
              >
                فتح واتساب وإرسال الطلبية
              </a>

              {activeHandoff.fromCart && bag.length > 0 ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-full"
                  onClick={() => {
                    onClearBag();
                    handleClose();
                  }}
                >
                  صيفطت الرسالة — خوّي السلة
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost btn-full"
                  onClick={() => {
                    setLocalHandoff(null);
                    if (externalHandoff) {
                      handleClose();
                    } else {
                      setStep('checkout');
                    }
                  }}
                >
                  تعديل المعلومات
                </button>
              )}
            </div>
          ) : bag.length === 0 ? (
            <div className="drawer-empty">
              <p>السلة ديال Madina Parfum مازال خاوية.</p>
              <a
                href="#pack-builder"
                className="btn btn-primary"
                onClick={handleClose}
              >
                ركّب باك 4 عطور ({PACK_PRICE_MAD} MAD)
              </a>
            </div>
          ) : effectiveStep === 'bag' ? (
            <div>
              {bag.map((item) => {
                if (item.kind === 'pack4') {
                  return (
                    <div key={item.key} className="bag-item">
                      <ResilientImage
                        src={HERO_COFFRET_IMAGE.src}
                        alt="باك 4 عطور Madina Parfum 30 مل"
                        className="bag-item-thumb"
                        fallbackTitle="باك 4"
                      />
                      <div className="bag-item-info">
                        <div className="bag-item-title-row">
                          <span className="bag-item-name">
                            باك 4 عطور (4 × 30 مل)
                          </span>
                          <span className="bag-item-price tabular-nums">
                            {item.unitPrice * item.qty} MAD
                          </span>
                        </div>
                        <p className="bag-item-meta">
                          {describeBoxFragrances(item.selectedIds)}
                        </p>
                        <p className="bag-item-meta">
                          4 عطور مختلفة · {item.unitPrice} MAD للباك
                        </p>
                        <div className="bag-qty-row">
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label="نقص الكمية ديال الباك"
                            onClick={() => onUpdateQty(item.key, -1)}
                          >
                            -
                          </button>
                          <span className="qty-val tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label="زيد الكمية ديال الباك"
                            onClick={() => onUpdateQty(item.key, 1)}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            style={{
                              marginInlineStart: 'auto',
                              background: 'none',
                              border: 'none',
                              fontSize: '12.5px',
                              color: 'var(--text-secondary)',
                              cursor: 'pointer',
                              textDecoration: 'underline',
                            }}
                            onClick={() => onRemoveItem(item.key)}
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }

                const frag = FRAGRANCES.find((f) => f.id === item.fragranceId);
                if (!frag) return null;
                return (
                  <div key={item.key} className="bag-item">
                    <ResilientImage
                      src={frag.image}
                      alt={frag.alt}
                      className="bag-item-thumb"
                      fallbackTitle={frag.name}
                    />
                    <div className="bag-item-info">
                      <div className="bag-item-title-row">
                        <span className="bag-item-name">{frag.name} (30 مل)</span>
                        <span className="bag-item-price tabular-nums">
                          {item.unitPrice * item.qty} MAD
                        </span>
                      </div>
                      <p className="bag-item-meta">
                        قنينة فردية · {item.unitPrice} MAD للواحدة
                      </p>
                      <div className="bag-qty-row">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`نقص ${frag.name}`}
                          onClick={() => onUpdateQty(item.key, -1)}
                        >
                          -
                        </button>
                        <span className="qty-val tabular-nums">{item.qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`زيد ${frag.name}`}
                          onClick={() => onUpdateQty(item.key, 1)}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          style={{
                            marginInlineStart: 'auto',
                            background: 'none',
                            border: 'none',
                            fontSize: '12.5px',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                          }}
                          onClick={() => onRemoveItem(item.key)}
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <form
              id="drawer-checkout-form"
              className="checkout-form"
              onSubmit={handleConfirmWhatsAppOrder}
            >
              <div className="form-field">
                <label className="form-label" htmlFor="drawer-name">
                  الاسم الكامل *
                </label>
                <input
                  id="drawer-name"
                  type="text"
                  className="form-input"
                  placeholder="الاسم والنسب ديالك"
                  value={delivery.fullName}
                  onChange={(e) => {
                    setFormError('');
                    onChangeDelivery({ ...delivery, fullName: e.target.value });
                  }}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="drawer-phone">
                    رقم الهاتف *
                  </label>
                  <input
                    id="drawer-phone"
                    type="tel"
                    className="form-input"
                    placeholder="06 00 00 00 00"
                    value={delivery.phone}
                    onChange={(e) => {
                      setFormError('');
                      onChangeDelivery({ ...delivery, phone: e.target.value });
                    }}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="drawer-city">
                    المدينة *
                  </label>
                  <input
                    id="drawer-city"
                    type="text"
                    className="form-input"
                    placeholder="أكادير، الدار البيضاء..."
                    value={delivery.city}
                    onChange={(e) => {
                      setFormError('');
                      onChangeDelivery({ ...delivery, city: e.target.value });
                    }}
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="drawer-address">
                  العنوان الكامل للتوصيل *
                </label>
                <input
                  id="drawer-address"
                  type="text"
                  className="form-input"
                  placeholder="الحي، الزنقة، رقم الدار"
                  value={delivery.address}
                  onChange={(e) => {
                    setFormError('');
                    onChangeDelivery({ ...delivery, address: e.target.value });
                  }}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="drawer-fee">
                  التوصيل (محسوب تلقائياً)
                </label>
                <input
                  id="drawer-fee"
                  type="text"
                  readOnly
                  aria-readonly="true"
                  className="form-input"
                  value={deliveryCalc.fieldText}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="drawer-notes">
                  ملاحظة للموزع (اختياري)
                </label>
                <input
                  id="drawer-notes"
                  type="text"
                  className="form-input"
                  placeholder="مثلاً: عيط ليا قبل ما توصل"
                  value={delivery.notes}
                  onChange={(e) => {
                    setFormError('');
                    onChangeDelivery({ ...delivery, notes: e.target.value });
                  }}
                />
              </div>

              {formError ? <div className="form-error">{formError}</div> : null}
            </form>
          )}
        </div>

        {bag.length > 0 && effectiveStep !== 'handoff' ? (
          <div className="drawer-footer">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13.5px',
                color: 'var(--text-secondary)',
                marginBottom: '6px',
              }}
            >
              <span>المدينة</span>
              <span>{delivery.city.trim() || '—'}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13.5px',
                color: 'var(--text-secondary)',
                marginBottom: '6px',
              }}
            >
              <span>ثمن المنتجات</span>
              <span className="tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                {subtotal} DH
              </span>
            </div>
            {deliveryCalc.hasCity ? (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13.5px',
                  color: 'var(--text-secondary)',
                  marginBottom: '10px',
                }}
              >
                <span>{deliveryCalc.summaryLabel}</span>
                <span className="tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                  {deliveryCalc.fee} DH
                </span>
              </div>
            ) : null}
            <div className="drawer-total-row">
              <span>المجموع النهائي</span>
              <span className="drawer-total tabular-nums">{finalTotal} DH</span>
            </div>

            {effectiveStep === 'bag' ? (
              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={() => setStep('checkout')}
              >
                كمل الطلبية — {finalTotal} DH
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setFormError('');
                    setStep('bag');
                  }}
                >
                  رجوع
                </button>
                <button
                  type="submit"
                  form="drawer-checkout-form"
                  className="btn btn-whatsapp"
                  style={{ flex: 1 }}
                >
                  تأكيد الطلب عبر واتساب
                </button>
              </div>
            )}
          </div>
        ) : null}
      </aside>
    </>
  );
}
