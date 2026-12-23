import React, { useState, useEffect, useCallback } from 'react';
import { FiShield, FiSave, FiPlus, FiTrash2, FiRefreshCw } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import api from '../../../../services/api';

const AUDIENCES = [
  { key: 'all', label: 'Public / General' },
  { key: 'user', label: 'User Panel' },
  { key: 'vendor', label: 'Vendor Panel' },
  { key: 'worker', label: 'Worker Panel' }
];

const EMPTY_POLICY = (audience) => ({
  audience,
  title: 'Privacy Policy',
  effectiveDate: 'December 2026',
  contactEmail: 'support@homebuddy24.in',
  intro: '',
  sections: [{ heading: '1. Information We Collect', body: '' }]
});

const AdminPrivacyPolicy = () => {
  const [selectedAudience, setSelectedAudience] = useState('all');
  const [policiesMap, setPoliciesMap] = useState({});
  const [form, setForm] = useState(EMPTY_POLICY('all'));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchPolicies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/privacy-policy/admin');
      if (res.data?.success && Array.isArray(res.data.data)) {
        const map = {};
        res.data.data.forEach((doc) => {
          map[doc.audience] = doc;
        });
        setPoliciesMap(map);
        setForm(map[selectedAudience] || EMPTY_POLICY(selectedAudience));
      }
    } catch (error) {
      console.error('Error loading privacy policies:', error);
      toast.error('Failed to load privacy policies');
    } finally {
      setLoading(false);
    }
  }, [selectedAudience]);

  useEffect(() => {
    fetchPolicies();
  }, []);

  useEffect(() => {
    setForm(policiesMap[selectedAudience] || EMPTY_POLICY(selectedAudience));
  }, [selectedAudience, policiesMap]);

  const handleAddSection = () => {
    setForm((prev) => ({
      ...prev,
      sections: [
        ...(prev.sections || []),
        { heading: `${(prev.sections?.length || 0) + 1}. New Section`, body: '' }
      ]
    }));
  };

  const handleRemoveSection = (idx) => {
    setForm((prev) => ({
      ...prev,
      sections: (prev.sections || []).filter((_, i) => i !== idx)
    }));
  };

  const handleSectionChange = (idx, field, value) => {
    setForm((prev) => {
      const next = [...(prev.sections || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, sections: next };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put(`/privacy-policy/admin/${selectedAudience}`, form);
      if (res.data?.success && res.data.data) {
        setPoliciesMap((prev) => ({ ...prev, [selectedAudience]: res.data.data }));
        toast.success(res.data.message || 'Privacy Policy saved!');
      } else {
        toast.error(res.data?.message || 'Failed to save');
      }
    } catch (error) {
      console.error('Error saving privacy policy:', error);
      toast.error(error?.response?.data?.message || 'Failed to save privacy policy');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-100 text-[#008080] flex items-center justify-center">
            <FiShield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Privacy Policy Management</h1>
            <p className="text-xs text-gray-500">
              Manage Privacy Policy content for Public, User, Vendor, and Worker panels
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={fetchPolicies}
          disabled={loading}
          className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2 shadow-sm"
        >
          <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Audience Tabs */}
      <div className="flex flex-wrap gap-2">
        {AUDIENCES.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setSelectedAudience(item.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedAudience === item.key
                ? 'bg-[#008080] text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-10 text-center text-gray-400 border border-gray-100">
          Loading Privacy Policy...
        </div>
      ) : (
        <form onSubmit={handleSave} className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-sm space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Policy Title *</label>
              <input
                type="text"
                required
                value={form.title || ''}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Effective Date</label>
              <input
                type="text"
                value={form.effectiveDate || ''}
                onChange={(e) => setForm((p) => ({ ...p, effectiveDate: e.target.value }))}
                placeholder="e.g. December 2026"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Support / Privacy Email</label>
              <input
                type="email"
                value={form.contactEmail || ''}
                onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
                placeholder="support@homebuddy24.in"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Introduction</label>
            <textarea
              rows={3}
              value={form.intro || ''}
              onChange={(e) => setForm((p) => ({ ...p, intro: e.target.value }))}
              placeholder="Brief overview of this privacy policy..."
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#008080]"
            />
          </div>

          {/* Sections */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-gray-800">Policy Sections</label>
              <button
                type="button"
                onClick={handleAddSection}
                className="px-3.5 py-2 rounded-xl bg-teal-50 text-[#008080] text-xs font-bold hover:bg-teal-100 flex items-center gap-1.5"
              >
                <FiPlus className="w-4 h-4" /> Add Section
              </button>
            </div>

            {(form.sections || []).map((sec, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50/60 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={sec.heading || ''}
                    onChange={(e) => handleSectionChange(idx, 'heading', e.target.value)}
                    placeholder="Section heading"
                    className="flex-1 px-3 py-2 text-sm font-semibold border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#008080]"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSection(idx)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                    title="Remove section"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={sec.body || ''}
                  onChange={(e) => handleSectionChange(idx, 'body', e.target.value)}
                  placeholder="Section content..."
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#008080]"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-[#008080] text-white font-bold text-sm hover:bg-[#006666] flex items-center gap-2 shadow-md disabled:opacity-60"
            >
              <FiSave className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Privacy Policy'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AdminPrivacyPolicy;
