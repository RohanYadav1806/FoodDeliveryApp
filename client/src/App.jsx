import { useCallback, useEffect, useMemo, useState } from 'react';
import AuthModal from './components/AuthModal';
import Cart from './components/Cart';
import Navbar from './components/Navbar';
import SiteFooter from './components/SiteFooter';
import ToastContainer from './components/ToastContainer';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Orders from './pages/Orders';
import Restaurants from './pages/Restaurants';
import { useAuth } from './hooks/useAuth';
import { useCart } from './hooks/useCart';
import { useCatalog } from './hooks/useCatalog';
import { useOrderHistory } from './hooks/useOrderHistory';
import { useToast } from './hooks/useToast';
import {
  cancelOrder,
  confirmCancellationRefund,
  confirmCashPayment,
  createOrder,
  resolveReturnRequest,
  reviewReturnRequest,
  submitReturnRequest,
  updateOrderStatus,
} from './services/orderService';
import { VALID_PAGES } from './data/constants';

function getInitialPage() {
  const page = window.location.hash.replace('#', '') || 'home';
  const hasSession = Boolean(localStorage.getItem('ff_token'));
  return !VALID_PAGES.includes(page) || (page === 'orders' && !hasSession) ? 'home' : page;
}

function App() {
  const { toasts, showToast } = useToast();
  const [currentPage, setCurrentPage] = useState(getInitialPage);
  const [currentFilter, setCurrentFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('ff_theme') || 'dark');

  const [authOpen, setAuthOpen] = useState(false);
  const [authForm, setAuthForm] = useState('login');
  const [loginMethod, setLoginMethod] = useState('email');
  const [cartOpen, setCartOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [orderActionLoadingId, setOrderActionLoadingId] = useState(null);

  const closeAuth = useCallback(() => setAuthOpen(false), []);
  const auth = useAuth({ showToast, closeAuth });
  const cart = useCart(showToast);
  const catalog = useCatalog();
  const isAdmin = auth.user?.usertype === 'admin';
  const orderHistory = useOrderHistory(auth.token, showToast, isAdmin);

  const navigateTo = useCallback((page, updateHash = true) => {
    const nextPage = VALID_PAGES.includes(page) ? page : 'home';

    if (nextPage === 'orders' && !auth.token) {
      showToast('Please sign in to view your orders', 'warning');
      setAuthForm('login');
      setAuthOpen(true);
      return;
    }

    setCurrentPage(nextPage);
    setMobileMenuOpen(false);

    if (updateHash && window.location.hash !== `#${nextPage}`) {
      window.location.hash = nextPage;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [auth.token, showToast]);

  useEffect(() => {
    if (window.location.hash === '#orders' && !auth.token) {
      window.location.hash = 'home';
      setAuthForm('login');
      setAuthOpen(true);
      showToast('Please sign in to view your orders', 'warning');
    }
  }, [auth.token, showToast]);

  useEffect(() => {
    function handleHashChange() {
      const page = window.location.hash.replace('#', '') || 'home';
      if (VALID_PAGES.includes(page)) navigateTo(page, false);
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [navigateTo]);

  useEffect(() => {
    function handleScroll() {
      document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 30);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ff_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (currentPage === 'orders' && auth.token) {
      orderHistory.loadOrderHistory();
    }
  }, [currentPage, auth.token, orderHistory.loadOrderHistory]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setAuthOpen(false);
        setCartOpen(false);
        setSettingsOpen(false);
        setUserMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filters = useMemo(() => {
    const tags = new Set();
    catalog.foods.forEach((food) => {
      if (food.catgeory) tags.add(food.catgeory);
      if (food.foodTags) tags.add(food.foodTags);
    });
    return ['all', ...tags];
  }, [catalog.foods]);

  const filteredFoods = useMemo(() => catalog.foods.filter((food) => {
    const matchesFilter = currentFilter === 'all'
      || `${food.catgeory || ''} ${food.foodTags || ''}`.toLowerCase().includes(currentFilter.toLowerCase());
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [food.title, food.description, food.foodTags, food.catgeory]
      .some((value) => String(value || '').toLowerCase().includes(query));
    return matchesFilter && matchesSearch;
  }), [catalog.foods, currentFilter, search]);

  function openAuth(form = 'login') {
    setAuthForm(form);
    setAuthOpen(true);
  }

  function handleLogout() {
    auth.logout();
    orderHistory.clearOrders();
    setUserMenuOpen(false);
    showToast('You have been signed out', 'info');

    if (currentPage === 'orders') {
      navigateTo('home');
    }
  }

  function selectCategory(categoryTitle) {
    setCurrentFilter(categoryTitle);
    setSearch('');
    navigateTo('menu');
  }

  async function runOrderAction(orderId, action) {
    setOrderActionLoadingId(orderId);
    try {
      const result = await action();
      showToast(result.message || 'Order updated', 'success');
      await orderHistory.loadOrderHistory();
      return true;
    } catch (error) {
      showToast(error.message || 'Unable to update this order', 'error');
      return false;
    } finally {
      setOrderActionLoadingId(null);
    }
  }

  function handleCancelOrder(orderId, values) {
    return runOrderAction(orderId, () => cancelOrder(
      orderId,
      values.reason,
      values.details,
      auth.token
    ));
  }

  function handleReturnRequest(orderId, values) {
    return runOrderAction(orderId, () => submitReturnRequest(orderId, {
      type: values.type,
      reason: values.reason,
      details: values.details,
    }, auth.token));
  }

  function handleReviewReturnRequest(orderId, decision, adminNote) {
    return runOrderAction(orderId, () => reviewReturnRequest(
      orderId,
      decision,
      adminNote,
      auth.token
    ));
  }

  function handleResolveReturnRequest(orderId, resolution, refundReference) {
    return runOrderAction(orderId, () => resolveReturnRequest(
      orderId,
      resolution,
      refundReference,
      auth.token
    ));
  }

  function handleCancellationRefund(orderId) {
    return runOrderAction(orderId, () => confirmCancellationRefund(orderId, auth.token));
  }

  function handleUpdateOrderStatus(orderId, status) {
    return runOrderAction(orderId, () => updateOrderStatus(orderId, status, auth.token));
  }

  function handleConfirmCashPayment(orderId) {
    return runOrderAction(orderId, () => confirmCashPayment(orderId, auth.token));
  }

  async function placeOrder() {
    if (!auth.token) {
      openAuth('login');
      showToast('Please sign in to place an order', 'warning');
      return;
    }

    if (!cart.cart.length) {
      showToast('Your cart is empty!', 'warning');
      return;
    }

    try {
      await createOrder(cart.cart, 'cash_on_delivery', auth.token);
      showToast('Order placed. Payment is pending until cash receipt is confirmed.', 'success');
      cart.clearCart();
      setCartOpen(false);

      if (currentPage === 'orders') {
        orderHistory.loadOrderHistory();
      }
    } catch (error) {
      showToast(error.message || 'Failed to place order', 'error');
    }
  }

  return (
    <>
      <Navbar
        user={auth.user}
        currentPage={currentPage}
        navigateTo={navigateTo}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        settingsOpen={settingsOpen}
        setSettingsOpen={setSettingsOpen}
        theme={theme}
        setTheme={setTheme}
        userMenuOpen={userMenuOpen}
        setUserMenuOpen={setUserMenuOpen}
        cartCount={cart.cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => openAuth('login')}
        onLogout={handleLogout}
        showToast={showToast}
      />

      <ToastContainer toasts={toasts} />

      <AuthModal
        isOpen={authOpen}
        setIsOpen={setAuthOpen}
        authForm={authForm}
        setAuthForm={setAuthForm}
        loginMethod={loginMethod}
        setLoginMethod={setLoginMethod}
        authLoading={auth.authLoading}
        onLoginSubmit={auth.submitLogin}
        onRegisterSubmit={auth.submitRegister}
      />

      <Cart
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart.cart}
        cartCount={cart.cartCount}
        cartSubtotal={cart.cartSubtotal}
        cartTotal={cart.cartTotal}
        onChangeQuantity={cart.changeQuantity}
        onRemove={cart.removeFromCart}
        onPlaceOrder={placeOrder}
      />

      <main id="mainContent">
        {currentPage === 'home' && (
          <Home
            foods={catalog.foods}
            categories={catalog.categories}
            onAddToCart={cart.addToCart}
            navigateTo={navigateTo}
            onSelectCategory={selectCategory}
          />
        )}

        {currentPage === 'menu' && (
          <Menu
            loading={catalog.foodsLoading}
            filters={filters}
            currentFilter={currentFilter}
            setCurrentFilter={setCurrentFilter}
            search={search}
            setSearch={setSearch}
            filteredFoods={filteredFoods}
            onAddToCart={cart.addToCart}
          />
        )}

        {currentPage === 'restaurants' && (
          <Restaurants
            restaurants={catalog.restaurants}
            loading={catalog.restaurantsLoading}
          />
        )}

        {currentPage === 'orders' && (
          <Orders
            orders={orderHistory.orders}
            loading={orderHistory.ordersLoading}
            isAdmin={isAdmin}
            actionLoadingId={orderActionLoadingId}
            onCancelOrder={handleCancelOrder}
            onSubmitReturnRequest={handleReturnRequest}
            onReviewReturnRequest={handleReviewReturnRequest}
            onResolveReturnRequest={handleResolveReturnRequest}
            onConfirmCancellationRefund={handleCancellationRefund}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onConfirmCashPayment={handleConfirmCashPayment}
          />
        )}
      </main>

      <SiteFooter
        navigateTo={navigateTo}
        openAuth={openAuth}
      />
    </>
  );
}

export default App;
