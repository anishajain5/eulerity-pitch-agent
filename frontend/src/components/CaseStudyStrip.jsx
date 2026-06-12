const SOURCE_LABELS = {
  mastercard: 'Mastercard',
  ubereats: 'Uber Eats',
  painting_with_a_twist: 'Painting With a Twist',
  little_gym: 'The Little Gym',
  regis_cost_cutters: 'Cost Cutters / Regis',
  financial_services: 'Financial Services Client',
  my_salon_suite: 'My Salon Suite',
  eulerity_digital_advertising: 'Eulerity Platform',
  eulerity_for_brands: 'Eulerity for Brands',
  eulerity_for_agencies: 'Eulerity for Agencies',
  eulerity_agentic_layer_2026: 'Eulerity Agentic Layer',
};

export default function CaseStudyStrip({ proofClient, proofStat, sources }) {
  return (
    <div className="bg-[#12122A] border border-[#1E1E3F] rounded-xl p-6 space-y-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-yellow-400">
        Proof
      </p>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-white">{proofClient}</p>
        <p className="text-2xl font-bold text-yellow-300">{proofStat}</p>
      </div>

      {sources?.length > 0 && (
        <div>
          <p className="text-xs text-gray-500 mb-2">Sources used</p>
          <div className="flex flex-wrap gap-2">
            {sources.map((s) => (
              <span
                key={s}
                className="px-2.5 py-1 bg-gray-800 border border-gray-700 rounded-full text-xs text-gray-300"
              >
                {SOURCE_LABELS[s] || s}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
