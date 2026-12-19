export default function AuthModal({
  isOpen,
  setIsOpen,
  authForm,
  setAuthForm,
  loginMethod,
  setLoginMethod,
  authLoading,
  onLoginSubmit,
  onRegisterSubmit,
}) {
  return (
    <div
      className={`modal-overlay ${isOpen ? 'active' : ''}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setIsOpen(false);
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="authTitle">
        <button type="button" className="modal-close" aria-label="Close sign-in dialog" onClick={() => setIsOpen(false)}>
          ✕
        </button>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${authForm === 'login' ? 'active' : ''}`}
            onClick={() => setAuthForm('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${authForm === 'register' ? 'active' : ''}`}
            onClick={() => setAuthForm('register')}
          >
            Register
          </button>
        </div>

        {authForm === 'login' ? (
          <div>
            <h2 id="authTitle" className="modal-title">Welcome Back</h2>
            <p className="modal-subtitle">Sign in with email or phone number</p>
            <div className="auth-tabs auth-method-tabs">
              <button
                type="button"
                className={`auth-tab ${loginMethod === 'email' ? 'active' : ''}`}
                onClick={() => setLoginMethod('email')}
              >
                Email
              </button>
              <button
                type="button"
                className={`auth-tab ${loginMethod === 'phone' ? 'active' : ''}`}
                onClick={() => setLoginMethod('phone')}
              >
                Phone
              </button>
            </div>

            <form onSubmit={(event) => onLoginSubmit(event, loginMethod)}>
              {loginMethod === 'email' ? (
                <div className="form-group">
                  <label htmlFor="loginEmail">Email Address</label>
                  <input id="loginEmail" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
                </div>
              ) : (
                <div className="form-group">
                  <label htmlFor="loginPhone">Phone Number</label>
                  <input id="loginPhone" name="phone" type="tel" placeholder="9876543210" autoComplete="tel" required />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="loginPassword">Password</label>
                <input id="loginPassword" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" required />
              </div>
              <button type="submit" className="btn btn-primary form-submit" disabled={authLoading}>
                {authLoading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
            <p className="form-footer">
              Don&apos;t have an account?{' '}
              <a role="button" tabIndex="0" onClick={() => setAuthForm('register')} onKeyDown={(event) => event.key === 'Enter' && setAuthForm('register')}>
                Create one
              </a>
            </p>
          </div>
        ) : (
          <div>
            <h2 id="authTitle" className="modal-title">Create Account</h2>
            <p className="modal-subtitle">Join Flavour Fusion today</p>
            <form onSubmit={onRegisterSubmit}>
              <div className="form-group">
                <label htmlFor="regName">Full Name</label>
                <input id="regName" name="userName" type="text" placeholder="John Doe" autoComplete="name" required />
              </div>
              <div className="form-group">
                <label htmlFor="regEmail">Email Address</label>
                <input id="regEmail" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
              </div>
              <div className="form-group">
                <label htmlFor="regPhone">Phone Number (10 digits)</label>
                <input id="regPhone" name="phone" type="tel" placeholder="9876543210" pattern="[0-9]{10}" maxLength="10" autoComplete="tel" required />
              </div>
              <div className="form-group">
                <label htmlFor="regAddress">Delivery Address</label>
                <input id="regAddress" name="address" type="text" placeholder="123, Street Name, City" autoComplete="street-address" required />
              </div>
              <div className="form-group">
                <label htmlFor="regPassword">Password (min 6 characters)</label>
                <input id="regPassword" name="password" type="password" placeholder="Min 6 characters" minLength="6" autoComplete="new-password" required />
              </div>
              <button type="submit" className="btn btn-primary form-submit" disabled={authLoading}>
                {authLoading ? 'Creating account…' : 'Create Account'}
              </button>
            </form>
            <p className="form-footer">
              Already have an account?{' '}
              <a role="button" tabIndex="0" onClick={() => setAuthForm('login')} onKeyDown={(event) => event.key === 'Enter' && setAuthForm('login')}>
                Sign In
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
