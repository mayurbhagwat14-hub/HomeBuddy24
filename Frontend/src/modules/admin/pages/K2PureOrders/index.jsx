import React, { useState, useEffect, useCallback } from 'react';
import {
  FiDroplet,
  FiRefreshCw,
  FiPhone,
  FiMapPin,
  FiTruck,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiPlus,
  FiTrash2,
  FiSave,
  FiUpload,
  FiSliders,
  FiEdit2,
  FiPackage,
  FiX
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import api from '../../../../services/api';
import { uploadToCloudinary } from '../../../../utils/cloudinaryUpload';

const STATUS_BADGES = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  out_for_delivery: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800'
};

const EMPTY_PRODUCT_FORM = {
  name: '',
  size: '',
  price: '',
  mrp: '',
  tag: 'Popular',
  description: '',
  imageUrl: '',
  isActive: true
};

const K2PureOrders = () => {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'config'
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ all: 0, pending: 0, confirmed: 0, out_for_delivery: 0, delivered: 0, cancelled: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Config state
  const [config, setConfig] = useState({
    isVisible: true,
    sectionTitle: 'K2 Pure Packaged Water',
    sectionSubtitle: "Nature's Purity • Tap banner to order",
    banners: [],
    packs: []
  });
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [uploadingBannerIdx, setUploadingBannerIdx] = useState(null);

  // Proper Add / Edit Product Form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductIdx, setEditingProductIdx] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [uploadingProductImg, setUploadingProductImg] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/k2-pure-orders/admin?status=${statusFilter}`);
      if (res.data?.success) {
        setOrders(res.data.data || []);
        if (res.data.stats) setStats(res.data.stats);
      }
    } catch (error) {
      console.error('Error fetching K2 Pure orders:', error);
      toast.error('Failed to load K2 Pure orders');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const fetchConfig = useCallback(async () => {
    setLoadingConfig(true);
    try {
      const res = await api.get('/k2-pure-orders/config');
      if (res.data?.success && res.data.data) {
        setConfig(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching K2 Pure config:', error);
      toast.error('Failed to load slider & products config');
    } finally {
      setLoadingConfig(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (activeTab === 'config') {
      fetchConfig();
    }
  }, [activeTab, fetchConfig]);

  const handleStatusUpdate = async (id, nextStatus) => {
    setUpdatingId(id);
    try {
      const res = await api.patch(`/k2-pure-orders/admin/${id}/status`, { status: nextStatus });
      if (res.data?.success) {
        toast.success(res.data.message || 'Order status updated');
        fetchOrders();
      } else {
        toast.error(res.data?.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error(error?.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleBannerUpload = async (file, idx) => {
    if (!file) return;
    setUploadingBannerIdx(idx);
    try {
      const url = await uploadToCloudinary(file, 'k2-pure');
      const nextBanners = [...(config.banners || [])];
      nextBanners[idx] = { ...nextBanners[idx], imageUrl: url };
      const nextConfig = { ...config, banners: nextBanners };
      setConfig(nextConfig);
      await persistConfig(nextConfig, 'Banner image uploaded & saved!');
    } catch (error) {
      console.error('Banner upload failed:', error);
      toast.error(error?.response?.data?.message || error?.message || 'Failed to upload banner');
    } finally {
      setUploadingBannerIdx(null);
    }
  };

  const handleAddBanner = () => {
    setConfig((prev) => ({
      ...prev,
      banners: [
        ...(prev.banners || []),
        {
          imageUrl: '',
          badge: '100% Pure & Safe',
          highlight: 'Order K2 Pure Drinking Water — Doorstep Delivery'
        }
      ]
    }));
  };

  const handleRemoveBanner = async (idx) => {
    const nextBanners = (config.banners || []).filter((_, i) => i !== idx);
    const nextConfig = { ...config, banners: nextBanners };
    setConfig(nextConfig);
    await persistConfig(nextConfig, 'Slide removed!');
  };

  const persistConfig = async (nextConfig, successMsg = 'Saved successfully!') => {
    setSavingConfig(true);
    try {
      const res = await api.put('/k2-pure-orders/admin/config', nextConfig);
      if (res.data?.success) {
        setConfig(res.data.data);
        toast.success(successMsg);
        return true;
      }
      toast.error(res.data?.message || 'Failed to save');
      return false;
    } catch (error) {
      console.error('Error saving K2 Pure config:', error);
      toast.error(error?.response?.data?.message || 'Failed to save config');
      return false;
    } finally {
      setSavingConfig(false);
    }
  };

  const openAddProductForm = () => {
    setEditingProductIdx(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setShowProductForm(true);
  };

  const openEditProductForm = (pack, idx) => {
    setEditingProductIdx(idx);
    setProductForm({
      name: pack.name || '',
      size: pack.size || '',
      price: pack.price !== undefined && pack.price !== null ? String(pack.price) : '0',
      mrp: pack.mrp ? String(pack.mrp) : '',
      tag: pack.tag || '',
      description: pack.description || '',
      imageUrl: pack.imageUrl || '',
      isActive: pack.isActive !== false
    });
    setShowProductForm(true);
  };

  const handleProductImageUpload = async (file) => {
    if (!file) return;
    setUploadingProductImg(true);
    try {
      const url = await uploadToCloudinary(file, 'k2-pure-products');
      setProductForm((prev) => ({ ...prev, imageUrl: url }));
      toast.success('Product photo uploaded!');
    } catch (error) {
      console.error('Product photo upload failed:', error);
      toast.error(error?.response?.data?.message || error?.message || 'Failed to upload photo');
    } finally {
      setUploadingProductImg(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      toast.error('Please enter Product Name');
      return;
    }
    const priceNum = productForm.price === '' ? 0 : Math.max(0, Number(productForm.price) || 0);
    const mrpNum = productForm.mrp === '' ? 0 : Math.max(0, Number(productForm.mrp) || 0);

    const newPack = {
      name: productForm.name.trim(),
      size: productForm.size.trim(),
      price: priceNum,
      mrp: mrpNum,
      tag: productForm.tag.trim() || 'Pack',
      description: productForm.description.trim(),
      imageUrl: productForm.imageUrl.trim(),
      isActive: productForm.isActive !== false
    };

    const nextPacks = [...(config.packs || [])];
    if (editingProductIdx !== null) {
      nextPacks[editingProductIdx] = newPack;
    } else {
      nextPacks.push(newPack);
    }

    const nextConfig = { ...config, packs: nextPacks };
    const ok = await persistConfig(
      nextConfig,
      editingProductIdx !== null ? 'Product updated!' : 'Product added!'
    );
    if (ok) {
      setShowProductForm(false);
      setEditingProductIdx(null);
      setProductForm(EMPTY_PRODUCT_FORM);
    }
  };

  const handleDeleteProduct = async (idx) => {
    const nextPacks = (config.packs || []).filter((_, i) => i !== idx);
    await persistConfig({ ...config, packs: nextPacks }, 'Product deleted');
  };

  const tabs = [
    { key: 'all', label: `All (${stats.all || 0})` },
    { key: 'pending', label: `Pending (${stats.pending || 0})` },
    { key: 'confirmed', label: `Confirmed (${stats.confirmed || 0})` },
    { key: 'out_for_delivery', label: `Out for Delivery (${stats.out_for_delivery || 0})` },
    { key: 'delivered', label: `Delivered (${stats.delivered || 0})` },
    { key: 'cancelled', label: `Cancelled (${stats.cancelled || 0})` }
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
            <FiDroplet className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">K2 Pure Water</h1>
            <p className="text-xs text-gray-500">Manage Home slider banners, water products &amp; customer orders</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('config');
              openAddProductForm();
              setTimeout(() => {
                document.getElementById('k2-product-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 150);
            }}
            className="px-4 py-2 rounded-xl text-sm font-bold bg-sky-600 text-white hover:bg-sky-700 flex items-center gap-1.5 shadow-sm transition-all"
          >
            <FiPlus className="w-4 h-4" /> Add Product
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'orders'
                ? 'bg-[#008080] text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Orders ({stats.all || 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('config')}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'config'
                ? 'bg-[#008080] text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <FiSliders className="w-4 h-4" /> Slider &amp; Products
          </button>
          {activeTab === 'orders' && (
            <button
              type="button"
              onClick={fetchOrders}
              disabled={loading}
              className="px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2 shadow-sm"
            >
              <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>
      </div>

      {activeTab === 'orders' ? (
        <>
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  statusFilter === tab.key
                    ? 'bg-[#008080] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Orders List */}
          {loading ? (
            <div className="bg-white rounded-2xl p-10 text-center text-gray-400 border border-gray-100">
              Loading K2 Pure orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center text-gray-500 border border-gray-100">
              No K2 Pure orders found for this filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-extrabold text-sm text-gray-900">{order.orderNumber}</span>
                      <span
                        className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          STATUS_BADGES[order.status] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {order.status.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <FiClock className="w-3.5 h-3.5" />
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-gray-800">
                      {order.packName} × {order.quantity} —{' '}
                      <span className="text-[#008080]">
                        {order.totalAmount > 0 ? `₹${order.totalAmount}` : 'Custom Quote'}
                      </span>
                      <span className="ml-2 text-[11px] uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                        {order.paymentMethod}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
                      <span className="font-semibold text-gray-800">{order.customerName}</span>
                      <a href={`tel:${order.customerPhone}`} className="text-blue-600 font-semibold flex items-center gap-1 hover:underline">
                        <FiPhone className="w-3.5 h-3.5" /> {order.customerPhone}
                      </a>
                      <span className="flex items-center gap-1">
                        <FiMapPin className="w-3.5 h-3.5 text-gray-400" />
                        {order.deliveryAddress}
                        {order.city ? `, ${order.city}` : ''}
                        {order.pincode ? ` - ${order.pincode}` : ''}
                      </span>
                    </div>

                    {order.notes && (
                      <p className="text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg inline-block">
                        Note: {order.notes}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {order.status === 'pending' && (
                      <button
                        type="button"
                        disabled={updatingId === order._id}
                        onClick={() => handleStatusUpdate(order._id, 'confirmed')}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-50"
                      >
                        Confirm Order
                      </button>
                    )}
                    {(order.status === 'pending' || order.status === 'confirmed') && (
                      <button
                        type="button"
                        disabled={updatingId === order._id}
                        onClick={() => handleStatusUpdate(order._id, 'out_for_delivery')}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-1.5"
                      >
                        <FiTruck className="w-3.5 h-3.5" /> Out for Delivery
                      </button>
                    )}
                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                      <button
                        type="button"
                        disabled={updatingId === order._id}
                        onClick={() => handleStatusUpdate(order._id, 'delivered')}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-1.5"
                      >
                        <FiCheckCircle className="w-3.5 h-3.5" /> Mark Delivered
                      </button>
                    )}
                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                      <button
                        type="button"
                        disabled={updatingId === order._id}
                        onClick={() => handleStatusUpdate(order._id, 'cancelled')}
                        className="px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 disabled:opacity-50 flex items-center gap-1"
                      >
                        <FiXCircle className="w-3.5 h-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : loadingConfig ? (
        <div className="bg-white rounded-2xl p-10 text-center text-gray-400 border border-gray-100">
          Loading Slider &amp; Products configuration...
        </div>
      ) : (
        <div className="space-y-6">
          {/* General Section Settings */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-gray-800">Home Slider Section</h2>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.isVisible !== false}
                    onChange={(e) => setConfig((p) => ({ ...p, isVisible: e.target.checked }))}
                    className="w-4 h-4 accent-[#008080]"
                  />
                  Show on User Home
                </label>
                <button
                  type="button"
                  onClick={() => persistConfig(config, 'Slider settings saved!')}
                  disabled={savingConfig}
                  className="px-4 py-2 rounded-xl bg-[#008080] text-white font-bold text-xs hover:bg-[#006666] flex items-center gap-1.5 shadow-sm disabled:opacity-60"
                >
                  <FiSave className="w-3.5 h-3.5" />
                  {savingConfig ? 'Saving...' : 'Save Slider Settings'}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Section Title</label>
                <input
                  type="text"
                  value={config.sectionTitle || ''}
                  onChange={(e) => setConfig((p) => ({ ...p, sectionTitle: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Section Subtitle</label>
                <input
                  type="text"
                  value={config.sectionSubtitle || ''}
                  onChange={(e) => setConfig((p) => ({ ...p, sectionSubtitle: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
                />
              </div>
            </div>
          </div>

          {/* Slider Banners */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Slider Banners (Cloudinary Upload)</h2>
                <p className="text-xs text-gray-500">Upload one or more photos for the Home slider</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddBanner}
                  className="px-3.5 py-2 rounded-xl bg-sky-50 text-sky-700 text-xs font-bold hover:bg-sky-100 flex items-center gap-1.5"
                >
                  <FiPlus className="w-4 h-4" /> Add Slide
                </button>
                <button
                  type="button"
                  onClick={() => persistConfig(config, 'Banners saved!')}
                  disabled={savingConfig}
                  className="px-3.5 py-2 rounded-xl bg-[#008080] text-white text-xs font-bold hover:bg-[#006666] flex items-center gap-1.5 disabled:opacity-60"
                >
                  <FiSave className="w-3.5 h-3.5" /> Save Banners
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {(config.banners || []).map((banner, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-bold text-gray-600 uppercase">Slide #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBanner(idx)}
                      className="text-xs font-semibold text-red-600 hover:underline flex items-center gap-1"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="w-full sm:w-48 h-28 rounded-xl border border-gray-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                      {banner.imageUrl ? (
                        <img src={banner.imageUrl} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs text-gray-400">No image</span>
                      )}
                    </div>
                    <div className="flex-1 w-full space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-white border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5">
                          <FiUpload className="w-3.5 h-3.5" />
                          {uploadingBannerIdx === idx ? 'Uploading...' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploadingBannerIdx === idx}
                            onChange={(e) => handleBannerUpload(e.target.files?.[0], idx)}
                          />
                        </label>
                        <input
                          type="text"
                          value={banner.imageUrl || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setConfig((p) => {
                              const next = [...p.banners];
                              next[idx] = { ...next[idx], imageUrl: val };
                              return { ...p, banners: next };
                            });
                          }}
                          placeholder="Or paste image URL"
                          className="flex-1 min-w-[200px] px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={banner.badge || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setConfig((p) => {
                              const next = [...p.banners];
                              next[idx] = { ...next[idx], badge: val };
                              return { ...p, banners: next };
                            });
                          }}
                          placeholder="Top badge (e.g. 100% Pure & Safe)"
                          className="px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white"
                        />
                        <input
                          type="text"
                          value={banner.highlight || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setConfig((p) => {
                              const next = [...p.banners];
                              next[idx] = { ...next[idx], highlight: val };
                              return { ...p, banners: next };
                            });
                          }}
                          placeholder="Bottom CTA text"
                          className="px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Water Products Management */}
          <div id="k2-product-section" className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Water Products &amp; Pricing</h2>
                <p className="text-xs text-gray-500">Add or edit K2 Pure bottles, jars, and boxes shown in the Order modal</p>
              </div>
              {!showProductForm && (
                <button
                  type="button"
                  onClick={openAddProductForm}
                  className="px-4 py-2.5 rounded-xl bg-[#008080] text-white text-xs font-bold hover:bg-[#006666] flex items-center gap-1.5 shadow-sm"
                >
                  <FiPlus className="w-4 h-4" /> Add New Product
                </button>
              )}
            </div>

            {/* Proper Add / Edit Product Form */}
            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="p-5 rounded-2xl border-2 border-teal-200 bg-teal-50/30 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-teal-100 pb-3">
                  <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                    <FiPackage className="w-4 h-4 text-[#008080]" />
                    {editingProductIdx !== null ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProductForm(false);
                      setEditingProductIdx(null);
                    }}
                    className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>

                {/* Product Photo */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="w-24 h-24 rounded-xl border border-gray-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                    {productForm.imageUrl ? (
                      <img src={productForm.imageUrl} alt="Product" className="w-full h-full object-cover" />
                    ) : (
                      <FiDroplet className="w-8 h-8 text-sky-300" />
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <label className="block text-xs font-bold text-gray-700">Product Photo (Optional)</label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-white border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5">
                        <FiUpload className="w-3.5 h-3.5" />
                        {uploadingProductImg ? 'Uploading...' : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingProductImg}
                          onChange={(e) => handleProductImageUpload(e.target.files?.[0])}
                        />
                      </label>
                      <input
                        type="text"
                        value={productForm.imageUrl}
                        onChange={(e) => setProductForm((p) => ({ ...p, imageUrl: e.target.value }))}
                        placeholder="Or paste product image URL"
                        className="flex-1 min-w-[200px] px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. K2 Pure 1L Bottle"
                      className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#008080]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Pack Size / Unit</label>
                    <input
                      type="text"
                      value={productForm.size}
                      onChange={(e) => setProductForm((p) => ({ ...p, size: e.target.value }))}
                      placeholder="e.g. Box of 12 / 20L Jar"
                      className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#008080]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Badge / Tag</label>
                    <input
                      type="text"
                      value={productForm.tag}
                      onChange={(e) => setProductForm((p) => ({ ...p, tag: e.target.value }))}
                      placeholder="e.g. Popular, Best Value"
                      className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#008080]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Selling Price (₹) * <span className="font-normal text-gray-400">(0 = Quote)</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={productForm.price}
                      onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))}
                      placeholder="e.g. 200"
                      className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#008080]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">MRP (₹) (Optional)</label>
                    <input
                      type="number"
                      min="0"
                      value={productForm.mrp}
                      onChange={(e) => setProductForm((p) => ({ ...p, mrp: e.target.value }))}
                      placeholder="e.g. 240"
                      className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#008080]"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={productForm.isActive !== false}
                        onChange={(e) => setProductForm((p) => ({ ...p, isActive: e.target.checked }))}
                        className="w-4 h-4 accent-[#008080]"
                      />
                      Active (Show to Users)
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Description (Optional)</label>
                  <textarea
                    rows={2}
                    value={productForm.description}
                    onChange={(e) => setProductForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Short product details (e.g. RO + UV + Mineral enriched packaged drinking water)"
                    className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#008080]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProductForm(false);
                      setEditingProductIdx(null);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingConfig || uploadingProductImg}
                    className="px-5 py-2.5 rounded-xl bg-[#008080] text-white text-xs font-bold hover:bg-[#006666] flex items-center gap-1.5 shadow-sm disabled:opacity-60"
                  >
                    <FiSave className="w-4 h-4" />
                    {savingConfig ? 'Saving...' : editingProductIdx !== null ? 'Update Product' : 'Save Product'}
                  </button>
                </div>
              </form>
            )}

            {/* Products List */}
            {(config.packs || []).length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-400 border border-dashed border-gray-200 rounded-xl">
                No products added yet. Click &quot;Add New Product&quot; above.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {(config.packs || []).map((pack, idx) => (
                  <div
                    key={pack._id || idx}
                    className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-xl bg-white border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                        {pack.imageUrl ? (
                          <img src={pack.imageUrl} alt={pack.name} className="w-full h-full object-cover" />
                        ) : (
                          <FiDroplet className="w-6 h-6 text-sky-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-sm text-gray-900 truncate">{pack.name}</span>
                          {pack.tag && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-sky-100 text-sky-700">
                              {pack.tag}
                            </span>
                          )}
                          {pack.isActive === false && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-200 text-gray-600">
                              Hidden
                            </span>
                          )}
                        </div>
                        {pack.size && <p className="text-xs text-gray-500">{pack.size}</p>}
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-sm font-extrabold text-[#008080]">
                            {pack.price > 0 ? `₹${pack.price}` : 'Custom Quote'}
                          </span>
                          {pack.mrp > pack.price && (
                            <span className="text-xs text-gray-400 line-through">₹{pack.mrp}</span>
                          )}
                        </div>
                        {pack.description && (
                          <p className="text-[11px] text-gray-500 truncate mt-0.5">{pack.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditProductForm(pack, idx)}
                        className="p-2 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100"
                        title="Edit product"
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(idx)}
                        className="p-2 rounded-lg bg-white border border-red-100 text-red-600 hover:bg-red-50"
                        title="Delete product"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default K2PureOrders;
