import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { Brand } from '../components/common.jsx';
import { getErrorMessage } from '../api/http.js';
import { api } from '../api/services.js';

export function PasswordChangePage() {
  const { logout, clearSession } = useAuth();
  const navigate = useNavigate();
  const leaving = useRef(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const leaveForLogin = async () => {
    if (leaving.current) return;
    leaving.current = true;
    setIsLeaving(true);
    try {
      await logout();
    } catch {
      toast.error('The backend could not confirm sign out. Your local session has been cleared.');
      clearSession();
    }
    navigate('/login', { replace: true });
  };
  useEffect(() => {
    const handleBack = () => { void leaveForLogin(); };
    window.addEventListener('popstate', handleBack);
    return () => window.removeEventListener('popstate', handleBack);
  }, []);
  const schema = z.object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().min(8, 'Use at least 8 characters.').max(72, 'Password must be 72 characters or fewer.'),
    confirmPassword: z.string().min(1, 'Confirm your new password.'),
  }).refine((values) => values.newPassword === values.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match.' });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });
  const submit = async ({ currentPassword, newPassword }) => {
    try {
      await api.changePassword({ currentPassword, newPassword });
      clearSession();
      toast.success('Password changed. Please sign in again.');
      navigate('/login', { replace: true });
    } catch (error) { toast.error(getErrorMessage(error)); }
  };
  return <main className="password-page"><div className="password-card"><Link to="/" className="brand-link"><Brand /></Link><div className="eyebrow">ACCOUNT SECURITY</div><h1>Choose a new password</h1><p>Your institution requires a password update before continuing. You can sign out and return later.</p>
    <form className="password-form" onSubmit={handleSubmit(submit)} noValidate>
      {[
        ['currentPassword', 'Current password', 'current-password'],
        ['newPassword', 'New password', 'new-password'],
        ['confirmPassword', 'Confirm new password', 'new-password'],
      ].map(([name, label, autocomplete]) => <label className="form-field" key={name}><span>{label}</span><input className={`form-control ${errors[name] ? 'is-invalid' : ''}`} type="password" autoComplete={autocomplete} {...register(name)} />{errors[name] && <small className="field-error">{errors[name].message}</small>}</label>)}
      <small className="form-hint">Use between 8 and 72 characters. Your password is sent only to the backend and is never stored in the browser.</small>
      <button className="button button-primary login-submit" disabled={isSubmitting}>{isSubmitting ? 'Updating…' : 'Change password'}</button>
      <button className="button button-outline login-submit" type="button" onClick={leaveForLogin} disabled={isLeaving}>{isLeaving ? 'Signing out…' : 'Sign out and return to login'}</button>
    </form>
  </div></main>;
}

export default PasswordChangePage;
