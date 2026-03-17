import React, { useState, useEffect, useRef } from 'react';
import { Calculator, Cpu, Zap, Settings2, Sparkles, Loader2, Bot, Moon, Sun, Info, X, ExternalLink } from 'lucide-react';

// --- Constants & Data ---
const COLORS = [
  { id: 'black', name: 'အနက် (Black)', color: '#000000', digit: 0, multiplier: 1, textClass: 'text-white' },
  { id: 'brown', name: 'အညို (Brown)', color: '#8B4513', digit: 1, multiplier: 10, tolerance: 1, tempCoeff: 100, textClass: 'text-white' },
  { id: 'red', name: 'အနီ (Red)', color: '#FF0000', digit: 2, multiplier: 100, tolerance: 2, tempCoeff: 50, textClass: 'text-white' },
  { id: 'orange', name: 'လိမ္မော် (Orange)', color: '#FFA500', digit: 3, multiplier: 1000, tempCoeff: 15, textClass: 'text-black' },
  { id: 'yellow', name: 'အဝါ (Yellow)', color: '#FFFF00', digit: 4, multiplier: 10000, tempCoeff: 25, textClass: 'text-black' },
  { id: 'green', name: 'အစိမ်း (Green)', color: '#008000', digit: 5, multiplier: 100000, tolerance: 0.5, textClass: 'text-white' },
  { id: 'blue', name: 'အပြာ (Blue)', color: '#0000FF', digit: 6, multiplier: 1000000, tolerance: 0.25, tempCoeff: 10, textClass: 'text-white' },
  { id: 'violet', name: 'ခရမ်း (Violet)', color: '#EE82EE', digit: 7, multiplier: 10000000, tolerance: 0.1, tempCoeff: 5, textClass: 'text-black' },
  { id: 'gray', name: 'မီးခိုး (Gray)', color: '#808080', digit: 8, multiplier: 100000000, tolerance: 0.05, tempCoeff: 1, textClass: 'text-white' },
  { id: 'white', name: 'အဖြူ (White)', color: '#FFFFFF', digit: 9, multiplier: 1000000000, textClass: 'text-black' },
  { id: 'gold', name: 'ရွှေ (Gold)', color: '#FFD700', multiplier: 0.1, tolerance: 5, textClass: 'text-black' },
  { id: 'silver', name: 'ငွေ (Silver)', color: '#C0C0C0', multiplier: 0.01, tolerance: 10, textClass: 'text-black' },
];

const EIA96_VALUES = [
  100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130, 133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174, 178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232, 237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309, 316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412, 422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549, 562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732, 750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976
];

const EIA96_MULTIPLIERS = { 'Z': 0.001, 'Y': 0.01, 'R': 0.01, 'X': 0.1, 'S': 0.1, 'A': 1, 'B': 10, 'H': 10, 'C': 100, 'D': 1000, 'E': 10000, 'F': 100000 };

const formatOhms = (ohms) => {
  if (ohms === null || ohms === undefined || isNaN(ohms)) return 'Invalid';
  if (ohms >= 1e9) return (ohms / 1e9).toFixed(2).replace(/\.00$/, '') + ' GΩ';
  if (ohms >= 1e6) return (ohms / 1e6).toFixed(2).replace(/\.00$/, '') + ' MΩ';
  if (ohms >= 1e3) return (ohms / 1e3).toFixed(2).replace(/\.00$/, '') + ' kΩ';
  if (ohms < 1 && ohms > 0) return ohms.toFixed(2) + ' Ω';
  return ohms + ' Ω';
};

const getApiKey = () => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GEMINI_API_KEY) {
      return import.meta.env.VITE_GEMINI_API_KEY;
    }
  } catch (e) {}
  return ""; 
};

// --- Matrix Digital Rain Component ---
const MatrixRain = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions to window size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Matrix characters (Katakana + Latin)
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=~[]{}|;:,.<>?ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ'.split('');
    const fontSize = 16;
    const columns = canvas.width / fontSize;
    const drops = [];
    for (let x = 0; x < columns; x++) drops[x] = 1;

    const draw = () => {
      // Translucent black background to create fading trail
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#0F0'; // Hacker Green
      ctx.font = fontSize + 'px monospace';

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        // Reset drop to top randomly to create staggered effect
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33); // ~30fps

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
      <div className="relative z-10 text-center animate-pulse">
        <Zap className="text-green-500 mx-auto mb-4" size={64} />
        <h1 className="text-3xl font-mono text-green-500 font-bold tracking-[0.2em] shadow-green-500/50 drop-shadow-lg">
          INITIALIZING...
        </h1>
      </div>
    </div>
  );
};

