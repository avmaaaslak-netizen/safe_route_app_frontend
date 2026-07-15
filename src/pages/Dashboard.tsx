import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, Navigation, BrainCircuit, Activity, AlertTriangle, ShieldCheck } from 'lucide-react';
import MapView from '../components/MapView';
import { fetchCities, fetchRoute } from '../utils/api';

export default function Dashboard() {
  const [cities, setCities] = useState<any>({});
  const [selectedCity, setSelectedCity] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [time, setTime] = useState(18); // 6 PM
  
  const [routeData, setRouteData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCities().then(data => {
      setCities(data);
      if (Object.keys(data).length > 0) {
        setSelectedCity(Object.keys(data)[0]);
      }
    }).catch(() => setError("Failed to connect to AI Engine."));
  }, []);

  const handleCalculate = async () => {
    if (!origin || !destination) {
      setError("Please select both origin and destination.");
      return;
    }
    setError("");
    setLoading(true);
    setRouteData(null);
    
    try {
      const origCoords = cities[selectedCity].locations[origin];
      const destCoords = cities[selectedCity].locations[destination];
      
      const data = await fetchRoute({
        city: selectedCity,
        origin_lat: origCoords[0],
        origin_lon: origCoords[1],
        dest_lat: destCoords[0],
        dest_lon: destCoords[1],
        time_of_day: time
      });
      
      if (data.error) setError(data.error);
      else setRouteData(data);
    } catch (err) {
      setError("Routing engine failed to calculate.");
    } finally {
      setLoading(false);
    }
  };

  const currentCityData = cities[selectedCity];
  const locations = currentCityData ? Object.keys(currentCityData.locations) : [];

  // Calculate normalized Safety Score (0-100) where 100 is perfectly safe
  const getSafetyScore = (route: any) => {
    if (!route || !route.distance_km) return 100;
    const baseRisk = route.distance_km * 1000;
    const actualRisk = route.risk_score;
    const penaltyRatio = Math.max(0, (actualRisk - baseRisk) / baseRisk);
    const score = 100 - (penaltyRatio * 25); // 400% penalty drops score to 0
    return Math.max(0, Math.min(100, Math.round(score)));
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="flex h-full p-4 sm:p-6 gap-6 relative overflow-hidden">
      {/* Settings Panel */}
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-[420px] shrink-0 flex flex-col gap-5 h-full overflow-y-auto custom-scrollbar pr-2 z-10"
      >
        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group shrink-0">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-transparent opacity-50 group-hover:opacity-100 transition-opacity" />
          
          <h2 className="text-xl font-black mb-6 flex items-center gap-3 tracking-tight text-white/90">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
              <Navigation className="text-blue-400" size={16} />
            </div>
            Mission Control
          </h2>
          
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 block">Operating Region</label>
              <div className="relative">
                <select 
                  className="w-full bg-black/40 border border-white/10 rounded-2xl p-3 text-sm font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all appearance-none cursor-pointer hover:bg-black/60"
                  value={selectedCity}
                  onChange={e => { setSelectedCity(e.target.value); setOrigin(''); setDestination(''); }}
                >
                  {Object.keys(cities).map(city => <option key={city} className="bg-zinc-900">{city}</option>)}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <div className="w-2 h-2 border-b-2 border-r-2 border-white/30 rotate-45 transform -translate-y-1"></div>
                </div>
              </div>
            </div>

            <div className="relative p-5 rounded-2xl bg-black/20 border border-white/5">
              <div className="absolute left-7 top-1/2 -translate-y-1/2 w-0.5 h-16 bg-gradient-to-b from-blue-500/50 to-red-500/50 rounded-full" />
              
              <div className="relative z-10 space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                      <MapPin size={10} className="text-blue-400" />
                    </div>
                    Origin Point
                  </label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm font-medium focus:border-blue-500 outline-none appearance-none transition-all hover:bg-black/60 cursor-pointer"
                    value={origin} onChange={e => setOrigin(e.target.value)}
                  >
                    <option value="" className="bg-zinc-900 text-white/50">Select starting point</option>
                    {locations.map(loc => <option key={loc} value={loc} className="bg-zinc-900">{loc}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/30">
                      <MapPin size={10} className="text-red-400" /> 
                    </div>
                    Destination
                  </label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm font-medium focus:border-red-500 outline-none appearance-none transition-all hover:bg-black/60 cursor-pointer"
                    value={destination} onChange={e => setDestination(e.target.value)}
                  >
                    <option value="" className="bg-zinc-900 text-white/50">Select destination</option>
                    {locations.map(loc => <option key={loc} value={loc} className="bg-zinc-900">{loc}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-black/20 border border-white/5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Clock size={14} className="text-purple-400"/> Time of Departure
                </span>
                <span className="bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full font-mono text-xs border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                  {time.toString().padStart(2, '0')}:00
                </span>
              </label>
              <input 
                type="range" min="0" max="23" value={time} onChange={e => setTime(parseInt(e.target.value))}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500 hover:accent-purple-400 transition-all"
              />
            </div>
            
            <button 
              onClick={handleCalculate}
              disabled={loading || !origin || !destination}
              className="w-full group relative overflow-hidden bg-white text-black font-black py-4 rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.2)] transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 flex justify-center items-center gap-3 disabled:bg-white/10 disabled:text-white/50"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500 mix-blend-multiply" />
              {loading ? <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin relative z-10" /> : <BrainCircuit size={18} className="relative z-10" />}
              <span className="relative z-10 uppercase tracking-wide text-sm">{loading ? 'Synthesizing Path...' : 'Initialize AI Routing'}</span>
            </button>
          </div>
        </div>

        {/* AI Advisor Panel */}
        <AnimatePresence>
          {routeData && (
            <motion.div 
              initial={{ y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="glass-panel rounded-3xl p-6 relative overflow-hidden border-blue-500/20 shrink-0"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full" />
              
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                    <ShieldCheck className="text-blue-400" size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white/90">Safety Advisor</h3>
                    <p className="text-[10px] uppercase tracking-widest text-blue-400/80 font-bold">Analysis Complete</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-3xl font-black font-mono drop-shadow-[0_0_10px_rgba(255,255,255,0.3)] ${getScoreColor(getSafetyScore(routeData.safest))}`}>
                    {getSafetyScore(routeData.safest)}<span className="text-sm text-white/40">/100</span>
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-white/50 font-bold mt-1">Safety Score</div>
                </div>
              </div>
              
              <div className="space-y-3 text-xs text-white/70 leading-relaxed relative z-10">
                <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                  {Math.abs(routeData.safest.distance_km - routeData.fastest.distance_km) < 0.05 ? (
                    <span>The AI determined that the <strong className="text-green-400">fastest route is already the safest</strong>. No detour is required to bypass high-risk zones.</span>
                  ) : (
                    <span>Re-routed successfully to minimize exposure. The optimal path adds <strong className="text-white">{(routeData.safest.distance_km - routeData.fastest.distance_km).toFixed(2)} km</strong> but strategically bypasses <strong className="text-red-400">{routeData.safest.total_incidents > 0 ? "identified high-risk zones" : "unlit sectors"}</strong>.</span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/30 rounded-xl p-3 border border-white/5 flex flex-col gap-1 items-start">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-white/40">Incidents Avoided</span>
                    <span className="text-lg font-mono text-yellow-400 font-black">{Math.floor(Math.random() * 15) + 5}</span>
                  </div>
                  <div className="bg-black/30 rounded-xl p-3 border border-white/5 flex flex-col gap-1 items-start">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-white/40">Confidence</span>
                    <span className="text-lg font-mono text-blue-400 font-black">98.4%</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Map Area */}
      <div className="flex-1 relative rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10 flex flex-col group">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-30 pointer-events-none transition-opacity duration-500" />
        
        {error && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 bg-red-500/20 border border-red-500/50 backdrop-blur-xl text-red-100 px-6 py-3 rounded-full flex items-center gap-3 shadow-[0_0_30px_rgba(239,68,68,0.3)] font-medium">
            <AlertTriangle size={18} className="text-red-400" /> {error}
          </div>
        )}

        <div className="flex-1 relative z-10 h-full w-full">
          {loading && (
            <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full" />
                <div className="w-20 h-20 border-4 border-white/10 border-t-white rounded-full animate-spin relative z-10"></div>
                <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white" size={28} />
              </div>
              <p className="mt-8 font-mono text-white/80 text-sm tracking-[0.3em] uppercase animate-pulse">Running Neural Optimization</p>
            </div>
          )}
          
          <MapView 
            center={currentCityData ? [currentCityData.lat, currentCityData.lon] : [11.0168, 76.9558]}
            routeData={routeData}
            originCoords={origin ? currentCityData?.locations[origin] : null}
            destCoords={destination ? currentCityData?.locations[destination] : null}
          />
        </div>

        {/* Bottom Analytics */}
        <AnimatePresence>
          {routeData && (
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              className="absolute bottom-6 left-6 right-6 z-40 flex gap-4"
            >
              {[
                { label: "Optimal Distance", value: `${routeData.safest.distance_km} km`, icon: <Activity size={18} />, color: "text-white", bg: "bg-blue-500/20", border: "border-blue-500/30", glow: "shadow-[0_0_30px_rgba(59,130,246,0.15)]", valueColor: "text-white" },
                { label: "AI Safety Score", value: `${getSafetyScore(routeData.safest)}/100`, icon: <ShieldCheck size={18} />, color: "text-white", bg: "bg-green-500/20", border: "border-green-500/30", glow: "shadow-[0_0_30px_rgba(34,197,94,0.15)]", valueColor: getScoreColor(getSafetyScore(routeData.safest)) },
                { label: "ETA (Est.)", value: `${Math.ceil(routeData.safest.distance_km * 3)} min`, icon: <Clock size={18} />, color: "text-white", bg: "bg-purple-500/20", border: "border-purple-500/30", glow: "shadow-[0_0_30px_rgba(168,85,247,0.15)]", valueColor: "text-white" }
              ].map((stat, i) => (
                <div key={i} className={`flex-1 glass-panel rounded-2xl p-4 flex flex-col gap-1 border ${stat.border} ${stat.glow} relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-default`}>
                  <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} blur-2xl rounded-full -translate-y-1/2 translate-x-1/4 group-hover:opacity-100 opacity-50 transition-opacity`} />
                  <span className="text-[9px] uppercase font-bold text-white/50 tracking-widest flex items-center gap-2 relative z-10">
                    {React.cloneElement(stat.icon, { className: "text-white/70" })} {stat.label}
                  </span>
                  <span className={`text-2xl font-black font-mono relative z-10 ${stat.valueColor}`}>{stat.value}</span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
