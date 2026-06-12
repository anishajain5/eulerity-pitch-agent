export default function HookCard({ hook }) {
  return (
    <div className="bg-blue-600 rounded-xl p-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-3">
        Opening Hook
      </p>
      <p className="text-lg font-semibold text-white leading-relaxed">{hook}</p>
    </div>
  );
}
