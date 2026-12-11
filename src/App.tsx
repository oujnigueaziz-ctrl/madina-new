import { useEffect, useRef, useState } from 'react';
import {
  BagDrawer,
  BagItem,
  describeBoxFragrances,
  WhatsAppHandoff,
} from './components/BagDrawer';
import { ResilientImage } from './components/ResilientImage';
import {
  ATELIER_IMAGE,
  buildMoroccanArabicOrderMessage,
  buildWhatsAppUrl,
  calculateCityDelivery,
  CONCENTRATION_STAGES,
  DeliveryInfo,
  FRAGRANCES,
  FragranceId,
  HERO_COFFRET_IMAGE,
  MADINA_LOGO_PATH,
  openWhatsAppLink,
  PACK_PRESETS,
  PACK_PRICE_MAD,
  PACK_SAVINGS_MAD,
  PACK_SINGLE_VALUE_MAD,
  SINGLE_PRICE_MAD,
  validateCustomerDelivery,
  WHATSAPP_DISPLAY,
} from './data/fragrances';
import { initHeroCanvas } from './webgl/heroCanvas';

const BAG_STORAGE_KEY = 'madina_parfum_bag_v3';

const VALID_FRAGRANCE_IDS = new Set<FragranceId>(
  FRAGRANCES.map((frag) => frag.id)
);

function isValidFragranceId(id: unknown): id is FragranceId {
  return typeof id === 'string' && VALID_FRAGRANCE_IDS.has(id as FragranceId);
}

function readStoredBag(): BagItem[] {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is BagItem => {
      if (!item || typeof item !== 'object') return false;
      if (item.kind === 'single') {
        return isValidFragranceId(item.fragranceId) && item.qty > 0;
      }
      if (item.kind === 'pack4') {
        return (
          Array.isArray(item.selectedIds) &&
          item.selectedIds.length === 4 &&
          new Set(item.selectedIds).size === 4 &&
          item.selectedIds.every(isValidFragranceId) &&
          item.qty > 0
        );
      }
      return false;
    });
  } catch {
    return [];
  }
}

