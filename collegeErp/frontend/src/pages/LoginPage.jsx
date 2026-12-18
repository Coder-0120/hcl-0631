import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, GraduationCap, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { ThemeToggle, Brand } from '../components/common.jsx';
import { getErrorMessage } from '../api/http.js';

const loginSchema = z.object({
  email: z.string().email('Enter a valid institutional email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const submit = async (values) => {
    try {
      const authenticated = await login(values);
      toast.success(`Welcome, ${authenticated.firstName || 'back'}.`);
      navigate(authenticated.mustChangePassword ? '/change-password' : '/app', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };
  if (user) return <Navigate to={user.mustChangePassword ? '/change-password' : '/app'} replace />;

  return <main className="auth-page">
    <section className="auth-story">
      <Link to="/" className="brand-link auth-brand"><Brand /></Link><div className="auth-story-content">
        <div className="auth-illustration"><div className="auth-arc"><span /><span /><span /><GraduationCap size={49} /></div><div className="auth-illustration-caption">A CONNECTED ACADEMIC COMMUNITY</div></div>
        <div className="eyebrow">COLLEGEERP INSTITUTIONAL PORTAL</div><h1>Make space for<br /><em>what matters most.</em></h1><p>Academic records, teaching workflows and institutional operations—together in a considered workspace.</p>
      </div><div className="auth-story-footer"><ShieldCheck size={15} /> Secure access for your institution</div>
    </section>
    <section className="auth-form-side"><div className="auth-form-top"><Link to="/" className="auth-back">← Back to CollegeERP</Link><ThemeToggle /></div>
      <div className="login-card"><div className="login-card-mark"><GraduationCap size={22} /></div><div className="eyebrow">WELCOME BACK</div><h2>Sign in to your account</h2><p className="login-intro">Use the credentials provided by your institution.</p>
        <form onSubmit={handleSubmit(submit)} noValidate>
          <label className="form-field" htmlFor="email"><span>Institutional email</span><input id="email" type="email" autoComplete="username" placeholder="name@institution.edu" className={`form-control ${errors.email ? 'is-invalid' : ''}`} {...register('email')} />{errors.email && <small className="field-error">{errors.email.message}</small>}</label>
          <label className="form-field password-field" htmlFor="password"><span>Password</span><div className="password-input"><input id="password" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" className={`form-control ${errors.password ? 'is-invalid' : ''}`} {...register('password')} /><button type="button" className="password-toggle" onClick={() => setVisible(!visible)}>{visible ? 'Hide' : 'Show'}</button></div>{errors.password && <small className="field-error">{errors.password.message}</small>}</label>
          <button type="submit" className="button button-primary login-submit" disabled={isSubmitting}>{isSubmitting ? <><span className="spinner-border spinner-border-sm" /> Signing in…</> : <>Sign in <ArrowRight size={16} /></>}</button>
        </form><div className="login-security"><ShieldCheck size={15} /><span>Your session is authenticated by your institution’s secure API.</span></div>
      </div><div className="auth-bottom-note">Need access? Contact your institution’s administrator.</div>
    </section>
  </main>;
}

export default LoginPage;
