import React, { useState, useRef, useEffect } from 'react';
import { Leaf, ScanLine, RefreshCcw } from 'lucide-react';
import CameraCapture from './components/CameraCapture';
import ResultCard from './components/ResultCard';
import { analyzeWasteImage } from './services/geminiService';
import { AnalysisState } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<AnalysisState>({
    status: 'idle',
    image: null,
    result: null,
    errorMessage: null,
  });

  const resultsRef = useRef<HTMLDivElement>(null);

  // Focus management for accessibility when results appear
  useEffect(() => {
    if (state.status === 'complete' && resultsRef.current) {
      resultsRef.current.focus();
    }
  }, [state.status]);

  const handleImageCapture = async (base64Image: string) => {
    setState({
      status: 'analyzing',
      image: base64Image,
      result: null,
      errorMessage: null,
    });

    try {
      const result = await analyzeWasteImage(base64Image);
      setState(prev => ({
        ...prev,
        status: 'complete',
        result,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        status: 'error',
        errorMessage: (error as Error).message,
      }));
    }
  };

  const handleReset = () => {
    setState({
      status: 'idle',
      image: null,
      result: null,
      errorMessage: null,
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 md:p-8 max-w-6xl mx-auto w-full">
      {/* Header */}
      <header className="w-full flex items-center justify-between mb-8 sm:mb-12 max-w-3xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="bg-green-600 p-2 rounded-xl shadow-lg" aria-hidden="true">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight leading-none">EcoScan</h1>
            <p className="text-xs text-green-600 font-medium tracking-wide uppercase">AI Waste Classifier</p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full flex-1 flex flex-col items-center" aria-live="polite">
        
        {state.status === 'idle' && (
          <div className="text-center mb-8 max-w-lg">
            <h2 className="text-3xl font-extrabold text-gray-800 mb-3">
              Sort Waste <span className="text-green-600">Instantly</span>
            </h2>
            <p className="text-gray-500 leading-relaxed">
              Not sure if it's recycling or trash? Snap a photo and let our Gemini 3 Pro AI tell you exactly what to do.
            </p>
          </div>
        )}

        {state.status === 'analyzing' && state.image && (
           <div 
             className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl aspect-[4/5] sm:aspect-square mx-auto border-4 border-white ring-1 ring-gray-100"
             role="status"
             aria-label="Analyzing image"
           >
             <img 
               src={state.image} 
               alt="Item being analyzed" 
               className="w-full h-full object-cover filter brightness-75 transition-all duration-1000" 
             />
             <div className="scan-line" aria-hidden="true"></div>
             <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-20 p-6 text-center">
                <ScanLine className="w-16 h-16 mb-4 animate-pulse text-green-400" aria-hidden="true" />
                <h3 className="text-2xl font-bold mb-2 drop-shadow-md">Scanning Items...</h3>
                <p className="text-white/80 text-sm font-medium drop-shadow-sm max-w-[200px]">
                  Identifying materials and checking recycling rules
                </p>
             </div>
           </div>
        )}

        {state.status === 'idle' && (
          <CameraCapture onImageCapture={handleImageCapture} isLoading={false} />
        )}

        {state.status === 'complete' && state.result && (
          <div className="w-full flex flex-col items-center gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Scanned Image Preview - Centered & Small */}
            {state.image && (
              <div className="w-32 h-32 mx-auto relative z-10 rounded-2xl overflow-hidden border-4 border-white shadow-lg transform rotate-3 hover:rotate-0 transition-transform duration-300">
                 <img src={state.image} alt="The scanned waste item" className="w-full h-full object-cover" />
              </div>
            )}
            
            {/* Results Grid - Responsive Layout */}
            <div 
              ref={resultsRef}
              tabIndex={-1} 
              className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr"
            >
                {state.result.map((item, index) => (
                    <ResultCard key={index} result={item} />
                ))}
            </div>

            <button
                onClick={handleReset}
                className="w-full max-w-md py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-opacity-50 bg-gray-900 text-white hover:bg-gray-800"
                >
                <RefreshCcw className="w-5 h-5" />
                Scan Another Item
            </button>
          </div>
        )}

        {state.status === 'error' && (
          <div 
            className="text-center p-8 bg-white rounded-3xl shadow-xl border border-red-100 max-w-md animate-in zoom-in-95 duration-300"
            role="alert"
          >
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4" aria-hidden="true">
              <span className="text-3xl font-bold">!</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Analysis Failed</h3>
            <p className="text-gray-500 mb-6">{state.errorMessage}</p>
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
            >
              Try Again
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 text-center pb-4 w-full">
        <p className="text-xs text-gray-400 font-medium">
          Powered by Google Gemini 3 Pro
        </p>
      </footer>
    </div>
  );
};

export default App;