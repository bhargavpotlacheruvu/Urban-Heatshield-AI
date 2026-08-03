import React, { useState } from 'react';
import { CityMetadata, SimulationResult, OptimizedInterventionPlan, TopCityRank } from '../types';
import { FileText, Download, Sparkles, RefreshCw, CheckCircle2, Trophy, BarChart3, ArrowRight, Share2 } from 'lucide-react';
import jsPDF from 'jspdf';

interface ReportViewProps {
  city: CityMetadata;
  topHottestCities: TopCityRank[];
  simResult: SimulationResult | null;
  optResult: OptimizedInterventionPlan | null;
}

export const ReportView: React.FC<ReportViewProps> = ({
  city,
  topHottestCities,
  simResult,
  optResult
}) => {
  const [reportText, setReportText] = useState<string>(`EXECUTIVE CLIMATE ACTION REPORT: ${city.name.toUpperCase()}

1. THERMAL VULNERABILITY & HOTSPOT ASSESSMENT
${city.name} currently exhibits an extreme daytime Land Surface Temperature (LST) peak of ${city.avgCurrentLST}°C, marking a +${(city.avgCurrentLST - city.historicalBaseLST).toFixed(1)}°C anomaly over historical baselines. Wards in dense commercial and industrial sectors experience severe thermal trapping due to low albedo asphalt and Sky View Factor penalties.

2. QUANTITATIVE DRIVER DECOMPOSITION (SHAP)
Physics-Informed XGBoost feature importance identifies Building Density (29%) and Depleted Vegetation (23%) as primary urban heat island drivers. High atmospheric PM2.5 (${city.pm25} µg/m³) further traps thermal infrared radiation within the urban boundary layer.

3. SIMULATED COOLING SCENARIO IMPACT
Implementing 50% white reflective cool roofs alongside +20% urban canopy expansion yields an estimated peak temperature drop of ${simResult?.tempReduction || 5.5}°C. Overall neighborhood heat stress index drops by ${simResult?.percentageReduction || 38}%.

4. OPTIMIZED MUNICIPAL INTERVENTION STRATEGY
Targeting municipal adaptation funds (${optResult?.estimatedCostCrores || 48} Crores INR) toward high-risk sectors achieves an optimal priority score of ${optResult?.priorityScore || 92}%. Primary recommendation: ${optResult?.recommendedStrategy || 'Cool Roofs + Miyawaki Corridors'}.`);

  const [generatingAI, setGeneratingAI] = useState(false);

  const handleGenerateAIReport = async () => {
    setGeneratingAI(true);
    try {
      const res = await fetch('/api/ai-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cityId: city.id, simResult, optResult })
      });
      const data = await res.json();
      if (data.reportText) setReportText(data.reportText);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text(`Urban HeatShield AI - Executive Decision Report`, 15, 20);

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`Target Municipality: ${city.name}, India | Date: ${new Date().toLocaleDateString()}`, 15, 28);

    doc.setLineWidth(0.5);
    doc.setDrawColor(226, 232, 240);
    doc.line(15, 32, 195, 32);

    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);

    const splitText = doc.splitTextToSize(reportText, 175);
    doc.text(splitText, 15, 42);

    doc.save(`${city.id}_HeatShield_Report.pdf`);
  };

  const handleExportCSV = () => {
    const headers = "Rank,City,State,PeakLST_C,Category,PrimaryDriver\n";
    const rows = topHottestCities.map(c => `${c.rank},"${c.city}","${c.state}",${c.peakLST},${c.stressCategory},"${c.primaryDriver}"`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `India_Top_Hottest_Cities.csv`;
    a.click();
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#f8fafc] space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] text-orange-400 font-mono tracking-widest uppercase block">Module 7 Decision Dashboard</span>
          <h2 className="text-xl font-bold tracking-tight mt-0.5">
            Executive Decision Support &amp; Policy Export
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Synthesizing geospatial hotspot detection, driver analysis, physics predictions, and integer linear programming into downloadable municipal policy action briefs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" /> Export CSV Rankings
          </button>
          <button
            onClick={handleExportPDF}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" /> Download PDF Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Rail: Top 10 Hottest Cities Leaderboard */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col min-h-0">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" /> Top 10 Hottest Cities (India)
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Peak LST °C</span>
          </div>

          <div className="space-y-2 flex-1 overflow-y-auto pr-1">
            {topHottestCities.map((item) => (
              <div key={item.rank} className="p-3 bg-slate-50 hover:bg-orange-50/40 rounded-xl border border-slate-100 transition-all flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 truncate">
                  <span className={`w-5 h-5 rounded font-mono font-bold text-[10px] flex items-center justify-center shrink-0 ${
                    item.rank <= 3 ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {item.rank}
                  </span>
                  <div className="truncate">
                    <span className="font-bold text-slate-900 mr-1">{item.city}</span>
                    <span className="text-slate-400 text-[11px]">({item.state})</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono font-black text-red-600">{item.peakLST}°C</span>
                  <span className={`px-1.5 py-0.2 text-[9px] font-bold rounded ${
                    item.stressCategory === 'Extreme' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                  }`}>
                    {item.stressCategory}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
            📊 Data Aggregation: MODIS &amp; ECOSTRESS diurnal thermal cycles.
          </div>
        </div>

        {/* Right Rail: AI Generated Policy Brief */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-orange-500" /> Executive Climate Action Brief
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Editable AI policy memo for municipal corporation stakeholders</p>
            </div>
            <button
              onClick={handleGenerateAIReport}
              disabled={generatingAI}
              className="px-3.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold rounded-lg border border-purple-200 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${generatingAI ? 'animate-spin' : ''}`} />
              {generatingAI ? 'Synthesizing...' : 'Regenerate via Gemini AI'}
            </button>
          </div>

          <div className="flex-1 relative">
            <textarea
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              className="w-full h-full min-h-[360px] p-4 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none shadow-inner"
            ></textarea>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Ready for Municipal Corporation Submission
            </span>
            <span className="font-mono text-[11px]">Format: Official Policy Brief</span>
          </div>
        </div>
      </div>
    </div>
  );
};
