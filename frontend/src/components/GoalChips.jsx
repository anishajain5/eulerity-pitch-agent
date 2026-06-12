const GOALS = [
  'Increase conversions / bookings',
  'Drive local foot traffic',
  'Improve ROAS',
  'Reduce CAC',
  'Scale to new locations',
  'Improve franchise consistency',
  'Launch digital advertising from scratch',
  'Grow organic presence',
  'Reduce time to launch campaigns',
  'Improve ad performance reporting',
];

export default function GoalChips({ selected, onChange }) {
  function toggle(goal) {
    if (selected.includes(goal)) {
      onChange(selected.filter((g) => g !== goal));
    } else if (selected.length < 4) {
      onChange([...selected, goal]);
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        Business goals <span className="text-gray-500">(pick 1–4)</span>
      </label>
      <div className="flex flex-wrap gap-2">
        {GOALS.map((goal) => {
          const active = selected.includes(goal);
          return (
            <button
              key={goal}
              type="button"
              onClick={() => toggle(goal)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                active
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-transparent border-gray-600 text-gray-400 hover:border-gray-400 hover:text-gray-200'
              }`}
            >
              {goal}
            </button>
          );
        })}
      </div>
    </div>
  );
}