// --- AI Insight Component powered by Gemini API ---
const AIInsightBox = ({ valueStr, componentType, isDark }) => {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setInsight('');
    setError('');
  }, [valueStr]);

  const handleAskAI = async () => {
    if (!valueStr || valueStr === 'Invalid' || valueStr === '0 Ω') return;
    
    setLoading(true);
    setError('');
    setInsight('');

    const apiKey = getApiKey(); 
    const modelName = "gemini-3-flash-preview"; 

    const prompt = `ဒီ ${valueStr} တန်ဖိုးရှိတဲ့ ${componentType} ကို အီလက်ထရောနစ် ပတ်လမ်း (Electronic Circuits) တွေမှာ ဘယ်လိုနေရာတွေ၊ ဘယ်လိုလုပ်ဆောင်ချက်တွေအတွက် အများဆုံး သုံးလေ့ရှိလဲ ဆိုတာကို အီလက်ထရောနစ် ဝါသနာရှင်တွေ နားလည်လွယ်အောင် မြန်မာလို (Burmese language) တိုတိုတုတ်တုတ်နဲ့ အချက်အလက်ကျကျ ရှင်းပြပေးပါ။`;

    let delay = 1000;
    let success = false;

    for (let i = 0; i < 5; i++) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            systemInstruction: { 
              parts: [{ text: "You are a helpful and knowledgeable electronics engineering assistant. You explain component usage clearly and concisely. Always respond entirely in the Burmese language." }] 
            }
          })
        });

        if (!response.ok) {
           const errData = await response.json();
           throw new Error(errData.error?.message || 'API request failed');
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (text) {
          setInsight(text);
          success = true;
          break; 
        } else {
          throw new Error('No content received from AI');
        }
      } catch (err) {
        if (i === 4) { 
          setError(`ဆာဗာနှင့် ချိတ်ဆက်ရာတွင် အခက်အခဲရှိနေပါသည်။ API Key မှန်ကန်မှုရှိမရှိ သို့မဟုတ် အင်တာနက်လိုင်း စစ်ဆေးပါ။ (Error: ${err.message})`);
        } else {
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; 
        }
      }
    }
    
    setLoading(false);
  };

  if (!valueStr || valueStr === 'Invalid' || valueStr === '0 Ω') return null;

  return (
    <div className={`mt-6 rounded-xl p-5 md:p-6 shadow-sm transition-all duration-300 border ${isDark ? 'bg-indigo-900/20 border-indigo-800/50' : 'bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-100'}`}>
      
      {!insight && !loading && !error && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className={`flex items-center gap-3 ${isDark ? 'text-indigo-300' : 'text-indigo-900'}`}>
            <Bot className={isDark ? 'text-indigo-400' : 'text-indigo-500'} size={24} />
            <span className="font-medium text-sm md:text-base">ဒီတန်ဖိုးကို ဘယ်လိုနေရာတွေမှာ သုံးလဲ သိချင်ပါသလား?</span>
          </div>
          <button 
            onClick={handleAskAI}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm whitespace-nowrap"
          >
            <Sparkles size={16} className="text-amber-300" />
            AI အကြံပြုချက် တောင်းမည် ✨
          </button>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-3 py-4 text-indigo-500">
          <Loader2 className="animate-spin" size={24} />
          <span className="font-medium animate-pulse">Gemini 3 မှ အချက်အလက် ရှာဖွေနေပါသည်...</span>
        </div>
      )}

      {error && (
        <div className="text-center py-2">
          <p className="text-red-500 mb-3 text-sm">{error}</p>
          <button 
            onClick={handleAskAI}
            className={`px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${isDark ? 'border-indigo-700 text-indigo-400 hover:bg-indigo-900/50' : 'border-indigo-200 text-indigo-600 hover:bg-indigo-100'}`}
          >
            ထပ်မံကြိုးစားမည်
          </button>
        </div>
      )}

      {insight && !loading && (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 text-left">
          <div className={`flex items-center gap-2 mb-3 font-bold border-b pb-2 ${isDark ? 'text-indigo-300 border-indigo-800/50' : 'text-indigo-800 border-indigo-100'}`}>
            <Sparkles size={18} className="text-amber-500" />
            AI အကြံပြုချက် (Gemini 3 Flash)
          </div>
          <div className={`text-sm leading-relaxed whitespace-pre-wrap ${isDark ? 'text-indigo-200/90' : 'text-indigo-900'}`}>
            {insight.replace(/\*/g, '')}
          </div>
          <div className={`mt-4 pt-3 border-t text-right ${isDark ? 'border-indigo-800/50' : 'border-indigo-100'}`}>
             <button 
              onClick={handleAskAI}
              className={`text-xs font-medium transition-colors flex items-center gap-1 ml-auto ${isDark ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-500 hover:text-indigo-700'}`}
            >
              <Bot size={14} /> ပြန်လည်မေးမြန်းမည် ✨
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default function App() {
  const [appLoading, setAppLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [activeTab, setActiveTab] = useState('color'); 

  // Loading Timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setAppLoading(false);
    }, 2500); // 2.5 seconds Matrix Loading Screen
    return () => clearTimeout(timer);
  }, []);

  // System Dark Mode Preference
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  // Color Code State
  const [bandCount, setBandCount] = useState(4);
  const [bands, setBands] = useState(['brown', 'black', 'red', 'gold', 'black', 'black']);
  const [colorResult, setColorResult] = useState({ resistance: 0, tolerance: 0, tempCoeff: null });

  // SMD Code State
  const [smdInput, setSmdInput] = useState('');
  const [smdResult, setSmdResult] = useState(null);

  useEffect(() => {
    let resistance = 0;
    let tolerance = 0;
    let tempCoeff = null;

    const b1 = COLORS.find(c => c.id === bands[0])?.digit ?? 0;
    const b2 = COLORS.find(c => c.id === bands[1])?.digit ?? 0;
    
    if (bandCount === 4) {
      const mult = COLORS.find(c => c.id === bands[2])?.multiplier ?? 1;
      tolerance = COLORS.find(c => c.id === bands[3])?.tolerance ?? 20; 
      resistance = ((b1 * 10) + b2) * mult;
    } else {
      const b3 = COLORS.find(c => c.id === bands[2])?.digit ?? 0;
      const mult = COLORS.find(c => c.id === bands[3])?.multiplier ?? 1;
      tolerance = COLORS.find(c => c.id === bands[4])?.tolerance ?? 20;
      resistance = ((b1 * 100) + (b2 * 10) + b3) * mult;
      
      if (bandCount === 6) {
        tempCoeff = COLORS.find(c => c.id === bands[5])?.tempCoeff ?? null;
      }
    }

    setColorResult({ resistance, tolerance, tempCoeff });
  }, [bands, bandCount]);

  const handleBandChange = (index, colorId) => {
    const newBands = [...bands];
    newBands[index] = colorId;
    setBands(newBands);
  };

  useEffect(() => {
    const code = smdInput.trim().toUpperCase();
    if (!code) {
      setSmdResult(null);
      return;
    }

    let val = null;

    if (code.includes('R') || code.includes('K') || code.includes('M')) {
      let tempCode = code;
      let mult = 1;
      if (code.includes('K')) { tempCode = code.replace('K', '.'); mult = 1e3; }
      else if (code.includes('M')) { tempCode = code.replace('M', '.'); mult = 1e6; }
      else { tempCode = code.replace('R', '.'); }
      
      const parsed = parseFloat(tempCode);
      if (!isNaN(parsed)) val = parsed * mult;
    } 
    else if (/^\d{2}[A-Z]$/.test(code)) {
      const digits = parseInt(code.substring(0, 2), 10);
      const letter = code.substring(2);
      const idx = digits - 1;
      
      if (idx >= 0 && idx < 96 && EIA96_MULTIPLIERS[letter] !== undefined) {
        val = EIA96_VALUES[idx] * EIA96_MULTIPLIERS[letter];
      }
    }
    else if (/^\d{3,4}$/.test(code)) {
      const len = code.length;
      const digits = parseInt(code.substring(0, len - 1), 10);
      const mult = parseInt(code.substring(len - 1), 10);
      val = digits * Math.pow(10, mult);
    }

    setSmdResult(val);
  }, [smdInput]);


  // Show Loading Screen
  if (appLoading) {
    return <MatrixRain />;
  }

  // --- Main App Render ---
  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-900 text-slate-200' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Top Navigation / Controls */}
      <div className="absolute top-4 right-4 flex items-center gap-3 z-40">
        <button 
          onClick={() => setShowAbout(true)}
          className={`p-2.5 rounded-full transition-colors ${isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white text-slate-600 hover:bg-slate-200 shadow-sm'}`}
          title="About App"
        >
          <Info size={20} />
        </button>
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`p-2.5 rounded-full transition-colors ${isDarkMode ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20' : 'bg-white text-slate-600 hover:bg-slate-200 shadow-sm'}`}
          title="Toggle Dark Mode"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      <div className="max-w-4xl mx-auto p-4 md:p-8 pt-16 md:pt-12">
        
        {/* Header */}
        <div className="text-center mb-8 animate-in slide-in-from-top-4 duration-500">
          <h1 className={`text-3xl md:text-4xl font-bold flex items-center justify-center gap-3 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            <Zap className={isDarkMode ? 'text-green-400' : 'text-amber-500'} size={36} />
            ရီစစ်စတာ & SMD တန်ဖိုး တွက်စက်
          </h1>
          <p className={`mt-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Resistor Color Code & SMD Value Calculator Pro</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-6">
          <div className={`p-1 rounded-xl flex gap-1 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
            <button 
              onClick={() => setActiveTab('color')}
              className={`px-6 py-3 rounded-lg flex items-center gap-2 font-medium transition-all ${activeTab === 'color' 
                ? (isDarkMode ? 'bg-slate-700 text-green-400 shadow-sm' : 'bg-white text-blue-600 shadow-sm') 
                : (isDarkMode ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50' : 'text-slate-600 hover:text-slate-800 hover:bg-slate-300')}`}
            >
              <Settings2 size={18} />
              အရောင်ကုဒ် (Color)
            </button>
            <button 
              onClick={() => setActiveTab('smd')}
              className={`px-6 py-3 rounded-lg flex items-center gap-2 font-medium transition-all ${activeTab === 'smd' 
                ? (isDarkMode ? 'bg-slate-700 text-green-400 shadow-sm' : 'bg-white text-blue-600 shadow-sm') 
                : (isDarkMode ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50' : 'text-slate-600 hover:text-slate-800 hover:bg-slate-300')}`}
            >
              <Cpu size={18} />
              SMD ကုဒ် (SMD)
            </button>
          </div>
        </div>

        {/* --- COLOR CODE CALCULATOR --- */}
        {activeTab === 'color' && (
          <div className={`rounded-2xl shadow-lg p-6 md:p-8 animate-in fade-in zoom-in duration-300 border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-transparent'}`}>
            
            {/* Band Selection Tabs */}
            <div className="flex justify-center gap-4 mb-8">
              {[4, 5, 6].map(num => (
                <button
                  key={num}
                  onClick={() => setBandCount(num)}
                  className={`px-4 py-2 rounded-full border-2 font-medium transition-all ${bandCount === num 
                    ? (isDarkMode ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-blue-500 bg-blue-50 text-blue-700') 
                    : (isDarkMode ? 'border-slate-700 text-slate-400 hover:border-slate-600' : 'border-slate-200 text-slate-500 hover:border-blue-200')}`}
                >
                  {num} ဘန်း (Bands)
                </button>
              ))}
            </div>

            {/* Visual Resistor */}
            <div className="flex justify-center mb-10 overflow-hidden py-4">
              <div className="relative flex items-center">
                <div className={`w-16 h-2 rounded-l-full ${isDarkMode ? 'bg-slate-600' : 'bg-slate-300'}`}></div>
                <div className="h-16 bg-[#e2c792] rounded-xl flex items-center px-4 gap-2 md:gap-4 shadow-inner relative border border-[#c1a662]">
                  {Array.from({ length: bandCount }).map((_, i) => {
                    const colorObj = COLORS.find(c => c.id === bands[i]);
                    return (
                      <div 
                        key={i}
                        className="h-full w-4 md:w-6 shadow-sm border-x border-black/5"
                        style={{ backgroundColor: colorObj?.color || 'transparent' }}
                      />
                    );
                  })}
                </div>
                <div className={`w-16 h-2 rounded-r-full ${isDarkMode ? 'bg-slate-600' : 'bg-slate-300'}`}></div>
              </div>
            </div>

            {/* Result Display */}
            <div className={`border rounded-xl p-6 text-center shadow-sm ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
              <h3 className={`text-sm font-semibold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>ခုခံမှုတန်ဖိုး (Resistance Result)</h3>
              <div className={`text-4xl md:text-5xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {formatOhms(colorResult.resistance)}
              </div>
              <div className="flex flex-wrap justify-center gap-4 font-medium text-lg mt-4">
                <span className={`px-3 py-1 rounded-md border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-300' : 'bg-white border-slate-200 text-slate-600'}`}>
                  ±{colorResult.tolerance}% တိကျမှု (Tolerance)
                </span>
                {bandCount === 6 && colorResult.tempCoeff && (
                  <span className={`px-3 py-1 rounded-md border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-300' : 'bg-white border-slate-200 text-slate-600'}`}>
                    {colorResult.tempCoeff} ppm/°C
                  </span>
                )}
              </div>
              
              <AIInsightBox valueStr={formatOhms(colorResult.resistance)} componentType="ရိုးရိုး ရီစစ်စတာ (Through-hole Resistor)" isDark={isDarkMode} />
            </div>

            {/* Color Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {Array.from({ length: bandCount }).map((_, index) => {
                let label = "";
                let availableColors = [];

                if (bandCount === 4) {
                  if (index === 0) { label = "၁ ဂဏန်း (1st Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 1) { label = "၂ ဂဏန်း (2nd Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 2) { label = "မြှောက်ကိန်း (Multiplier)"; availableColors = COLORS.filter(c => c.multiplier !== undefined); }
                  else if (index === 3) { label = "တိကျမှု (Tolerance)"; availableColors = COLORS.filter(c => c.tolerance !== undefined); }
                } else {
                  if (index === 0) { label = "၁ ဂဏန်း (1st Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 1) { label = "၂ ဂဏန်း (2nd Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 2) { label = "၃ ဂဏန်း (3rd Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 3) { label = "မြှောက်ကိန်း (Multiplier)"; availableColors = COLORS.filter(c => c.multiplier !== undefined); }
                  else if (index === 4) { label = "တိကျမှု (Tolerance)"; availableColors = COLORS.filter(c => c.tolerance !== undefined); }
                  else if (index === 5) { label = "အပူချိန်ဖော်ကိန်း (Temp Coeff)"; availableColors = COLORS.filter(c => c.tempCoeff !== undefined); }
                }

                return (
                  <div key={index} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                    <label className={`block text-sm font-bold mb-3 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{label}</label>
                    <div className="flex flex-col gap-2">
                      {availableColors.map(color => (
                        <button
                          key={color.id}
                          onClick={() => handleBandChange(index, color.id)}
                          className={`flex items-center gap-3 p-2 rounded-lg border transition-all ${bands[index] === color.id 
                            ? (isDarkMode ? 'border-green-500 bg-slate-800 shadow-sm ring-1 ring-green-500' : 'border-blue-500 bg-white shadow-sm ring-1 ring-blue-500') 
                            : (isDarkMode ? 'border-transparent hover:bg-slate-800' : 'border-transparent hover:bg-slate-200')}`}
                        >
                          <div 
                            className={`w-6 h-6 rounded-full shadow-sm border flex-shrink-0 ${isDarkMode ? 'border-slate-600' : 'border-slate-300'}`}
                            style={{ backgroundColor: color.color }}
                          />
                          <span className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{color.name}</span>
                          
                          <span className={`ml-auto text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                            {index < (bandCount === 4 ? 2 : 3) && color.digit !== undefined && color.digit}
                            {index === (bandCount === 4 ? 2 : 3) && color.multiplier !== undefined && `x${color.multiplier}`}
                            {index === (bandCount === 4 ? 3 : 4) && color.tolerance !== undefined && `±${color.tolerance}%`}
                            {index === 5 && color.tempCoeff !== undefined && `${color.tempCoeff}`}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- SMD CODE CALCULATOR --- */}
        {activeTab === 'smd' && (
          <div className={`rounded-2xl shadow-lg p-6 md:p-12 animate-in fade-in zoom-in duration-300 max-w-2xl mx-auto border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-transparent'}`}>
            
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-24 h-16 bg-slate-900 rounded-md mb-6 shadow-md relative border border-slate-700">
                <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-10 rounded-r-sm ${isDarkMode ? 'bg-slate-400' : 'bg-slate-300'}`}></div>
                <div className={`absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-10 rounded-l-sm ${isDarkMode ? 'bg-slate-400' : 'bg-slate-300'}`}></div>
                <span className="text-white font-mono text-2xl tracking-widest">{smdInput || '103'}</span>
              </div>
              <h2 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>SMD ကုဒ် ထည့်သွင်းပါ</h2>
              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>ဥပမာ: 103, 4702, 4R7, 0R22, 01Y</p>
            </div>

            <div className="mb-8">
              <input
                type="text"
                value={smdInput}
                onChange={(e) => setSmdInput(e.target.value.toUpperCase())}
                placeholder="Enter SMD Code"
                className={`w-full text-center text-2xl font-mono uppercase border-2 rounded-xl py-4 focus:outline-none focus:ring-4 transition-all shadow-inner 
                  ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50 placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500 focus:ring-blue-100 placeholder-slate-300'}`}
              />
            </div>

            <div className={`border rounded-xl p-6 md:p-8 text-center shadow-sm ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
              <h3 className={`text-sm font-semibold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>ခုခံမှုတန်ဖိုး (Resistance Result)</h3>
              <div className={`text-4xl md:text-5xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {smdInput.length > 0 ? (
                   smdResult !== null ? formatOhms(smdResult) : <span className="text-red-400 text-2xl">ကုဒ် မှားယွင်းနေပါသည် (Invalid Code)</span>
                ) : (
                  <span className={isDarkMode ? 'text-slate-700' : 'text-slate-300'}>- Ω</span>
                )}
              </div>

              {smdResult !== null && smdInput.length > 0 && (
                <AIInsightBox valueStr={formatOhms(smdResult)} componentType="SMD (Surface Mount Device) ရီစစ်စတာ" isDark={isDarkMode} />
              )}
            </div>

            <div className={`mt-8 p-4 rounded-lg text-sm leading-relaxed border ${isDarkMode ? 'bg-slate-900/80 text-slate-300 border-slate-700' : 'bg-blue-50 text-blue-800 border-blue-100'}`}>
              <strong className={`block mb-2 font-bold ${isDarkMode ? 'text-slate-200' : 'text-blue-900'}`}>အသုံးပြုနည်း လမ်းညွှန်:</strong>
              <ul className={`list-disc list-inside space-y-1.5 ml-2 ${isDarkMode ? 'text-slate-400' : 'text-blue-800/80'}`}>
                <li><strong>3-Digit:</strong> ရှေ့နှစ်လုံးက ဂဏန်း၊ နောက်တစ်လုံးက သုညအရေအတွက် (ဥပမာ 103 = 10kΩ)</li>
                <li><strong>4-Digit:</strong> ရှေ့သုံးလုံးက ဂဏန်း၊ နောက်တစ်လုံးက သုညအရေအတွက် (ဥပမာ 4702 = 47kΩ)</li>
                <li><strong>Decimal (R/K/M):</strong> 'R' သည် ဒသမသင်္ကေတဖြစ်သည် (ဥပမာ 4R7 = 4.7Ω, 4K7 = 4.7kΩ)</li>
                <li><strong>EIA-96:</strong> ဂဏန်းနှစ်လုံးနှင့် အက္ခရာတစ်လုံး ပါဝင်သည် (ဥပမာ 01Y = 1Ω)</li>
              </ul>
            </div>

          </div>
        )}

      </div>

      {/* --- ABOUT MODAL --- */}
      {showAbout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`relative w-full max-w-sm rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200 ${isDarkMode ? 'bg-slate-800 border border-slate-700 text-white' : 'bg-white text-slate-900'}`}>
            
            <button 
              onClick={() => setShowAbout(false)}
              className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors ${isDarkMode ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
            >
              <X size={20} />
            </button>
            
            <div className="text-center mb-6 mt-2">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 bg-gradient-to-tr from-green-400 to-blue-500 shadow-lg">
                <Cpu size={32} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-1">About App</h2>
              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Resistor & SMD Value Calculator Pro</p>
            </div>
            
            <div className={`rounded-xl p-4 mb-6 ${isDarkMode ? 'bg-slate-900/50 border border-slate-700' : 'bg-slate-50 border border-slate-100'}`}>
              <div className="flex flex-col gap-1 text-center">
                <span className={`text-xs uppercase tracking-wider font-semibold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Created By</span>
                <span className="font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-emerald-400 drop-shadow-sm">Min Khaing Zaw Oo</span>
              </div>
            </div>

            <a 
              href="https://t.me/mkzo2" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors shadow-md shadow-blue-500/20"
            >
              ဆက်သွယ်ရန် (Telegram) <ExternalLink size={18} />
            </a>
            
          </div>
        </div>
      )}

    </div>
  );
}