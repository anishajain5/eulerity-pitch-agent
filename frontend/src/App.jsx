import { useState } from 'react';
import InputPanel from './components/InputPanel.jsx';
import PitchOutput from './components/PitchOutput.jsx';
import { generatePitch } from './lib/api.js';

export default function App() {
  const [pitch, setPitch] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(formData) {
    setLoading(true);
    setError(null);
    setPitch(null);
    try {
      const result = await generatePitch(formData);
      setPitch(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A1A]">
      <header className="border-b border-[#1E1E3F] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">E</span>
          </div>
          <span className="font-semibold text-white">Eulerity Pitch Agent</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">Generate a sales pitch</h1>
            <p className="text-gray-400 text-sm mb-8">
              Enter a brand, its industry, and business goals. The agent retrieves relevant case
              studies from a vector database and generates a tailored, data-backed pitch.
            </p>
            <InputPanel onSubmit={handleSubmit} loading={loading} />
          </div>

          <div>
            {error && (
              <div className="bg-red-900/20 border border-red-800 rounded-xl p-4 text-red-300 text-sm">
                {error}
              </div>
            )}

            {!pitch && !error && !loading && (
              <div className="flex flex-col items-center justify-center h-64 text-gray-600 text-sm text-center">
                <div className="w-12 h-12 bg-[#12122A] rounded-xl mb-4 flex items-center justify-center">
                  <span className="text-2xl">✦</span>
                </div>
                Your generated pitch will appear here
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500 text-sm">
                <div className="animate-spin h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full mb-4" />
                Retrieving case studies and generating pitch...
              </div>
            )}

            {pitch && !loading && <PitchOutput pitch={pitch} />}
          </div>
        </div>
      </main>
    </div>
  );
}
