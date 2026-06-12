const TOOL_ICONS = {
  'Creative AI Engine': '🎨',
  'Blueprint Engine': '📐',
  'Apollo Keyword Engine': '🔍',
  'Cross-Learning AI Agents': '🤖',
  'Smart Suggestions Module': '💡',
  'Paid-to-Organic Agentic Layer': '🔄',
  'CBO & Bidding Optimizer': '📈',
  'Audience & Interest Targeting': '🎯',
  'Performance Reporting Dashboard': '📊',
  'Self-Serve or Managed Service': '⚙️',
};

export default function ToolsGrid({ tools }) {
  if (!tools?.length) return null;

  return (
    <div className="bg-[#12122A] border border-[#1E1E3F] rounded-xl p-6 space-y-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-purple-400">
        Eulerity Tools Powering This Campaign
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {tools.map((tool) => (
          <div
            key={tool.name}
            className="bg-black/30 border border-purple-900/30 rounded-lg p-4 space-y-1"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{TOOL_ICONS[tool.name] || '✦'}</span>
              <span className="text-sm font-semibold text-white">{tool.name}</span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">{tool.description}</p>
            {tool.why && (
              <p className="text-xs text-purple-300 font-medium pt-1">↳ {tool.why}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
