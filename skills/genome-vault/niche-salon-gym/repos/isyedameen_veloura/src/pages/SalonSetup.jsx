import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const STEPS = ['Basics', 'Location', 'Details'];

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="text-error text-[12px] mt-1 flex items-center gap-1">
    <span className="material-symbols-outlined text-[14px]">error</span>{msg}
  </p>;
}

function StepIndicator({ current }) {
  return (
    <div className="flex items-center gap-0 mb-10">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold transition-all duration-300 ${
                done    ? 'bg-primary text-on-primary' :
                active  ? 'bg-primary text-on-primary ring-4 ring-primary/20' :
                          'bg-surface-variant text-on-surface-variant'
              }`}>
                {done
                  ? <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                  : i + 1
                }
              </div>
              <span className={`text-[11px] mt-1 font-semibold ${active ? 'text-primary' : 'text-on-surface-variant'}`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 w-16 mx-2 mb-4 transition-colors duration-300 ${done ? 'bg-primary' : 'bg-surface-variant'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function InputField({ label, id, type = 'text', value, onChange, error, required, placeholder, hint }) {
  return (
    <div>
      <label htmlFor={id} className="block text-on-surface font-label-md text-[13px] font-semibold mb-1.5">
        {label}{required && <span className="text-error ml-0.5">*</span>}
      </label>
      {hint && <p className="text-[11px] text-on-surface-variant mb-1">{hint}</p>}
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`veloura-input ${error ? 'border-error focus:border-error text-error' : ''}`}
      />
      <FieldError msg={error} />
    </div>
  );
}

function TextareaField({ label, id, value, onChange, error, placeholder, hint, rows = 3 }) {
  return (
    <div>
      <label htmlFor={id} className="block text-on-surface font-label-md text-[13px] font-semibold mb-1.5">
        {label}
      </label>
      {hint && <p className="text-[11px] text-on-surface-variant mb-1">{hint}</p>}
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`veloura-input ${error ? 'border-error focus:border-error text-error' : ''}`}
      />
      <FieldError msg={error} />
    </div>
  );
}

export default function SalonSetup() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // ── Form state ─────────────────────────────────────────────────────────────
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [globalError, setGlobalError] = useState(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    openingHours: '',
  });

  const [errors, setErrors] = useState({});

  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  // ── Validation per step ────────────────────────────────────────────────────
  const validateStep = (s) => {
    const e = {};
    if (s === 0) {
      if (!form.name.trim() || form.name.trim().length < 2)
        e.name = 'Salon name must be at least 2 characters.';
    }
    if (s === 1) {
      if (!form.address.trim() || form.address.trim().length < 5)
        e.address = 'Please enter a full street address (min 5 characters).';
      if (!form.city.trim() || form.city.trim().length < 2)
        e.city = 'City is required.';
      if (!form.state.trim() || form.state.trim().length < 2)
        e.state = 'State / region is required.';
      if (!form.zipCode.trim() || form.zipCode.trim().length < 4)
        e.zipCode = 'Zip / postal code is required (min 4 characters).';
    }
    return e;
  };

  const handleNext = () => {
    const e = validateStep(step);
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setStep((s) => s + 1);
  };

  const handleBack = () => setStep((s) => s - 1);

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    // If form is submitted (e.g. via Enter key) before the final step, act as "Next"
    if (step < STEPS.length - 1) {
      handleNext();
      return;
    }

    const e2 = validateStep(step);
    if (Object.keys(e2).length > 0) {
      setErrors(e2);
      return;
    }

    setGlobalError(null);
    setSubmitting(true);

    // Build description: append opening hours if provided
    let finalDescription = form.description.trim();
    if (form.openingHours.trim()) {
      finalDescription = finalDescription
        ? `${finalDescription}\n\nOpening Hours: ${form.openingHours.trim()}`
        : `Opening Hours: ${form.openingHours.trim()}`;
    }

    const payload = {
      name:        form.name.trim(),
      address:     form.address.trim(),
      city:        form.city.trim(),
      state:       form.state.trim(),
      zipCode:     form.zipCode.trim(),
      ...(form.phone.trim()           && { phone:       form.phone.trim() }),
      ...(finalDescription            && { description: finalDescription }),
    };

    try {
      await api.post('/salons', payload);
      // Success → go to owner dashboard; it will now load the new salon
      navigate('/dashboard/owner');
    } catch (error) {
      console.error(error);
      setGlobalError(
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        'Failed to create salon. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-[12px] font-semibold mb-4">
          <span className="material-symbols-outlined text-[16px]">storefront</span>
          Salon Setup
        </div>
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-2">
          Create Your Salon
        </h1>
        <p className="font-body-md text-on-surface-variant">
          Set up your salon profile. This information will be visible to customers browsing Veloura.
        </p>
      </div>

      {/* Step indicator */}
      <StepIndicator current={step} />

      {/* Card */}
      <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
        {/* Card header */}
        <div className="px-6 pt-6 pb-4 border-b border-surface-variant">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-[20px]">
                {step === 0 ? 'badge' : step === 1 ? 'location_on' : 'tune'}
              </span>
            </div>
            <div>
              <h2 className="font-headline-md text-on-surface font-semibold">
                {step === 0 && 'Salon Identity'}
                {step === 1 && 'Location'}
                {step === 2 && 'Details & Hours'}
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                {step === 0 && 'Give your salon a name customers will recognise.'}
                {step === 1 && 'Where is your salon located?'}
                {step === 2 && 'Contact info and opening hours.'}
              </p>
            </div>
          </div>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-6 space-y-5">

            {/* ── Step 0: Basics ── */}
            {step === 0 && (
              <>
                <InputField
                  id="salon-name"
                  label="Salon Name"
                  required
                  value={form.name}
                  onChange={set('name')}
                  error={errors.name}
                  placeholder="e.g. Luxe Beauty Studio"
                />
                <TextareaField
                  id="salon-description"
                  label="Description"
                  value={form.description}
                  onChange={set('description')}
                  error={errors.description}
                  placeholder="Tell customers what makes your salon special…"
                  hint="Optional — but customers read this before booking."
                  rows={4}
                />
              </>
            )}

            {/* ── Step 1: Location ── */}
            {step === 1 && (
              <>
                <InputField
                  id="salon-address"
                  label="Street Address"
                  required
                  value={form.address}
                  onChange={set('address')}
                  error={errors.address}
                  placeholder="e.g. 123 Beauty Lane"
                />
                <div className="grid grid-cols-2 gap-4">
                  <InputField
                    id="salon-city"
                    label="City"
                    required
                    value={form.city}
                    onChange={set('city')}
                    error={errors.city}
                    placeholder="e.g. New York"
                  />
                  <InputField
                    id="salon-state"
                    label="State / Region"
                    required
                    value={form.state}
                    onChange={set('state')}
                    error={errors.state}
                    placeholder="e.g. NY"
                  />
                </div>
                <InputField
                  id="salon-zipcode"
                  label="Zip / Postal Code"
                  required
                  value={form.zipCode}
                  onChange={set('zipCode')}
                  error={errors.zipCode}
                  placeholder="e.g. 10001"
                />
              </>
            )}

            {/* ── Step 2: Details ── */}
            {step === 2 && (
              <>
                <InputField
                  id="salon-phone"
                  label="Phone Number"
                  type="tel"
                  value={form.phone}
                  onChange={set('phone')}
                  error={errors.phone}
                  placeholder="e.g. +1 (555) 000-1234"
                  hint="Optional — customers can use this to call for enquiries."
                />
                <TextareaField
                  id="salon-hours"
                  label="Opening Hours"
                  value={form.openingHours}
                  onChange={set('openingHours')}
                  error={errors.openingHours}
                  placeholder={`Mon–Fri: 9:00 AM – 7:00 PM\nSat: 10:00 AM – 5:00 PM\nSun: Closed`}
                  hint="Optional — this will be saved as part of your salon description."
                  rows={4}
                />

                {/* Summary preview */}
                <div className="bg-surface-container rounded-xl p-4 border border-surface-variant space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant/60 mb-3">
                    Review Your Salon
                  </p>
                  <div className="flex gap-2">
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant mt-0.5 shrink-0">storefront</span>
                    <div>
                      <p className="font-label-md text-on-surface font-semibold text-[14px]">{form.name || '—'}</p>
                      {form.description && <p className="text-[12px] text-on-surface-variant mt-0.5 line-clamp-2">{form.description}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant mt-0.5 shrink-0">location_on</span>
                    <p className="text-[13px] text-on-surface">
                      {[form.address, form.city, form.state, form.zipCode].filter(Boolean).join(', ') || '—'}
                    </p>
                  </div>
                  {form.phone && (
                    <div className="flex gap-2">
                      <span className="material-symbols-outlined text-[16px] text-on-surface-variant mt-0.5 shrink-0">call</span>
                      <p className="text-[13px] text-on-surface">{form.phone}</p>
                    </div>
                  )}
                </div>

                {/* Global error */}
                {globalError && (
                  <div className="flex items-start gap-2 text-error bg-error/10 rounded-xl p-4">
                    <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
                    <p className="font-body-sm text-[13px]">{globalError}</p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer nav */}
          <div className="px-6 py-4 bg-surface-container/50 border-t border-surface-variant flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 0}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-label-md text-[13px] text-on-surface-variant hover:bg-surface-variant transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back
            </button>

            <div className="flex items-center gap-1">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step ? 'w-6 bg-primary' : i < step ? 'w-3 bg-primary/40' : 'w-3 bg-surface-variant'
                  }`}
                />
              ))}
            </div>

            {step < STEPS.length - 1 && (
              <button
                key="btn-next"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  handleNext();
                }}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-[13px] font-semibold hover:bg-primary/90 transition-colors"
              >
                Continue
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            )}
            {step === STEPS.length - 1 && (
              <button
                key="btn-submit"
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-[13px] font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin" />
                    Creating…
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    Create Salon
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Ownership note */}
      <p className="text-center text-[12px] text-on-surface-variant/50 mt-6">
        Logged in as <span className="font-semibold text-on-surface-variant">{user?.name}</span> · Salon Owner account
      </p>
    </div>
  );
}
