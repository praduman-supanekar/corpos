import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function FieldError({ msg }) {
  if (!msg) return null;
  return (
    <p className="text-error text-[12px] mt-1 flex items-center gap-1">
      <span className="material-symbols-outlined text-[13px]">error</span>{msg}
    </p>
  );
}

function SectionError({ message, onRetry }) {
  return (
    <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4">
      <span className="material-symbols-outlined text-[18px]">error</span>
      <p className="font-body-sm text-[13px] flex-1">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-[12px] font-semibold underline shrink-0">Retry</button>
      )}
    </div>
  );
}

function InputField({ label, id, type = 'text', value, onChange, error, required, placeholder, hint }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div>
      <label htmlFor={id} className="block text-on-surface font-label-md text-[13px] font-semibold mb-1.5">
        {label}{required && <span className="text-error ml-0.5">*</span>}
      </label>
      {hint && <p className="text-[11px] text-on-surface-variant mb-1">{hint}</p>}
      <div className="relative">
        <input
          id={id}
          type={inputType}
          required={required}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`veloura-input ${`w-full px-4 py-3 bg-surface border rounded-xl font-body-md text-[14px] outline-none transition-all duration-200
            focus:ring-2 focus:ring-primary/20 focus:border-primary
            ${error ? 'border-error focus:ring-error/20' : 'border-outline hover:border-primary/40'}`}
            ${isPassword ? 'pr-12' : ''}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        )}
      </div>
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

export default function SalonProfilePage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
    description: '',
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSaveError, setPasswordSaveError] = useState(null);
  const [passwordSaveSuccess, setPasswordSaveSuccess] = useState(false);

  const fetchSalon = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await api.get('/salons/my-salon');
      const s = res.data.data.salon;
      setSalon(s);
      if (s) {
        setForm({
          name: s.name || '',
          address: s.address || '',
          city: s.city || '',
          state: s.state || '',
          zipCode: s.zipCode || '',
          phone: s.phone || '',
          description: s.description || '',
        });
      }
    } catch (error) {
      console.error(error);
      setFetchError('Failed to load salon profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSalon();
  }, [fetchSalon]);

  const setField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
    setSaveSuccess(false);
  };

  const setPasswordField = (field) => (e) => {
    setPasswordForm((prev) => ({ ...prev, [field]: e.target.value }));
    setPasswordErrors((prev) => ({ ...prev, [field]: '' }));
    setPasswordSaveSuccess(false);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2)
      e.name = 'Salon name must be at least 2 characters.';
    if (!form.address.trim() || form.address.trim().length < 5)
      e.address = 'Please enter a full street address.';
    if (!form.city.trim()) e.city = 'City is required.';
    if (!form.state.trim()) e.state = 'State / region is required.';
    if (!form.zipCode.trim() || form.zipCode.trim().length < 4)
      e.zipCode = 'Zip / postal code is required (min 4 characters).';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaveError(null);
    setSaveSuccess(false);
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      zipCode: form.zipCode.trim(),
      ...(form.phone.trim() && { phone: form.phone.trim() }),
      ...(form.description.trim() && { description: form.description.trim() }),
    };

    if (form.phone.trim() === '') payload.phone = '';
    if (form.description.trim() === '') payload.description = '';

    try {
      const res = await api.patch(`/salons/${salon.id}`, payload);
      setSalon(res.data.data.salon);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error(error);
      setSaveError(
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.message ||
        'Failed to update salon profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const eErrors = {};
    if (!passwordForm.currentPassword) eErrors.currentPassword = 'Current password is required.';
    if (passwordForm.newPassword.length < 8) eErrors.newPassword = 'Password must be at least 8 characters.';
    if (passwordForm.newPassword !== passwordForm.confirmPassword) eErrors.confirmPassword = 'Passwords do not match.';
    if (passwordForm.newPassword === passwordForm.currentPassword) eErrors.newPassword = 'New password cannot be the same as the current password.';

    if (Object.keys(eErrors).length > 0) {
      setPasswordErrors(eErrors);
      return;
    }

    setPasswordSaveError(null);
    setPasswordSaveSuccess(false);
    setPasswordSaving(true);

    try {
      await api.patch('/users/me', {
        currentPassword: passwordForm.currentPassword,
        password: passwordForm.newPassword
      });
      setPasswordSaveSuccess(true);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      
      setTimeout(() => {
        logout();
        navigate('/login', { state: { message: 'Password changed successfully. Please log in again.' } });
      }, 1500);

    } catch (error) {
      console.error(error);
      setPasswordSaveError(
        error.response?.data?.message || error.response?.data?.errors?.[0]?.message || 'Failed to change password.'
      );
    } finally {
      setPasswordSaving(false);
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant text-[13px] mb-1">
            <Link to="/dashboard/owner" className="hover:text-primary transition-colors">Dashboard</Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-on-surface font-semibold">Profile Settings</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            Profile Settings
          </h1>
          <p className="font-body-md text-on-surface-variant">
            Update your salon information and manage your password.
          </p>
        </div>
      </div>

      {fetchError && <SectionError message={fetchError} onRetry={fetchSalon} />}

      {!loading && !salon && !fetchError && (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant p-10 text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3 block">storefront</span>
          <p className="font-body-md text-on-surface-variant">
            You need to create your salon first.{' '}
            <Link to="/dashboard/setup" className="text-primary hover:underline">Set up your salon →</Link>
          </p>
        </div>
      )}

      {loading && (
        <div className="animate-pulse space-y-6">
          <div className="h-40 bg-surface-variant rounded-2xl" />
          <div className="h-40 bg-surface-variant rounded-2xl" />
        </div>
      )}

      <div className="max-w-3xl space-y-6">
        {!loading && salon && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
              <div className="px-6 pt-5 pb-4 border-b border-surface-variant bg-surface-container/30">
                <h2 className="font-headline-md text-on-surface font-semibold">Identity</h2>
              </div>
              <div className="p-6 space-y-5">
                <InputField
                  id="profile-name"
                  label="Salon Name"
                  required
                  value={form.name}
                  onChange={setField('name')}
                  error={errors.name}
                  placeholder="e.g. Luxe Beauty Studio"
                />
                <TextareaField
                  id="profile-description"
                  label="Description & Opening Hours"
                  value={form.description}
                  onChange={setField('description')}
                  error={errors.description}
                  placeholder="Tell customers what makes your salon special, and your opening hours..."
                  hint="This appears on your public salon page."
                  rows={5}
                />
                <InputField
                  id="profile-phone"
                  label="Phone Number"
                  type="tel"
                  value={form.phone}
                  onChange={setField('phone')}
                  error={errors.phone}
                  placeholder="e.g. +1 (555) 000-1234"
                />
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
              <div className="px-6 pt-5 pb-4 border-b border-surface-variant bg-surface-container/30">
                <h2 className="font-headline-md text-on-surface font-semibold">Location</h2>
              </div>
              <div className="p-6 space-y-5">
                <InputField
                  id="profile-address"
                  label="Street Address"
                  required
                  value={form.address}
                  onChange={setField('address')}
                  error={errors.address}
                />
                <div className="grid grid-cols-2 gap-4">
                  <InputField
                    id="profile-city"
                    label="City"
                    required
                    value={form.city}
                    onChange={setField('city')}
                    error={errors.city}
                  />
                  <InputField
                    id="profile-state"
                    label="State / Region"
                    required
                    value={form.state}
                    onChange={setField('state')}
                    error={errors.state}
                  />
                </div>
                <div className="w-1/2 pr-2">
                  <InputField
                    id="profile-zipcode"
                    label="Zip / Postal Code"
                    required
                    value={form.zipCode}
                    onChange={setField('zipCode')}
                    error={errors.zipCode}
                  />
                </div>
              </div>
            </div>

            {saveError && <SectionError message={saveError} />}

            <div className="flex items-center justify-between pt-4">
              <div>
                {saveSuccess && (
                  <span className="flex items-center gap-1.5 text-emerald-600 font-medium text-[13px] bg-emerald-500/10 px-3 py-1.5 rounded-lg animate-in fade-in zoom-in duration-200">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    Profile updated successfully
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-[13px] font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving && (
                  <span className="w-4 h-4 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin" />
                )}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

        {!loading && !fetchError && (
          <form onSubmit={handlePasswordSubmit}>
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
              <div className="px-6 pt-5 pb-4 border-b border-surface-variant bg-surface-container/30">
                <h2 className="font-headline-md text-on-surface font-semibold">Change Password</h2>
              </div>
              <div className="p-6 space-y-5">
                <InputField
                  id="password-current"
                  label="Current Password"
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={setPasswordField('currentPassword')}
                  error={passwordErrors.currentPassword}
                  placeholder="Enter current password"
                />
                <InputField
                  id="password-new"
                  label="New Password"
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={setPasswordField('newPassword')}
                  error={passwordErrors.newPassword}
                  placeholder="Enter new password"
                />
                <InputField
                  id="password-confirm"
                  label="Confirm New Password"
                  type="password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={setPasswordField('confirmPassword')}
                  error={passwordErrors.confirmPassword}
                  placeholder="Confirm new password"
                />
                
                {passwordSaveError && (
                  <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4 mt-4">
                    <span className="material-symbols-outlined text-[18px]">error</span>
                    <p className="font-body-sm text-[13px]">{passwordSaveError}</p>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2">
                  <div>
                    {passwordSaveSuccess && (
                      <span className="flex items-center gap-1.5 text-emerald-600 font-medium text-[13px] bg-emerald-500/10 px-3 py-1.5 rounded-lg animate-in fade-in zoom-in duration-200">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Password changed! Logging out...
                      </span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={passwordSaving}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-[13px] font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {passwordSaving && (
                      <span className="w-4 h-4 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin" />
                    )}
                    {passwordSaving ? 'Updating...' : 'Change Password'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
