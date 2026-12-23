import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiShield, FiMail, FiCalendar } from 'react-icons/fi';

const PrivacyPolicyPage = ({ audience: propAudience = 'all' }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const audience = searchParams.get('audience') || propAudience;
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    setLoading(true);
    fetch(`${baseUrl}/privacy-policy?audience=${encodeURIComponent(audience)}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json?.success && json.data) {
          setPolicy(json.data);
          setError('');
        } else {
          setError(json?.message || 'Privacy policy not found');
        }
      })
      .catch(() => {
        if (active) setError('Failed to load privacy policy');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [audience]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 transition-colors"
            aria-label="Back"
          >
            <FiArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <FiShield className="w-5 h-5 text-[#008080]" />
            <h1 className="text-base sm:text-lg font-extrabold text-gray-900">
              {policy?.title || 'Privacy Policy'}
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-400 border border-gray-100">
            Loading Privacy Policy...
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-red-500 border border-gray-100">
            {error}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-5 sm:p-8 shadow-sm border border-gray-100 space-y-6">
            <div className="border-b border-gray-100 pb-4 space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">{policy.title}</h2>
              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                {policy.effectiveDate && (
                  <span className="flex items-center gap-1.5">
                    <FiCalendar className="w-3.5 h-3.5 text-[#008080]" />
                    Effective: {policy.effectiveDate}
                  </span>
                )}
                {policy.contactEmail && (
                  <a
                    href={`mailto:${policy.contactEmail}`}
                    className="flex items-center gap-1.5 text-[#008080] font-semibold hover:underline"
                  >
                    <FiMail className="w-3.5 h-3.5" />
                    {policy.contactEmail}
                  </a>
                )}
              </div>
              {policy.intro && (
                <p className="text-sm text-gray-600 leading-relaxed pt-2">{policy.intro}</p>
              )}
            </div>

            <div className="space-y-5">
              {(policy.sections || []).map((sec, idx) => (
                <section key={sec._id || idx} className="space-y-1.5">
                  <h3 className="text-sm sm:text-base font-bold text-gray-900">{sec.heading}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{sec.body}</p>
                </section>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PrivacyPolicyPage;
