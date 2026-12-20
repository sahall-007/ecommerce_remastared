import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import {
  fetchCart,
  clearCartLocal,
  selectCartItems,
  selectCartTotal,
} from '../store/slices/cartSlice';
import { getProfile, addAddress } from '../api/user';
import { getWallet } from '../api/wallet';
import { placeOrder } from '../api/orders';
import { formatPrice } from '../utils/formatPrice';
import Modal from '../components/common/Modal';
import { PageLoader } from '../components/common/Loader';

const DELIVERY_CHARGE = 50;

const addressSchema = yup.object({
  label: yup.string().required('Label is required (e.g. Home, Work)'),
  street: yup.string().required('Street address is required'),
  city: yup.string().required('City is required'),
  state: yup.string().required('State is required'),
  pincode: yup
    .string()
    .required('Pincode is required')
    .matches(/^\d{6}$/, 'Pincode must be exactly 6 digits'),
});

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);
  const grandTotal = subtotal + DELIVERY_CHARGE;

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors: addressErrors },
  } = useForm({ resolver: yupResolver(addressSchema) });

  useEffect(() => {
    dispatch(fetchCart());
    Promise.all([
      getProfile().catch(() => ({ data: { data: { user: {} } } })),
      getWallet().catch(() => ({ data: { data: { balance: 0 } } })),
    ])
      .then(([profRes, walRes]) => {
        const user = profRes.data?.data?.user;
        const addrs = user?.addresses || [];
        setAddresses(addrs);
        if (addrs.length > 0) setSelectedAddressIndex(0);

        const bal = walRes.data?.data?.balance ?? user?.wallet?.balance ?? 0;
        setWalletBalance(bal);
      })
      .finally(() => setLoading(false));
  }, [dispatch]);

  const handleAddAddress = async (data) => {
    try {
      const res = await addAddress(data);
      const updatedUser = res.data?.data?.user;
      const updatedAddrs = updatedUser?.addresses || [...addresses, data];
      setAddresses(updatedAddrs);
      setSelectedAddressIndex(updatedAddrs.length - 1);
      reset();
      setAddressModalOpen(false);
      toast.success('Address added successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add address');
    }
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      navigate('/products');
      return;
    }

    if (addresses.length === 0 || selectedAddressIndex === null || !addresses[selectedAddressIndex]) {
      toast.error('Please select or add a shipping address');
      return;
    }

    if (!paymentMethod) {
      toast.error('Please select a payment method');
      return;
    }

    if (paymentMethod === 'wallet' && walletBalance < grandTotal) {
      toast.error(`Insufficient wallet balance. You need ${formatPrice(grandTotal)} but have ${formatPrice(walletBalance)}.`);
      return;
    }

    const shippingAddress = addresses[selectedAddressIndex];

    setSubmitting(true);
    try {
      const res = await placeOrder({
        addressIndex: selectedAddressIndex,
        shippingAddress: {
          label: shippingAddress.label || 'Home',
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          pincode: shippingAddress.pincode,
        },
        paymentMethod,
      });

      const order = res.data?.data?.order;
      dispatch(clearCartLocal());
      toast.success('Order placed successfully!');
      navigate(`/order-success/${order?._id || order?.orderNumber || 'latest'}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Product Summary */}
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-4">Order Summary</h2>

            <div className="divide-y divide-gray-800 max-h-80 overflow-y-auto mb-4 pr-1 scrollbar-thin">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center space-x-3 py-3">
                  <img
                    src={item.product?.images?.[0] || 'https://via.placeholder.com/60x60'}
                    alt={item.product?.name}
                    className="w-14 h-14 rounded-lg object-contain bg-gray-950 border border-gray-800 p-0.5 flex-shrink-0"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/60x60'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {item.product?.name || 'Product'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {item.variantName} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-white flex-shrink-0">
                    {formatPrice(item.variantPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-gray-800 pt-4 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span className="text-gray-200">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Delivery Charge</span>
                <span className="text-gray-200">{formatPrice(DELIVERY_CHARGE)}</span>
              </div>
              <div className="border-t border-gray-800 pt-2 flex justify-between font-bold text-base text-white">
                <span>Grand Total</span>
                <span className="text-blue-400">{formatPrice(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Address & Payment */}
        <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
          {/* Shipping Address */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">1. Delivery Address</h2>
              <button
                type="button"
                onClick={() => setAddressModalOpen(true)}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                + Add New Address
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-gray-700 rounded-xl">
                <p className="text-sm text-gray-400 mb-2">No addresses saved yet</p>
                <button
                  type="button"
                  onClick={() => setAddressModalOpen(true)}
                  className="btn-primary text-sm"
                >
                  Add Address
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr, idx) => (
                  <label
                    key={addr._id || idx}
                    className={`block p-4 rounded-xl border cursor-pointer transition-all ${
                      selectedAddressIndex === idx
                        ? 'border-blue-500 bg-blue-950/30 ring-1 ring-blue-500'
                        : 'border-gray-800 bg-gray-900/60 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start">
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressIndex === idx}
                        onChange={() => setSelectedAddressIndex(idx)}
                        className="mt-1 w-4 h-4 text-blue-600 bg-gray-850 border-gray-700"
                      />
                      <div className="ml-3">
                        <span className="badge bg-gray-800 text-gray-300 border border-gray-700 font-semibold mb-1 uppercase text-xs">
                          {addr.label}
                        </span>
                        <p className="text-sm font-medium text-white mt-1">{addr.street}</p>
                        <p className="text-xs text-gray-400">
                          {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-white mb-4">2. Payment Method</h2>

            <div className="space-y-3">
              <label
                className={`block p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'cod'
                    ? 'border-blue-500 bg-blue-950/30 ring-1 ring-blue-500'
                    : 'border-gray-800 bg-gray-900/60 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="w-4 h-4 text-blue-600 bg-gray-850 border-gray-700"
                  />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-white">Cash on Delivery</p>
                    <p className="text-xs text-gray-400">Pay when your order is delivered</p>
                  </div>
                </div>
              </label>

              <label
                className={`block p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'wallet'
                    ? 'border-blue-500 bg-blue-950/30 ring-1 ring-blue-500'
                    : 'border-gray-800 bg-gray-900/60 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      name="payment"
                      value="wallet"
                      checked={paymentMethod === 'wallet'}
                      onChange={() => setPaymentMethod('wallet')}
                      className="w-4 h-4 text-blue-600 bg-gray-850 border-gray-700"
                    />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-white">Pay from Wallet</p>
                      <p className="text-xs text-gray-400">
                        Available Balance: <strong className="text-blue-400">{formatPrice(walletBalance)}</strong>
                      </p>
                    </div>
                  </div>
                  {walletBalance < grandTotal && paymentMethod === 'wallet' && (
                    <span className="badge bg-red-950/70 text-red-300 border border-red-800/60 text-xs">Insufficient</span>
                  )}
                </div>
              </label>

              {paymentMethod === 'wallet' && walletBalance < grandTotal && (
                <div className="p-3 bg-red-950/40 border border-red-800/60 rounded-lg text-xs text-red-300">
                  ⚠️ Your wallet balance ({formatPrice(walletBalance)}) is lower than total ({formatPrice(grandTotal)}). Please choose Cash on Delivery.
                </div>
              )}
            </div>
          </div>

          {/* Place Order CTA */}
          <button
            onClick={handlePlaceOrder}
            disabled={submitting || (paymentMethod === 'wallet' && walletBalance < grandTotal)}
            className="btn-primary w-full py-3.5 text-base font-semibold shadow-md disabled:opacity-50"
          >
            {submitting ? 'Placing Order...' : `Place Order • ${formatPrice(grandTotal)}`}
          </button>
        </div>
      </div>

      {/* Modal for adding address */}
      <Modal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title="Add New Address"
      >
        <form onSubmit={handleSubmit(handleAddAddress)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
            <input
              type="text"
              placeholder="e.g. Home, Office"
              {...register('label')}
              className="input-field"
            />
            {addressErrors.label && (
              <p className="text-xs text-red-500 mt-1">{addressErrors.label.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
            <input
              type="text"
              placeholder="House/Flat No, Street, Landmark"
              {...register('street')}
              className="input-field"
            />
            {addressErrors.street && (
              <p className="text-xs text-red-500 mt-1">{addressErrors.street.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                placeholder="City"
                {...register('city')}
                className="input-field"
              />
              {addressErrors.city && (
                <p className="text-xs text-red-500 mt-1">{addressErrors.city.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input
                type="text"
                placeholder="State"
                {...register('state')}
                className="input-field"
              />
              {addressErrors.state && (
                <p className="text-xs text-red-500 mt-1">{addressErrors.state.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pincode (6 digits)</label>
            <input
              type="text"
              maxLength={6}
              placeholder="e.g. 560001"
              {...register('pincode')}
              className="input-field"
            />
            {addressErrors.pincode && (
              <p className="text-xs text-red-500 mt-1">{addressErrors.pincode.message}</p>
            )}
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setAddressModalOpen(false)}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              Save Address
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
