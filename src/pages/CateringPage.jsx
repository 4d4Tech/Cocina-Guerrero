import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, ArrowRight, ArrowLeft, Users, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createCateringInquiry } from '../firebase/firestoreService';
import { GALLERY_ITEMS } from '../data/menuSeedData';

const EVENT_TYPES = ['Private Dinner', 'Birthday', 'Corporate', 'Brunch', 'Wedding / Celebration'];
const SERVICE_STYLES = [
  'Full-Service Private Chef (On-Site Cooking)',
  'Artisanal Taco Bar & Grazing Spread',
  'Plated Multi-Course Dining',
  'Drop-Off Catering Trays',
];
const CATERING_MENU_OPTIONS = [
  'Blue-Corn Street Taco Bar (Pollo / Asada / Al Pastor)',
  'Artisanal Quesadilla Platter w/ Chipotle Crema',
  'Seafood Boil Skewers w/ Cajun Garlic Butter',
  'Glazed Wing & Nacho Cajeros Station',
  'Custom Sunday Brunch Spread',
  'Bacon-Wrapped Jalapeño Poppers',
  'Homemade Rice, Beans & Chips/Queso Bar',
];
const BUDGET_TIERS = [
  '$500 – $1,000',
  '$1,000 – $2,500',
  '$2,500 – $5,000',
  '$5,000+ (Full Custom Event)',
];

