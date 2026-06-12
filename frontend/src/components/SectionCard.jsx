export default function SectionCard({ label, headline, body, tags, accent }) {
  const accentMap = {
    red: 'text-red-400',
    green: 'text-green-400',
    purple: 'text-purple-400',
  };
  const tagMap = {
    red: 'bg-red-900/40 text-red-300 border-red-800/50',
    green: 'bg-green-900/40 text-green-300 border-green-800/50',
    purple: 'bg-purple-900/40 text-purple-300 border-purple-800/50',
  };

  return (
    <div className="bg-[#12122A] border border-[#1E1E3F] rounded-xl p-6 space-y-3">
      <p className={`text-xs font-semibold uppercase tracking-widest ${accentMap[accent] || 'text-gray-400'}`}>
        {label}
      </p>
      <h3 className="text-base font-semibold text-white">{headline}</h3>
      <p className="text-gray-300 text-sm leading-relaxed">{body}</p>
      {tags?.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {tags.map((tag) => (
            <span
              key={tag}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border ${tagMap[accent] || 'bg-gray-800 text-gray-400 border-gray-700'}`}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
