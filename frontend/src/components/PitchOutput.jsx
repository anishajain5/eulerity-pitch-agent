import { useState } from 'react';
import HookCard from './HookCard.jsx';
import CampaignSection from './CampaignSection.jsx';
import ToolsGrid from './ToolsGrid.jsx';
import SectionCard from './SectionCard.jsx';
import CaseStudyStrip from './CaseStudyStrip.jsx';

function UnverifiedBanner({ claims }) {
  if (!claims?.length) return null;
  return (
    <div className="bg-yellow-900/20 border border-yellow-800/40 rounded-xl p-4 text-sm text-yellow-300 space-y-1">
      <p className="font-semibold">⚠ Stat verification flagged {claims.length} claim{claims.length !== 1 ? 's' : ''}</p>
      <ul className="list-disc list-inside space-y-0.5 text-yellow-400/80 text-xs">
        {claims.map((c, i) => <li key={i}>{c}</li>)}
      </ul>
    </div>
  );
}

function Disclaimer() {
  return (
    <div className="bg-[#0A0A1A] border border-[#1E1E3F] rounded-xl p-4 text-xs text-gray-500 leading-relaxed">
      ⚠️ Stats are sourced from verified Eulerity case studies.
      Campaign research is AI-generated from public sources — confirm details before using in a live pitch.
      Source links are provided for verification.
    </div>
  );
}

export default function PitchOutput({ pitch }) {
  const [showScript, setShowScript] = useState(false);

  return (
    <div className="space-y-4">
      <HookCard hook={pitch.hook} />

      <SectionCard
        label="The Problem"
        headline={pitch.pain_headline}
        body={pitch.pain}
        tags={pitch.pain_tags}
        accent="red"
      />

      <CampaignSection
        pastCampaign={pitch.past_campaign}
        reimagining={pitch.eulerity_reimagining}
      />

      <ToolsGrid tools={pitch.tools_used} />

      <SectionCard
        label="The Solution"
        headline={pitch.solution_headline}
        body={pitch.solution}
        accent="green"
      />

      <CaseStudyStrip
        proofClient={pitch.proof_client}
        proofStat={pitch.proof_stat}
        sources={pitch.sources}
      />

      <SectionCard
        label="Proof"
        headline={pitch.proof_client}
        body={pitch.proof}
        accent="purple"
      />

      {pitch.unverified_claims?.length > 0 && (
        <UnverifiedBanner claims={pitch.unverified_claims} />
      )}

      <div className="bg-blue-900/20 border border-blue-800/40 rounded-xl p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-300 mb-2">CTA</p>
        <p className="text-white font-medium">{pitch.cta}</p>
      </div>

      <div className="bg-[#12122A] border border-[#1E1E3F] rounded-xl p-6">
        <button
          onClick={() => setShowScript(!showScript)}
          className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
        >
          <span>{showScript ? '▾' : '▸'}</span>
          {showScript ? 'Hide full script' : 'View full script'}
        </button>
        {showScript && (
          <p className="mt-4 text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
            {pitch.full_script}
          </p>
        )}
      </div>

      <Disclaimer />
    </div>
  );
}