export default function CateringPage() {
  const { user, profile, openLoginModal } = useAuth();
  const { showToast } = useToast();
  const stepHeadingRef = useRef(null);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState(null);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    eventDate: '',
    guestCount: 30,
    eventType: EVENT_TYPES[0],
    serviceStyle: SERVICE_STYLES[0],
    eventLocation: '',
    preferredMenuItems: ['Blue-Corn Street Taco Bar (Pollo / Asada / Al Pastor)'],
    estimatedBudget: BUDGET_TIERS[1],
    dietaryNotes: '',
    clientName: '',
    clientEmail: '',
    clientPhone: '',
  });

  useEffect(() => {
    if (user || profile) {
      setFormData((prev) => ({
        ...prev,
        clientName: prev.clientName || profile?.displayName || user?.displayName || '',
        clientEmail: prev.clientEmail || profile?.email || user?.email || '',
        clientPhone: prev.clientPhone || profile?.phone || '',
      }));
    }
  }, [user, profile]);

  const goToStep = (nextStep) => {
    setError('');
    setStep(nextStep);
    window.setTimeout(() => {
      stepHeadingRef.current?.focus();
    }, 30);
  };

  const toggleMenuSelection = (label) => {
    setFormData((prev) => {
      const exists = prev.preferredMenuItems.includes(label);
      return {
        ...prev,
        preferredMenuItems: exists
          ? prev.preferredMenuItems.filter((item) => item !== label)
          : [...prev.preferredMenuItems, label],
      };
    });
  };

  const handleStepNext = (event) => {
    event.preventDefault();
    if (step === 1) {
      if (!formData.eventDate) {
        setError('Please select a target event date.');
        return;
      }
      if (!formData.guestCount || Number(formData.guestCount) < 1) {
        setError('Please enter your estimated guest count.');
        return;
      }
      goToStep(2);
    } else if (step === 2) {
      if (formData.preferredMenuItems.length === 0) {
        setError('Please select at least one catering menu highlight.');
        return;
      }
      goToStep(3);
    }
  };

  const handleFinalSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!user) {
      openLoginModal('Sign in to send your catering inquiry and track Chef Guerrero’s quote.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createCateringInquiry({ user, formData });
      setSubmittedId(res.inquiryId);
      showToast('Catering inquiry sent to Chef Guerrero!');
    } catch (err) {
      setError(err.message || 'Unable to submit catering inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <span className="eyebrow">Private Dining &amp; Bespoke Events • 10 to 100+ Guests</span>
          <h1 className="page-hero__title">Book Chef Guerrero for Your Event</h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '660px' }}>
            From intimate private dinners and vibrant taco bars to elevated Sunday brunches and
            corporate gatherings — every menu is tailored from scratch to your vision.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '28px', alignItems: 'flex-start' }}>
            {/* Guided Multi-Step Form */}
            <div className="panel-card" style={{ flex: '1 1 560px' }}>
              {submittedId ? (
                <div style={{ textAlign: 'center', paddingBlock: '32px' }}>
                  <CheckCircle2
                    size={50}
                    color="#52c48c"
                    style={{ margin: '0 auto 14px' }}
                    aria-hidden="true"
                  />
                  <p className="eyebrow">Inquiry Received</p>
                  <h2 style={{ fontSize: '1.9rem', marginBlock: '8px 12px' }}>
                    Thank You, {formData.clientName}!
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', marginInline: 'auto' }}>
                    Your catering request{' '}
                    <strong>#{submittedId.slice(0, 8).toUpperCase()}</strong> for{' '}
                    <strong>{formData.guestCount} guests</strong> on{' '}
                    <strong>{formData.eventDate}</strong> has been logged. Chef Guerrero will review
                    your details and send a personalized quote within 24 hours.
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: '12px',
                      marginTop: '24px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <Link to="/account" className="btn btn--primary">
                      View in Client Portal
                    </Link>
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => {
                        setSubmittedId(null);
                        setStep(1);
                      }}
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Accessible Progress Tracker */}
                  <nav aria-label="Booking progress">
                    <ol className="stepper">
                      <li
                        className={`stepper__item ${
                          step === 1 ? 'stepper__item--active' : step > 1 ? 'stepper__item--done' : ''
                        }`}
                        aria-current={step === 1 ? 'step' : undefined}
                      >
                        <span className="stepper__num">1</span>
                        <span>Event Details</span>
                      </li>
                      <li
                        className={`stepper__item ${
                          step === 2 ? 'stepper__item--active' : step > 2 ? 'stepper__item--done' : ''
                        }`}
                        aria-current={step === 2 ? 'step' : undefined}
                      >
                        <span className="stepper__num">2</span>
                        <span>Menu &amp; Style</span>
                      </li>
                      <li
                        className={`stepper__item ${step === 3 ? 'stepper__item--active' : ''}`}
                        aria-current={step === 3 ? 'step' : undefined}
                      >
                        <span className="stepper__num">3</span>
                        <span>Contact &amp; Send</span>
                      </li>
                    </ol>
                  </nav>

                  {error && (
                    <div
                      className="alert-banner alert-banner--danger"
                      role="alert"
                      style={{ marginBottom: '18px' }}
                    >
                      {error}
                    </div>
                  )}

                  {step === 1 && (
                    <form className="form-stack" onSubmit={handleStepNext}>
                      <h2
                        ref={stepHeadingRef}
                        tabIndex={-1}
                        style={{ fontSize: '1.5rem', outline: 'none' }}
                      >
                        Step 1: Tell Us About Your Event
                      </h2>

                      <div className="form-row">
                        <div className="form-field">
                          <label className="form-label" htmlFor="catering-date">
                            Event Date <span className="form-required">*</span>
                          </label>
                          <input
                            id="catering-date"
                            name="eventDate"
                            type="date"
                            className="form-input"
                            min={new Date().toISOString().split('T')[0]}
                            required
                            value={formData.eventDate}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, eventDate: e.target.value }))
                            }
                          />
                        </div>

                        <div className="form-field">
                          <label className="form-label" htmlFor="catering-guests">
                            Estimated Guest Count <span className="form-required">*</span>
                          </label>
                          <input
                            id="catering-guests"
                            name="guestCount"
                            type="number"
                            min="10"
                            max="500"
                            className="form-input"
                            inputMode="numeric"
                            required
                            value={formData.guestCount}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, guestCount: e.target.value }))
                            }
                          />
                        </div>
                      </div>

                      <fieldset className="form-fieldset">
                        <legend className="form-legend">Event Type</legend>
                        <div className="choice-grid">
                          {EVENT_TYPES.map((type) => (
                            <label key={type} className="choice-option">
                              <input
                                type="radio"
                                name="eventType"
                                value={type}
                                checked={formData.eventType === type}
                                onChange={(e) =>
                                  setFormData((prev) => ({ ...prev, eventType: e.target.value }))
                                }
                              />
                              <span>{type}</span>
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <div className="form-field">
                        <label className="form-label" htmlFor="catering-location">
                          Event City / Venue Area
                        </label>
                        <input
                          id="catering-location"
                          name="eventLocation"
                          type="text"
                          className="form-input"
                          placeholder="Private residence, downtown loft, backyard patio..."
                          value={formData.eventLocation}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, eventLocation: e.target.value }))
                          }
                        />
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="submit" className="btn btn--primary" enterKeyHint="next">
                          Continue to Menu &amp; Style
                          <ArrowRight size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </form>
                  )}

                  {step === 2 && (
                    <form className="form-stack" onSubmit={handleStepNext}>
                      <h2
                        ref={stepHeadingRef}
                        tabIndex={-1}
                        style={{ fontSize: '1.5rem', outline: 'none' }}
                      >
                        Step 2: Curate Your Culinary Experience
                      </h2>

                      <fieldset className="form-fieldset">
                        <legend className="form-legend">Service Style</legend>
                        <div className="choice-grid">
                          {SERVICE_STYLES.map((style) => (
                            <label key={style} className="choice-option">
                              <input
                                type="radio"
                                name="serviceStyle"
                                value={style}
                                checked={formData.serviceStyle === style}
                                onChange={(e) =>
                                  setFormData((prev) => ({ ...prev, serviceStyle: e.target.value }))
                                }
                              />
                              <span>{style}</span>
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <fieldset className="form-fieldset">
                        <legend className="form-legend">Preferred Dishes &amp; Spreads</legend>
                        <div className="choice-grid">
                          {CATERING_MENU_OPTIONS.map((dish) => (
                            <label key={dish} className="choice-option">
                              <input
                                type="checkbox"
                                checked={formData.preferredMenuItems.includes(dish)}
                                onChange={() => toggleMenuSelection(dish)}
                              />
                              <span>{dish}</span>
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <div className="form-field">
                        <label className="form-label" htmlFor="catering-budget">
                          Estimated Budget Range
                        </label>
                        <select
                          id="catering-budget"
                          name="estimatedBudget"
                          className="form-select"
                          value={formData.estimatedBudget}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, estimatedBudget: e.target.value }))
                          }
                        >
                          {BUDGET_TIERS.map((tier) => (
                            <option key={tier} value={tier}>
                              {tier}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-field">
                        <label className="form-label" htmlFor="catering-notes">
                          Dietary Restrictions, Allergies, or Special Requests
                        </label>
                        <textarea
                          id="catering-notes"
                          name="dietaryNotes"
                          className="form-textarea"
                          placeholder="Gluten-free tortillas, vegan options, spice levels, theme details..."
                          value={formData.dietaryNotes}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, dietaryNotes: e.target.value }))
                          }
                        />
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                        <button
                          type="button"
                          className="btn btn--ghost"
                          onClick={() => goToStep(1)}
                        >
                          <ArrowLeft size={16} aria-hidden="true" />
                          Back
                        </button>
                        <button type="submit" className="btn btn--primary" enterKeyHint="next">
                          Continue to Contact
                          <ArrowRight size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </form>
                  )}

                  {step === 3 && (
                    <form className="form-stack" onSubmit={handleFinalSubmit}>
                      <h2
                        ref={stepHeadingRef}
                        tabIndex={-1}
                        style={{ fontSize: '1.5rem', outline: 'none' }}
                      >
                        Step 3: Contact Details &amp; Confirmation
                      </h2>

                      <div
                        style={{
                          padding: '14px 16px',
                          borderRadius: '12px',
                          background: 'rgba(212, 175, 55, 0.08)',
                          border: '1px solid var(--border-gold)',
                          fontSize: '0.88rem',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <strong>Event Summary:</strong> {formData.eventType} for{' '}
                        {formData.guestCount} guests on {formData.eventDate} ({formData.serviceStyle}
                        ) • Budget: {formData.estimatedBudget}
                      </div>

                      <div className="form-field">
                        <label className="form-label" htmlFor="client-name">
                          Your Full Name <span className="form-required">*</span>
                        </label>
                        <input
                          id="client-name"
                          name="clientName"
                          type="text"
                          className="form-input"
                          autoComplete="name"
                          required
                          value={formData.clientName}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, clientName: e.target.value }))
                          }
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-field">
                          <label className="form-label" htmlFor="client-email">
                            Email Address <span className="form-required">*</span>
                          </label>
                          <input
                            id="client-email"
                            name="clientEmail"
                            type="email"
                            className="form-input"
                            autoComplete="email"
                            required
                            value={formData.clientEmail}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, clientEmail: e.target.value }))
                            }
                          />
                        </div>

                        <div className="form-field">
                          <label className="form-label" htmlFor="client-phone">
                            Mobile Phone <span className="form-required">*</span>
                          </label>
                          <input
                            id="client-phone"
                            name="clientPhone"
                            type="tel"
                            className="form-input"
                            autoComplete="tel"
                            inputMode="tel"
                            required
                            placeholder="(555) 123-4567"
                            value={formData.clientPhone}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, clientPhone: e.target.value }))
                            }
                          />
                        </div>
                      </div>

                      {!user && (
                        <div className="alert-banner alert-banner--info">
                          <span>
                            You&apos;ll be prompted to sign in before submitting so you can track
                            your chef quote directly in the Client Portal.
                          </span>
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                        <button
                          type="button"
                          className="btn btn--ghost"
                          onClick={() => goToStep(2)}
                        >
                          <ArrowLeft size={16} aria-hidden="true" />
                          Back
                        </button>
                        <button type="submit" className="btn btn--primary" disabled={submitting}>
                          <Calendar size={16} aria-hidden="true" />
                          {submitting
                            ? 'Sending Request...'
                            : user
                              ? 'Request Bespoke Quote'
                              : 'Sign In & Send Request'}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>

            {/* Right Sidebar: Why Book Chef Guerrero */}
            <aside style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="panel-card">
                <span className="eyebrow">Bespoke Hospitality</span>
                <h2 style={{ fontSize: '1.45rem', marginBlock: '6px 12px' }}>
                  What’s Included
                </h2>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <li style={{ display: 'flex', gap: '10px' }}>
                    <Sparkles size={18} color="#d4af37" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>Custom menu consultation directly with Chef Guerrero.</span>
                  </li>
                  <li style={{ display: 'flex', gap: '10px' }}>
                    <Users size={18} color="#d4af37" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>Flexible scaling from intimate 10-guest dinners to 100+ celebrations.</span>
                  </li>
                  <li style={{ display: 'flex', gap: '10px' }}>
                    <Calendar size={18} color="#d4af37" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>Live quote updates &amp; event status tracking in your Client Portal.</span>
                  </li>
                </ul>
              </div>

              <div className="panel-card" style={{ padding: '16px' }}>
                <p className="eyebrow" style={{ marginBottom: '12px' }}>
                  Past Event Spreads
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {GALLERY_ITEMS.slice(0, 3).map((item) => (
                    <figure
                      key={item.id}
                      style={{
                        display: 'flex',
                        gap: '12px',
                        alignItems: 'center',
                      }}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        style={{
                          width: '74px',
                          height: '74px',
                          objectFit: 'cover',
                          borderRadius: '10px',
                          border: '1px solid var(--border-subtle)',
                          flexShrink: 0,
                        }}
                      />
                      <figcaption>
                        <strong style={{ fontSize: '0.88rem', color: 'var(--text-ivory)', display: 'block' }}>
                          {item.title}
                        </strong>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {item.category}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
