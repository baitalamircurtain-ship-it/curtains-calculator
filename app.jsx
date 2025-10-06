import React, { useState, useMemo } from 'react';
import { Ruler, Maximize2, Scissors, TrendingUp, DollarSign, RotateCw } from 'lucide-react';
import ReactDOM from 'react-dom/client'; // Required for mounting the app

// Default constants for standard curtain making practices
const DEFAULT_FULLNESS_RATIO = 2.5; 
const DEFAULT_HEM_ALLOWANCE = 0.20; 

// --- The main application component ---
const CalculatorApp = () => {
  // --- Input State ---
  const [windowWidth, setWindowWidth] = useState('1.5'); 
  const [windowHeight, setWindowHeight] = useState('2.6'); 
  const [fabricWidth, setFabricWidth] = useState('2.80'); 

  // --- Configuration State ---
  const [fullnessRatio, setFullnessRatio] = useState(String(DEFAULT_FULLNESS_RATIO));
  const [hemAllowance, setHemAllowance] = useState(String(DEFAULT_HEM_ALLOWANCE)); 

  // --- Validation and Calculation Logic ---
  const calculationResults = useMemo(() => {
    // 1. Parse and validate inputs 
    const W = parseFloat(windowWidth);
    const H = parseFloat(windowHeight);
    const F = parseFloat(fabricWidth);
    const Ratio = parseFloat(fullnessRatio);
    const Hem = parseFloat(hemAllowance);

    const inputsValid = W > 0 && H > 0 && F > 0 && Ratio > 0;
    
    if (!inputsValid) {
      return {
        totalRequiredWidth: 0, finishedCurtainDrop: 0, panelsNeeded: 0,
        totalFabricLength: 0, isRailroaded: false,
        validationError: 'Please enter positive values for all main dimensions.',
      };
    }

    // 2. Calculate Finished Curtain Drop (Panel Length)
    const finishedCurtainDrop = H + Hem;

    // 3. Calculate Total Required Width (with Fullness)
    const totalRequiredWidth = W * Ratio;

    let panelsNeeded;
    let totalFabricLength;
    let isRailroaded = false;

    // --- RAILROADING LOGIC ---
    if (F >= finishedCurtainDrop) {
        isRailroaded = true;
        totalFabricLength = totalRequiredWidth;
        panelsNeeded = 1; 
    } else {
        // --- STANDARD VERTICAL CUT LOGIC ---
        isRailroaded = false;
        panelsNeeded = Math.ceil(totalRequiredWidth / F);
        totalFabricLength = panelsNeeded * finishedCurtainDrop;
    }

    return {
      totalRequiredWidth: totalRequiredWidth.toFixed(2),
      finishedCurtainDrop: finishedCurtainDrop.toFixed(2),
      panelsNeeded: panelsNeeded,
      totalFabricLength: totalFabricLength.toFixed(2), 
      roundUpLength: Math.ceil(totalFabricLength * 2) / 2, // Round up to the nearest 0.5 meter
      isRailroaded,
      validationError: null,
    };
  }, [windowWidth, windowHeight, fabricWidth, fullnessRatio, hemAllowance]);

  const {
    totalRequiredWidth, finishedCurtainDrop, panelsNeeded,
    totalFabricLength, roundUpLength, isRailroaded, validationError
  } = calculationResults;

  // Input Field Component
  const InputField = ({ label, value, setter, icon: Icon, unit = 'm', isConfig = false }) => (
    <div className={flex flex-col ${isConfig ? 'col-span-1' : 'col-span-2'}}>
      <label className="text-sm font-medium text-gray-300 mb-1 flex items-center">
        {Icon && <Icon size={14} className="mr-1 text-indigo-400" />}
        {label}
      </label>
      <div className="relative">
        <input
          type="number"
          step={isConfig ? "0.1" : "0.01"}
          min="0"
          className="w-full bg-gray-700 text-white p-3 rounded-xl border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 text-lg"
          value={value}
          onChange={(e) => {
            const val = e.target.value.replace(/[^0-9.]/g, '');
            setter(val);
          }}
          placeholder={Enter value in ${unit}}
        />
        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 font-semibold">{unit}</span>
      </div>
    </div>
  );

  // Result Display Component
  const ResultCard = ({ title, value, unit, icon: Icon, highlight = false, subtext = null }) => (
    <div className={p-4 rounded-xl shadow-lg border ${highlight ? 'bg-indigo-600 border-indigo-700 text-white' : 'bg-gray-700 border-gray-600 text-white'}}>
      <div className="flex items-center justify-between">
        <div className={text-sm font-medium ${highlight ? 'text-indigo-200' : 'text-gray-300'} flex items-center}>
          {Icon && <Icon size={16} className={mr-2 ${highlight ? 'text-white' : 'text-indigo-400'}} />}
          {title}
        </div>
        <div className={text-2xl font-bold ${highlight ? 'text-white' : 'text-indigo-400'}}>
          {value}
          <span className={text-sm ml-1 font-normal ${highlight ? 'text-indigo-200' : 'text-gray-400'}}>{unit}</span>
        </div>
      </div>
      {subtext && <p className={mt-2 text-xs font-semibold ${highlight ? 'text-indigo-200' : 'text-gray-400'}}>{subtext}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 flex justify-center p-4 font-inter">
      <div className="w-full max-w-lg">
        <header className="text-center mb-6">
          <h1 className="text-3xl font-extrabold text-white">Curtain Fabric Calculator</h1>
          <p className="text-gray-400 mt-1">Estimates fabric meters needed, including railroading logic.</p>
        </header>

        <section className="bg-gray-800 p-6 rounded-2xl shadow-xl mb-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
            <Ruler size={20} className="mr-2 text-indigo-400" />
            Project Dimensions (Meters)
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Window Width (W)" value={windowWidth} setter={setWindowWidth} icon={Maximize2} />
            <InputField label="Window Height (H)" value={windowHeight} setter={setWindowHeight} icon={Maximize2} />
            <InputField label="Fabric Usable Width (F)" value={fabricWidth} setter={setFabricWidth} icon={Scissors} />
          </div>
        </section>

        <section className="bg-gray-800 p-6 rounded-2xl shadow-xl mb-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
            <TrendingUp size={20} className="mr-2 text-indigo-400" />
            Config & Allowances
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Fullness Ratio" value={fullnessRatio} setter={setFullnessRatio} unit="x" isConfig={true} />
            <InputField label="Hem Allowance (Top/Bottom)" value={hemAllowance} setter={setHemAllowance} unit="m" isConfig={true} />
          </div>
          <p className="text-xs text-gray-500 mt-3 italic">
            Fullness Ratio (2.0x to 3.0x) determines the required gather.
          </p>
        </section>
        
        <section className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
            <DollarSign size={20} className="mr-2 text-indigo-400" />
            Fabric Requirement
          </h2>
          
          {validationError && (
              <div className="bg-red-500/20 text-red-300 p-3 rounded-xl mb-4 text-sm font-medium">
                  {validationError}
              </div>
          )}

          {!validationError && (
              <>
                  {/* --- RAILROADING MESSAGE --- */}
                  {isRailroaded && (
                    <div className="flex items-center p-3 mb-3 bg-green-600/50 rounded-lg text-sm font-semibold text-green-100">
                      <RotateCw size={18} className="mr-2 text-green-300" />
                      Fabric is *Railroaded*! Total length is based on required width (W x Ratio).
                    </div>
                  )}

                  {/* Key Result: Total Fabric Length */}
                  <ResultCard 
                      title="Total Fabric Length Required"
                      value={totalFabricLength}
                      unit="meters"
                      icon={DollarSign}
                      highlight={true}
                  />

                  <div className="mt-2 p-3 bg-indigo-900/50 rounded-lg text-sm text-indigo-200 font-semibold text-center">
                      <span className="text-white">Suggested Purchase:</span> {roundUpLength} meters (Rounded up to nearest $0.5 \text{m}$ for safety/wastage)
                  </div>

                  {/* Detailed Breakdown */}
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <ResultCard 
                          title="Length Per Panel (Drop)"
                          value={finishedCurtainDrop}
                          unit="m"
                          subtext={Window Height + ${parseFloat(hemAllowance).toFixed(2)}m Allowance}
                          icon={Ruler}
                      />
                      <ResultCard 
                          title="Total Panels Needed"
                          value={panelsNeeded}
                          unit={isRailroaded ? "continuous" : "widths"}
                          subtext={isRailroaded ? "No vertical seams required." : "Vertical seams will be required."}
                          icon={Scissors}
                      />
                      <div className="col-span-2">
                        <ResultCard 
                            title="Total Width Coverage"
                            value={totalRequiredWidth}
                            unit="m"
                            subtext={Window Width x ${fullnessRatio} (Fullness Ratio)}
                            icon={Maximize2}
                        />
                      </div>
                  </div>
              </>
          )}
        </section>
      </div>
    </div>
  );
};

// Mount the App component to the DOM
const rootElement = document.getElementById('root');
if (rootElement) {
    ReactDOM.createRoot(rootElement).render(<CalculatorApp />);
}

export default CalculatorApp;