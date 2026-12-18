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

function InputField({ label, id, type = 'text', value, onChange, error, required, placeholder, disabled, hint }) {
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
          disabled={disabled}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`veloura-input ${error ? 'border-error focus:border-error text-error' : ''} ${disabled ? 'opacity-50 cursor-not-allowed bg-surface-variant' : ''} ${isPassword ? 'pr-12' : ''}`}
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

export default function CustomerProfilePage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaveError, setProfileSaveError] = useState(null);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSaveError, setPasswordSaveError] = useState(null);
  const [passwordSaveSuccess, setPasswordSaveSuccess] = useState(false);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await api.get('/users/me');
      const u = res.data.data.user;
      setProfileForm({
        name: u.name || '',
        email: u.email || '',
      });
    } catch (error) {
      console.error(error);
      setFetchError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const setProfileField = (field) => (e) => {
    setProfileForm((prev) => ({ ...prev, [field]: e.target.value }));
    setProfileErrors((prev) => ({ ...prev, [field]: '' }));
    setProfileSaveSuccess(false);
  };

  const setPasswordField = (field) => (e) => {
    setPasswordForm((prev) => ({ ...prev, [field]: e.target.value }));
    setPasswordErrors((prev) => ({ ...prev, [field]: '' }));
    setPasswordSaveSuccess(false);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      setProfileErrors({ name: 'Name must be at least 2 characters.' });
      return;
    }

    setProfileSaveError(null);
    setProfileSaveSuccess(false);
    setProfileSaving(true);

    try {
      await api.patch('/users/me', { name: profileForm.name.trim() });
      setProfileSaveSuccess(true);
      setTimeout(() => setProfileSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      setProfileSaveError(
        err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Failed to update profile.'
      );
    } finally {
      setProfileSaving(false);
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

    } catch (err) {
      console.error(err);
      setPasswordSaveError(
        err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Failed to change password.'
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
            <Link to="/dashboard/customer" className="hover:text-primary transition-colors">Dashboard</Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-on-surface font-semibold">My Profile</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            My Profile
          </h1>
          <p className="font-body-md text-on-surface-variant">
            Manage your personal information and password.
          </p>
        </div>
      </div>

      {fetchError && (
        <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4">
          <span className="material-symbols-outlined text-[18px]">error</span>
          <p className="font-body-sm text-[13px] flex-1">{fetchError}</p>
          <button type="button" onClick={fetchProfile} className="text-[12px] font-semibold underline shrink-0">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="animate-pulse space-y-6 max-w-2xl">
          <div className="h-64 bg-surface-variant rounded-2xl" />
          <div className="h-64 bg-surface-variant rounded-2xl" />
        </div>
      ) : (
        <div className="max-w-2xl space-y-6">
          <form onSubmit={handleProfileSubmit}>
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
              <div className="px-6 pt-5 pb-4 border-b border-surface-variant bg-surface-container/30">
                <h2 className="font-headline-md text-on-surface font-semibold">Personal Details</h2>
              </div>
              <div className="p-6 space-y-5">
                <InputField
                  id="profile-email"
                  label="Email Address"
                  type="email"
                  value={profileForm.email}
                  disabled={true}
                  hint="Your email address cannot be changed."
                />
                <InputField
                  id="profile-name"
                  label="Full Name"
                  required
                  value={profileForm.name}
                  onChange={setProfileField('name')}
                  error={profileErrors.name}
                  placeholder="e.g. Jane Doe"
                />
                {profileSaveError && (
                  <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4 mt-4">
                    <span className="material-symbols-outlined text-[18px]">error</span>
                    <p className="font-body-sm text-[13px]">{profileSaveError}</p>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2">
                  <div>
                    {profileSaveSuccess && (
                      <span className="flex items-center gap-1.5 text-emerald-600 font-medium text-[13px] bg-emerald-500/10 px-3 py-1.5 rounded-lg animate-in fade-in zoom-in duration-200">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Profile updated successfully
                      </span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-[13px] font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {profileSaving && (
                      <span className="w-4 h-4 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin" />
                    )}
                    {profileSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          </form>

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
        </div>
      )}
    </div>
  );
}
