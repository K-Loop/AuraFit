import { Link } from 'react-router-dom';
import { FiArrowRight, FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from 'react-icons/fi';
import SEO from '../../components/common/SEO.jsx';
import { useCart } from '../../context/CartContext.jsx';

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal, itemCount } = useCart();

  return (
    <div className="py-12 sm:py-16">
      <SEO title="Shopping Bag | AURA FIT" description="Review your AURA FIT cart items and proceed to checkout." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[rgba(233,216,189,0.14)] pb-6 mb-10 flex items-end justify-between">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">YOUR BAG</span>
            <h1 className="font-display text-5xl uppercase tracking-wide text-[#E9D8BD] mt-1">
              SHOPPING CART ({itemCount})
            </h1>
          </div>
          <Link to="/shop" className="text-xs uppercase tracking-[0.2em] text-[#A7A19A] hover:text-[#E9D8BD]">
            Continue Shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-16 text-center space-y-5">
            <FiShoppingBag className="w-12 h-12 text-[#A7A19A]/40 mx-auto" />
            <h2 className="font-display text-3xl uppercase text-[#F5F0E8]">Your Bag Is Empty</h2>
            <p className="text-sm text-[#A7A19A] max-w-md mx-auto">
              Explore our latest graphic tee drops or create your own custom printed tee.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link to="/shop" className="px-7 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em]">
                Shop Drops
              </Link>
              <Link to="/customize" className="px-7 py-3.5 border border-[rgba(233,216,189,0.3)] text-xs uppercase tracking-[0.2em] text-[#E9D8BD]">
                Customize Tee
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-4 sm:p-5 flex flex-col sm:flex-row gap-5"
                >
                  <img
                    src={item.image || '/assets/customization/blank-black-tee.webp'}
                    alt={item.name}
                    className="w-24 h-28 object-cover bg-[#1C1B19] shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-2xl uppercase tracking-wide text-[#F5F0E8]">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#A7A19A] mt-1">Size: {item.size}</p>
                        {item.isCustom && item.customization && (
                          <div className="mt-2 text-xs text-[#C5A16D] space-y-0.5">
                            <p>
                              Color: {item.customization.colorName} • Placement: {item.customization.placement}
                            </p>
                            {item.customization.instructions && (
                              <p className="text-[#A7A19A]">Note: {item.customization.instructions}</p>
                            )}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="text-[#A7A19A] hover:text-red-400 p-1"
                        aria-label="Remove item"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[rgba(233,216,189,0.08)]">
                      <div className="inline-flex items-center border border-[rgba(233,216,189,0.22)]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="p-2 text-[#A7A19A] hover:text-[#F5F0E8]"
                          aria-label="Decrease quantity"
                        >
                          <FiMinus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-xs text-[#F5F0E8]">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="p-2 text-[#A7A19A] hover:text-[#F5F0E8]"
                          aria-label="Increase quantity"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-base font-semibold text-[#E9D8BD]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="bg-[#151515] border border-[rgba(233,216,189,0.18)] p-6 space-y-5 sticky top-28">
                <h2 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">
                  Order Summary
                </h2>
                <div className="space-y-3 text-sm border-b border-[rgba(233,216,189,0.14)] pb-4">
                  <div className="flex justify-between text-[#A7A19A]">
                    <span>Subtotal</span>
                    <span className="text-[#F5F0E8]">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-[#A7A19A]">
                    <span>Shipping</span>
                    <span className="text-xs">Calculated at checkout</span>
                  </div>
                </div>
                <div className="flex justify-between text-base font-semibold">
                  <span className="text-[#E9D8BD]">Estimated Total</span>
                  <span className="text-[#E9D8BD]">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <Link
                  to="/checkout"
                  className="w-full py-4 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <FiArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
