import { useEffect, useState } from 'react';
import { readStoredJSON } from '../data/formatters';
import { loginWithEmail, loginWithPhone, registerUser } from '../services/authService';

export function useAuth({ showToast, closeAuth }) {
  const [user, setUser] = useState(() => readStoredJSON('ff_user', null));
  const [token, setToken] = useState(() => localStorage.getItem('ff_token'));
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (user) localStorage.setItem('ff_user', JSON.stringify(user));
    else localStorage.removeItem('ff_user');

    if (token) localStorage.setItem('ff_token', token);
    else localStorage.removeItem('ff_token');
  }, [user, token]);

  async function submitLogin(event, loginMethod) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const password = form.get('password');
    const identifier = loginMethod === 'email'
      ? form.get('email')
      : String(form.get('phone') || '').replace(/[^0-9]/g, '');

    if (!password || !identifier) {
      showToast('Please complete the sign-in form', 'warning');
      return;
    }

    if (loginMethod === 'phone' && identifier.length < 10) {
      showToast('Please enter a valid 10-digit phone number', 'warning');
      return;
    }

    setAuthLoading(true);
    try {
      const data = loginMethod === 'email'
        ? await loginWithEmail(identifier, password)
        : await loginWithPhone(identifier, password);

      setUser(data.user);
      setToken(data.token);
      closeAuth();
      showToast(`Welcome back, ${data.user?.userName || 'there'}!`, 'success');
    } catch (error) {
      showToast(error.message || 'Login failed', 'error');
    } finally {
      setAuthLoading(false);
    }
  }

  async function submitRegister(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const userDetails = {
      userName: String(form.get('userName') || '').trim(),
      email: String(form.get('email') || '').trim(),
      phone: String(form.get('phone') || '').replace(/[^0-9]/g, ''),
      address: String(form.get('address') || '').trim(),
      password: String(form.get('password') || ''),
    };

    if (userDetails.phone.length !== 10) {
      showToast('Please enter a valid 10-digit phone number', 'warning');
      return;
    }

    setAuthLoading(true);
    try {
      const data = await registerUser(userDetails);
      setUser(data.user);
      setToken(data.token);
      closeAuth();
      showToast(`Welcome, ${data.user?.userName || 'there'}! Your account is ready.`, 'success');
    } catch (error) {
      showToast(error.message || 'Registration failed', 'error');
    } finally {
      setAuthLoading(false);
    }
  }

  function logout() {
    setUser(null);
    setToken(null);
  }

  return {
    user,
    token,
    authLoading,
    submitLogin,
    submitRegister,
    logout,
  };
}
