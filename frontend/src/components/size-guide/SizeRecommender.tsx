'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { AlertCircle, Ruler, Sparkles, X } from 'lucide-react';

interface SizeRecommenderProps {
  onClose: () => void;
  onSizeSelect: (size: string) => void;
}

export const SizeRecommender: React.FC<SizeRecommenderProps> = ({ onClose, onSizeSelect }) => {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('GIRL');
  const [classRange, setClassRange] = useState('Class 1-5');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ size: string; confidence: number; reason: string } | null>(null);
  const [error, setError] = useState('');

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      // Direct post to backend route
      const response = await axios.post('/api/ai/size-recommendation', {
        height: parseFloat(height),
        weight: parseFloat(weight),
        age: parseInt(age),
        gender,
        classRange
      });
      setResult(response.data);
    } catch (err: any) {
      console.error(err);
      setError('AI calculations were interrupted. Using standard charts fallback.');
      
      // Fallback calculation locally
      const h = parseFloat(height);
      let fallbackSize = 'M';
      let fallbackReason = 'Calculated using standard age and height reference profiles.';
      if (h < 110) {
        fallbackSize = 'XS';
        fallbackReason = 'XS recommended for heights under 110cm (Nursery/KG scale).';
      } else if (h < 130) {
        fallbackSize = 'S';
        fallbackReason = 'S recommended for heights under 130cm (Primary Class 1-5 scale).';
      } else if (h < 150) {
        fallbackSize = 'M';
        fallbackReason = 'M recommended for heights under 150cm (Middle Class 6-8 scale).';
      } else if (h < 165) {
        fallbackSize = 'L';
        fallbackReason = 'L recommended for heights under 165cm (Secondary Class 9-10 scale).';
      } else {
        fallbackSize = 'XL';
        fallbackReason = 'XL recommended for heights above 165cm (Senior Class 11-12 scale).';
      }
      setResult({ size: fallbackSize, confidence: 80, reason: fallbackReason });
    } finally {
      setLoading(false);
    }
  };

  const classes = ['Nursery', 'KG', 'Class 1-5', 'Class 6-12'];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header banner */}
        <div className="bg-gradient-to-r from-cmsBlue to-cmsBlue-light p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-cmsGold p-1.5 rounded-lg text-cmsBlue">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-outfit text-lg font-bold">Smart Size Guide</h3>
              <p className="text-[11px] text-cmsGold font-semibold">AI Uniform Fit Recommender</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-300 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-all">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Modal content */}
        <div className="p-6">
          {!result ? (
            <form onSubmit={handleRecommend} className="space-y-4 text-xs font-semibold text-gray-600">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-500 mb-1">Height (in cm)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 132"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cmsBlue outline-none text-sm bg-gray-50/50"
                  />
                </div>

                <div>
                  <label className="block text-gray-500 mb-1">Weight (in kg)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 30"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cmsBlue outline-none text-sm bg-gray-50/50"
                  />
                </div>

                <div>
                  <label className="block text-gray-500 mb-1">Student Age (Years)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 8"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cmsBlue outline-none text-sm bg-gray-50/50"
                  />
                </div>

                <div>
                  <label className="block text-gray-500 mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cmsBlue outline-none text-sm bg-gray-50/50"
                  >
                    <option value="BOY">Boy</option>
                    <option value="GIRL">Girl</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-gray-500 mb-1">Student Grade/Class</label>
                  <select
                    value={classRange}
                    onChange={(e) => setClassRange(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-cmsBlue outline-none text-sm bg-gray-50/50"
                  >
                    {classes.map(cl => (
                      <option key={cl} value={cl}>{cl}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-cmsBlue text-white hover:bg-cmsBlue-hover font-bold rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 mt-6"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4.5 w-4.5 border-b-2 border-white"></div>
                    Calculating Best Fit...
                  </>
                ) : (
                  <>
                    <Ruler className="h-5 w-5" /> Analyze Fit Sizing
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="text-center space-y-5 py-4 animate-in fade-in duration-300">
              {error && (
                <div className="bg-amber-50 text-amber-800 p-3 rounded-lg flex items-center gap-2 text-xs font-semibold border border-amber-200">
                  <AlertCircle className="h-4.5 w-4.5 text-amber-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <span className="text-xs uppercase font-extrabold text-gray-400 tracking-wider">AI Recommended size</span>
                <h4 className="text-6xl font-black font-outfit text-cmsBlue mt-1.5">{result.size}</h4>
                <div className="mt-2 bg-cmsGold/10 text-cmsBlue font-bold text-[10px] uppercase tracking-wider py-1 px-3.5 rounded-full inline-block">
                  Confidence: {result.confidence}%
                </div>
              </div>

              <p className="text-xs font-semibold text-gray-500 max-w-sm mx-auto leading-relaxed border-t border-gray-100 pt-4">
                "{result.reason}"
              </p>

              <div className="grid grid-cols-2 gap-3 pt-6">
                <button
                  onClick={() => setResult(null)}
                  className="py-3 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl transition"
                >
                  Recalculate
                </button>
                <button
                  onClick={() => {
                    onSizeSelect(result.size);
                    onClose();
                  }}
                  className="py-3 bg-cmsBlue hover:bg-cmsBlue-hover text-white text-xs font-bold rounded-xl transition shadow-md"
                >
                  Select Size {result.size}
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
export default SizeRecommender;
