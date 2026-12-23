import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FiX, FiDroplet, FiPlus, FiMinus, FiCheckCircle, FiMapPin, FiPhone, FiUser, FiTruck, FiClock, FiPackage } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import api from '../../../../../services/api';

const DEFAULT_PACKS = [
  { _id: '200ml-wholesale', name: 'K2 Pure 200ml (Peti of 48 Bottles)', size: '48 Bottles / Peti', price: 115, mrp: 119, tag: 'Wholesale (1,000+ Peti)' },
  { _id: '500ml-wholesale', name: 'K2 Pure 500ml (Peti of 24 Bottles)', size: '24 Bottles / Peti', price: 90, mrp: 94, tag: 'Popular • 1,000+ Peti' },
  { _id: '1l-wholesale', name: 'K2 Pure 1 Litre (Peti of 12 Bottles)', size: '12 Bottles / Peti', price: 70, mrp: 73, tag: 'Best Value • 1,000+ Peti' },
  { _id: '3000-mix', name: '3,000 Peti Mix Packing (All Sizes)', size: '3,000 Peti (Mix)', price: 357000, mrp: 357000, tag: 'Mega Bulk Deal' }
];

const STATUS_BADGES = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  out_for_delivery: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800'
};

const K2PureOrderModal = ({ isOpen, onClose, packs: propPacks }) => {
  const [modalTab, setModalTab] = useState('order'); // 'order' | 'my-orders'
  const [livePacks, setLivePacks] = useState(null);
  const activeSource = livePacks ?? propPacks;
  const packs = Array.isArray(activeSource) && activeSource.filter((p) => p.isActive !== false).length > 0
    ? activeSource.filter((p) => p.isActive !== false)
    : DEFAULT_PACKS;

  const [selectedPack, setSelectedPack] = useState(packs[0]);
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const fetchMyOrders = useCallback(async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setMyOrders([]);
      return;
    }
    setLoadingOrders(true);
    try {
      const res = await api.get('/k2-pure-orders/my');
      if (res.data?.success) {
        setMyOrders(res.data.data || []);
      }
    } catch {
      // Ignore if unauthenticated
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setPlacedOrder(null);
    setModalTab('order');

    // Fetch latest products configured by Admin
    api.get('/k2-pure-orders/config')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data?.packs)) {
          setLivePacks(res.data.data.packs);
        }
      })
      .catch(() => {});

    try {
      const raw = localStorage.getItem('userData');
      if (raw) {
        const user = JSON.parse(raw);
        if (user?.name && !customerName) setCustomerName(user.name);
        if (user?.phone && !customerPhone) setCustomerPhone(user.phone);
      }
    } catch {
      // Ignore parse errors
    }
  }, [isOpen]);

  useEffect(() => {
    if (packs.length > 0) {
      setSelectedPack((prev) => packs.find((p) => p.name === prev?.name) || packs[0]);
    }
  }, [livePacks, propPacks]);

  useEffect(() => {
    if (isOpen && modalTab === 'my-orders') {
      fetchMyOrders();
    }
  }, [isOpen, modalTab, fetchMyOrders]);

  if (!isOpen) return null;

  const totalAmount = (selectedPack?.price || 0) * quantity;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      toast.error('Please enter your name');
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      toast.error('Please enter a valid 10-digit phone number');
      return;
    }
    if (!deliveryAddress.trim()) {
      toast.error('Please enter your delivery address');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/k2-pure-orders', {
        customerName: customerName.trim(),
        customerPhone: cleanPhone.slice(-10),
        deliveryAddress: deliveryAddress.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
        packName: selectedPack.name,
        unitPrice: selectedPack.price,
        quantity,
        paymentMethod,
        notes: notes.trim()
      });

      if (res.data?.success) {
        setPlacedOrder(res.data.data);
        toast.success('Order placed! Admin will deliver it soon.');
      } else {
        toast.error(res.data?.message || 'Failed to place order');
      }
    } catch (error) {
      console.error('K2 Pure order error:', error);
      toast.error(error?.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-r from-[#006666] to-[#008080] text-white px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <FiDroplet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base leading-tight">Order K2 Pure Water</h3>
                <p className="text-[11px] text-white/80">100% Pure Packaged Drinking Water</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
              aria-label="Close"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Tabs */}
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={() => setModalTab('order')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                modalTab === 'order' ? 'bg-white text-[#008080]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              Order Water
            </button>
            <button
              type="button"
              onClick={() => setModalTab('my-orders')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                modalTab === 'my-orders' ? 'bg-white text-[#008080]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <FiPackage className="w-3.5 h-3.5" /> My Orders
            </button>
          </div>
        </div>

        {modalTab === 'my-orders' ? (
          <div className="p-5 space-y-3 overflow-y-auto flex-1">
            {loadingOrders ? (
              <p className="text-center text-sm text-gray-400 py-8">Loading your orders...</p>
            ) : myOrders.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <FiDroplet className="w-10 h-10 text-sky-300 mx-auto" />
                <p className="text-sm font-semibold text-gray-600">No K2 Pure orders yet</p>
                <button
                  type="button"
                  onClick={() => setModalTab('order')}
                  className="px-4 py-2 rounded-xl bg-[#008080] text-white text-xs font-bold"
                >
                  Order Now
                </button>
              </div>
            ) : (
              myOrders.map((order) => (
                <div key={order._id} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/70 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-gray-900">{order.orderNumber}</span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_BADGES[order.status] || 'bg-gray-100 text-gray-700'}`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-gray-800">
                    {order.packName} × {order.quantity} —{' '}
                    <span className="text-[#008080]">
                      {order.totalAmount > 0 ? `₹${order.totalAmount}` : 'Custom Quote'}
                    </span>
                  </p>
                  <p className="text-[11px] text-gray-500 flex items-center gap-1">
                    <FiMapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">{order.deliveryAddress}</span>
                  </p>
                  <p className="text-[10px] text-gray-400 flex items-center gap-1">
                    <FiClock className="w-3 h-3" />
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        ) : placedOrder ? (
          <div className="p-6 text-center space-y-4 overflow-y-auto flex-1">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <FiCheckCircle className="w-9 h-9" />
            </div>
            <div>
              <h4 className="text-xl font-extrabold text-gray-900">Order Confirmed!</h4>
              <p className="text-sm text-gray-500 mt-1">
                Your order has been sent to Admin for delivery.
              </p>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Order No:</span>
                <span className="font-bold text-gray-900">{placedOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Product:</span>
                <span className="font-semibold text-gray-900">{placedOrder.packName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Quantity:</span>
                <span className="font-semibold text-gray-900">{placedOrder.quantity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total:</span>
                <span className="font-bold text-[#008080]">
                  {placedOrder.totalAmount > 0 ? `₹${placedOrder.totalAmount}` : 'Custom Quote'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment:</span>
                <span className="font-semibold uppercase text-gray-900">{placedOrder.paymentMethod}</span>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setModalTab('my-orders')}
                className="flex-1 py-3 rounded-xl border border-[#008080] text-[#008080] font-bold hover:bg-teal-50 transition-colors"
              >
                View My Orders
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-[#008080] text-white font-bold hover:bg-[#006666] transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
            {/* Pack selection */}
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                Select Product
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {packs.map((pack, idx) => {
                  const key = pack._id || pack.id || idx;
                  const active = selectedPack?.name === pack.name;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedPack(pack)}
                      className={`text-left p-3 rounded-xl border transition-all ${
                        active
                          ? 'border-[#008080] bg-teal-50/70 ring-1 ring-[#008080]'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-lg bg-sky-50 border border-sky-100 overflow-hidden flex items-center justify-center shrink-0">
                          {pack.imageUrl ? (
                            <img
                              src={pack.imageUrl}
                              alt={pack.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FiDroplet className="w-5 h-5 text-sky-500" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-sky-100 text-sky-700">
                              {pack.tag || 'Pack'}
                            </span>
                            <div className="flex items-baseline gap-1.5 shrink-0">
                              {pack.mrp > pack.price && (
                                <span className="text-[11px] text-gray-400 line-through">₹{pack.mrp}</span>
                              )}
                              <span className="text-sm font-extrabold text-[#008080]">
                                {pack.price > 0 ? `₹${pack.price}` : 'Quote'}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs font-bold text-gray-800 mt-1">{pack.name}</p>
                          {pack.size && (
                            <p className="text-[11px] text-gray-500">{pack.size}</p>
                          )}
                          {pack.description && (
                            <p className="text-[11px] text-gray-400 line-clamp-2 mt-0.5">{pack.description}</p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity */}
            <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
              <div>
                <p className="text-sm font-bold text-gray-800">Quantity</p>
                <p className="text-xs text-gray-500">
                  {selectedPack?.price > 0 ? `₹${selectedPack.price} per unit` : 'Admin will confirm price'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-gray-100"
                >
                  <FiMinus className="w-4 h-4" />
                </button>
                <span className="font-extrabold text-base w-6 text-center">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-gray-100"
                >
                  <FiPlus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name *</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Phone Number *</label>
                <div className="relative">
                  <FiPhone className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Delivery Address *</label>
              <div className="relative">
                <FiMapPin className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                <textarea
                  rows={2}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House/Flat No, Building, Street, Landmark"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Jaipur"
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Pincode</label>
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 302026"
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Payment Option</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    paymentMethod === 'cod'
                      ? 'border-[#008080] bg-teal-50 text-[#008080]'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  <FiTruck className="w-4 h-4" /> Cash on Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('online')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    paymentMethod === 'online'
                      ? 'border-[#008080] bg-teal-50 text-[#008080]'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  UPI / Online on Delivery
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Notes (Optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred delivery time, floor, etc."
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#008080] to-[#006666] text-white font-extrabold text-sm shadow-lg hover:opacity-95 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting
                ? 'Placing Order...'
                : totalAmount > 0
                  ? `Confirm Order • ₹${totalAmount}`
                  : 'Submit Bulk Order Request'}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
};

export default K2PureOrderModal;