export default function App() {
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [heroScentId, setHeroScentId] = useState<FragranceId>('khamrah');
  // Strictly enforce 4 DIFFERENT fragrances for the Box of 4
  const [selectedBoxIds, setSelectedBoxIds] = useState<FragranceId[]>([
    'khamrah',
    'kayali',
    'rouge',
    'libre',
  ]);
  const [delivery, setDelivery] = useState<DeliveryInfo>({
    fullName: '',
    phone: '',
    city: '',
    address: '',
    notes: '',
  });
  const [inlineError, setInlineError] = useState<string>('');
  const [concentrationTab, setConcentrationTab] = useState<'extrait' | 'edp'>(
    'extrait'
  );
  const [bag, setBag] = useState<BagItem[]>(() => readStoredBag());
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [directHandoff, setDirectHandoff] = useState<WhatsAppHandoff | null>(
    null
  );

  const handleDeliveryChange = (next: DeliveryInfo) => {
    setInlineError('');
    setDelivery(next);
  };

  useEffect(() => {
    const cleanup = initHeroCanvas(heroCanvasRef.current);
    return cleanup;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
        setDirectHandoff(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const totalBagQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const deliveryCalc = calculateCityDelivery(delivery.city);
  const directBoxFinalTotal = PACK_PRICE_MAD + deliveryCalc.fee;

  const toggleBoxFragrance = (id: FragranceId) => {
    setInlineError('');
    setSelectedBoxIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const addBoxToBag = (ids: FragranceId[]) => {
    const uniqueIds = Array.from(new Set(ids));
    if (uniqueIds.length !== 4) {
      setInlineError('الباك خاص يكون فيه بالضبط 4 عطور مختلفة.');
      return;
    }

    setInlineError('');
    setDirectHandoff(null);
    const sortedKey = [...uniqueIds].sort().join('-');
    const key = `pack4:${sortedKey}`;

    setBag((prev) => {
      const idx = prev.findIndex((item) => item.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          kind: 'pack4',
          key,
          selectedIds: uniqueIds,
          unitPrice: PACK_PRICE_MAD,
          qty: 1,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const addSingleToBag = (fragranceId: FragranceId) => {
    setDirectHandoff(null);
    const frag = FRAGRANCES.find((f) => f.id === fragranceId);
    if (!frag) return;
    const key = `single:${fragranceId}`;

    setBag((prev) => {
      const idx = prev.findIndex((item) => item.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          kind: 'single',
          key,
          fragranceId,
          unitPrice: SINGLE_PRICE_MAD,
          qty: 1,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const updateBagQty = (key: string, delta: number) => {
    setBag((prev) => {
      const idx = prev.findIndex((item) => item.key === key);
      if (idx < 0) return prev;
      const next = [...prev];
      const nextQty = next[idx].qty + delta;
      if (nextQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: nextQty };
      }
      return next;
    });
  };

  const removeBagItem = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const handleDirectBoxConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const uniqueIds = Array.from(new Set(selectedBoxIds));
    if (uniqueIds.length !== 4) {
      setInlineError(
        `عافاك ختار بالضبط 4 عطور مختلفة (${uniqueIds.length}/4 مختارين).`
      );
      return;
    }

    const validationError = validateCustomerDelivery(delivery);
    if (validationError) {
      setInlineError(validationError);
      return;
    }

    const freshDeliveryCalc = calculateCityDelivery(delivery.city);
    const freshFinalTotal = PACK_PRICE_MAD + freshDeliveryCalc.fee;

    const message = buildMoroccanArabicOrderMessage({
      lines: [
        {
          labelAr: `باك 4 عطور 30 مل (${describeBoxFragrances(uniqueIds)})`,
          qty: 1,
          unitPrice: PACK_PRICE_MAD,
          lineTotal: PACK_PRICE_MAD,
        },
      ],
      delivery,
      subtotal: PACK_PRICE_MAD,
    });
    const waUrl = buildWhatsAppUrl(message);

    setInlineError('');
    setDirectHandoff({
      waUrl,
      messagePreview: message,
      customerName: delivery.fullName.trim(),
      phone: delivery.phone.trim(),
      city: delivery.city.trim(),
      addressSummary: `${delivery.address.trim()}، ${delivery.city.trim()}`,
      subtotal: PACK_PRICE_MAD,
      deliveryFee: freshDeliveryCalc.fee,
      deliverySummaryLabel: freshDeliveryCalc.summaryLabel,
      finalTotal: freshFinalTotal,
      itemCount: 1,
      fromCart: false,
    });
    setDrawerOpen(true);
    openWhatsAppLink(waUrl);
  };

  const activeHeroScent =
    FRAGRANCES.find((f) => f.id === heroScentId) ?? FRAGRANCES[0];

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-lockup" aria-label="Madina Parfum الرئيسية">
            <img
              src={MADINA_LOGO_PATH}
              alt="لوغو Madina Parfum"
              className="brand-logo-img"
            />
            <span className="brand-wordmark">Madina Parfum</span>
          </a>

          <nav className="header-nav" aria-label="التنقل الرئيسي">
            <a href="#hero" className="nav-link">
              البوكس
            </a>
            <a href="#collection" className="nav-link">
              العطور الـ 4
            </a>
            <a href="#pack-builder" className="nav-link">
              ركّب الباك
            </a>
            <a href="#atelier" className="nav-link">
              الجودة والثبات
            </a>
          </nav>

          <button
            type="button"
            className="header-cta"
            aria-label={`فتح السلة (${totalBagQty} منتجات)`}
            onClick={() => {
              setDirectHandoff(null);
              setDrawerOpen(true);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 8h12l1.5 12h-15L6 8Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M9 8V6.5a3 3 0 0 1 6 0V8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span>السلة</span>
            <span className="header-bag-count tabular-nums">{totalBagQty}</span>
          </button>
        </div>
      </header>

      <main>
        {/* SECTION 1: Storefront Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-inner">
            <div className="hero-grid">
              <div className="hero-copy">
                <div className="meta-line">
                  <span>دار مدينة للعطور</span>
                  <span aria-hidden="true">·</span>
                  <span>Extrait de Parfum 30 مل</span>
                  <span aria-hidden="true">·</span>
                  <span>الطلب عبر واتساب</span>
                </div>

                <h1 className="hero-title">باك 4 عطور 30 مل</h1>

                <p className="hero-sub">
                  ركّب البوكس ديالك من <strong>4 عطور مختلفة</strong> على ذوقك
                  من بين <strong>Khamrah</strong>، <strong>Kayali</strong>،{' '}
                  <strong>L&apos;Interdit Rouge</strong> و{' '}
                  <strong>Libre</strong> غير بـ{' '}
                  <strong>{PACK_PRICE_MAD} MAD</strong>، أو طلب كل قنينة بوحدها
                  بـ <strong>{SINGLE_PRICE_MAD} MAD</strong>.
                </p>

                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      addBoxToBag(['khamrah', 'kayali', 'rouge', 'libre'])
                    }
                  >
                    زيد الباك للسلة — {PACK_PRICE_MAD} MAD
                  </button>
                  <a href="#pack-builder" className="btn btn-ghost">
                    ختار 4 عطور ديالك
                  </a>
                </div>

                <div className="hero-specs-strip">
                  <div className="hero-spec-item">
                    <span className="hero-spec-val tabular-nums">
                      {PACK_PRICE_MAD} MAD
                    </span>
                    <span className="hero-spec-lbl">باك 4 × 30 مل</span>
                  </div>
                  <div className="hero-spec-item">
                    <span className="hero-spec-val tabular-nums">
                      {SINGLE_PRICE_MAD} MAD
                    </span>
                    <span className="hero-spec-lbl">عطر واحد 30 مل</span>
                  </div>
                  <div className="hero-spec-item">
                    <span className="hero-spec-val tabular-nums">
                      -{PACK_SAVINGS_MAD} MAD
                    </span>
                    <span className="hero-spec-lbl">توفير فـ الباك</span>
                  </div>
                </div>
              </div>

              <div className="hero-stage">
                <div className="hero-image-frame">
                  <ResilientImage
                    src={HERO_COFFRET_IMAGE.src}
                    alt={HERO_COFFRET_IMAGE.alt}
                    className="hero-coffret-img"
                    fallbackTitle="بوكس Madina Parfum"
                    fallbackSub="4 × 30 مل Extrait de Parfum"
                  />
                </div>

                <div>
                  <div
                    className="hero-scent-strip"
                    role="tablist"
                    aria-label="اكتشف العطور الـ 4"
                  >
                    {FRAGRANCES.map((frag) => {
                      const isActive = frag.id === heroScentId;
                      return (
                        <button
                          key={frag.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`hero-scent-tab${
                            isActive ? ' is-active' : ''
                          }`}
                          onClick={() => setHeroScentId(frag.id)}
                        >
                          <span className="hero-scent-name">{frag.name}</span>
                          <span className="hero-scent-note">{frag.family}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p
                    style={{
                      fontSize: '13px',
                      color: 'var(--text-secondary)',
                      marginTop: '10px',
                      paddingInline: '4px',
                    }}
                  >
                    <strong style={{ color: 'var(--accent)' }}>
                      {activeHeroScent.index}. {activeHeroScent.name} (30 مل ·{' '}
                      {SINGLE_PRICE_MAD} MAD):
                    </strong>{' '}
                    {activeHeroScent.notes.top} · {activeHeroScent.notes.heart} ·{' '}
                    {activeHeroScent.notes.base}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Les 6 Extraits de Parfum — 30 ml (70 MAD) */}
        <section id="collection" className="collection-section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="meta-line">
                  <span>العطور المتوفرة</span>
                  <span aria-hidden="true">·</span>
                  <span>قنينات 30 مل</span>
                  <span aria-hidden="true">·</span>
                  <span>Extrait de Parfum</span>
                </div>
                <h2 className="section-title" style={{ marginTop: '10px' }}>
                  العطور الفاخرة المتوفرة (4 عطور)
                </h2>
                <p className="section-sub">
                  كل عطر متوفر بوحدو بـ <strong>{SINGLE_PRICE_MAD} MAD</strong>{' '}
                  (30 مل) أو ختار <strong>4 عطور مختلفة</strong> فـ الباك بـ{' '}
                  <strong>{PACK_PRICE_MAD} MAD</strong>.
                </p>
              </div>

              <a
                href="#pack-builder"
                className="btn btn-ghost"
                style={{ backgroundColor: '#e6a5a5' }}
              >
                ركّب باك 4 ({PACK_PRICE_MAD} MAD)
              </a>
            </div>

            <div className="collection-grid">
              {FRAGRANCES.map((frag, idx) => {
                const isInBox = selectedBoxIds.includes(frag.id);
                const boxFull = selectedBoxIds.length >= 4 && !isInBox;

                return (
                  <article key={frag.id} className="scent-card">
                    <div className="scent-media">
                      <ResilientImage
                        src={frag.image}
                        alt={frag.alt}
                        className="scent-img"
                        fallbackTitle={frag.name}
                        fallbackSub="30 مل · Extrait de Parfum"
                      />
                    </div>

                    <div className="scent-body">
                      <div className="scent-meta">
                        <span>{frag.index}</span>
                        <span aria-hidden="true">·</span>
                        <span>{frag.family}</span>
                        <span aria-hidden="true">·</span>
                        <span>{frag.volume}</span>
                      </div>

                      <div className="scent-title-row">
                        <h3 className="scent-name">{frag.name}</h3>
                        <span
                          className="scent-price tabular-nums"
                          style={
                            idx === 0 ? { backgroundColor: '#ffffff' } : undefined
                          }
                        >
                          {frag.singlePrice} MAD
                        </span>
                      </div>

                      <p className="scent-desc">{frag.description}</p>

                      <div className="scent-pyramid">
                        <div className="pyramid-row">
                          <span className="pyramid-key">المقدمة</span>
                          <span className="pyramid-val">{frag.notes.top}</span>
                        </div>
                        <div className="pyramid-row">
                          <span className="pyramid-key">القلب</span>
                          <span className="pyramid-val">{frag.notes.heart}</span>
                        </div>
                        <div className="pyramid-row">
                          <span className="pyramid-key">القاعدة</span>
                          <span className="pyramid-val">{frag.notes.base}</span>
                        </div>
                      </div>

                      <div className="scent-actions">
                        <button
                          type="button"
                          className={`btn-card${isInBox ? ' is-selected' : ''}`}
                          disabled={boxFull}
                          title={
                            boxFull
                              ? 'الباك عامر (4/4) — حيد عطر باش تبدل'
                              : undefined
                          }
                          onClick={() => toggleBoxFragrance(frag.id)}
                        >
                          {isInBox
                            ? 'فـ الباك ✓'
                            : boxFull
                            ? 'الباك 4/4'
                            : 'زيد للباك'}
                        </button>
                        <button
                          type="button"
                          className="btn-card btn-card-primary"
                          onClick={() => addSingleToBag(frag.id)}
                        >
                          شري {frag.singlePrice} MAD
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: Box of 4 (4 Different Fragrances) & Direct Quick-Order Form */}
        <section id="pack-builder" className="pack-section">
          <div className="container">
            <div className="pack-grid">
              {/* Left Column: Strictly 4 Unique Fragrances Selector */}
              <div className="pack-preview-col">
                <div className="pack-tray-header">
                  <div>
                    <div className="meta-line">
                      <span>بوكس Madina</span>
                      <span aria-hidden="true">·</span>
                      <span>4 عطور مختلفة (4 × 30 مل)</span>
                    </div>
                    <h2 className="pack-tray-title" style={{ marginTop: '6px' }}>
                      ختار 4 عطور مختلفة للبوكس
                    </h2>
                  </div>
                  <span className="pack-slot-counter tabular-nums">
                    {selectedBoxIds.length} / 4 عطور
                  </span>
                </div>

                <div className="pack-slots-grid">
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const fragId = selectedBoxIds[slotIdx];
                    const frag = FRAGRANCES.find((f) => f.id === fragId);

                    if (!frag) {
                      return (
                        <div key={slotIdx} className="pack-slot is-empty">
                          <span className="tabular-nums">
                            عطر 0{slotIdx + 1}
                          </span>
                          <span style={{ marginTop: '4px' }}>
                            ختار عطر مختلف من اللائحة لتحت
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div key={frag.id} className="pack-slot">
                        <div className="pack-slot-img-wrap">
                          <ResilientImage
                            src={frag.image}
                            alt={frag.alt}
                            className="pack-slot-img"
                            fallbackTitle={frag.name}
                          />
                          <button
                            type="button"
                            className="pack-slot-remove"
                            aria-label={`حيد ${frag.name} من الباك`}
                            onClick={() => toggleBoxFragrance(frag.id)}
                          >
                            ×
                          </button>
                        </div>
                        <div className="pack-slot-info">
                          <div className="pack-slot-name">{frag.name}</div>
                          <div className="pack-slot-vol tabular-nums">
                            30 مل · Extrait
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="scent-stepper-list">
                  {FRAGRANCES.map((frag) => {
                    const isSelected = selectedBoxIds.includes(frag.id);
                    const cannotAdd =
                      !isSelected && selectedBoxIds.length >= 4;

                    return (
                      <div key={frag.id} className="scent-stepper-row">
                        <div className="stepper-scent-meta">
                          <span className="stepper-scent-name">{frag.name}</span>
                          <span className="stepper-scent-family">
                            {frag.family} · {frag.signature}
                          </span>
                        </div>

                        <button
                          type="button"
                          className={`box-toggle-btn${
                            isSelected ? ' is-active' : ''
                          }`}
                          disabled={cannotAdd}
                          onClick={() => toggleBoxFragrance(frag.id)}
                        >
                          {isSelected
                            ? 'مختار ×'
                            : cannotAdd
                            ? '4/4 كامل'
                            : 'اختيار'}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="pack-presets">
                  <span className="preset-label">اقتراحات سريعة:</span>
                  {PACK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className="preset-btn"
                      onClick={() => {
                        setInlineError('');
                        setSelectedBoxIds([...preset.fragrances]);
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Pricing + Checkout Form + WhatsApp Confirm Order */}
              <div className="pack-purchase-col">
                <div>
                  <div className="meta-line">
                    <span>طلب سريع للبوكس</span>
                    <span aria-hidden="true">·</span>
                    <span>ضروري 4 عطور مختلفة</span>
                  </div>
                  <h2 className="section-title" style={{ marginTop: '8px' }}>
                    باك 4 × 30 مل Extrait
                  </h2>

                  <div className="pack-price-row">
                    <span className="pack-price tabular-nums">
                      {PACK_PRICE_MAD} MAD
                    </span>
                    <span className="pack-savings tabular-nums">
                      عوض {PACK_SINGLE_VALUE_MAD} MAD · رابح {PACK_SAVINGS_MAD}{' '}
                      MAD
                    </span>
                  </div>

                  <form
                    id="direct-delivery-form"
                    className="delivery-card"
                    onSubmit={handleDirectBoxConfirmOrder}
                  >
                    <h3 className="delivery-heading">
                      معلومات التوصيل الشخصية
                    </h3>
                    <p className="delivery-sub">
                      التوصيل داخل أكادير بـ <strong>15 MAD</strong> وباقي المدن
                      بـ <strong>25 MAD</strong>، وكيتحسب أوتوماتيكياً ملي كتدخل
                      المدينة.
                    </p>

                    <div className="delivery-fields">
                      <div className="form-field">
                        <label className="form-label" htmlFor="pack-fullname">
                          الاسم الكامل *
                        </label>
                        <input
                          id="pack-fullname"
                          type="text"
                          className="form-input"
                          placeholder="الاسم والنسب ديالك"
                          value={delivery.fullName}
                          onChange={(e) =>
                            handleDeliveryChange({
                              ...delivery,
                              fullName: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="form-row-2">
                        <div className="form-field">
                          <label className="form-label" htmlFor="pack-phone">
                            رقم الهاتف *
                          </label>
                          <input
                            id="pack-phone"
                            type="tel"
                            className="form-input"
                            placeholder="06 00 00 00 00"
                            value={delivery.phone}
                            onChange={(e) =>
                              handleDeliveryChange({
                                ...delivery,
                                phone: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="form-field">
                          <label className="form-label" htmlFor="pack-city">
                            المدينة *
                          </label>
                          <input
                            id="pack-city"
                            type="text"
                            className="form-input"
                            placeholder="أكادير، الدار البيضاء، الرباط..."
                            value={delivery.city}
                            onChange={(e) =>
                              handleDeliveryChange({
                                ...delivery,
                                city: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="form-field">
                        <label className="form-label" htmlFor="pack-address">
                          العنوان الكامل للتوصيل *
                        </label>
                        <input
                          id="pack-address"
                          type="text"
                          className="form-input"
                          placeholder="الحي، الزنقة، رقم الدار أو الإقامة"
                          value={delivery.address}
                          onChange={(e) =>
                            handleDeliveryChange({
                              ...delivery,
                              address: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="form-row-2">
                        <div className="form-field">
                          <label className="form-label" htmlFor="pack-fee">
                            التوصيل
                          </label>
                          <input
                            id="pack-fee"
                            type="text"
                            readOnly
                            aria-readonly="true"
                            className="form-input"
                            value={deliveryCalc.fieldText}
                          />
                        </div>
                        <div className="form-field">
                          <label className="form-label" htmlFor="pack-notes">
                            ملاحظة (اختياري)
                          </label>
                          <input
                            id="pack-notes"
                            type="text"
                            className="form-input"
                            placeholder="الوقت المناسب للتوصيل"
                            value={delivery.notes}
                            onChange={(e) =>
                              handleDeliveryChange({
                                ...delivery,
                                notes: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      {inlineError ? (
                        <div className="form-error">{inlineError}</div>
                      ) : null}
                    </div>
                  </form>
                </div>

                <div>
                  <div className="pack-spec-list">
                    <div className="pack-spec-row">
                      <span className="pack-spec-key">المدينة</span>
                      <span className="pack-spec-val">
                        {delivery.city.trim() || '—'}
                      </span>
                    </div>
                    <div className="pack-spec-row">
                      <span className="pack-spec-key">ثمن المنتجات</span>
                      <span className="pack-spec-val tabular-nums">
                        {PACK_PRICE_MAD} DH
                      </span>
                    </div>
                    {deliveryCalc.hasCity ? (
                      <div className="pack-spec-row">
                        <span className="pack-spec-key">
                          {deliveryCalc.summaryLabel}
                        </span>
                        <span className="pack-spec-val tabular-nums">
                          {deliveryCalc.fee} DH
                        </span>
                      </div>
                    ) : null}
                    <div className="pack-spec-row">
                      <span className="pack-spec-key" style={{ fontWeight: 600 }}>
                        المجموع النهائي
                      </span>
                      <span
                        className="pack-spec-val tabular-nums"
                        style={{
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--accent)',
                          fontWeight: 700,
                        }}
                      >
                        {directBoxFinalTotal} DH
                      </span>
                    </div>
                  </div>

                  <div className="pack-action-stack">
                    <button
                      type="submit"
                      form="direct-delivery-form"
                      className="btn btn-whatsapp btn-full"
                      disabled={selectedBoxIds.length !== 4}
                    >
                      {selectedBoxIds.length === 4
                        ? `تأكيد الطلب عبر واتساب — ${directBoxFinalTotal} DH`
                        : `ختار مازال ${4 - selectedBoxIds.length} ${
                            4 - selectedBoxIds.length === 1 ? 'عطر' : 'عطور'
                          }`}
                    </button>

                    <button
                      type="button"
                      className="btn btn-obsidian btn-full"
                      disabled={selectedBoxIds.length !== 4}
                      onClick={() => addBoxToBag(selectedBoxIds)}
                    >
                      زيد الباك للسلة — {PACK_PRICE_MAD} MAD
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Coffret Authentique & Concentration Extrait de Parfum */}
        <section id="atelier" className="atelier-section">
          <div className="container">
            <div className="atelier-grid">
              <div className="atelier-photo-wrap">
                <ResilientImage
                  src={ATELIER_IMAGE.src}
                  alt={ATELIER_IMAGE.alt}
                  className="atelier-img"
                  fallbackTitle="علبة Madina Parfum"
                  fallbackSub="4 × 30 مل Extrait de Parfum"
                />
                <div className="atelier-scrim">
                  <div
                    className="meta-line"
                    style={{
                      color: 'rgba(250, 247, 242, 0.9)',
                      marginBottom: '6px',
                    }}
                  >
                    <span>البوكس الرسمي Madina</span>
                    <span aria-hidden="true">·</span>
                    <span>أنتِ قصة الجمال</span>
                  </div>
                  <h2 className="atelier-caption-title">
                    تقديم أنيق وفاخر جاهز للهدية.
                  </h2>
                  <p className="atelier-caption-sub">
                    كل بوكس فيه 4 قنينات 30 مل بغطاء ذهبي مزخرف وعبارة ترحيبية
                    بالخط العربي تزيد أناقة كل يوم.
                  </p>
                </div>
              </div>

              <div className="atelier-panel">
                <div>
                  <div className="meta-line">
                    <span>القوة والثبات</span>
                    <span aria-hidden="true">·</span>
                    <span>Extrait de Parfum</span>
                  </div>
                  <h3
                    className="section-title"
                    style={{
                      fontSize: 'clamp(1.75rem, 2.6vw, 2.3rem)',
                      marginTop: '8px',
                    }}
                  >
                    علاش تركيز Extrait كيدوم أكثر.
                  </h3>
                  <p
                    style={{
                      fontSize: '14px',
                      color: 'var(--text-secondary)',
                      marginTop: '10px',
                      lineHeight: 1.55,
                    }}
                  >
                    قارن بين ثبات عطور Madina بتركيز Extrait de Parfum وبين
                    Eau de Parfum العادي طول النهار.
                  </p>

                  <div
                    className="segmented-row"
                    role="tablist"
                    aria-label="مقارنة التركيز"
                    style={{ marginTop: '18px' }}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={concentrationTab === 'extrait'}
                      className={`seg-btn${
                        concentrationTab === 'extrait' ? ' is-active' : ''
                      }`}
                      onClick={() => setConcentrationTab('extrait')}
                    >
                      Extrait Madina
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={concentrationTab === 'edp'}
                      className={`seg-btn${
                        concentrationTab === 'edp' ? ' is-active' : ''
                      }`}
                      onClick={() => setConcentrationTab('edp')}
                    >
                      Eau de Parfum
                    </button>
                  </div>

                  <div className="longevity-table">
                    {CONCENTRATION_STAGES.map((stage) => {
                      const pct =
                        concentrationTab === 'extrait'
                          ? stage.extraitPct
                          : stage.edpPct;
                      const desc =
                        concentrationTab === 'extrait'
                          ? stage.extraitDesc
                          : stage.edpDesc;

                      return (
                        <div key={stage.phase} className="longevity-row">
                          <div>
                            <div style={{ fontWeight: 600 }}>{stage.phase}</div>
                            <div
                              style={{
                                fontSize: '12.5px',
                                color: 'var(--text-secondary)',
                                marginTop: '2px',
                              }}
                            >
                              {desc}
                            </div>
                          </div>
                          <span
                            className="tabular-nums"
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '13px',
                              color: 'var(--accent)',
                              fontWeight: 600,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {stage.window}
                          </span>
                          <div className="longevity-bar-track">
                            <div
                              className="longevity-bar-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="craft-strip">
              <div>
                <h3 className="craft-item-title">باك 4 عطور بـ 189 MAD</h3>
                <p className="craft-item-desc">
                  بوكس كامل فيه 4 عطور مختلفة من 30 مل: Khamrah، Kayali،
                  L&apos;Interdit Rouge و Libre.
                </p>
              </div>
              <div>
                <h3 className="craft-item-title">عطر واحد بـ 70 MAD</h3>
                <p className="craft-item-desc">
                  تقدر تطلب أي عطر بوحدو فـ السلة أو تجمع بين القنينات الفردية
                  والبوكس فـ طلبية وحدة.
                </p>
              </div>
              <div>
                <h3 className="craft-item-title">تواصل مباشر عبر واتساب</h3>
                <p className="craft-item-desc">
                  خدمة الزبناء والطلبات المباشرة عبر واتساب على الرقم{' '}
                  <a
                    href={buildWhatsAppUrl(
                      'السلام عليكم Madina Parfum، بغيت معلومات على الطلبية.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    style={{
                      color: 'var(--accent)',
                      fontWeight: 600,
                      textDecoration: 'underline',
                    }}
                  >
                    {WHATSAPP_DISPLAY}
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand-wrap">
            <img
              src={MADINA_LOGO_PATH}
              alt="لوغو Madina Parfum"
              className="footer-logo-img"
            />
            <span className="footer-brand">Madina Parfum</span>
          </div>
          <div className="footer-links">
            <a href="#collection">العطور الـ 4 (70 MAD)</a>
            <a href="#pack-builder">باك 4 (189 MAD)</a>
            <a
              href={buildWhatsAppUrl(
                'السلام عليكم Madina Parfum، بغيت نطلب عطور.'
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              واتساب : <span dir="ltr">{WHATSAPP_DISPLAY}</span>
            </a>
          </div>
          <span>© 2026 Madina Parfum · مدينة</span>
        </div>
      </footer>

      <BagDrawer
        open={drawerOpen}
        bag={bag}
        delivery={delivery}
        externalHandoff={directHandoff}
        onChangeDelivery={handleDeliveryChange}
        onClose={() => {
          setDrawerOpen(false);
          setDirectHandoff(null);
        }}
        onUpdateQty={updateBagQty}
        onRemoveItem={removeBagItem}
        onClearBag={() => setBag([])}
      />
    </>
  );
}
