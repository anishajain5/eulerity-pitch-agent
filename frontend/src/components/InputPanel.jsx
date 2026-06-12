import { useState } from 'react';
import GoalChips from './GoalChips.jsx';

const INDUSTRIES = [
  'Fast food / QSR',
  'Fitness & wellness',
  'Retail & fashion',
  'Beauty & personal care',
  'Financial services / wealth management',
  'Healthcare & clinics',
  'Real estate',
  'Automotive',
  "Children's education & enrichment",
  'Home services',
  'Entertainment & hospitality',
  'Logistics & delivery',
];

export default function InputPanel({ onSubmit, loading }) {
  const [brand, setBrand] = useState('');
  const [industry, setIndustry] = useState('');
  const [goals, setGoals] = useState([]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!brand.trim() || !industry || goals.length === 0) return;
    onSubmit({ brand: brand.trim(), industry, goals });
  }

  const ready = brand.trim() && industry && goals.length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Brand name</label>
        <input
          type="text"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          placeholder="e.g. Planet Fitness"
          className="w-full bg-[#12122A] border border-[#1E1E3F] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Industry</label>
        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="w-full bg-[#12122A] border border-[#1E1E3F] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
        >
          <option value="" disabled>Select an industry...</option>
          {INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>{ind}</option>
          ))}
        </select>
      </div>

      <GoalChips selected={goals} onChange={setGoals} />

      <div className="text-xs text-gray-500 border border-[#1E1E3F] rounded-lg px-4 py-3 leading-relaxed">
        Do not enter confidential prospect information. This tool uses third-party AI services
        (Anthropic, Voyage AI, Tavily).
      </div>

      <button
        type="submit"
        disabled={!ready || loading}
        className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-all"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
            Generating pitch...
          </span>
        ) : (
          'Generate Pitch'
        )}
      </button>
    </form>
  );
}
