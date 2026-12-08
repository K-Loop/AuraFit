import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX, FiPlus, FiMinus, FiTrash2, FiArrowRight, FiShoppingBag } from 'react-icons/fi';
import { useCart } from '../../context/CartContext.jsx';

export default function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQuantity, removeItem, subtotal, itemCount } = useCart();

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#0B0B0B] border-l border-[rgba(233,216,189,0.18)] h-full flex flex-col"
          >
            <div className="px-6 py-5 border-b border-[rgba(233,216,189,0.14)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FiShoppingBag className="w-4 h-4 text-[#C5A16D]" />
                <h2 className="font-display text-xl uppercase tracking-[0.15em] text-[#E9D8BD]">
                  Your Bag ({itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 text-[#A7A19A] hover:text-[#F5F0E8] transition-colors"
                aria-label="Close bag"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <FiShoppingBag className="w-10 h-10 text-[#A7A19A]/40" />
                  <p className="text-sm text-[#A7A19A]">Your shopping bag is currently empty.</p>
                  <Link
                    to="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="px-6 py-3 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors"
                  >
                    Explore Drops
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 p-3 bg-[#151515] border border-[rgba(233,216,189,0.12)]"
                  >
                    <img
                      src={item.image || '/assets/customization/blank-black-tee.webp'}
                      alt={item.name}
                      className="w-20 h-24 object-cover bg-[#1C1B19] shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-medium text-[#F5F0E8] truncate">{item.name}</h3>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            className="text-[#A7A19A] hover:text-red-400 p-1 transition-colors"
                            aria-label="Remove item"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-[#A7A19A] mt-0.5">Size: {item.size}</p>
                        {item.isCustom && item.customization && (
                          <p className="text-[11px] text-[#C5A16D] mt-1">
                            Custom • {item.customization.garmentType} • {item.customization.colorName} ({item.customization.placement})
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[rgba(233,216,189,0.2)]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="p-1.5 text-[#A7A19A] hover:text-[#F5F0E8]"
                            aria-label="Decrease quantity"
                          >
                            <FiMinus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs text-[#F5F0E8]">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="p-1.5 text-[#A7A19A] hover:text-[#F5F0E8]"
                            aria-label="Increase quantity"
                          >
                            <FiPlus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#E9D8BD]">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[rgba(233,216,189,0.14)] bg-[#151515] space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#A7A19A] uppercase tracking-widest text-xs">Subtotal</span>
                  <span className="text-lg font-semibold text-[#E9D8BD]">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-[11px] text-[#A7A19A]">
                  Shipping calculated at checkout when configured.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="py-3 text-center border border-[rgba(233,216,189,0.3)] text-xs uppercase tracking-[0.18em] text-[#E9D8BD] hover:bg-[#1C1B19] transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="py-3 text-center bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#C5A16D] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    Checkout <FiArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
