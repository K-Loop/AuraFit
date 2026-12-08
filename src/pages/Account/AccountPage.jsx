import { useEffect, useState } from 'react';
import { FiLogOut, FiSearch } from 'react-icons/fi';
import SEO from '../../components/common/SEO.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../services/api.js';

export default function AccountPage() {
  const { user, loginCustomer, registerCustomer, logoutCustomer } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [trackCode, setTrackCode] = useState('');
  const [tracked, setTracked] = useState(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    if (user) {
      api.get('/auth/me', 'aurafit_token').then((res) => setOrders(res.orders || [])).catch(() => {});
    }
  }, [user]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await loginCustomer(form.email, form.password);
      } else {
        await registerCustomer(form);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    setTrackError('');
    setTracked(null);
    try {
      const res = await api.get(`/orders/track/${encodeURIComponent(trackCode.trim())}`);
      setTracked(res);
    } catch (err) {
      setTrackError(err.message);
    }
  };

  return (
    <div className="py-12 sm:py-16">
      <SEO title="Account & Order Tracking | AURA FIT" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Auth / Profile */}
        <div className="lg:col-span-7 bg-[#151515] border border-[rgba(233,216,189,0.16)] p-7 sm:p-10">
          {user ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[rgba(233,216,189,0.14)] pb-4">
                <div>
                  <span className="text-xs uppercase tracking-[0.2em] text-[#C5A16D]">CUSTOMER ACCOUNT</span>
                  <h1 className="font-display text-4xl uppercase text-[#E9D8BD] mt-1">{user.name}</h1>
                  <p className="text-xs text-[#A7A19A]">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={logoutCustomer}
                  className="px-4 py-2 border border-[rgba(233,216,189,0.25)] text-xs uppercase tracking-widest text-[#E9D8BD] inline-flex items-center gap-2 hover:bg-[#1C1B19]"
                >
                  <FiLogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </div>

              <h2 className="font-display text-2xl uppercase text-[#F5F0E8]">Order History</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-[#A7A19A]">You have not placed any orders yet.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.id} className="p-4 bg-[#0B0B0B] border border-[rgba(233,216,189,0.12)] flex items-center justify-between text-xs">
                      <div>
                        <p className="text-[#E9D8BD] font-semibold">#{o.order_number}</p>
                        <p className="text-[#A7A19A] mt-0.5">{new Date(o.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[#F5F0E8] font-semibold">₹{Number(o.total).toLocaleString('en-IN')}</p>
                        <p className="text-[#C5A16D] mt-0.5">{o.order_status} • {o.payment_status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex gap-4 border-b border-[rgba(233,216,189,0.14)] pb-4">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); }}
                  className={`font-display text-2xl uppercase tracking-wide ${mode === 'login' ? 'text-[#E9D8BD]' : 'text-[#A7A19A]'}`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('register'); setError(''); }}
                  className={`font-display text-2xl uppercase tracking-wide ${mode === 'register' ? 'text-[#E9D8BD]' : 'text-[#A7A19A]'}`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleAuth} className="space-y-4">
                {mode === 'register' && (
                  <>
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                    />
                  </>
                )}
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
                <input
                  type="password"
                  required
                  placeholder="Password *"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
                {error && <p className="text-xs text-red-400">{error}</p>}
                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors"
                >
                  {mode === 'login' ? 'Sign In' : 'Register'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Guest Order Tracker */}
        <div className="lg:col-span-5 bg-[#151515] border border-[rgba(233,216,189,0.16)] p-7 space-y-5 self-start">
          <h2 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">
            Track an Order
          </h2>
          <form onSubmit={handleTrack} className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Order # (e.g. AF-123456-AB12)"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              className="flex-1 bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2.5 text-xs text-[#F5F0E8]"
            />
            <button
              type="submit"
              className="px-4 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1"
            >
              <FiSearch className="w-3.5 h-3.5" /> Track
            </button>
          </form>
          {trackError && <p className="text-xs text-red-400">{trackError}</p>}
          {tracked && (
            <div className="p-4 bg-[#0B0B0B] border border-[rgba(233,216,189,0.14)] space-y-2 text-xs">
              <p className="text-[#E9D8BD] font-semibold">#{tracked.order.order_number}</p>
              <p className="text-[#A7A19A]">Status: <span className="text-[#F5F0E8]">{tracked.order.order_status}</span></p>
              <p className="text-[#A7A19A]">Payment: <span className="text-[#F5F0E8]">{tracked.order.payment_status}</span></p>
              <p className="text-[#A7A19A]">Total: <span className="text-[#E9D8BD]">₹{tracked.order.total}</span></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
