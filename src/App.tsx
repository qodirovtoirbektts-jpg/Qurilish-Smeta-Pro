import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Layers, 
  Home, 
  Bot, 
  Bookmark, 
  Plus, 
  Trash2, 
  Edit2, 
  Printer, 
  Download, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  DollarSign, 
  Maximize2, 
  TrendingUp,
  FileText,
  Info,
  Building2,
  RefreshCw
} from 'lucide-react';
import { RoomItem, MaterialItem, SavedEstimate } from './types';
import { DEFAULT_MATERIALS } from './data/defaultCatalog';
import { INITIAL_ROOMS } from './data/initialRooms';
import { calculateEstimate, CalculationResult } from './utils/calculator';

export default function App() {
  const [activeTab, setActiveTab] = useState<'calculator' | 'estimate' | 'catalog' | 'ai' | 'saved'>('calculator');
  
  // State
  const [rooms, setRooms] = useState<RoomItem[]>(INITIAL_ROOMS);
  const [materials, setMaterials] = useState<MaterialItem[]>(DEFAULT_MATERIALS);
  const [globalWaste, setGlobalWaste] = useState<number>(8);
  const [projectName, setProjectName] = useState<string>("3-Xonali Kvartira Kapital Taʼmiri");
  const [savedEstimates, setSavedEstimates] = useState<SavedEstimate[]>([]);

  // Room editor modal state
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomItem | null>(null);

  // AI analysis state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    analysis: string;
    recommendations: string[];
    optimizedBudget: number;
    riskFactors: string[];
    offline?: boolean;
  } | null>(null);

  // Load saved estimates from localStorage on mount
  useEffect(() => {
    const loaded = localStorage.getItem('qurilish_saved_estimates');
    if (loaded) {
      try {
        setSavedEstimates(JSON.parse(loaded));
      } catch (e) {
        console.error('Failed to parse saved estimates', e);
      }
    }
  }, []);

  // Save to localStorage
  const saveEstimatesToStorage = (estimates: SavedEstimate[]) => {
    setSavedEstimates(estimates);
    localStorage.setItem('qurilish_saved_estimates', JSON.stringify(estimates));
  };

  // Current calculation result
  const calculation: CalculationResult = calculateEstimate(rooms, materials, globalWaste);

  // Handle Room Add/Edit
  const handleOpenAddRoom = () => {
    setEditingRoom({
      id: 'room_' + Date.now(),
      name: 'Yangi xona',
      length: 4.0,
      width: 3.0,
      height: 2.8,
      doorsCount: 1,
      doorWidth: 0.9,
      doorHeight: 2.1,
      windowsCount: 1,
      windowWidth: 1.5,
      windowHeight: 1.4,
      selectedWorks: {
        brickwork: false,
        brickType: 'mat_brick_pishiq',
        plaster: true,
        finishing: true,
        flooring: true,
        floorType: 'mat_laminat',
        ceiling: true,
        ceilingType: 'mat_gipsokarton'
      }
    });
    setIsRoomModalOpen(true);
  };

  const handleEditRoom = (room: RoomItem) => {
    setEditingRoom({ ...room });
    setIsRoomModalOpen(true);
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom) return;

    const exists = rooms.some(r => r.id === editingRoom.id);
    if (exists) {
      setRooms(rooms.map(r => r.id === editingRoom.id ? editingRoom : r));
    } else {
      setRooms([...rooms, editingRoom]);
    }
    setIsRoomModalOpen(false);
    setEditingRoom(null);
  };

  const handleDeleteRoom = (id: string) => {
    setRooms(rooms.filter(r => r.id !== id));
  };

  // Material price update
  const handlePriceChange = (id: string, newPrice: number) => {
    setMaterials(materials.map(m => m.id === id ? { ...m, defaultPrice: Math.max(0, newPrice) } : m));
  };

  // Save current estimate to archive
  const handleSaveCurrentEstimate = () => {
    const newEst: SavedEstimate = {
      id: 'est_' + Date.now(),
      title: projectName || 'Nomsiz loyiha',
      date: new Date().toLocaleDateString('uz-UZ') + ' ' + new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
      totalArea: calculation.totalFloorArea,
      totalCost: calculation.grandTotal,
      roomsCount: rooms.length,
      rooms: [...rooms],
      materials: calculation.materialsBreakdown.map(m => ({
        materialId: m.materialId,
        name: m.name,
        unit: m.unit,
        quantity: m.totalQuantity,
        unitPrice: m.unitPrice,
        totalPrice: m.totalPrice
      }))
    };
    saveEstimatesToStorage([newEst, ...savedEstimates]);
    alert('Smeta muvaffaqiyatli saqlandi!');
    setActiveTab('saved');
  };

  // Export CSV
  const handleExportCSV = () => {
    let csv = 'Material nomi,Kategoriyasi,Birlik,Miqdori (zaxira bilan),Birlik narxi (soʻm),Jami narx (soʻm)\n';
    calculation.materialsBreakdown.forEach(m => {
      csv += `"${m.name}","${m.category}","${m.unit}",${m.totalQuantity},${m.unitPrice},${m.totalPrice}\n`;
    });
    csv += `\nUmumiy Maydon:,${calculation.totalFloorArea} m²\n`;
    csv += `Umumiy Smeta:,${calculation.grandTotal} soʻm\n`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${projectName.replace(/\s+/g, '_')}_smeta.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Run AI analysis
  const handleRunAIAnalysis = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai-estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectDetails: projectName,
          totalArea: calculation.totalFloorArea,
          totalBudget: calculation.grandTotal,
          materialsList: calculation.materialsBreakdown
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || data.error) {
        throw new Error(data?.error || 'Server javob bermadi');
      }
      setAiResult(data);
    } catch (e) {
      console.error(e);
      setAiResult({
        offline: true,
        analysis: e instanceof Error && e.message !== 'Server javob bermadi' && e.message !== 'Failed to fetch'
          ? e.message
          : "Server bilan bogʻlanib boʻlmadi. Internet aloqasini tekshiring. Quyida umumiy maslahatlar.",
        recommendations: ["Materiallarni zaxira bilan oling.", "Pudratchi bilan shartnomani rasmiylashtiring."],
        optimizedBudget: calculation.grandTotal * 1.1,
        riskFactors: ["Narxlar tebranishi"]
      });
    } finally {
      setAiLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('uz-UZ').format(num);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-amber-500/20">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                Qurilish Smeta Pro
              </h1>
              <p className="text-xs text-slate-400">Materiallar sarfi va xarajatlar professional kalkulyatori</p>
            </div>
          </div>

          {/* Quick Stats pill */}
          <div className="flex items-center gap-6 bg-slate-950/70 border border-slate-800 px-4 py-2 rounded-xl text-sm">
            <div>
              <span className="text-xs text-slate-400 block">Maydon:</span>
              <span className="font-semibold text-amber-400">{calculation.totalFloorArea} m²</span>
            </div>
            <div className="h-6 w-px bg-slate-800"></div>
            <div>
              <span className="text-xs text-slate-400 block">Xonalar:</span>
              <span className="font-semibold text-indigo-400">{rooms.length} ta</span>
            </div>
            <div className="h-6 w-px bg-slate-800"></div>
            <div>
              <span className="text-xs text-slate-400 block">Umumiy Smeta:</span>
              <span className="font-semibold text-emerald-400">{formatNumber(calculation.grandTotal)} soʻm</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto gap-2 border-t border-slate-800/60 pt-2 pb-2">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'calculator'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Home className="w-4 h-4" /> Xonalar va Oʻlchamlar
          </button>
          <button
            onClick={() => setActiveTab('estimate')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'estimate'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Calculator className="w-4 h-4" /> Smeta va Materiallar
          </button>
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'catalog'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Layers className="w-4 h-4" /> Materiallar Katalogi & Narxlar
          </button>
          <button
            onClick={() => {
              setActiveTab('ai');
              if (!aiResult) handleRunAIAnalysis();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'ai'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" /> AI Ekspert Tahlili
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'saved'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Bookmark className="w-4 h-4" /> Saqlangan Smetalar ({savedEstimates.length})
          </button>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        
        {/* TAB 1: CALCULATOR & ROOMS */}
        {activeTab === 'calculator' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
              <div>
                <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                  <Home className="w-5 h-5 text-amber-400" /> Loyiha va Xonalar Roʻyxati
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Har bir xonaning uzunligi, eni, balandligi va bajariladigan ish turlarini kiriting.
                </p>
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto">
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Loyiha nomi..."
                  className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-amber-500 flex-1 md:w-64"
                />
                <button
                  onClick={handleOpenAddRoom}
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-semibold px-4 py-2 rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 whitespace-nowrap cursor-pointer transition-all"
                >
                  <Plus className="w-4 h-4" /> Xona Qoʻshish
                </button>
              </div>
            </div>

            {/* Global Waste Control */}
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-indigo-400" />
                <div>
                  <h4 className="text-sm font-medium text-slate-200">Zaxira foizi</h4>
                  <p className="text-xs text-slate-400">Material kesish va sinish xarajatlarini qoplash uchun umumiy zaxira.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="3"
                  max="20"
                  value={globalWaste}
                  onChange={(e) => setGlobalWaste(Number(e.target.value))}
                  className="accent-amber-500 w-32"
                />
                <span className="font-bold text-amber-400 w-12 text-right">{globalWaste}%</span>
              </div>
            </div>

            {/* Rooms Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rooms.map((room) => {
                const floor = room.length * room.width;
                const perimeter = 2 * (room.length + room.width);
                const wallGross = perimeter * room.height;
                const doorsArea = room.doorsCount * (room.doorWidth || 0.9) * (room.doorHeight || 2.1);
                const windowsArea = room.windowsCount * (room.windowWidth || 1.5) * (room.windowHeight || 1.4);
                const wallNet = Math.max(0, wallGross - doorsArea - windowsArea);

                return (
                  <div key={room.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-md">
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-bold text-lg text-slate-100 flex items-center gap-2">
                          <Maximize2 className="w-4 h-4 text-amber-400" /> {room.name}
                        </h3>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEditRoom(room)}
                            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-amber-400 transition-colors"
                            title="Tahrirlash"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteRoom(room.id)}
                            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-rose-400 transition-colors"
                            title="Oʻchirish"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-3 rounded-xl mb-4 text-center">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Oʻlcham (L×E×H)</span>
                          <span className="text-xs font-semibold text-slate-200">{room.length}×{room.width}×{room.height}m</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Pol Maydoni</span>
                          <span className="text-xs font-semibold text-amber-400">{floor.toFixed(1)} m²</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Devor Maydoni</span>
                          <span className="text-xs font-semibold text-indigo-400">{wallNet.toFixed(1)} m²</span>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs text-slate-300">
                        <div className="flex justify-between py-1 border-b border-slate-800/50">
                          <span className="text-slate-400">Suvoq & Pardoz:</span>
                          <span className={room.selectedWorks.plaster ? "text-emerald-400 font-medium" : "text-slate-500"}>
                            {room.selectedWorks.plaster ? "Ha" : "Yoʻq"}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-800/50">
                          <span className="text-slate-400">Pol qoplamasi:</span>
                          <span className="text-indigo-300 font-medium capitalize">
                            {room.selectedWorks.floorType === 'mat_kafel' ? 'Kafel' : 'Laminat'}
                          </span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-slate-400">Shift turi:</span>
                          <span className="text-indigo-300 font-medium">
                            {room.selectedWorks.ceilingType === 'mat_gipsokarton' ? 'Gipsokarton' : 'Oddiy'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-800/80 flex justify-between items-center text-xs text-slate-400">
                      <span>Eshik: {room.doorsCount} ta | Deraza: {room.windowsCount} ta</span>
                      <button
                        onClick={() => handleEditRoom(room)}
                        className="text-amber-400 hover:underline font-medium"
                      >
                        Sozlash &rarr;
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: ESTIMATE & MATERIALS REPORT */}
        {activeTab === 'estimate' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
              <div>
                <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-amber-400" /> Umumiy Smeta va Materiallar Sarfi
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Barcha xonalar boʻyicha jami talab qilinadigan qurilish materiallari va xarajatlar kalkulyatsiyasi.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleExportCSV}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 border border-slate-700 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4 text-indigo-400" /> CSV Eksport
                </button>
                <button
                  onClick={() => window.print()}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 border border-slate-700 transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-amber-400" /> Chop etish
                </button>
                <button
                  onClick={handleSaveCurrentEstimate}
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-semibold px-4 py-2 rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer transition-all"
                >
                  <Bookmark className="w-4 h-4" /> Saqlash
                </button>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <span className="text-xs text-slate-400 block mb-1">Umumiy Pol Maydoni</span>
                <span className="text-2xl font-bold text-slate-100">{calculation.totalFloorArea} <span className="text-sm text-amber-400">m²</span></span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <span className="text-xs text-slate-400 block mb-1">Umumiy Devor Maydoni</span>
                <span className="text-2xl font-bold text-slate-100">{calculation.totalWallArea} <span className="text-sm text-indigo-400">m²</span></span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <span className="text-xs text-slate-400 block mb-1">Materiallar Turlari</span>
                <span className="text-2xl font-bold text-slate-100">{calculation.materialsBreakdown.length} <span className="text-sm text-emerald-400">xil</span></span>
              </div>
              <div className="bg-slate-900 border border-amber-500/30 p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-amber-950/20">
                <span className="text-xs text-amber-400 block mb-1 font-medium">Jami Hisoblangan Smeta</span>
                <span className="text-2xl font-bold text-amber-400">{formatNumber(calculation.grandTotal)} <span className="text-xs font-normal text-slate-300">soʻm</span></span>
              </div>
            </div>

            {/* Detailed Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center">
                <h3 className="font-bold text-slate-100">Materiallar va Narxlar Roʻyxati</h3>
                <span className="text-xs text-slate-400">Zaxira foizi: {globalWaste}% kiritilgan</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950/80 border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                      <th className="px-6 py-3 font-medium">#</th>
                      <th className="px-6 py-3 font-medium">Material Nomi</th>
                      <th className="px-6 py-3 font-medium">Kategoriya</th>
                      <th className="px-6 py-3 font-medium text-right">Sof miqdor</th>
                      <th className="px-6 py-3 font-medium text-right">Zaxira bilan</th>
                      <th className="px-6 py-3 font-medium text-right">Birlik Narxi</th>
                      <th className="px-6 py-3 font-medium text-right">Umumiy Narx</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-sm">
                    {calculation.materialsBreakdown.map((item, idx) => (
                      <tr key={item.materialId} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-4 text-slate-500 font-mono text-xs">{idx + 1}</td>
                        <td className="px-6 py-4 font-medium text-slate-200">{item.name}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium uppercase ${
                            item.category === 'devor' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            item.category === 'pol' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                            item.category === 'shift' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                            item.category === 'pardoz' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                          }`}>
                            {item.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-slate-300 font-mono">{item.baseQuantity} {item.unit}</td>
                        <td className="px-6 py-4 text-right font-semibold text-amber-400 font-mono">{item.totalQuantity} {item.unit}</td>
                        <td className="px-6 py-4 text-right text-slate-300 font-mono">{formatNumber(item.unitPrice)} soʻm</td>
                        <td className="px-6 py-4 text-right font-bold text-emerald-400 font-mono">{formatNumber(item.totalPrice)} soʻm</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-950 border-t-2 border-slate-800 font-bold">
                      <td colSpan={6} className="px-6 py-4 text-right text-slate-300 uppercase text-xs">Jami Xarajat:</td>
                      <td className="px-6 py-4 text-right text-amber-400 text-base font-mono">{formatNumber(calculation.grandTotal)} soʻm</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MATERIAL CATALOG & PRICES */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-400" /> Material Sarfi Meʼyorlari va Narxlar Katalogi
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Bozor narxlarini oʻzingizga mos ravishda tahrirlang. Kalkulyatsiya darhol yangilanadi.
                </p>
              </div>
              <button
                onClick={() => setMaterials(DEFAULT_MATERIALS)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 border border-slate-700 cursor-pointer transition-all"
              >
                <RefreshCw className="w-4 h-4 text-amber-400" /> Asl Holatga Qaytarish
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {materials.map((mat) => (
                <div key={mat.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition-all">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-slate-100">{mat.name}</h4>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase">{mat.category}</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-4">{mat.description}</p>
                  </div>

                  <div className="space-y-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Sarf meʼyori:</span>
                      <span className="font-medium text-slate-200">{mat.consumptionNorm} {mat.unit} / m²</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Zaxira (%):</span>
                      <span className="font-medium text-amber-400">+{mat.wastePercentage}%</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                      <span className="text-xs font-medium text-slate-300">Narx ({mat.unit}):</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={mat.defaultPrice}
                          onChange={(e) => handlePriceChange(mat.id, Number(e.target.value))}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-sm font-mono text-amber-400 w-28 text-right focus:outline-none focus:border-amber-500"
                        />
                        <span className="text-xs text-slate-400">uzs</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: AI EXPERT ADVISOR */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 border border-amber-500/20 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold text-amber-400 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" /> Gemini AI Qurilish Muhandisi va Maslahatchisi
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  Loyiha oʻlchamlari va materiallar sarfini sunʼiy intellekt orqali chuqur tahlil qiling, xavf-xatarlar va tejamkorlik tavsiyalarini oling.
                </p>
              </div>
              <button
                onClick={handleRunAIAnalysis}
                disabled={aiLoading}
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-semibold px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer transition-all"
              >
                {aiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Tahlilni Yangilash
              </button>
            </div>

            {aiLoading ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
                <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-slate-300 font-medium">Gemini AI loyihangizni tahlil qilmoqda...</p>
                <p className="text-xs text-slate-500">Materiallar hajmi, bozor stavkalari va muhandislik meʼyorlari hisoblanmoqda.</p>
              </div>
            ) : aiResult ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Analysis */}
                <div className="lg:col-span-2 space-y-6">
                  {aiResult.offline && (
                    <div className="bg-amber-500/10 border border-amber-500/30 text-amber-200 rounded-xl p-4 text-sm">
                      Bu AI tahlili emas — umumiy maslahatlar. «Tavsiya etilgan byudjet» smetaga 10% zaxira qoʻshib hisoblangan.
                    </div>
                  )}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-md">
                    <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                      <Bot className="w-5 h-5 text-amber-400" /> Muhandislik Xulosasi
                    </h3>
                    <p className="text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 text-sm">
                      {aiResult.analysis}
                    </p>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-md">
                    <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-400" /> Tejamkorlik va Sifat Tavsiyalari
                    </h3>
                    <ul className="space-y-3">
                      {aiResult.recommendations?.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-3 bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/60 text-sm text-slate-200">
                          <span className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 font-bold text-xs">{idx + 1}</span>
                          <span className="leading-relaxed">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Sidebar AI Stats */}
                <div className="space-y-6">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-md">
                    <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-indigo-400" /> Byudjet Optimizatsiyasi
                    </h3>
                    <div className="space-y-3">
                      <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                        <span className="text-xs text-slate-400 block mb-1">Dastlabki Smeta:</span>
                        <span className="text-lg font-bold text-slate-200">{formatNumber(calculation.grandTotal)} soʻm</span>
                      </div>
                      <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-xl">
                        <span className="text-xs text-amber-400 font-medium block mb-1">{aiResult.offline ? "Zaxira bilan byudjet (+10%):" : "AI tavsiya etgan byudjet (zaxira bilan):"}</span>
                        <span className="text-xl font-bold text-amber-400">{formatNumber(Math.round(aiResult.optimizedBudget || calculation.grandTotal * 1.08))} soʻm</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-md">
                    <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-rose-400" /> Xavf-xatarlar va Ogohlantirishlar
                    </h3>
                    <ul className="space-y-2">
                      {aiResult.riskFactors?.map((risk, idx) => (
                        <li key={idx} className="text-xs bg-rose-500/10 border border-rose-500/20 text-rose-300 p-3 rounded-xl flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                          {risk}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* TAB 5: SAVED ESTIMATES */}
        {activeTab === 'saved' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-amber-400" /> Saqlangan Smetalar Arxivi
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Avval saqlangan loyihalar va smetalarni koʻrib chiqing yoki tahrirlash uchun yuklang.
              </p>
            </div>

            {savedEstimates.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
                <FileText className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-lg font-medium text-slate-300">Hozircha saqlangan smetalar yoʻq</h3>
                <p className="text-xs text-slate-500">"Smeta va Materiallar" boʻlimidan loyihangizni saqlang.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedEstimates.map((est) => (
                  <div key={est.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-md">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-slate-100 text-base">{est.title}</h3>
                        <button
                          onClick={() => {
                            if (confirm("Bu smetani oʻchirishni tasdiqlaysizmi?")) {
                              saveEstimatesToStorage(savedEstimates.filter(s => s.id !== est.id));
                            }
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-xs text-slate-400 block mb-4">{est.date}</span>

                      <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-3 rounded-xl mb-4 text-xs">
                        <div>
                          <span className="text-slate-400 block">Xonalar:</span>
                          <span className="font-semibold text-slate-200">{est.roomsCount} ta</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Maydon:</span>
                          <span className="font-semibold text-amber-400">{est.totalArea} m²</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Jami Smeta:</span>
                        <span className="font-bold text-emerald-400 text-sm">{formatNumber(est.totalCost)} soʻm</span>
                      </div>
                      <button
                        onClick={() => {
                          setRooms(est.rooms);
                          setProjectName(est.title);
                          setActiveTab('estimate');
                        }}
                        className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-500/20 transition-all cursor-pointer"
                      >
                        Yuklash &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Room Add/Edit Modal */}
      {isRoomModalOpen && editingRoom && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-100">Xona Parametrlarini Sozlash</h3>
              <button
                onClick={() => setIsRoomModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Xona Nomi</label>
                <input
                  type="text"
                  value={editingRoom.name}
                  onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-amber-500 text-slate-100"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Uzunligi (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={editingRoom.length}
                    onChange={(e) => setEditingRoom({ ...editingRoom, length: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-amber-500 text-slate-100 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Eni (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={editingRoom.width}
                    onChange={(e) => setEditingRoom({ ...editingRoom, width: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-amber-500 text-slate-100 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Balandligi (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1.5"
                    value={editingRoom.height}
                    onChange={(e) => setEditingRoom({ ...editingRoom, height: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-amber-500 text-slate-100 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Eshiklar Soni</label>
                  <input
                    type="number"
                    min="0"
                    value={editingRoom.doorsCount}
                    onChange={(e) => setEditingRoom({ ...editingRoom, doorsCount: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-amber-500 text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Derazalar Soni</label>
                  <input
                    type="number"
                    min="0"
                    value={editingRoom.windowsCount}
                    onChange={(e) => setEditingRoom({ ...editingRoom, windowsCount: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-amber-500 text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-800">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">Bajariladigan Ish Turlari</span>
                
                <label className="flex items-center gap-3 bg-slate-950/50 p-3 rounded-xl border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRoom.selectedWorks.plaster}
                    onChange={(e) => setEditingRoom({
                      ...editingRoom,
                      selectedWorks: { ...editingRoom.selectedWorks, plaster: e.target.checked }
                    })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <div>
                    <span className="text-sm font-medium text-slate-200 block">Devor suvoqi va gruntovka</span>
                    <span className="text-xs text-slate-400">Gipsli suvoq va sirt tayyorlash</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 bg-slate-950/50 p-3 rounded-xl border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRoom.selectedWorks.finishing}
                    onChange={(e) => setEditingRoom({
                      ...editingRoom,
                      selectedWorks: { ...editingRoom.selectedWorks, finishing: e.target.checked }
                    })}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <div>
                    <span className="text-sm font-medium text-slate-200 block">Devor pardozlash (Oboy / Shpatlyovka)</span>
                    <span className="text-xs text-slate-400">Shpatlyovka va vinil oboy</span>
                  </div>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                    <label className="block text-xs font-medium text-slate-300 mb-1">Pol Qoplamasi</label>
                    <select
                      value={editingRoom.selectedWorks.floorType}
                      onChange={(e) => setEditingRoom({
                        ...editingRoom,
                        selectedWorks: { ...editingRoom.selectedWorks, floorType: e.target.value }
                      })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      <option value="mat_laminat">Laminat + Podlojiya</option>
                      <option value="mat_kafel">Kafel / Metlax</option>
                    </select>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                    <label className="block text-xs font-medium text-slate-300 mb-1">Shift Turi</label>
                    <select
                      value={editingRoom.selectedWorks.ceilingType}
                      onChange={(e) => setEditingRoom({
                        ...editingRoom,
                        selectedWorks: { ...editingRoom.selectedWorks, ceilingType: e.target.value }
                      })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      <option value="mat_gipsokarton">Gipsokarton Shift</option>
                      <option value="mat_boyoq">Oddiy Boʻyoq</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsRoomModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 shadow-lg shadow-amber-500/20 transition-all"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        Qurilish Smeta Pro &copy; 2026 — Professional qurilish materiallari va xarajatlar kalkulyatsiyasi tizimi.
      </footer>
    </div>
  );
}
