const CONFIDENCE_CONFIG = {
  high: { bar: 'bg-green-500', label: 'Verified', labelClass: 'text-green-400', warning: null },
  medium: {
    bar: 'bg-yellow-500',
    label: 'Unverified',
    labelClass: 'text-yellow-400',
    warning: 'Verify campaign details before using in a live pitch.',
  },
  low: {
    bar: 'bg-red-500',
    label: 'Low confidence',
    labelClass: 'text-red-400',
    warning: 'Campaign details could not be confirmed — do not use without verification.',
  },
  none: {
    bar: 'bg-gray-600',
    label: 'Illustrative',
    labelClass: 'text-gray-400',
    warning: 'No real campaign found — this is a hypothetical example for illustration only.',
  },
};

function ConfidenceBadge({ confidence }) {
  const cfg = CONFIDENCE_CONFIG[confidence] || CONFIDENCE_CONFIG.none;
  return (
    <span className={`text-xs font-semibold uppercase tracking-wide ${cfg.labelClass}`}>
      ● {cfg.label}
    </span>
  );
}

export default function CampaignSection({ pastCampaign, reimagining }) {
  const confidence = pastCampaign?.confidence || 'none';
  const cfg = CONFIDENCE_CONFIG[confidence] || CONFIDENCE_CONFIG.none;

  return (
    <div className="space-y-3">
      {/* Past campaign */}
      <div className="bg-[#12122A] border border-[#1E1E3F] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">
            Their Last Campaign
          </p>
          <ConfidenceBadge confidence={confidence} />
        </div>

        <div>
          <h3 className="text-base font-semibold text-white mb-1">{pastCampaign?.name}</h3>
          <p className="text-gray-300 text-sm leading-relaxed">{pastCampaign?.description}</p>
        </div>

        {pastCampaign?.what_it_took && (
          <div className="bg-black/30 rounded-lg px-4 py-3">
            <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">
              What it took
            </p>
            <p className="text-gray-400 text-sm">{pastCampaign.what_it_took}</p>
          </div>
        )}

        {cfg.warning && (
          <div
            className={`flex items-start gap-2 text-xs rounded-lg px-3 py-2 border ${
              confidence === 'medium'
                ? 'bg-yellow-900/20 border-yellow-800/40 text-yellow-300'
                : confidence === 'low'
                ? 'bg-red-900/20 border-red-800/40 text-red-300'
                : 'bg-gray-800/60 border-gray-700 text-gray-400'
            }`}
          >
            <span>⚠</span>
            <span>{cfg.warning}</span>
          </div>
        )}

        {pastCampaign?.source_url && (
          <a
            href={pastCampaign.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            Source ↗
          </a>
        )}
      </div>

      {/* Eulerity reimagining */}
      <div className="bg-[#0D1F0D] border border-green-900/50 rounded-xl p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-green-400">
          How Eulerity Runs This Campaign
        </p>
        <h3 className="text-base font-semibold text-white">{reimagining?.headline}</h3>
        <p className="text-gray-300 text-sm leading-relaxed">{reimagining?.description}</p>

        {reimagining?.steps?.length > 0 && (
          <ol className="space-y-2">
            {reimagining.steps.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-gray-300">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-green-900/60 border border-green-700/50 text-green-400 text-xs flex items-center justify-center font-semibold">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}

        {reimagining?.time_saved && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Time saved:</span>
            <span className="text-green-300 font-semibold text-sm">{reimagining.time_saved}</span>
          </div>
        )}
      </div>
    </div>
  );
}
