import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ShoppingCart,
  Calculator,
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  DollarSign,
  Search,
  Filter,
  CreditCard,
  Banknote,
  Smartphone,
  Coins,
  CheckCircle2,
  AlertCircle,
  FileText,
  Edit,
  X,
  Send,
  RefreshCw,
  Clock,
  Package,
  Sparkles,
  ChevronRight,
  Receipt,
  Warehouse,
  GitBranch,
  Save,
  UploadCloud,
  Check,
  Tag,
  Camera,
  Image as ImageIcon,
  BarChart3,
  TrendingUp,
  Calendar,
  ArrowUpRight,
  Lock,
  Unlock,
  KeyRound,
  Wifi,
  WifiOff,
  ArrowUp,
  ArrowDownAZ,
  Truck,
  PackagePlus,
  Percent,
  Zap,
  HandCoins,
  SmartphoneCharging,
  Phone,
  Grid2x2,
  Grid3x3,
  LayoutGrid
} from 'lucide-react';

const PRESET_IMAGES = [
  { label: 'Refresco Cola', url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&auto=format&fit=crop&q=80' },
  { label: 'Snacks / Papas', url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&auto=format&fit=crop&q=80' },
  { label: 'Galletas', url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&auto=format&fit=crop&q=80' },
  { label: 'Agua Mineral', url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=500&auto=format&fit=crop&q=80' },
  { label: 'Chocolate', url: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=500&auto=format&fit=crop&q=80' },
  { label: 'Malta / Botella', url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=500&auto=format&fit=crop&q=80' },
  { label: 'Dulces / Chicles', url: 'https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?w=500&auto=format&fit=crop&q=80' },
  { label: 'Jugo / Frutas', url: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500&auto=format&fit=crop&q=80' },
  { label: 'Cigarrillos', url: 'https://images.unsplash.com/photo-1527061011665-3652c757a4d4?w=500&auto=format&fit=crop&q=80' },
  { label: 'Encendedor', url: 'https://images.unsplash.com/photo-1512418490979-92798cec1380?w=500&auto=format&fit=crop&q=80' }
];

const COMMON_CATEGORIES = ['Bebidas', 'Snacks', 'Golosinas', 'Víveres', 'Cigarros', 'Varios'];

// ============================================================
// COMPONENTE: MODAL CALCULADORA BCV (DÓLAR, EURO Y BOLÍVARES)
// ============================================================
function QuickCalculatorModal({
  isOpen,
  onClose,
  bcvDolar,
  bcvEuro,
  setBcvDolar,
  setBcvEuro,
  bcvSource,
  bcvLastUpdated,
  bcvLoading,
  onRefreshRates
}) {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState('lote'); // 'lote' | 'conversor'

  // Estados de cálculo de lote/caja
  const [packCost, setPackCost] = useState('10');
  const [packCurrency, setPackCurrency] = useState('usd'); // 'usd' | 'eur' | 'bs'
  const [unitsPerPack, setUnitsPerPack] = useState('10');
  const [salePriceUnit, setSalePriceUnit] = useState('2.20');
  const [saleCurrency, setSaleCurrency] = useState('usd'); // 'usd' | 'eur' | 'bs'

  // Estados de conversor universal
  const [convAmount, setConvAmount] = useState('10');
  const [convCurrency, setConvCurrency] = useState('usd'); // 'usd' | 'eur' | 'bs'

  const dolarRate = parseFloat(bcvDolar) > 0 ? parseFloat(bcvDolar) : 930.00;
  const euroRate = parseFloat(bcvEuro) > 0 ? parseFloat(bcvEuro) : 1012.51;

  // Conversiones universales usando tasas oficiales BCV
  const toUsd = (amt, curr) => {
    const val = parseFloat(amt) || 0;
    if (curr === 'usd') return val;
    if (curr === 'eur') return euroRate > 0 && dolarRate > 0 ? (val * euroRate) / dolarRate : 0;
    if (curr === 'bs') return dolarRate > 0 ? val / dolarRate : 0;
    return 0;
  };

  const fromUsd = (usdVal, targetCurr) => {
    if (targetCurr === 'usd') return usdVal;
    if (targetCurr === 'eur') return euroRate > 0 ? (usdVal * dolarRate) / euroRate : 0;
    if (targetCurr === 'bs') return usdVal * dolarRate;
    return 0;
  };

  // Cálculos de Lote
  const rawPackCost = parseFloat(packCost) || 0;
  const packCostUsd = toUsd(rawPackCost, packCurrency);
  const packCostEur = fromUsd(packCostUsd, 'eur');
  const packCostBs = fromUsd(packCostUsd, 'bs');

  const units = Math.max(1, parseInt(unitsPerPack, 10) || 1);
  const unitCostUsd = units > 0 ? packCostUsd / units : 0;
  const unitCostEur = units > 0 ? packCostEur / units : 0;
  const unitCostBs = units > 0 ? packCostBs / units : 0;

  const rawSalePrice = parseFloat(salePriceUnit) || 0;
  const salePriceUsd = toUsd(rawSalePrice, saleCurrency);
  const salePriceEur = fromUsd(salePriceUsd, 'eur');
  const salePriceBs = fromUsd(salePriceUsd, 'bs');

  const unitProfitUsd = salePriceUsd - unitCostUsd;
  const unitProfitEur = salePriceEur - unitCostEur;
  const unitProfitBs = salePriceBs - unitCostBs;

  const marginGrossPct = salePriceUsd > 0 ? ((unitProfitUsd / salePriceUsd) * 100) : 0;
  const markupPct = unitCostUsd > 0 ? ((unitProfitUsd / unitCostUsd) * 100) : 0;

  const totalLotCostUsd = packCostUsd;
  const totalLotCostEur = packCostEur;
  const totalLotCostBs = packCostBs;

  const totalLotRevenueUsd = salePriceUsd * units;
  const totalLotRevenueEur = salePriceEur * units;
  const totalLotRevenueBs = salePriceBs * units;

  const totalLotProfitUsd = unitProfitUsd * units;
  const totalLotProfitEur = unitProfitEur * units;
  const totalLotProfitBs = unitProfitBs * units;

  // Cálculos Conversor
  const rawConv = parseFloat(convAmount) || 0;
  const convUsd = toUsd(rawConv, convCurrency);
  const convEur = fromUsd(convUsd, 'eur');
  const convBs = fromUsd(convUsd, 'bs');

  const formatNum = (val) => val.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl animate-in slide-in-from-bottom duration-200 space-y-4">
        {/* Encabezado Principal */}
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-amber-100 text-amber-800 rounded-2xl">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-800">
                Calculadora BCV: Dólar, Euro y Bolívares
              </h3>
              <p className="text-xs text-slate-500">
                Calcula costos de lote, margen de venta y conversiones a Tasa Oficial BCV
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Panel de Tasas Oficiales BCV en Vivo */}
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-slate-100 border border-amber-300/80 rounded-2xl p-3 sm:p-3.5 space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-black text-slate-800">Tasas Oficiales Banco Central de Venezuela:</span>
                  <span className="bg-amber-100 text-amber-800 font-black text-[10px] px-1.5 py-0.5 rounded-md uppercase">
                    {bcvSource || 'Web Oficial BCV'}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 block">
                  {bcvLastUpdated ? `Actualizada: ${new Date(bcvLastUpdated).toLocaleTimeString('es-VE')}` : 'Actualización en línea'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onRefreshRates}
              disabled={bcvLoading}
              className="p-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
              title="Consultar scraping BCV oficial y respaldos en línea"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${bcvLoading ? 'animate-spin' : ''}`} />
              <span className="text-xs font-black">{bcvLoading ? 'Actualizando...' : 'Refrescar Tasas'}</span>
            </button>
          </div>

          {/* Tarjetas de Dólar y Euro BCV Editables */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="bg-white p-2.5 rounded-xl border border-amber-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black text-slate-600 uppercase flex items-center gap-1">
                  💵 Dólar Oficial ($ USD)
                </span>
                <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1 rounded">BCV</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-black text-slate-400">Bs.</span>
                <input
                  type="number"
                  step="0.01"
                  value={bcvDolar}
                  onChange={e => setBcvDolar(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 font-mono text-sm font-black text-slate-800 px-2 py-1 rounded-lg border border-slate-200 focus:bg-white focus:outline-none text-right"
                />
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-xl border border-blue-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black text-slate-600 uppercase flex items-center gap-1">
                  💶 Euro Oficial (€ EUR)
                </span>
                <span className="text-[9px] font-bold text-blue-700 bg-blue-50 px-1 rounded">BCV</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-black text-slate-400">Bs.</span>
                <input
                  type="number"
                  step="0.01"
                  value={bcvEuro}
                  onChange={e => setBcvEuro(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 font-mono text-sm font-black text-slate-800 px-2 py-1 rounded-lg border border-slate-200 focus:bg-white focus:outline-none text-right"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Pestañas de Navegación de la Calculadora */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('lote')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
              activeTab === 'lote'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            📦 Calculadora de Lotes / Empaques
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('conversor')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
              activeTab === 'conversor'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            🔄 Conversor Rápido de Monedas
          </button>
        </div>

        {/* TAB 1: CALCULADORA DE LOTES Y MÁRGENES */}
        {activeTab === 'lote' && (
          <div className="space-y-3.5">
            {/* Formulario de Entrada Rápida */}
            <div className="bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Costo del Lote / Bulto / Caja */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Costo Bulto / Caja / Brazo
                  </label>
                  <div className="flex rounded-xl overflow-hidden border border-slate-300 bg-white">
                    <select
                      value={packCurrency}
                      onChange={e => setPackCurrency(e.target.value)}
                      className="bg-slate-100 text-xs font-black px-2 py-2 border-r border-slate-200 text-slate-700 focus:outline-none"
                    >
                      <option value="usd">$ USD</option>
                      <option value="eur">€ EUR</option>
                      <option value="bs">Bs.</option>
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      value={packCost}
                      onChange={e => setPackCost(e.target.value)}
                      placeholder="10.00"
                      className="w-full px-2.5 py-2 text-sm font-bold font-mono focus:outline-none"
                    />
                  </div>
                </div>

                {/* Unidades que contiene */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Unidades en la Caja / Bulto
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={unitsPerPack}
                    onChange={e => setUnitsPerPack(e.target.value)}
                    placeholder="10"
                    className="w-full bg-white px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold font-mono focus:outline-none"
                  />
                </div>

                {/* Precio de Venta al Público por Unidad */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    PVP Venta (por unidad)
                  </label>
                  <div className="flex rounded-xl overflow-hidden border border-slate-300 bg-white">
                    <select
                      value={saleCurrency}
                      onChange={e => setSaleCurrency(e.target.value)}
                      className="bg-slate-100 text-xs font-black px-2 py-2 border-r border-slate-200 text-slate-700 focus:outline-none"
                    >
                      <option value="usd">$ USD</option>
                      <option value="eur">€ EUR</option>
                      <option value="bs">Bs.</option>
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      value={salePriceUnit}
                      onChange={e => setSalePriceUnit(e.target.value)}
                      placeholder="2.20"
                      className="w-full px-2.5 py-2 text-sm font-bold font-mono text-emerald-700 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Botones de Margen Sugerido Rápido */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[10px] font-black text-slate-500 uppercase">Margen sugerido:</span>
                {[30, 40, 50, 70, 100].map(pct => {
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => {
                        const targetUsd = unitCostUsd * (1 + pct / 100);
                        const targetInSaleCurr = fromUsd(targetUsd, saleCurrency);
                        setSalePriceUnit(targetInSaleCurr > 0 ? targetInSaleCurr.toFixed(2) : '0');
                      }}
                      className="px-2 py-1 bg-white hover:bg-emerald-100 hover:text-emerald-900 text-slate-700 border border-slate-200 rounded-lg text-[10px] font-bold font-mono transition-colors shadow-2xs"
                    >
                      +{pct}% ({saleCurrency === 'usd' ? '$' : saleCurrency === 'eur' ? '€' : 'Bs.'} {fromUsd(unitCostUsd * (1 + pct / 100), saleCurrency).toFixed(2)})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Panel de Resultados Detallados ($ USD, € EUR y Bs) */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-800 text-white p-4 sm:p-5 rounded-2xl space-y-3.5 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-700/80 pb-2 flex-wrap gap-2">
                <span className="text-xs font-black uppercase text-amber-400">
                  Desglose Financiero Multi-Moneda (BCV)
                </span>
                <span className="text-[10px] text-slate-300 font-mono">
                  $1 = {formatNum(dolarRate)} Bs | €1 = {formatNum(euroRate)} Bs
                </span>
              </div>

              {/* Grid 4 Columnas de Métricas Unitarias */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-800/90 p-2.5 rounded-xl border border-slate-700/60">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Costo Unitario</span>
                  <span className="text-sm sm:text-base font-black font-mono text-white block mt-0.5">
                    ${unitCostUsd.toFixed(2)} USD
                  </span>
                  <span className="text-[10px] text-blue-300 font-mono block">
                    €{unitCostEur.toFixed(2)} EUR
                  </span>
                  <span className="text-[10px] text-amber-300 font-mono block">
                    Bs. {formatNum(unitCostBs)}
                  </span>
                </div>

                <div className="bg-slate-800/90 p-2.5 rounded-xl border border-slate-700/60">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">PVP Venta (c/u)</span>
                  <span className="text-sm sm:text-base font-black font-mono text-emerald-400 block mt-0.5">
                    ${salePriceUsd.toFixed(2)} USD
                  </span>
                  <span className="text-[10px] text-emerald-300 font-mono block">
                    €{salePriceEur.toFixed(2)} EUR
                  </span>
                  <span className="text-[10px] text-emerald-300 font-mono block">
                    Bs. {formatNum(salePriceBs)}
                  </span>
                </div>

                <div className="bg-slate-800/90 p-2.5 rounded-xl border border-slate-700/60">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Ganancia (c/u)</span>
                  <span className="text-sm sm:text-base font-black font-mono text-emerald-400 block mt-0.5">
                    +${unitProfitUsd.toFixed(2)} USD
                  </span>
                  <span className="text-[10px] text-emerald-300 font-mono block">
                    +€{unitProfitEur.toFixed(2)} EUR
                  </span>
                  <span className="text-[10px] text-emerald-300 font-mono block">
                    +Bs. {formatNum(unitProfitBs)}
                  </span>
                </div>

                <div className="bg-slate-800/90 p-2.5 rounded-xl border border-slate-700/60">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Rentabilidad</span>
                  <span className="text-sm sm:text-base font-black font-mono text-amber-400 block mt-0.5">
                    {marginGrossPct.toFixed(1)}%
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono block">
                    s/venta (bruto)
                  </span>
                  <span className="text-[10px] text-sky-400 font-mono block">
                    +{markupPct.toFixed(1)}% s/costo
                  </span>
                </div>
              </div>

              {/* Resumen del Lote Completo */}
              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-700/80 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Inversión Total del Lote:</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-rose-300 block">
                    ${totalLotCostUsd.toFixed(2)} USD | €{totalLotCostEur.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Bs. {formatNum(totalLotCostBs)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Venta Total Esperada:</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-sky-300 block">
                    ${totalLotRevenueUsd.toFixed(2)} USD | €{totalLotRevenueEur.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Bs. {formatNum(totalLotRevenueBs)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-400 block uppercase font-bold">Ganancia Neta Proyectada:</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-emerald-400 block">
                    +${totalLotProfitUsd.toFixed(2)} USD | +€{totalLotProfitEur.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-emerald-300 font-mono block">
                    +Bs. {formatNum(totalLotProfitBs)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CONVERSOR RÁPIDO DE MONEDAS (DÓLAR, EURO Y BOLÍVARES) */}
        {activeTab === 'conversor' && (
          <div className="space-y-3.5">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
                Monto a Convertir
              </label>
              <div className="flex rounded-2xl overflow-hidden border border-slate-300 bg-white shadow-2xs">
                <select
                  value={convCurrency}
                  onChange={e => setConvCurrency(e.target.value)}
                  className="bg-slate-100 text-xs sm:text-sm font-black px-3 py-3 border-r border-slate-200 text-slate-800 focus:outline-none"
                >
                  <option value="usd">💵 Dólar ($ USD)</option>
                  <option value="eur">💶 Euro (€ EUR)</option>
                  <option value="bs">🇻🇪 Bolívares (Bs.)</option>
                </select>
                <input
                  type="number"
                  step="0.01"
                  value={convAmount}
                  onChange={e => setConvAmount(e.target.value)}
                  placeholder="10.00"
                  className="w-full px-3 py-3 text-lg font-black font-mono text-slate-900 focus:outline-none"
                />
              </div>

              {/* Botones de Montos Rápidos */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Montos:</span>
                {['1', '5', '10', '20', '50', '100', '500'].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setConvAmount(val)}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-bold font-mono border border-slate-200 transition-colors shadow-2xs"
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Tarjetas de Equivalencia Inmediata en las 3 Monedas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 shadow-md">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">💵 Dólar Oficial BCV</span>
                <span className="text-xl font-black font-mono text-emerald-400 block mt-1">
                  ${convUsd.toFixed(2)} USD
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                  Tasa: 1 USD = {formatNum(dolarRate)} Bs
                </span>
              </div>

              <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 shadow-md">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">💶 Euro Oficial BCV</span>
                <span className="text-xl font-black font-mono text-blue-400 block mt-1">
                  €{convEur.toFixed(2)} EUR
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                  Tasa: 1 EUR = {formatNum(euroRate)} Bs
                </span>
              </div>

              <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 shadow-md">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">🇻🇪 Bolívares (VES)</span>
                <span className="text-xl font-black font-mono text-amber-400 block mt-1">
                  Bs. {formatNum(convBs)}
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                  Paridad: €1 = ${(euroRate / dolarRate).toFixed(4)} $
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Botones del Pie */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              setPackCost('10');
              setPackCurrency('usd');
              setUnitsPerPack('10');
              setSalePriceUnit('2.20');
              setSaleCurrency('usd');
              setConvAmount('10');
              setConvCurrency('usd');
            }}
            className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 font-bold"
          >
            Reiniciar Valores Ejemplo
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-all shadow-sm active:scale-95"
          >
            Cerrar Calculadora
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // Pestaña activa: 'pos' (Venta) o 'inventory' (Almacén)
  const [activeTab, setActiveTab] = useState('pos');

  // Estado de Productos y Tasa (con rehidratación instantánea de caché local)
  const [products, setProducts] = useState(() => {
    try {
      const cached = localStorage.getItem('kiosco_products_cache');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [exchangeRate, setExchangeRate] = useState(() => {
    try {
      const cached = localStorage.getItem('kiosco_rate_cache');
      return cached ? parseFloat(cached) || 1000 : 1000;
    } catch {
      return 1000;
    }
  });
  const [loading, setLoading] = useState(() => {
    try {
      const cached = localStorage.getItem('kiosco_products_cache');
      const list = cached ? JSON.parse(cached) : [];
      return !(list && list.length > 0);
    } catch {
      return true;
    }
  });
  const [error, setError] = useState('');

  // Filtros y Búsqueda
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  // Densidad / Tamaño de la cuadrícula de productos en Venta ('compact' | 'normal')
  const [gridDensity, setGridDensity] = useState(() => {
    try {
      return localStorage.getItem('kiosco_grid_density') || 'compact';
    } catch {
      return 'compact';
    }
  });

  const toggleGridDensity = () => {
    setGridDensity(prev => {
      const next = prev === 'compact' ? 'normal' : 'compact';
      try {
        localStorage.setItem('kiosco_grid_density', next);
      } catch (e) {}
      return next;
    });
  };

  // Carrito / Cantidades seleccionadas { [productId]: quantity } con persistencia en localStorage
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('kiosco_active_cart');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Persistir carrito activo para que no se pierda al recargar la página o cerrar navegador
  useEffect(() => {
    try {
      if (Object.keys(cart).length === 0) {
        localStorage.removeItem('kiosco_active_cart');
      } else {
        localStorage.setItem('kiosco_active_cart', JSON.stringify(cart));
      }
    } catch (e) {
      console.warn('Error al respaldar carrito localmente:', e);
    }
  }, [cart]);

  // Modales
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCartDropdown, setShowCartDropdown] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastSaleData, setLastSaleData] = useState(null);

  // Modal Agregar / Editar Producto
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Varios',
    price_usd: '',
    stock: '20',
    image_url: ''
  });
  const [savingProduct, setSavingProduct] = useState(false);

  // Estados de Sincronización con GitHub y Almacenamiento de Fotos
  const [syncingGithub, setSyncingGithub] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [recentImages, setRecentImages] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Estados de Gestión de Categorías
  const [categoriesList, setCategoriesList] = useState([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);

  // Estados de Protección / PIN de Administración (2200)
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(() => sessionStorage.getItem('kiosco_admin_unlocked') === 'true');
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [pendingAdminAction, setPendingAdminAction] = useState(null);
  const pendingAdminCallbackRef = useRef(null);

  // Estados de Pago
  const [paymentMethods, setPaymentMethods] = useState({
    divisas: { selected: false, amountUsd: '', amountBs: '' },
    pagoMovil: { selected: false, amountUsd: '', amountBs: '' },
    puntoVenta: { selected: false, amountUsd: '', amountBs: '' },
    efectivoBs: { selected: false, amountUsd: '', amountBs: '' }
  });
  const [cashReceivedUsd, setCashReceivedUsd] = useState('');

  // Estados de Reporte
  const [reportShift, setReportShift] = useState('live'); // 'day', 'night', 'live'
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [telegramStatus, setTelegramStatus] = useState('');

  // Helper para obtener fecha local en formato YYYY-MM-DD sin desfase horario UTC
  const getTodayLocalDate = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Estados de Contabilidad en Tiempo Real y Filtros Extendidos
  const [accountingPeriod, setAccountingPeriod] = useState('today'); // 'today', 'yesterday', 'week', 'month', 'day', 'night', 'live', 'custom', 'all'
  const [accountingCustomDate, setAccountingCustomDate] = useState(getTodayLocalDate);
  const [isSubmittingSale, setIsSubmittingSale] = useState(false);
  const [currentCheckoutToken, setCurrentCheckoutToken] = useState('');
  const [accountingData, setAccountingData] = useState(null);
  const [accountingLoading, setAccountingLoading] = useState(false);
  const [accountingSearch, setAccountingSearch] = useState('');
  const [accountingCategory, setAccountingCategory] = useState('Todos');
  const [accountingViewMode, setAccountingViewMode] = useState('timeline'); // 'timeline' (por hora) o 'products' (por producto)

  // Estados de Edición y Corrección de Ventas (Protegido con PIN 2200)
  const [showEditSaleModal, setShowEditSaleModal] = useState(false);
  const [saleToEdit, setSaleToEdit] = useState(null);
  const [editSaleItems, setEditSaleItems] = useState([]);
  const [editSaleVueltoUsd, setEditSaleVueltoUsd] = useState(0);
  const [editSaleVueltoBs, setEditSaleVueltoBs] = useState(0);
  const [savingSaleEdit, setSavingSaleEdit] = useState(false);
  const [deletingSale, setDeletingSale] = useState(false);
  const [cleaningDuplicates, setCleaningDuplicates] = useState(false);

  // Estados de Cierre de Caja Oficial
  const [showClosingModal, setShowClosingModal] = useState(false);
  const [closingPreview, setClosingPreview] = useState(null);
  const [closingLoading, setClosingLoading] = useState(false);
  const [closingSubmitting, setClosingSubmitting] = useState(false);
  const [closingCashDrawerUsd, setClosingCashDrawerUsd] = useState('');
  const [closingCashierName, setClosingCashierName] = useState('Cajero Principal');
  const [closingNotes, setClosingNotes] = useState('');
  const [closingsHistory, setClosingsHistory] = useState([]);
  const [showClosingsHistory, setShowClosingsHistory] = useState(false);

  // Estados de Conectividad y Modo Offline
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [offlineSalesQueue, setOfflineSalesQueue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kiosco_offline_sales') || '[]');
    } catch {
      return [];
    }
  });
  const [syncingOffline, setSyncingOffline] = useState(false);

  // Estados de Navegación, Header Inteligente y Scroll
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showHeader, setShowHeader] = useState(true);

  // Estados de Ordenamiento y Destacado en Almacén
  const [warehouseSortOrder, setWarehouseSortOrder] = useState('recent'); // 'recent' | 'alpha'
  const [highlightedProductId, setHighlightedProductId] = useState(null);

  // Estados para Servicios: Recargas y Avances
  const [serviceSale, setServiceSale] = useState(null);
  const [recargaForm, setRecargaForm] = useState({
    operator: 'Movistar',
    amountBs: ''
  });
  const [avanceForm, setAvanceForm] = useState({
    amountBs: ''
  });

  // Estados para Tasa Oficial BCV en vivo y Calculadora Rápida en Almacén
  const [bcvRate, setBcvRate] = useState(930.00); // Tasa Dólar BCV
  const [bcvDolar, setBcvDolar] = useState(930.00);
  const [bcvEuro, setBcvEuro] = useState(1012.51);
  const [bcvSource, setBcvSource] = useState('Web Oficial BCV');
  const [bcvLoading, setBcvLoading] = useState(false);
  const [bcvLastUpdated, setBcvLastUpdated] = useState(null);
  const [showQuickCalculator, setShowQuickCalculator] = useState(false);
  const [quickCalc, setQuickCalc] = useState({
    baseCurrency: 'usd', // 'usd' | 'eur' | 'bs'
    packCost: '10',
    currency: 'usd', // 'usd' | 'eur' | 'bs'
    unitsPerPack: '10',
    salePriceUnit: '2.20',
    saleCurrency: 'usd', // 'usd' | 'eur' | 'bs'
    converterAmount: '10',
    converterCurrency: 'usd' // 'usd' | 'eur' | 'bs'
  });

  // Estados para Registro de Vuelto Entregado
  const [vueltoEntregadoUsd, setVueltoEntregadoUsd] = useState('');
  const [vueltoEntregadoBs, setVueltoEntregadoBs] = useState('');

  // Estados para Entradas de Mercancía / Proveedores (Almacén)
  const [inventorySubTab, setInventorySubTab] = useState('catalog'); // 'catalog' | 'batches'
  const [batches, setBatches] = useState([]);
  const [batchesSummary, setBatchesSummary] = useState(null);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchForm, setBatchForm] = useState({
    provider_name: '',
    invoice_number: '',
    notes: '',
    items: [
      { product_id: '', product_name: '', pack_qty: '1', units_per_pack: '10', quantity: '10', cost_per_pack_usd: '10', cost_usd: '1', sale_price_usd: '2.20' }
    ]
  });
  const [savingBatch, setSavingBatch] = useState(false);

  // Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4500);
  };

  // Consultar Tasa Oficial BCV con múltiples respaldos y fallback en línea (Dólar y Euro simultáneos)
  const fetchBcvRate = async (force = false) => {
    setBcvLoading(true);
    try {
      // 1. Intento por backend propio (con scraping directo a bcv.org.ve y multi-fallback)
      const url = force ? '/api/bcv-rate?force=true' : '/api/bcv-rate';
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          const d = parseFloat(data.dolar || data.rate) || 930.00;
          const e = parseFloat(data.euro) || 1012.51;
          setBcvDolar(d);
          setBcvRate(d);
          setBcvEuro(e);
          setBcvSource(data.source || 'Web Oficial BCV');
          setBcvLastUpdated(data.last_updated || new Date().toISOString());
          return;
        }
      }
      throw new Error('Fallback a APIs directas');
    } catch (err) {
      // 2. Fallbacks cliente directos con timeouts estrictos
      let gotDolar = 0;
      let gotEuro = 0;
      try {
        const directRes1 = await fetch('https://ve.dolarapi.com/v1/dolares/oficial', { cache: 'no-store', signal: AbortSignal.timeout(4000) });
        if (directRes1.ok) {
          const directData1 = await directRes1.json();
          gotDolar = parseFloat(directData1.promedio) || 0;
        }
        const directResEur = await fetch('https://ve.dolarapi.com/v1/euros/oficial', { cache: 'no-store', signal: AbortSignal.timeout(4000) });
        if (directResEur.ok) {
          const directDataEur = await directResEur.json();
          gotEuro = parseFloat(directDataEur.promedio) || 0;
        }
        if (gotDolar > 0) {
          setBcvDolar(gotDolar);
          setBcvRate(gotDolar);
          if (gotEuro > 0) setBcvEuro(gotEuro);
          setBcvSource('DolarApi Oficial');
          setBcvLastUpdated(new Date().toISOString());
          return;
        }
      } catch (e1) {
        console.warn('Fallback 1 directo falló:', e1.message);
      }

      // 3. Fallback cliente 2: open.er-api.com
      try {
        const directRes2 = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store', signal: AbortSignal.timeout(4000) });
        if (directRes2.ok) {
          const directData2 = await directRes2.json();
          const rateVal = parseFloat(directData2?.rates?.VES);
          if (rateVal > 0) {
            setBcvDolar(rateVal);
            setBcvRate(rateVal);
            setBcvSource('ExchangeRate Open API');
            setBcvLastUpdated(directData2.time_last_update_utc || new Date().toISOString());
            return;
          }
        }
      } catch (e2) {
        console.warn('Fallback 2 directo falló:', e2.message);
      }
    } finally {
      setBcvLoading(false);
    }
  };

  // Cargar historial de entradas de mercancía / proveedores
  const loadInventoryBatches = async () => {
    setLoadingBatches(true);
    try {
      const res = await fetch('/api/inventory-batches');
      const data = await res.json();
      if (data.success) {
        setBatches(data.batches || []);
        setBatchesSummary(data.summary || null);
      }
    } catch (err) {
      console.error('Error al cargar historial de entradas:', err);
    } finally {
      setLoadingBatches(false);
    }
  };

  // Abrir modal de cobro para servicios (Recargas / Avances)
  const handleOpenServicePayment = (serviceData) => {
    setServiceSale(serviceData);
    setPaymentMethods({
      divisas: { selected: false, amountUsd: '', amountBs: '' },
      pagoMovil: { selected: false, amountUsd: '', amountBs: '' },
      puntoVenta: { selected: false, amountUsd: '', amountBs: '' },
      efectivoBs: { selected: false, amountUsd: '', amountBs: '' }
    });
    setCashReceivedUsd('');
    setVueltoEntregadoUsd('');
    setVueltoEntregadoBs('');
    setCurrentCheckoutToken('V-SRV-' + Date.now().toString().slice(-6) + '-' + Math.floor(Math.random() * 1000));
    setShowPaymentModal(true);
  };

  // Guardar entrada de mercancía por lote
  const handleSaveBatch = async (e) => {
    e?.preventDefault();
    const validItems = batchForm.items.filter(it => it.product_name.trim() && parseInt(it.quantity, 10) > 0);
    if (validItems.length === 0) {
      alert('Debes ingresar al menos un producto válido con cantidad mayor a 0');
      return;
    }

    setSavingBatch(true);
    try {
      const res = await fetch('/api/inventory-batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider_name: batchForm.provider_name.trim() || 'Proveedor General',
          invoice_number: batchForm.invoice_number.trim(),
          notes: batchForm.notes.trim(),
          items: validItems.map(it => {
            const packQty = Math.max(1, parseInt(it.pack_qty, 10) || 1);
            const unitsPerPack = Math.max(1, parseInt(it.units_per_pack, 10) || 1);
            const totalUnits = parseInt(it.quantity, 10) || (packQty * unitsPerPack);
            const costPerPack = parseFloat(it.cost_per_pack_usd) || 0;
            const unitCost = parseFloat(it.cost_usd) || (unitsPerPack > 0 ? costPerPack / unitsPerPack : 0);
            return {
              product_id: it.product_id ? parseInt(it.product_id, 10) : null,
              product_name: it.product_name.trim(),
              pack_qty: packQty,
              units_per_pack: unitsPerPack,
              quantity: totalUnits,
              cost_per_pack_usd: costPerPack,
              cost_usd: parseFloat(unitCost.toFixed(4)),
              sale_price_usd: parseFloat(it.sale_price_usd) || 0
            };
          })
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('📦 ¡Entrada de mercancía registrada exitosamente!');
        setShowBatchModal(false);
        setBatchForm({
          provider_name: '',
          invoice_number: '',
          notes: '',
          items: [{ product_id: '', product_name: '', pack_qty: '1', units_per_pack: '10', quantity: '10', cost_per_pack_usd: '10', cost_usd: '1', sale_price_usd: '2.20' }]
        });
        loadProducts();
        loadInventoryBatches();
      } else {
        alert('Error al registrar entrada: ' + (data.error || 'Ocurrió un error'));
      }
    } catch (err) {
      alert('Fallo de conexión al registrar entrada: ' + err.message);
    } finally {
      setSavingBatch(false);
    }
  };

  // Cargar productos y tasa inicial con soporte de caché offline
  const loadProducts = async () => {
    try {
      if (products.length === 0) setLoading(true);
      const res = await fetch('/api/products', { signal: AbortSignal.timeout(8000) });
      const data = await res.json();
      if (data.success) {
        setProducts(data.products || []);
        if (data.rate) {
          setExchangeRate(data.rate);
          try { localStorage.setItem('kiosco_rate_cache', data.rate.toString()); } catch (e) {}
        }
        try {
          localStorage.setItem('kiosco_products_cache', JSON.stringify(data.products || []));
        } catch (e) {}
        setError('');
      } else {
        throw new Error(data.error || 'Error al cargar productos');
      }
    } catch (err) {
      // Intentar cargar productos desde caché local offline
      try {
        const cached = localStorage.getItem('kiosco_products_cache');
        if (cached) {
          const prods = JSON.parse(cached);
          if (prods && prods.length > 0) {
            setProducts(prods);
            showToast('📦 Catálogo cargado desde memoria local (Modo Offline)');
            setError('');
            return;
          }
        }
      } catch (e) {}
      if (products.length === 0) {
        setError('No se pudo conectar al servidor. Verifica tu conexión.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Sincronizar ventas guardadas localmente hacia PostgreSQL
  const syncOfflineSales = async () => {
    if (syncingOffline) return;
    let queue = [];
    try {
      queue = JSON.parse(localStorage.getItem('kiosco_offline_sales') || '[]');
    } catch {
      queue = [];
    }
    if (!queue.length) return;

    try {
      setSyncingOffline(true);
      showToast(`🔄 Sincronizando ${queue.length} venta(s) guardadas localmente...`);
      const remainingQueue = [];

      for (const sale of queue) {
        try {
          const res = await fetch('/api/sales', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              items: sale.items,
              payments: sale.payments,
              sale_number: sale.saleNumber,
              offline_created_at: sale.offline_created_at || sale.createdAt,
              is_offline_sync: true
            })
          });
          const data = await res.json();
          if (!data.success) {
            remainingQueue.push(sale);
          }
        } catch (e) {
          remainingQueue.push(sale);
        }
      }

      setOfflineSalesQueue(remainingQueue);
      localStorage.setItem('kiosco_offline_sales', JSON.stringify(remainingQueue));

      if (remainingQueue.length === 0) {
        showToast('✅ Todas las ventas offline fueron sincronizadas con el servidor');
        loadProducts();
      } else {
        showToast(`⚠️ Quedan ${remainingQueue.length} ventas pendientes por sincronizar`);
      }
    } catch (err) {
      console.warn('Error sincronizando ventas offline:', err);
    } finally {
      setSyncingOffline(false);
    }
  };

  // Detectar cambios de conexión a internet
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('📶 Conexión restaurada (En Línea)');
      syncOfflineSales();
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('⚠️ Sin conexión a internet. Activado Modo Offline de respaldo.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Cargar las imágenes más recientes guardadas en el repositorio
  const loadRecentImages = async () => {
    try {
      const res = await fetch('/api/uploads/recent', { signal: AbortSignal.timeout(6000) });
      const data = await res.json();
      if (data.success && Array.isArray(data.images)) {
        setRecentImages(data.images);
      }
    } catch (err) {
      console.warn('No se pudieron obtener imágenes recientes:', err);
    }
  };

  // Cargar categorías desde la base de datos
  const loadCategories = async () => {
    try {
      const res = await fetch('/api/categories', { signal: AbortSignal.timeout(6000) });
      const data = await res.json();
      if (data.success && Array.isArray(data.categories)) {
        setCategoriesList(data.categories);
      }
    } catch (err) {
      console.warn('Error al cargar categorías:', err);
    }
  };

  // Cargar reporte de contabilidad en tiempo real con filtros extendidos
  const loadAccountingReport = async (period = accountingPeriod, customDate = accountingCustomDate) => {
    try {
      setAccountingLoading(true);
      const url = period === 'custom'
        ? `/api/reports/accounting?period=custom&date=${encodeURIComponent(customDate)}`
        : `/api/reports/accounting?period=${period}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setAccountingData(data);
      }
    } catch (err) {
      console.warn('Error al cargar datos contables:', err);
    } finally {
      setAccountingLoading(false);
    }
  };

  // Cargar vista previa del cierre de caja del día
  const handleOpenClosingModal = async () => {
    try {
      setClosingLoading(true);
      setShowClosingModal(true);
      setClosingCashDrawerUsd('');
      setClosingNotes('');
      const res = await fetch('/api/reports/daily-closing/preview');
      const data = await res.json();
      if (data.success) {
        setClosingPreview(data);
      } else {
        showToast('⚠️ No se pudo obtener la vista previa del cierre.');
      }
    } catch (err) {
      console.error('Error al cargar vista previa del cierre:', err);
      showToast('⚠️ Error al conectar con el servidor.');
    } finally {
      setClosingLoading(false);
    }
  };

  // Confirmar y registrar Cierre Oficial de Caja
  const handleConfirmDailyClosing = async () => {
    try {
      setClosingSubmitting(true);
      const payload = {
        cashier_name: closingCashierName || 'Cajero Principal',
        cash_drawer_usd: closingCashDrawerUsd !== '' ? parseFloat(closingCashDrawerUsd) : null,
        notes: closingNotes || ''
      };
      const res = await fetch('/api/reports/daily-closing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setShowClosingModal(false);
        showToast('✅ ¡Cierre de caja completado y reporte oficial enviado a Telegram!');
        loadAccountingReport(accountingPeriod, accountingCustomDate);
        loadClosingsHistory();
      } else {
        showToast(`❌ Error al ejecutar cierre: ${data.error || 'Desconocido'}`);
      }
    } catch (err) {
      console.error('Error al registrar cierre de caja:', err);
      showToast('❌ Error de conexión al registrar cierre.');
    } finally {
      setClosingSubmitting(false);
    }
  };

  // Cargar historial de cierres diarios guardados
  const loadClosingsHistory = async () => {
    try {
      const res = await fetch('/api/reports/daily-closing/history');
      const data = await res.json();
      if (data.success) {
        setClosingsHistory(data.history || []);
      }
    } catch (err) {
      console.warn('Error al cargar historial de cierres:', err);
    }
  };

  useEffect(() => {
    loadProducts();
    loadRecentImages();
    loadCategories();
    fetchBcvRate();
  }, []);

  useEffect(() => {
    if (activeTab === 'accounting') {
      loadAccountingReport(accountingPeriod, accountingCustomDate);
      loadClosingsHistory();
    }
  }, [activeTab, accountingPeriod]);

  // Asegurar barra visible al cambiar de pestaña
  useEffect(() => {
    setShowHeader(true);
  }, [activeTab]);

  // Control de scroll para botón flotante "Subir" y barra superior inteligente (auto-hide en scroll down, show en scroll up)
  useEffect(() => {
    let lastScrollY = Math.max(0, window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0);
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = Math.max(
            0,
            window.scrollY ||
            window.pageYOffset ||
            document.documentElement.scrollTop ||
            document.body.scrollTop ||
            0
          );

          // Mostrar botón flotante de subir si el scroll supera los 250px
          setShowScrollTop(currentScrollY > 250);

          // Barra superior inteligente: siempre visible cerca del tope superior (primeros 50px)
          if (currentScrollY <= 50) {
            setShowHeader(true);
            lastScrollY = currentScrollY;
            ticking = false;
            return;
          }

          const diff = currentScrollY - lastScrollY;

          // Umbral para evitar parpadeos por micro-movimientos o inercia táctil
          if (diff > 8 && currentScrollY > 80) {
            // Scroll hacia abajo: ocultar menú superior
            setShowHeader(false);
            lastScrollY = currentScrollY;
          } else if (diff < -3) {
            // Scroll hacia arriba: reaparecer y desplegarse inmediatamente
            setShowHeader(true);
            lastScrollY = currentScrollY;
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    setShowHeader(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ventas cronológicas filtradas en contabilidad (por ticket, producto o método de pago)
  const filteredAccountingSales = useMemo(() => {
    if (!accountingData?.recentSales) return [];
    if (!accountingSearch.trim()) return accountingData.recentSales;
    const q = accountingSearch.toLowerCase();
    return accountingData.recentSales.filter(s => {
      const matchTicket = s.sale_number?.toLowerCase().includes(q);
      const matchItems = s.items?.some(it => it.product_name?.toLowerCase().includes(q));
      const matchPayments = s.payments?.some(p => (p.method || '').toLowerCase().includes(q));
      return matchTicket || matchItems || matchPayments;
    });
  }, [accountingData, accountingSearch]);

  // Productos vendidos filtrados en contabilidad (resumen acumulado)
  const filteredAccountingProducts = useMemo(() => {
    if (!accountingData?.productsSold) return [];
    return accountingData.productsSold.filter(p => {
      const matchesSearch = p.productName.toLowerCase().includes(accountingSearch.toLowerCase()) ||
                            p.category.toLowerCase().includes(accountingSearch.toLowerCase());
      const matchesCategory = accountingCategory === 'Todos' || p.category === accountingCategory;
      return matchesSearch && matchesCategory;
    });
  }, [accountingData, accountingSearch, accountingCategory]);

  // Categorías dinámicas unificadas para filtros
  const categories = useMemo(() => {
    const fromList = categoriesList.map(c => c.name);
    const fromProds = products.map(p => p.category || 'Varios');
    const combined = Array.from(new Set([...fromList, ...fromProds])).filter(Boolean);
    return ['Todos', ...combined];
  }, [categoriesList, products]);

  // Productos filtrados
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  // Productos de Almacén ordenados según selección (Recientes primero o Alfabético A-Z)
  const warehouseProducts = useMemo(() => {
    if (warehouseSortOrder === 'alpha') {
      return [...filteredProducts].sort((a, b) =>
        a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
      );
    }
    // Por defecto 'recent': mantiene el orden del backend (COALESCE(updated_at, created_at) DESC)
    return filteredProducts;
  }, [filteredProducts, warehouseSortOrder]);

  // Estadísticas del Almacén
  const warehouseStats = useMemo(() => {
    const totalCount = products.length;
    let totalUnits = 0;
    let totalValueUsd = 0;
    products.forEach(p => {
      totalUnits += p.stock || 0;
      totalValueUsd += (p.price_usd || 0) * (p.stock || 0);
    });
    return {
      totalCount,
      totalUnits,
      totalValueUsd: parseFloat(totalValueUsd.toFixed(2)),
      totalValueBs: parseFloat((totalValueUsd * exchangeRate).toFixed(2))
    };
  }, [products, exchangeRate]);

  // Cálculos del Carrito
  const { totalUsd, totalBs, totalItemsCount } = useMemo(() => {
    let usd = 0;
    let count = 0;
    Object.entries(cart).forEach(([id, qty]) => {
      if (qty > 0) {
        const prod = products.find(p => p.id === parseInt(id, 10));
        if (prod) {
          usd += prod.price_usd * qty;
          count += qty;
        }
      }
    });
    const bs = usd * exchangeRate;
    return {
      totalUsd: parseFloat(usd.toFixed(2)),
      totalBs: parseFloat(bs.toFixed(2)),
      totalItemsCount: count
    };
  }, [cart, products, exchangeRate]);

  // Manipulación de cantidades en el carrito
  const updateQuantity = (id, delta) => {
    const prod = products.find(p => p.id === id);
    if (delta > 0 && prod && prod.stock !== undefined && prod.stock !== null) {
      const current = cart[id] || 0;
      if (current >= prod.stock) {
        showToast(`⚠️ No hay más unidades disponibles de ${prod.name} (Stock: ${prod.stock})`);
        return;
      }
    }
    setCart(prev => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const setDirectQuantity = (id, val) => {
    const parsed = parseInt(val, 10);
    const prod = products.find(p => p.id === id);
    if (isNaN(parsed) || parsed <= 0) {
      setCart(prev => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    } else {
      if (prod && prod.stock !== undefined && prod.stock !== null && parsed > prod.stock) {
        showToast(`⚠️ Stock máximo disponible de ${prod.name}: ${prod.stock}`);
        setCart(prev => ({ ...prev, [id]: prod.stock }));
      } else {
        setCart(prev => ({ ...prev, [id]: parsed }));
      }
    }
  };

  const clearCart = () => {
    if (totalItemsCount > 0) {
      if (window.confirm('¿Deseas vaciar todos los productos seleccionados?')) {
        setCart({});
      }
    }
  };

  // Abrir modal de cobro
  // Métodos de pago seleccionados
  const selectedPaymentKeys = useMemo(() => {
    return Object.keys(paymentMethods).filter(k => paymentMethods[k].selected);
  }, [paymentMethods]);

  // Montos activos de la venta en curso (carrito normal o servicio como Recargas/Avances)
  const currentSaleUsd = serviceSale ? serviceSale.amountUsd : totalUsd;
  const currentSaleBs = serviceSale ? serviceSale.amountBs : totalBs;
  const currentSaleItemsCount = serviceSale ? 1 : totalItemsCount;

  // Suma de montos asignados en USD cuando hay múltiples métodos seleccionados
  const totalAssignedUsd = useMemo(() => {
    if (selectedPaymentKeys.length === 0) return 0;
    if (selectedPaymentKeys.length === 1) return currentSaleUsd;
    return selectedPaymentKeys.reduce((acc, k) => {
      const val = parseFloat(paymentMethods[k].amountUsd);
      return acc + (isNaN(val) ? 0 : val);
    }, 0);
  }, [paymentMethods, selectedPaymentKeys, currentSaleUsd]);

  const remainingToAssignUsd = useMemo(() => {
    return parseFloat((currentSaleUsd - totalAssignedUsd).toFixed(2));
  }, [currentSaleUsd, totalAssignedUsd]);

  const handleOpenPayment = () => {
    if (totalItemsCount === 0) return;
    setShowCartDropdown(false);
    setServiceSale(null);
    setPaymentMethods({
      divisas: { selected: false, amountUsd: '', amountBs: '' },
      pagoMovil: { selected: false, amountUsd: '', amountBs: '' },
      puntoVenta: { selected: false, amountUsd: '', amountBs: '' },
      efectivoBs: { selected: false, amountUsd: '', amountBs: '' }
    });
    setCashReceivedUsd('');
    setVueltoEntregadoUsd('');
    setVueltoEntregadoBs('');
    setCurrentCheckoutToken('V-' + Date.now().toString().slice(-6) + '-' + Math.floor(Math.random() * 1000));
    setShowPaymentModal(true);
  };

  // Alternar selección de método de pago
  const togglePaymentMethod = (key) => {
    setPaymentMethods(prev => {
      const currentlySelected = prev[key].selected;
      const willBeSelected = !currentlySelected;
      
      const newMethods = {
        ...prev,
        [key]: {
          ...prev[key],
          selected: willBeSelected,
          amountUsd: '',
          amountBs: ''
        }
      };

      const selectedKeys = Object.keys(newMethods).filter(k => newMethods[k].selected);

      if (selectedKeys.length === 0) {
        setCashReceivedUsd('');
        setVueltoEntregadoUsd('');
        setVueltoEntregadoBs('');
        return newMethods;
      }

      if (selectedKeys.length === 1) {
        const onlyKey = selectedKeys[0];
        newMethods[onlyKey] = {
          ...newMethods[onlyKey],
          amountUsd: currentSaleUsd.toFixed(2),
          amountBs: currentSaleBs.toFixed(2)
        };
        if (onlyKey === 'divisas') {
          setCashReceivedUsd(currentSaleUsd.toString());
        } else {
          setCashReceivedUsd('');
        }
      } else if (willBeSelected) {
        const sumOthers = selectedKeys
          .filter(k => k !== key)
          .reduce((acc, k) => acc + (parseFloat(newMethods[k].amountUsd) || 0), 0);
        const rem = Math.max(0, parseFloat((currentSaleUsd - sumOthers).toFixed(2)));
        if (rem > 0) {
          newMethods[key].amountUsd = rem.toFixed(2);
          newMethods[key].amountBs = (rem * exchangeRate).toFixed(2);
        }
      }

      return newMethods;
    });
  };

  // Cambiar monto en USD para un método de pago
  const handlePaymentAmountChangeUsd = (key, val) => {
    const num = parseFloat(val);
    setPaymentMethods(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        amountUsd: val,
        amountBs: isNaN(num) ? '' : (num * exchangeRate).toFixed(2)
      }
    }));
  };

  // Cambiar monto en Bs para un método de pago
  const handlePaymentAmountChangeBs = (key, val) => {
    const num = parseFloat(val);
    setPaymentMethods(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        amountBs: val,
        amountUsd: isNaN(num) ? '' : (num / exchangeRate).toFixed(2)
      }
    }));
  };

  // Asignar el restante exacto a un método específico
  const handleAssignRemaining = (targetKey) => {
    const sumOthers = selectedPaymentKeys
      .filter(k => k !== targetKey)
      .reduce((acc, k) => acc + (parseFloat(paymentMethods[k].amountUsd) || 0), 0);
    const rem = Math.max(0, parseFloat((currentSaleUsd - sumOthers).toFixed(2)));
    setPaymentMethods(prev => ({
      ...prev,
      [targetKey]: {
        ...prev[targetKey],
        amountUsd: rem.toFixed(2),
        amountBs: (rem * exchangeRate).toFixed(2)
      }
    }));
  };

  // Vuelto / Cambio calculado
  const vueltoCalculado = useMemo(() => {
    if (!paymentMethods.divisas.selected) return { usd: 0, bs: 0 };
    const received = parseFloat(cashReceivedUsd) || 0;
    const assignedDivisas = selectedPaymentKeys.length > 1
      ? (parseFloat(paymentMethods.divisas.amountUsd) || 0)
      : currentSaleUsd;
    const diff = received - assignedDivisas;
    if (diff > 0 && assignedDivisas > 0) {
      return {
        usd: parseFloat(diff.toFixed(2)),
        bs: parseFloat((diff * exchangeRate).toFixed(2))
      };
    }
    return { usd: 0, bs: 0 };
  }, [cashReceivedUsd, currentSaleUsd, exchangeRate, paymentMethods, selectedPaymentKeys]);

  // Concretar Venta
  const handleConfirmSale = async () => {
    if (isSubmittingSale) return;
    setIsSubmittingSale(true);
    try {
      const items = serviceSale ? [
        {
          is_service: true,
          service_type: serviceSale.service_type,
          name: serviceSale.title,
          product_name: serviceSale.title,
          recipient: serviceSale.recipient,
          requested_amount: serviceSale.requestedAmountBs,
          total_charged_bs: serviceSale.totalChargedBs,
          total_charged_usd: serviceSale.totalChargedUsd,
          commission_pct: 20,
          quantity: 1,
          price_usd: serviceSale.amountUsd,
          price_bs: serviceSale.amountBs
        }
      ] : Object.entries(cart)
        .filter(([_, qty]) => qty > 0)
        .map(([id, qty]) => ({ id: parseInt(id, 10), quantity: qty }));

      if (items.length === 0) {
        alert('No hay productos o servicios en la venta actual');
        return;
      }

      if (selectedPaymentKeys.length === 0) {
        alert('Debes seleccionar al menos una forma de pago');
        return;
      }

      const methodNames = {
        divisas: 'Divisas ($)',
        pagoMovil: 'Pago Móvil',
        puntoVenta: 'Punto de Venta',
        efectivoBs: 'Efectivo (Bs)'
      };

      const payments = [];

      if (selectedPaymentKeys.length === 1) {
        const key = selectedPaymentKeys[0];
        payments.push({
          method: methodNames[key],
          amount_usd: currentSaleUsd,
          amount_bs: currentSaleBs
        });
      } else {
        if (Math.abs(remainingToAssignUsd) > 0.01) {
          if (remainingToAssignUsd > 0) {
            alert(`⚠️ Falta asignar $${remainingToAssignUsd.toFixed(2)} (${(remainingToAssignUsd * exchangeRate).toLocaleString('es-VE')} Bs) para cubrir el total.`);
          } else {
            alert(`⚠️ La suma de los métodos supera el total por $${Math.abs(remainingToAssignUsd).toFixed(2)}. Por favor ajusta los montos.`);
          }
          return;
        }

        for (const key of selectedPaymentKeys) {
          const usd = parseFloat(paymentMethods[key].amountUsd) || 0;
          const bs = parseFloat(paymentMethods[key].amountBs) || (usd * exchangeRate);
          if (usd > 0) {
            payments.push({
              method: methodNames[key],
              amount_usd: parseFloat(usd.toFixed(2)),
              amount_bs: parseFloat(bs.toFixed(2))
            });
          }
        }
      }

      if (payments.length === 0) {
        alert('Debes asignar un monto válido mayor a cero a las formas de pago');
        return;
      }

      const finalVueltoUsd = parseFloat(vueltoEntregadoUsd) || (vueltoCalculado.usd > 0 ? vueltoCalculado.usd : 0);
      const finalVueltoBs = parseFloat(vueltoEntregadoBs) || (vueltoCalculado.bs > 0 ? vueltoCalculado.bs : 0);

      let res;
      let data;
      let isOfflineSale = false;

      try {
        res = await fetch('/api/sales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sale_number: currentCheckoutToken || undefined,
            items,
            payments,
            vuelto_usd: finalVueltoUsd,
            vuelto_bs: finalVueltoBs
          })
        });
        if (res.ok) {
          data = await res.json();
        } else {
          isOfflineSale = true;
        }
      } catch (networkErr) {
        console.warn('Fallo de red al registrar venta, guardando localmente (offline):', networkErr);
        isOfflineSale = true;
      }

      if (!isOfflineSale && data && data.success) {
        setLastSaleData({
          ...data.sale,
          itemsCount: currentSaleItemsCount,
          vuelto: { usd: finalVueltoUsd, bs: finalVueltoBs },
          vuelto_usd: finalVueltoUsd,
          vuelto_bs: finalVueltoBs,
          payments: payments,
          serviceTitle: serviceSale ? serviceSale.title : null,
          serviceType: serviceSale ? serviceSale.service_type : null,
          serviceChargedBs: serviceSale ? serviceSale.totalChargedBs : null,
          serviceChargedUsd: serviceSale ? serviceSale.totalChargedUsd : null
        });
        setShowPaymentModal(false);
        setShowSuccessModal(true);
        setCart({});
        setVueltoEntregadoUsd('');
        setVueltoEntregadoBs('');
        if (serviceSale) {
          setServiceSale(null);
          if (serviceSale.service_type === 'recarga') {
            setRecargaForm(prev => ({ ...prev, amountBs: '' }));
          } else if (serviceSale.service_type === 'avance') {
            setAvanceForm({ amountBs: '' });
          }
        }
        loadProducts();
        loadAccountingReport(accountingPeriod);

        if (data.lowStockAlerts && data.lowStockAlerts.length > 0) {
          const names = data.lowStockAlerts.map(a => `${a.name} (${a.stock} disp.)`).join(', ');
          showToast(`⚠️ Alerta Telegram: Stock bajo en ${names}`);
        }
      } else if (isOfflineSale || !res || !res.ok) {
        const offlineSaleId = 'OFF-' + Date.now();
        const offlineCreatedAt = new Date().toISOString();
        const offlineSaleRecord = {
          id: offlineSaleId,
          items,
          payments,
          total_usd: currentSaleUsd,
          total_bs: currentSaleBs,
          created_at: offlineCreatedAt,
          itemsCount: currentSaleItemsCount,
          vuelto: { usd: finalVueltoUsd, bs: finalVueltoBs },
          vuelto_usd: finalVueltoUsd,
          vuelto_bs: finalVueltoBs,
          isOffline: true,
          serviceTitle: serviceSale ? serviceSale.title : null,
          serviceType: serviceSale ? serviceSale.service_type : null,
          serviceChargedBs: serviceSale ? serviceSale.totalChargedBs : null,
          serviceChargedUsd: serviceSale ? serviceSale.totalChargedUsd : null
        };
        const updatedQueue = [...offlineSalesQueue, offlineSaleRecord];
        setOfflineSalesQueue(updatedQueue);
        localStorage.setItem('kiosco_offline_sales', JSON.stringify(updatedQueue));

        if (!serviceSale) {
          setProducts(prev => prev.map(p => {
            const bought = items.find(it => it.id === p.id);
            if (bought) {
              return { ...p, stock: Math.max(0, (p.stock || 0) - bought.quantity) };
            }
            return p;
          }));
        }

        setLastSaleData({
          id: offlineSaleId,
          total_usd: currentSaleUsd,
          total_bs: currentSaleBs,
          created_at: offlineCreatedAt,
          itemsCount: currentSaleItemsCount,
          vuelto: { usd: finalVueltoUsd, bs: finalVueltoBs },
          payments: payments,
          isOffline: true,
          serviceTitle: serviceSale ? serviceSale.title : null,
          serviceType: serviceSale ? serviceSale.service_type : null,
          serviceChargedBs: serviceSale ? serviceSale.totalChargedBs : null,
          serviceChargedUsd: serviceSale ? serviceSale.totalChargedUsd : null
        });
        setShowPaymentModal(false);
        setShowSuccessModal(true);
        setCart({});
        setVueltoEntregadoUsd('');
        setVueltoEntregadoBs('');
        if (serviceSale) {
          setServiceSale(null);
          if (serviceSale.service_type === 'recarga') {
            setRecargaForm(prev => ({ ...prev, amountBs: '' }));
          } else if (serviceSale.service_type === 'avance') {
            setAvanceForm({ amountBs: '' });
          }
        }
        showToast('📱 Venta guardada en Modo Offline. Se sincronizará automáticamente cuando vuelva internet.');
      } else {
        alert('Error al registrar la venta: ' + (data?.error || 'Respuesta inválida del servidor'));
      }
    } catch (error) {
      console.error('Error al procesar la venta:', error);
      alert('Ocurrió un error inesperado al procesar la venta.');
    } finally {
      setIsSubmittingSale(false);
    }
  };
  // Cargar Reporte
  const fetchReport = async (shift) => {
    try {
      setReportLoading(true);
      setTelegramStatus('');
      const res = await fetch(`/api/reports/summary?shift=${shift}`);
      const data = await res.json();
      if (data.success) {
        setReportData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReportLoading(false);
    }
  };

  const handleOpenReport = () => {
    setReportShift('live');
    fetchReport('live');
    setShowReportModal(true);
  };

  const handleSendTelegramReport = async () => {
    try {
      setTelegramStatus('Enviando a Telegram...');
      const res = await fetch('/api/reports/request-telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shift: reportShift })
      });
      const data = await res.json();
      if (data.success) {
        setTelegramStatus(
          data.telegramSent
            ? '✅ ¡Reporte enviado exitosamente a Telegram (ambos Chat IDs)!'
            : '✅ Reporte procesado en sistema.'
        );
      }
    } catch (err) {
      setTelegramStatus('⚠️ Error al enviar reporte');
    }
  };

  // Control de Acceso y Clave de Administrador (2200)
  const handleRequestAdminAccess = (targetAction = 'inventory') => {
    if (isAdminUnlocked) {
      if (targetAction === 'inventory') setActiveTab('inventory');
      else if (targetAction === 'add_product') handleOpenAddProduct();
      else if (targetAction === 'category') setShowCategoryModal(true);
      else if (typeof targetAction === 'function') targetAction();
      return;
    }
    setPinInput('');
    setPinError('');
    setPendingAdminAction(() => targetAction);
    setShowPinModal(true);
  };

  const handleVerifyPin = async (e) => {
    if (e) e.preventDefault();
    const pin = pinInput.trim();
    if (!pin) {
      setPinError('Ingrese la clave de 4 dígitos');
      return;
    }

    try {
      setPinLoading(true);
      setPinError('');
      const res = await fetch('/api/settings/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin })
      });
      const data = await res.json();
      if (data.success && data.authorized) {
        setIsAdminUnlocked(true);
        sessionStorage.setItem('kiosco_admin_unlocked', 'true');
        setShowPinModal(false);
        setPinInput('');

        const cb = pendingAdminCallbackRef.current;
        pendingAdminCallbackRef.current = null;

        if (typeof cb === 'function') {
          cb();
        } else if (pendingAdminAction === 'inventory') {
          setActiveTab('inventory');
        } else if (pendingAdminAction === 'add_product') {
          handleOpenAddProduct();
        } else if (pendingAdminAction === 'category') {
          setShowCategoryModal(true);
        } else if (typeof pendingAdminAction === 'function') {
          pendingAdminAction();
        }
        setPendingAdminAction(null);
      } else {
        setPinError(data.error || 'Clave incorrecta');
      }
    } catch (err) {
      if (pin === '2200') {
        setIsAdminUnlocked(true);
        sessionStorage.setItem('kiosco_admin_unlocked', 'true');
        setShowPinModal(false);
        setPinInput('');

        const cb = pendingAdminCallbackRef.current;
        pendingAdminCallbackRef.current = null;

        if (typeof cb === 'function') {
          cb();
        } else if (pendingAdminAction === 'inventory') {
          setActiveTab('inventory');
        } else if (pendingAdminAction === 'add_product') {
          handleOpenAddProduct();
        } else if (pendingAdminAction === 'category') {
          setShowCategoryModal(true);
        } else if (typeof pendingAdminAction === 'function') {
          pendingAdminAction();
        }
        setPendingAdminAction(null);
      } else {
        setPinError('Clave incorrecta');
      }
    } finally {
      setPinLoading(false);
    }
  };

  const requestAdminPin = (callback) => {
    setPinInput('');
    setPinError('');
    pendingAdminCallbackRef.current = callback;
    setPendingAdminAction('custom_callback');
    setShowPinModal(true);
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    sessionStorage.removeItem('kiosco_admin_unlocked');
    setActiveTab('pos');
  };

  // Abrir modal de edición de venta solicitando PIN 2200 de admin si no está desbloqueado
  const handleStartEditSale = (sale) => {
    const openEditor = () => {
      setSaleToEdit(sale);
      setEditSaleItems(
        (sale.items || []).map(it => ({
          id: it.id,
          product_id: it.product_id,
          product_name: it.product_name,
          quantity: parseInt(it.quantity, 10) || 1,
          unit_price_usd: parseFloat(it.unit_price_usd) || 0,
          subtotal_usd: parseFloat(it.subtotal_usd) || 0,
          image_url: it.image_url || ''
        }))
      );
      setEditSaleVueltoUsd(parseFloat(sale.vuelto_usd) || 0);
      setEditSaleVueltoBs(parseFloat(sale.vuelto_bs) || 0);
      setShowEditSaleModal(true);
    };

    if (isAdminUnlocked) {
      openEditor();
    } else {
      requestAdminPin(openEditor);
    }
  };

  // Botón directo para eliminar una venta con confirmación y PIN 2200 de admin
  const handleStartDeleteSale = (sale) => {
    const doDelete = async () => {
      const confirmMsg = `⚠️ ¿Estás seguro de ELIMINAR la venta #${sale.sale_number || sale.id} de $${parseFloat(sale.total_usd || 0).toFixed(2)}?\n\nEsta acción borrará el registro y devolverá todo el stock de sus productos al inventario.`;
      if (!window.confirm(confirmMsg)) {
        return;
      }
      await handleDeleteSale(sale.id, false);
    };

    if (isAdminUnlocked) {
      doDelete();
    } else {
      requestAdminPin(doDelete);
    }
  };

  // Modificar cantidad de un producto en la venta en edición
  const handleUpdateEditItemQty = (index, delta) => {
    setEditSaleItems(prev => {
      const copy = [...prev];
      const currentQty = copy[index].quantity || 1;
      const newQty = Math.max(1, currentQty + delta);
      const unitPrice = copy[index].unit_price_usd || 0;
      copy[index] = {
        ...copy[index],
        quantity: newQty,
        subtotal_usd: parseFloat((newQty * unitPrice).toFixed(2))
      };
      return copy;
    });
  };

  // Quitar un producto de la venta en edición
  const handleRemoveEditItem = (index) => {
    setEditSaleItems(prev => prev.filter((_, i) => i !== index));
  };

  // Guardar corrección de la venta en el backend con PIN 2200
  const handleSaveSaleEdit = async () => {
    if (!saleToEdit) return;
    if (!editSaleItems.length) {
      alert('La venta debe tener al menos un producto. Si deseas cancelarla completa, utiliza la opción "Anular Venta".');
      return;
    }

    try {
      setSavingSaleEdit(true);
      const res = await fetch(`/api/sales/${saleToEdit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pin: '2200',
          items: editSaleItems,
          vuelto_usd: editSaleVueltoUsd,
          vuelto_bs: editSaleVueltoBs
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('✅ ¡Venta actualizada y stock recalculado correctamente!');
        setShowEditSaleModal(false);
        setSaleToEdit(null);
        loadAccountingReport(accountingPeriod, accountingCustomDate);
        loadProducts();
      } else {
        alert('Error al actualizar venta: ' + (data.error || 'No autorizado'));
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión al guardar la corrección de venta');
    } finally {
      setSavingSaleEdit(false);
    }
  };

  // Anular y eliminar la venta completa devolviendo el stock con PIN 2200
  const handleDeleteSale = async (saleId, requireConfirm = true) => {
    const targetId = saleId || saleToEdit?.id;
    if (!targetId) return;

    if (requireConfirm) {
      if (!window.confirm('⚠️ ¿Estás seguro de ANULAR y ELIMINAR esta venta?\n\nEl registro se borrará y todo el stock de sus productos será devuelto inmediatamente al inventario.')) {
        return;
      }
    }

    try {
      setDeletingSale(true);
      const res = await fetch(`/api/sales/${targetId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: '2200' })
      });
      const data = await res.json();
      if (data.success) {
        showToast('✅ ¡Venta eliminada y unidades devueltas al inventario!');
        setShowEditSaleModal(false);
        setSaleToEdit(null);
        loadAccountingReport(accountingPeriod, accountingCustomDate);
        loadProducts();
      } else {
        alert('Error al anular venta: ' + (data.error || 'No autorizado'));
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión al anular la venta');
    } finally {
      setDeletingSale(false);
    }
  };

  // Limpiar ventas clonadas idénticas por sincronización offline
  const handleCleanDuplicateSales = () => {
    requestAdminPin(async () => {
      try {
        setCleaningDuplicates(true);
        const res = await fetch('/api/sales/clean-duplicates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: '2200' })
        });
        const data = await res.json();
        if (data.success) {
          showToast(`🧹 ${data.message}`);
          loadAccountingReport(accountingPeriod, accountingCustomDate);
          loadProducts();
        } else {
          alert('Error al limpiar duplicados: ' + (data.error || 'No autorizado'));
        }
      } catch (err) {
        alert('Error de conexión al limpiar duplicados');
      } finally {
        setCleaningDuplicates(false);
      }
    });
  };

  // Reiniciar todas las ventas y cierres de días anteriores a cero (exclusivo para iniciar operaciones reales)
  const handleResetSalesHistory = () => {
    requestAdminPin(async () => {
      const confirmed = window.confirm(
        '⚠️ ATENCIÓN: ¿Estás seguro de que deseas reiniciar todas las ventas y cierres anteriores?\n\n' +
        'Esta acción limpiará el histórico de ventas y dejará el sistema en cero para iniciar operaciones reales.\n' +
        'Los productos del almacén e inventario NO se eliminarán.'
      );
      if (!confirmed) return;

      try {
        const res = await fetch('/api/admin/reset-sales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: '2200' })
        });
        const data = await res.json();
        if (data.success) {
          showToast('🧹 ¡Historial de ventas y cierres reiniciado a cero con éxito!');
          loadAccountingReport(accountingPeriod);
          if (loadClosingsHistory) loadClosingsHistory();
        } else {
          alert('Error al reiniciar: ' + (data.error || 'No autorizado'));
        }
      } catch (err) {
        alert('Error de conexión: ' + err.message);
      }
    });
  };

  // Abrir Modal de Producto (Nuevo o Editar)
  const handleOpenAddProduct = () => {
    if (!isAdminUnlocked) {
      handleRequestAdminAccess('add_product');
      return;
    }
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: 'Snacks',
      price_usd: '',
      stock: '20',
      image_url: recentImages.length > 0 ? recentImages[0].url : PRESET_IMAGES[1].url
    });
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (prod) => {
    if (!isAdminUnlocked) {
      handleRequestAdminAccess(() => handleOpenEditProduct(prod));
      return;
    }
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      category: prod.category || 'Varios',
      price_usd: prod.price_usd.toString(),
      stock: prod.stock.toString(),
      image_url: prod.image_url || ''
    });
    setShowProductModal(true);
  };

  // Guardar Producto (Crear o Actualizar)
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price_usd) {
      alert('Por favor ingrese el nombre y precio del producto');
      return;
    }

    try {
      setSavingProduct(true);
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: productForm.name,
          category: productForm.category,
          price_usd: parseFloat(productForm.price_usd),
          stock: parseInt(productForm.stock, 10) || 0,
          image_url: productForm.image_url
        })
      });

      const data = await res.json();
      if (data.success) {
        const savedId = editingProduct ? editingProduct.id : (data.product?.id || null);
        if (savedId) {
          setHighlightedProductId(savedId);
          setTimeout(() => setHighlightedProductId(null), 8000);
        }
        setWarehouseSortOrder('recent'); // Colocar en primer lugar de la lista
        setShowProductModal(false);
        showToast(
          editingProduct
            ? `✅ ${productForm.name} actualizado y colocado al inicio del Almacén`
            : `✅ ${productForm.name} agregado y colocado al inicio del Almacén`
        );
        loadProducts(); // Actualización inmediata en tiempo real
        loadRecentImages();
      } else {
        alert('Error: ' + data.error);
      }
    } catch (err) {
      alert('Error de conexión al guardar producto');
    } finally {
      setSavingProduct(false);
    }
  };

  // Desactivar / Eliminar Producto
  const handleDeleteProduct = async (id, name) => {
    if (window.confirm(`¿Seguro que deseas eliminar "${name}" del catálogo?`)) {
      try {
        const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          showToast(`🗑️ ${name} eliminado y actualizado en GitHub`);
          loadProducts();
        }
      } catch (e) {
        alert('Error al eliminar producto');
      }
    }
  };

  // Ajuste rápido de stock en Almacén (+ / -)
  const handleQuickStock = async (prod, delta) => {
    const newStock = Math.max(0, (prod.stock || 0) + delta);
    try {
      // Optimistic update
      setProducts(prev => prev.map(p => p.id === prod.id ? { ...p, stock: newStock } : p));
      await fetch(`/api/products/${prod.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStock })
      });
    } catch (e) {
      loadProducts();
    }
  };

  // Compresión de imagen en cliente (para optimizar consumo y rapidez en móvil/tablet)
  const compressImage = (file, maxWidth = 800, maxHeight = 800, quality = 0.85) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };

  // Función auxiliar robusta para manejar errores de carga de imágenes (reintentar desde /uploads/ local antes del fallback)
  const handleImageError = (e) => {
    const currentSrc = e.currentTarget.src || '';
    if (currentSrc.includes('/public/uploads/')) {
      const filename = currentSrc.split('/public/uploads/').pop().split('?')[0];
      if (filename && !currentSrc.endsWith('/uploads/' + filename)) {
        e.currentTarget.src = `/uploads/${filename}`;
        return;
      }
    }
    e.currentTarget.src = 'https://images.unsplash.com/photo-1527842891421-42eec6e703ea?w=300';
  };

  // Subir imagen desde el dispositivo y guardarla en el repositorio de GitHub
  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      // Redimensionar para subir rápido desde teléfonos/tablets
      const compressedData = await compressImage(file);

      const res = await fetch('/api/upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          data: compressedData
        })
      });

      const data = await res.json();
      if (data.success) {
        setProductForm(prev => ({ ...prev, image_url: data.url }));
        showToast('📸 Foto subida y respaldada en GitHub con éxito');
        await loadRecentImages();
      } else {
        alert('Error al subir imagen: ' + (data.error || 'Desconocido'));
      }
    } catch (err) {
      console.error('Error al subir imagen:', err);
      alert('Error al procesar la imagen seleccionada');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  // Disparar sincronización manual ("Actualizar Productos")
  const handleManualSyncGithub = async () => {
    try {
      setSyncingGithub(true);
      const [syncRes] = await Promise.all([
        fetch('/api/products/sync-github', { method: 'POST' }),
        loadRecentImages(),
        loadProducts(),
        loadCategories()
      ]);
      const data = await syncRes.json();
      if (data.success) {
        showToast(`✅ Catálogo, categorías e imágenes sincronizados en GitHub (${data.count} productos)`);
      } else {
        showToast(`ℹ️ ${data.message || 'Catálogo actualizado'}`);
      }
    } catch (err) {
      showToast('⚠️ Error al actualizar productos');
    } finally {
      setSyncingGithub(false);
    }
  };

  // Crear nueva categoría
  const handleCreateCategory = async (e) => {
    if (e) e.preventDefault();
    const name = newCategoryName.trim();
    if (!name) return;

    try {
      setCreatingCategory(true);
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`🏷️ Categoría "${name}" creada exitosamente`);
        setNewCategoryName('');
        await loadCategories();
      } else {
        alert('Error: ' + (data.error || 'No se pudo crear la categoría'));
      }
    } catch (err) {
      alert('Error de conexión al crear categoría');
    } finally {
      setCreatingCategory(false);
    }
  };

  // Guardar edición de categoría (renombrar)
  const handleUpdateCategory = async (id) => {
    const name = editingCategoryName.trim();
    if (!name) return;

    try {
      setSavingCategory(true);
      const res = await fetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✏️ Categoría actualizada a "${name}" y productos sincronizados`);
        setEditingCategoryId(null);
        setEditingCategoryName('');
        await Promise.all([loadCategories(), loadProducts()]);
      } else {
        alert('Error: ' + (data.error || 'No se pudo actualizar la categoría'));
      }
    } catch (err) {
      alert('Error de conexión al actualizar categoría');
    } finally {
      setSavingCategory(false);
    }
  };

  // Eliminar categoría
  const handleDeleteCategory = async (cat) => {
    const count = cat.product_count || 0;
    const msg = count > 0
      ? `¿Eliminar la categoría "${cat.name}"? Los ${count} productos asociados pasarán a la categoría "Varios".`
      : `¿Eliminar la categoría "${cat.name}"?`;

    if (window.confirm(msg)) {
      try {
        const res = await fetch(`/api/categories/${cat.id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          showToast(`🗑️ Categoría "${cat.name}" eliminada`);
          await Promise.all([loadCategories(), loadProducts()]);
        } else {
          alert('Error: ' + (data.error || 'No se pudo eliminar la categoría'));
        }
      } catch (err) {
        alert('Error de conexión al eliminar categoría');
      }
    }
  };

  return (
    <div className={`min-h-screen bg-slate-100 flex flex-col ${activeTab === 'pos' ? 'pb-36 md:pb-28' : 'pb-16'}`}>
      {/* ============================================================ */}
      {/* 1. ENCABEZADO SUPERIOR LIMPIO Y PROFESIONAL                 */}
      {/* ============================================================ */}
      <header className={`sticky top-0 z-40 bg-slate-900 text-white shadow-lg px-3 sm:px-4 py-2.5 sm:py-3 border-b border-slate-800 transition-transform duration-300 ease-in-out will-change-transform ${
        showHeader ? 'translate-y-0' : '-translate-y-full'
      }`}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2 sm:gap-3">
          {/* Fila 1 en móvil / Izquierda en desktop: Logo, Pill de Conexión y Tasa Fija (en móvil) */}
          <div className="flex items-center justify-between md:justify-start gap-2 sm:gap-3 w-full md:w-auto">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 sm:p-2 bg-emerald-500 rounded-xl text-slate-950 font-black text-lg sm:text-xl shadow-md flex items-center justify-center">
                🏪
              </span>
              <div>
                <h1 className="text-lg sm:text-2xl font-black tracking-tight text-white leading-none">
                  Kiosco
                </h1>
              </div>
              {/* Pill indicador online/offline */}
              <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                isOnline ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
              }`}>
                {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                <span className="hidden sm:inline">{isOnline ? 'En Línea' : 'Offline'}</span>
              </div>
            </div>

            {/* Badge de Tasa Fija en móvil (visible a la derecha de la fila 1) */}
            <div className="flex md:hidden bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1 items-center space-x-1.5 shadow-inner">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <div className="text-right">
                <span className="text-[8px] text-slate-400 block leading-none font-medium">Tasa Fija</span>
                <span className="text-[11px] font-black text-amber-400 font-mono">1.000 Bs/$</span>
              </div>
            </div>
          </div>

          {/* Fila 2 en móvil / Centro en desktop: Selector de Vistas Centrado (Venta, Almacén, Contabilidad) */}
          <div className="w-full md:w-auto flex justify-center items-center">
            <div className="inline-flex items-center justify-center bg-slate-800 p-1 rounded-xl border border-slate-700 shadow-inner gap-1 mx-auto">
              <button
                onClick={() => setActiveTab('pos')}
                className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-bold flex items-center justify-center gap-1.5 shrink-0 transition-all ${
                  activeTab === 'pos'
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                <span>Venta</span>
                {totalItemsCount > 0 && (
                  <span className="bg-slate-900 text-emerald-400 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                    {totalItemsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  handleRequestAdminAccess('inventory');
                  loadInventoryBatches();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-bold flex items-center justify-center gap-1.5 shrink-0 transition-all ${
                  activeTab === 'inventory'
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Warehouse className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                <span>Almacén</span>
                {isAdminUnlocked ? (
                  <Unlock className="w-3 h-3 text-emerald-300 ml-0.5 shrink-0" />
                ) : (
                  <Lock className="w-3 h-3 text-slate-400 ml-0.5 shrink-0" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('accounting')}
                className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-bold flex items-center justify-center gap-1.5 shrink-0 transition-all ${
                  activeTab === 'accounting'
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                <span>Contabilidad</span>
              </button>
            </div>
          </div>

          {/* Badge de Tasa Fija en Desktop (oculto en móvil para no duplicar) */}
          <div className="hidden md:flex bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 items-center space-x-1.5 shadow-inner">
            <Coins className="w-4 h-4 text-amber-400" />
            <div className="text-right">
              <span className="text-[9px] text-slate-400 block leading-none font-medium">Tasa Fija</span>
              <span className="text-xs font-black text-amber-400 font-mono">1.000 Bs/$</span>
            </div>
          </div>
        </div>

        {/* Barra de Búsqueda y Categorías (Solo en Venta y Almacén) */}
        {(activeTab === 'pos' || activeTab === 'inventory') && (
          <>
            <div className="max-w-6xl mx-auto mt-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={activeTab === 'pos' ? "Buscar producto para vender..." : "Buscar producto en almacén..."}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-800/90 text-white placeholder-slate-400 pl-10 pr-9 py-2 rounded-xl text-xs sm:text-sm border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Acceso Rápido a Servicios (Recargas y Avances) */}
            <div className="max-w-6xl mx-auto mt-2.5 grid grid-cols-2 gap-2">
              <button
                onClick={() => setActiveTab('recargas')}
                className="bg-gradient-to-r from-sky-900/60 to-slate-900 border border-sky-500/40 hover:border-sky-400 p-2 sm:p-2.5 rounded-xl flex items-center justify-between text-left transition-all group active:scale-98 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-sky-500/20 text-sky-400 group-hover:scale-105 transition-transform">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-white block leading-tight">Recargas</span>
                    <span className="text-[10px] text-sky-300">Movistar, Digitel, Movilnet</span>
                  </div>
                </div>
                <span className="bg-sky-500/20 text-sky-300 text-[10px] font-black px-1.5 py-0.5 rounded-md border border-sky-500/30">
                  +20%
                </span>
              </button>

              <button
                onClick={() => setActiveTab('avances')}
                className="bg-gradient-to-r from-amber-900/60 to-slate-900 border border-amber-500/40 hover:border-amber-400 p-2 sm:p-2.5 rounded-xl flex items-center justify-between text-left transition-all group active:scale-98 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 group-hover:scale-105 transition-transform">
                    <Banknote className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-white block leading-tight">Avances</span>
                    <span className="text-[10px] text-amber-300">Efectivo en Bs. (Min 500)</span>
                  </div>
                </div>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] font-black px-1.5 py-0.5 rounded-md border border-amber-500/30">
                  +20%
                </span>
              </button>
            </div>

            {/* Categorías Táctiles (Scroll Horizontal) y Selector de Cuadrícula */}
            <div className="max-w-6xl mx-auto mt-2 flex items-center justify-between gap-2">
              <div className="flex space-x-1.5 sm:space-x-2 overflow-x-auto pb-1 scrollbar-none flex-1">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all active:scale-95 ${
                      selectedCategory === cat
                        ? 'bg-emerald-500 text-slate-950 shadow-sm'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Botón selector de tamaño de cuadrícula (Solo en POS) */}
              {activeTab === 'pos' && (
                <button
                  type="button"
                  onClick={toggleGridDensity}
                  title={gridDensity === 'compact' ? 'Cuadrícula compacta activada. Clic para ver cuadrícula normal' : 'Cuadrícula normal activada. Clic para ver cuadrícula compacta'}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition-all active:scale-95 shadow-sm ${
                    gridDensity === 'compact'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {gridDensity === 'compact' ? (
                    <>
                      <Grid3x3 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[11px] font-bold hidden min-[360px]:inline">Compacta</span>
                    </>
                  ) : (
                    <>
                      <Grid2x2 className="w-3.5 h-3.5 text-slate-300" />
                      <span className="text-[11px] font-bold hidden min-[360px]:inline">Normal</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </>
        )}
      </header>

      {/* ============================================================ */}
      {/* TOAST FLOTANTE DE NOTIFICACIÓN                                */}
      {/* ============================================================ */}
      {toastMessage && (
        <div className="fixed top-20 right-4 left-4 sm:left-auto z-50 bg-slate-900 text-white border border-emerald-500/50 shadow-2xl rounded-2xl px-4 py-3 flex items-center gap-2.5 animate-in slide-in-from-top duration-300 max-w-md">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <p className="text-xs sm:text-sm font-semibold">{toastMessage}</p>
        </div>
      )}

      {/* ============================================================ */}
      {/* BANNER DE SINCRONIZACIÓN OFFLINE                            */}
      {/* ============================================================ */}
      {offlineSalesQueue.length > 0 && (
        <div className="max-w-6xl mx-auto w-full px-3 pt-3">
          <div className="bg-amber-500 text-slate-950 px-4 py-2.5 rounded-2xl flex items-center justify-between gap-2 shadow-md font-medium text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>
                <strong>{offlineSalesQueue.length} venta(s) guardada(s) localmente</strong> esperando conexión para sincronizar.
              </span>
            </div>
            <button
              onClick={syncOfflineSales}
              disabled={syncingOffline || !isOnline}
              className={`px-3 py-1.5 rounded-xl text-xs font-black shadow-sm shrink-0 transition-all ${
                isOnline
                  ? 'bg-slate-900 text-amber-400 hover:bg-slate-800'
                  : 'bg-amber-600/50 text-slate-800 cursor-not-allowed'
              }`}
            >
              {syncingOffline ? 'Sincronizando...' : isOnline ? 'Sincronizar Ahora' : 'Esperando Red'}
            </button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. VISTA A: PUNTO DE VENTA (POS)                             */}
      {/* ============================================================ */}
      {activeTab === 'pos' && (
        <main className="max-w-6xl mx-auto w-full px-2 sm:px-3 py-3 flex-1 pb-28">
          {loading && products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <RefreshCw className="w-8 h-8 animate-spin text-emerald-500 mb-2" />
              <p className="text-sm font-medium">Cargando catálogo del kiosco...</p>
            </div>
          ) : error && products.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm max-w-md mx-auto my-12 border border-red-200">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-700">No se pudo cargar el catálogo</h3>
              <p className="text-xs text-slate-400 mt-1 mb-4">{error}</p>
              <button
                onClick={loadProducts}
                className="px-4 py-2 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl shadow-sm hover:bg-emerald-400 transition"
              >
                Reintentar conexión
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm max-w-md mx-auto my-12 border border-slate-200">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-700">No se encontraron productos</h3>
              <p className="text-xs text-slate-400 mt-1 mb-4">
                Prueba buscando otro término o ve al Almacén para agregar nuevos productos.
              </p>
              <button
                onClick={() => {
                  setActiveTab('inventory');
                  handleOpenAddProduct();
                }}
                className="px-4 py-2 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl shadow-sm"
              >
                + Agregar Producto en Almacén
              </button>
            </div>
          ) : (
            <>
              {/* Barra de estado de catálogo y selector de densidad */}
              <div className="flex items-center justify-between mb-2 px-1 text-slate-500">
                <span className="font-semibold text-[11px] sm:text-xs text-slate-600">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'} {selectedCategory !== 'Todos' && `• ${selectedCategory}`}
                </span>
                <button
                  type="button"
                  onClick={toggleGridDensity}
                  title={gridDensity === 'compact' ? 'Cambiar a cuadrícula normal (2 columnas)' : 'Cambiar a cuadrícula compacta (3 columnas)'}
                  className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200 shadow-sm transition active:scale-95"
                >
                  {gridDensity === 'compact' ? (
                    <>
                      <Grid3x3 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Vista Compacta (3 cols)</span>
                    </>
                  ) : (
                    <>
                      <Grid2x2 className="w-3.5 h-3.5 text-slate-600" />
                      <span>Vista Normal (2 cols)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Cuadrícula de Productos */}
              <div
                className={
                  gridDensity === 'compact'
                    ? "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-1.5 sm:gap-2.5"
                    : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2.5 sm:gap-3.5"
                }
              >
                {filteredProducts.map(product => {
                  const qty = cart[product.id] || 0;
                  const isSelected = qty > 0;
                  const isLowStock = product.stock > 0 && product.stock <= 3;

                  return (
                    <div
                      key={product.id}
                      className={`bg-white ${
                        gridDensity === 'compact' ? 'rounded-xl sm:rounded-2xl' : 'rounded-2xl'
                      } overflow-hidden border transition-all duration-200 flex flex-col justify-between shadow-sm relative ${
                        isSelected
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {/* Badge de Stock Bajo o Agotado */}
                      {product.stock === 0 ? (
                        <div className={`absolute top-1.5 left-1.5 z-10 bg-rose-600 text-white ${
                          gridDensity === 'compact' ? 'text-[9px] px-1.5 py-0.5 rounded-md' : 'text-[10px] px-2 py-0.5 rounded-full'
                        } font-black shadow-sm flex items-center gap-0.5`}>
                          🚫 Agotado
                        </div>
                      ) : isLowStock ? (
                        <div className={`absolute top-1.5 left-1.5 z-10 bg-amber-500 text-slate-950 ${
                          gridDensity === 'compact' ? 'text-[9px] px-1.5 py-0.5 rounded-md' : 'text-[10px] px-2 py-0.5 rounded-full'
                        } font-black shadow-sm flex items-center gap-0.5`}>
                          ⚠️ {gridDensity === 'compact' ? product.stock : `Quedan ${product.stock}`}
                        </div>
                      ) : null}

                      {/* Imagen y Click para sumar (Contenedor 1:1 Cuadrado Centrado) */}
                      <div
                        onClick={() => product.stock > 0 && updateQuantity(product.id, 1)}
                        className={`relative aspect-square bg-slate-100 overflow-hidden group select-none flex items-center justify-center ${
                          product.stock === 0 ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                        }`}
                      >
                        <img
                          src={product.image_url || 'https://images.unsplash.com/photo-1527842891421-42eec6e703ea?w=400'}
                          alt={product.name}
                          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                          onError={handleImageError}
                        />
                        {product.stock > 0 ? (
                          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className={`bg-emerald-500 text-white ${
                              gridDensity === 'compact' ? 'p-1.5 sm:p-2' : 'p-2'
                            } rounded-full shadow-lg`}>
                              <Plus className={gridDensity === 'compact' ? "w-4 h-4 sm:w-5 sm:h-5" : "w-5 h-5"} />
                            </span>
                          </div>
                        ) : (
                          <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center">
                            <span className="bg-rose-600 text-white font-bold text-[10px] sm:text-xs px-2 py-0.5 rounded-lg shadow">
                              Agotado
                            </span>
                          </div>
                        )}

                        {/* Badge contador actual */}
                        {isSelected && (
                          <div className={`absolute bottom-1.5 right-1.5 bg-emerald-600 text-white font-black ${
                            gridDensity === 'compact' ? 'text-xs px-1.5 py-0.5 rounded-lg' : 'text-sm px-2.5 py-0.5 rounded-xl'
                          } shadow-lg border border-emerald-400`}>
                            x{qty}
                          </div>
                        )}
                      </div>

                      {/* Detalles del Producto */}
                      <div className={`${
                        gridDensity === 'compact' ? 'p-1.5 sm:p-2.5' : 'p-2.5 sm:p-3'
                      } flex flex-col flex-1 justify-between`}>
                        <div>
                          <span className={`${
                            gridDensity === 'compact' ? 'text-[8px] sm:text-[9px]' : 'text-[10px]'
                          } uppercase font-bold text-slate-400 tracking-wider truncate block leading-tight`}>
                            {product.category}
                          </span>
                          <h3 className={`${
                            gridDensity === 'compact' ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'
                          } font-bold text-slate-800 line-clamp-2 leading-tight mt-0.5`}>
                            {product.name}
                          </h3>
                        </div>

                        <div className={gridDensity === 'compact' ? 'mt-1 sm:mt-2' : 'mt-2'}>
                          {/* Precios Dólar y Bolívares */}
                          <div className="flex items-baseline justify-between gap-1 flex-wrap">
                            <span className={`${
                              gridDensity === 'compact' ? 'text-xs sm:text-sm font-black' : 'text-base sm:text-lg font-black'
                            } text-emerald-600 font-mono`}>
                              ${product.price_usd.toFixed(2)}
                            </span>
                            <span className={`${
                              gridDensity === 'compact' ? 'text-[9px] sm:text-[11px]' : 'text-xs'
                            } font-bold text-slate-500 font-mono truncate`}>
                              {product.price_bs.toLocaleString('es-VE')} Bs
                            </span>
                          </div>

                          {/* Contador Táctil [-] [input] [+] */}
                          <div className={`${
                            gridDensity === 'compact' ? 'mt-1 sm:mt-1.5 p-0.5 sm:p-1 rounded-lg sm:rounded-xl' : 'mt-2.5 p-1 rounded-xl'
                          } flex items-center justify-between bg-slate-100 border border-slate-200`}>
                            <button
                              onClick={() => updateQuantity(product.id, -1)}
                              disabled={qty === 0}
                              className={`${
                                gridDensity === 'compact' ? 'w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg' : 'w-9 h-9 rounded-lg'
                              } flex items-center justify-center font-bold text-xs sm:text-base transition-all active:scale-90 ${
                                qty > 0
                                  ? 'bg-white text-slate-700 shadow-sm hover:bg-red-50 hover:text-red-600'
                                  : 'text-slate-300 cursor-not-allowed'
                              }`}
                            >
                              <Minus className={gridDensity === 'compact' ? "w-3 h-3 sm:w-3.5 sm:h-3.5" : "w-4 h-4"} />
                            </button>

                            <input
                              type="number"
                              value={qty === 0 ? '' : qty}
                              placeholder="0"
                              onChange={e => setDirectQuantity(product.id, e.target.value)}
                              className={`${
                                gridDensity === 'compact' ? 'w-6 sm:w-10 text-xs sm:text-sm' : 'w-12 text-sm sm:text-base'
                              } text-center bg-transparent font-black text-slate-800 focus:outline-none p-0`}
                            />

                            <button
                              onClick={() => updateQuantity(product.id, 1)}
                              className={`${
                                gridDensity === 'compact' ? 'w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg' : 'w-9 h-9 rounded-lg'
                              } bg-emerald-500 text-white flex items-center justify-center font-bold text-xs sm:text-base shadow-sm hover:bg-emerald-600 active:scale-90 transition-all`}
                            >
                              <Plus className={gridDensity === 'compact' ? "w-3 h-3 sm:w-3.5 sm:h-3.5" : "w-4 h-4"} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </main>
      )}

      {/* ============================================================ */}
      {/* VISTA: RECARGAS (COMISIÓN 20% - A PARTIR DE 500 BS)           */}
      {/* ============================================================ */}
      {activeTab === 'recargas' && (() => {
        const reqBs = parseFloat(recargaForm.amountBs) || 0;
        const isValidAmount = reqBs >= 500;
        const comisionBs = parseFloat((reqBs * 0.20).toFixed(2));
        const comisionUsd = parseFloat((comisionBs / exchangeRate).toFixed(2));
        const totalCobrarBs = parseFloat((reqBs * 1.20).toFixed(2));
        const totalCobrarUsd = parseFloat((totalCobrarBs / exchangeRate).toFixed(2));

        return (
          <div className="max-w-2xl mx-auto px-4 py-6 space-y-4 pb-28">
            {/* Botón Volver a Ventas */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveTab('pos')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver a Ventas</span>
              </button>
              <span className="text-xs text-slate-400 font-medium">Tasa Kiosco: 1.000 Bs/$</span>
            </div>

            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-sky-100 text-sky-700 rounded-2xl">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-800 leading-tight">Recargas de Saldo</h2>
                    <p className="text-xs text-slate-500">Comisión del 20% (solo se registra la ganancia en sistema)</p>
                  </div>
                </div>
                <span className="bg-sky-50 text-sky-700 border border-sky-200 text-xs font-black px-2.5 py-1 rounded-xl">
                  +20% Ganancia
                </span>
              </div>

              {/* Selector de Operadora (Únicamente Movistar, Digitel, Movilnet) */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 uppercase tracking-wide">Operadora</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {['Movistar', 'Digitel', 'Movilnet'].map(op => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => setRecargaForm(prev => ({ ...prev, operator: op }))}
                      className={`py-3 px-2 rounded-2xl text-xs sm:text-sm font-black border transition-all text-center shadow-sm ${
                        recargaForm.operator === op
                          ? 'bg-sky-600 text-white border-sky-600 ring-2 ring-sky-300'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
              </div>

              {/* Monto que solicita el cliente en Bs (mínimo 500 Bs) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Monto a Recargar (Bs. Bolívares)
                  </label>
                  {reqBs > 0 && (
                    <span className="text-xs font-mono text-slate-500">
                      ≈ ${(reqBs / exchangeRate).toFixed(2)} USD
                    </span>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-black text-slate-400 text-sm">Bs.</span>
                  <input
                    type="number"
                    step="50"
                    min="500"
                    value={recargaForm.amountBs}
                    onChange={e => setRecargaForm(prev => ({ ...prev, amountBs: e.target.value }))}
                    placeholder="Mínimo 500 Bs"
                    className="w-full bg-slate-50 pl-11 pr-4 py-3 rounded-2xl border border-slate-300 text-xl font-black font-mono focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>

                {/* Advertencia si es menor a 500 Bs */}
                {reqBs > 0 && !isValidAmount && (
                  <p className="text-xs text-rose-600 font-bold mt-1.5 flex items-center gap-1">
                    ⚠️ El monto mínimo para recargas de saldo es de 500 Bs.
                  </p>
                )}

                {/* Botones de montos rápidos en Bs (a partir de 500 Bs) */}
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {['500', '1000', '2000', '3000', '5000', '10000'].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setRecargaForm(prev => ({ ...prev, amountBs: amt }))}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-sky-100 hover:text-sky-800 text-slate-700 rounded-xl text-xs font-bold font-mono transition-colors border border-slate-200"
                    >
                      +{parseInt(amt, 10).toLocaleString('es-VE')} Bs
                    </button>
                  ))}
                </div>
              </div>

              {/* Resumen de cobro en vivo y ganancia del 20% (solo visible si >= 500 Bs) */}
              {isValidAmount && (
                <div className="bg-sky-50/70 border-2 border-sky-200 rounded-3xl p-4 sm:p-5 space-y-2.5">
                  <div className="flex justify-between items-center text-xs text-slate-600">
                    <span>Monto Solicitado de Recarga:</span>
                    <span className="font-bold font-mono text-slate-800">
                      Bs. {reqBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-700">
                    <span>Total a Cobrar al Cliente (+20%):</span>
                    <span className="font-bold font-mono text-sky-800">
                      Bs. {totalCobrarBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${totalCobrarUsd.toFixed(2)} USD)
                    </span>
                  </div>
                  <div className="pt-3 border-t border-sky-200 flex justify-between items-baseline">
                    <div>
                      <span className="text-xs font-black uppercase text-emerald-800 block leading-none">Ganancia a Registrar (20%)</span>
                      <span className="text-[10px] text-slate-500 font-medium">Solo se registra la comisión en ventas</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl sm:text-3xl font-black text-emerald-600 font-mono block leading-tight">
                        Bs. {comisionBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="text-xs font-bold text-emerald-700 font-mono">
                        ≈ ${comisionUsd.toFixed(2)} USD
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Barra Fija de Concretar Venta para Recargas (solo si monto >= 500 Bs) */}
            {isValidAmount && (
              <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 sm:p-4 z-40 shadow-xl">
                <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500 block leading-tight">
                      Recarga {recargaForm.operator} · Cobrar: Bs. {totalCobrarBs.toLocaleString('es-VE')} (${totalCobrarUsd.toFixed(2)})
                    </span>
                    <span className="text-xs font-bold text-emerald-700 block">
                      Ganancia a registrar: <strong className="text-base font-black font-mono">Bs. {comisionBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })} (${comisionUsd.toFixed(2)})</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenServicePayment({
                        service_type: 'recarga',
                        title: `Ganancia Recarga ${recargaForm.operator} (${reqBs.toLocaleString('es-VE')} Bs)`,
                        operator: recargaForm.operator,
                        recipient: recargaForm.operator,
                        requestedAmountBs: reqBs,
                        totalChargedBs: totalCobrarBs,
                        totalChargedUsd: totalCobrarUsd,
                        amountBs: comisionBs,
                        amountUsd: comisionUsd
                      });
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 sm:px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Concretar Venta</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ============================================================ */}
      {/* VISTA: AVANCES DE EFECTIVO (COMISIÓN 20% - A PARTIR DE 500 BS) */}
      {/* ============================================================ */}
      {activeTab === 'avances' && (() => {
        const reqBs = parseFloat(avanceForm.amountBs) || 0;
        const isValidAmount = reqBs >= 500;
        const comisionBs = reqBs * 0.20;
        const comisionUsd = comisionBs / exchangeRate;
        const totalCobrarBs = reqBs * 1.20;
        const totalCobrarUsd = totalCobrarBs / exchangeRate;

        return (
          <div className="max-w-2xl mx-auto px-4 py-6 space-y-4 pb-28">
            {/* Botón Volver a Ventas */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveTab('pos')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver a Ventas</span>
              </button>
              <span className="text-xs text-slate-400 font-medium">Tasa Kiosco: 1.000 Bs/$</span>
            </div>

            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-amber-100 text-amber-700 rounded-2xl">
                    <Banknote className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-800 leading-tight">Avance de Efectivo en Caja</h2>
                    <p className="text-xs text-slate-500">Entrega de efectivo con comisión del 20% (solo se registra la ganancia en caja)</p>
                  </div>
                </div>
                <span className="bg-amber-50 text-amber-700 border border-amber-200 text-xs font-black px-2.5 py-1 rounded-xl">
                  +20% Ganancia
                </span>
              </div>

              {/* Monto que solicita el cliente en Bs (mínimo 500 Bs) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Monto en Efectivo que solicita el cliente (Bs.)
                  </label>
                  {reqBs > 0 && (
                    <span className="text-xs font-mono text-slate-500">
                      ≈ ${(reqBs / exchangeRate).toFixed(2)} USD
                    </span>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-black text-slate-400 text-sm">Bs.</span>
                  <input
                    type="number"
                    step="50"
                    min="500"
                    value={avanceForm.amountBs}
                    onChange={e => setAvanceForm({ amountBs: e.target.value })}
                    placeholder="Mínimo 500 Bs"
                    className="w-full bg-slate-50 pl-11 pr-4 py-3 rounded-2xl border border-slate-300 text-xl font-black font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                {reqBs > 0 && !isValidAmount && (
                  <p className="text-xs text-rose-600 font-bold mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    El monto mínimo para avance de efectivo es de 500 Bs.
                  </p>
                )}

                {/* Botones de montos rápidos para avances en Bs (desde 500 Bs en adelante) */}
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {['500', '1000', '2000', '3000', '5000', '10000'].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAvanceForm({ amountBs: amt })}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-amber-100 hover:text-amber-800 text-slate-700 rounded-xl text-xs font-bold font-mono transition-colors border border-slate-200"
                    >
                      +{parseInt(amt, 10).toLocaleString('es-VE')} Bs
                    </button>
                  ))}
                </div>
              </div>

              {/* Resumen de cobro en vivo con el 20% */}
              {isValidAmount && (
                <div className="bg-amber-50/70 border-2 border-amber-200 rounded-3xl p-4 sm:p-5 space-y-2.5">
                  <div className="flex justify-between items-center text-xs text-slate-600">
                    <span>Efectivo a Entregar al Cliente:</span>
                    <span className="font-bold font-mono text-slate-800">
                      Bs. {reqBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      <span className="text-[10px] text-slate-400 font-normal ml-1">
                        (${(reqBs / exchangeRate).toFixed(2)})
                      </span>
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-amber-800">
                    <span className="font-semibold flex items-center gap-1">
                      <Percent className="w-3.5 h-3.5" /> Total a Cobrar al Cliente (+20%):
                    </span>
                    <span className="font-bold font-mono">
                      Bs. {totalCobrarBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      <span className="text-[10px] text-amber-600 font-normal ml-1">
                        (${totalCobrarUsd.toFixed(2)})
                      </span>
                    </span>
                  </div>
                  <div className="pt-3 border-t border-amber-200 flex justify-between items-baseline">
                    <div>
                      <span className="text-xs font-black uppercase text-emerald-900 block leading-none">Ganancia a Registrar (20%)</span>
                      <span className="text-[10px] text-slate-500 font-medium">Solo este monto entrará a caja</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono block leading-tight">
                        Bs. {comisionBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="text-xs font-bold text-emerald-800 font-mono">
                        ≈ ${comisionUsd.toFixed(2)} USD
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Barra Fija de Concretar Venta para Avances */}
            {isValidAmount && (
              <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 sm:p-4 z-40 shadow-xl">
                <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500 block leading-tight">
                      Avance Caja · Cobrar: Bs. {totalCobrarBs.toLocaleString('es-VE')} (${totalCobrarUsd.toFixed(2)})
                    </span>
                    <span className="text-xs font-bold text-emerald-700 block">
                      Ganancia a registrar: <strong className="text-base font-black font-mono">Bs. {comisionBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })} (${comisionUsd.toFixed(2)})</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenServicePayment({
                        service_type: 'avance',
                        title: `Ganancia Avance de Efectivo (${reqBs.toLocaleString('es-VE')} Bs)`,
                        recipient: 'Caja Principal',
                        requestedAmountBs: reqBs,
                        totalChargedBs: totalCobrarBs,
                        totalChargedUsd: totalCobrarUsd,
                        amountBs: comisionBs,
                        amountUsd: comisionUsd
                      });
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 sm:px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Concretar Venta</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ============================================================ */}
      {/* 3. VISTA B: ALMACÉN E INVENTARIO                            */}
      {/* ============================================================ */}
      {activeTab === 'inventory' && (
        <main className="max-w-6xl mx-auto w-full px-3 py-4 flex-1">
          {/* Header del Almacén con Estadísticas y Acciones */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-sm mb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <Warehouse className="w-6 h-6 text-emerald-600" />
                  <h2 className="text-lg sm:text-xl font-black text-slate-800">
                    Almacén e Inventario
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Gestiona productos, precios, fotos y sincronización directa con GitHub.
                </p>
              </div>

              {/* Botones de Acción de Almacén */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setWarehouseSortOrder(prev => prev === 'alpha' ? 'recent' : 'alpha')}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all active:scale-95 shadow-sm ${
                    warehouseSortOrder === 'alpha'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  }`}
                  title={warehouseSortOrder === 'alpha' ? 'Orden alfabético A-Z activado. Clic para ordenar por recientes' : 'Orden por recientes activado. Clic para ordenar alfabéticamente A-Z'}
                >
                  <ArrowDownAZ className={`w-4 h-4 ${warehouseSortOrder === 'alpha' ? 'text-slate-950' : 'text-emerald-400'}`} />
                  <span>{warehouseSortOrder === 'alpha' ? 'Orden: A-Z' : 'Orden: Recientes'}</span>
                </button>

                <button
                  onClick={() => setShowCategoryModal(true)}
                  className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 transition-all active:scale-95 shadow-sm"
                  title="Crear y editar categorías de productos"
                >
                  <Tag className="w-4 h-4 text-emerald-400" />
                  <span>Categorías</span>
                </button>

                <button
                  onClick={handleManualSyncGithub}
                  disabled={syncingGithub}
                  className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 transition-all active:scale-95 shadow-sm"
                  title="Actualizar catálogo y últimas imágenes desde GitHub"
                >
                  {syncingGithub ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                  ) : (
                    <RefreshCw className="w-4 h-4 text-emerald-400" />
                  )}
                  <span>{syncingGithub ? 'Actualizando...' : 'Actualizar Productos'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    fetchBcvRate();
                    setShowQuickCalculator(true);
                  }}
                  className="px-3.5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all active:scale-95"
                  title="Calculadora rápida de costos por lote o caja a Tasa Oficial BCV"
                >
                  <Calculator className="w-4 h-4 text-slate-950" />
                  <span>Calculadora BCV</span>
                </button>

                <button
                  onClick={() => setShowBatchModal(true)}
                  className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all active:scale-95"
                >
                  <Truck className="w-4 h-4" />
                  <span>Entrada Mercancía</span>
                </button>

                <button
                  onClick={handleOpenAddProduct}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4 text-slate-950" />
                  <span>+ Agregar Producto</span>
                </button>

                <button
                  onClick={handleLockAdmin}
                  className="px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-rose-200 transition-all active:scale-95 shadow-sm"
                  title="Bloquear acceso de administrador"
                >
                  <Lock className="w-4 h-4 text-rose-600" />
                  <span>Bloquear</span>
                </button>
              </div>
            </div>

                        {/* Subpestañas de Almacén: Catálogo vs Entradas / Proveedores */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 mt-4 gap-1">
              <button
                type="button"
                onClick={() => setInventorySubTab('catalog')}
                className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                  inventorySubTab === 'catalog'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Catálogo de Productos</span>
                <span className="bg-slate-200 text-slate-700 text-[10px] px-1.5 rounded-full font-bold">
                  {warehouseStats.totalCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInventorySubTab('batches');
                  loadInventoryBatches();
                }}
                className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                  inventorySubTab === 'batches'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Truck className="w-4 h-4 text-indigo-600" />
                <span>Entradas de Mercancía / Proveedores</span>
                {batches.length > 0 && (
                  <span className="bg-indigo-100 text-indigo-700 text-[10px] px-1.5 rounded-full font-bold">
                    {batches.length}
                  </span>
                )}
              </button>
            </div>

            {/* Métrica Rápida */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Productos</span>
                <span className="text-lg sm:text-xl font-black text-slate-800 font-mono">
                  {warehouseStats.totalCount} items
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Stock Total</span>
                <span className="text-lg sm:text-xl font-black text-slate-800 font-mono">
                  {warehouseStats.totalUnits} u.
                </span>
              </div>
              <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100">
                <span className="text-[10px] text-emerald-700 font-bold uppercase block">Valor Total</span>
                <span className="text-base sm:text-xl font-black text-emerald-700 font-mono">
                  ${warehouseStats.totalValueUsd.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Lista de Productos en Almacén */}
          {inventorySubTab === 'catalog' && (
            loading ? (
            <div className="py-16 text-center text-slate-400">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-500" />
              <p className="text-xs">Cargando inventario...</p>
            </div>
          ) : warehouseProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-slate-200">
              <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No hay productos en esta búsqueda</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {warehouseProducts.map(product => {
                const isLow = product.stock > 0 && product.stock <= 3;
                const isOutOfStock = product.stock === 0;
                const isHighlighted = product.id === highlightedProductId;
                return (
                  <div
                    key={product.id}
                    className={`bg-white rounded-2xl p-3 sm:p-4 border shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all ${
                      isHighlighted
                        ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-50/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {/* Imagen 1:1 Cuadrada Centrada e Info */}
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <div className="w-16 h-16 sm:w-14 sm:h-14 aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                        <img
                          src={product.image_url || PRESET_IMAGES[0].url}
                          alt={product.name}
                          className="w-full h-full object-cover object-center"
                          onError={handleImageError}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-md uppercase">
                            {product.category}
                          </span>
                          {isHighlighted && (
                            <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-0.5 rounded-md animate-pulse">
                              ¡Recién editado!
                            </span>
                          )}
                          {isOutOfStock ? (
                            <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-2 py-0.5 rounded-md">
                              🚫 Agotado
                            </span>
                          ) : isLow ? (
                            <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-md">
                              ⚠️ Bajo stock ({product.stock})
                            </span>
                          ) : null}
                        </div>
                        <h4 className="text-sm font-black text-slate-800 truncate mt-0.5">
                          {product.name}
                        </h4>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-sm font-black text-emerald-600 font-mono">
                            ${product.price_usd.toFixed(2)}
                          </span>
                          <span className="text-xs font-bold text-slate-400 font-mono">
                            {product.price_bs.toLocaleString('es-VE')} Bs
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stock y Acciones */}
                    <div className="flex items-center justify-between w-full sm:w-auto gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      {/* Control de Stock */}
                      <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-xl border border-slate-200">
                        <button
                          onClick={() => handleQuickStock(product, -1)}
                          className="w-7 h-7 rounded-lg bg-white text-slate-700 flex items-center justify-center font-bold text-xs hover:bg-slate-200 border border-slate-200"
                          title="Restar 1 al stock"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <div className="px-2 text-center min-w-[50px]">
                          <span className="text-[9px] text-slate-400 block uppercase font-bold leading-none">Stock</span>
                          <span className="text-xs font-black text-slate-800 font-mono">{product.stock}</span>
                        </div>
                        <button
                          onClick={() => handleQuickStock(product, 1)}
                          className="w-7 h-7 rounded-lg bg-white text-slate-700 flex items-center justify-center font-bold text-xs hover:bg-slate-200 border border-slate-200"
                          title="Sumar 1 al stock"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Botones Editar y Borrar */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditProduct(product)}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1 transition-all active:scale-95"
                        >
                          <Edit className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Editar</span>
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id, product.name)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                          title="Eliminar producto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {/* Vista B2: Entradas de Mercancía / Proveedores */}
          {inventorySubTab === 'batches' && (
            <div className="space-y-4">
              {/* Métricas de Entradas */}
              {batchesSummary && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Lotes Recibidos</span>
                    <span className="text-xl font-black text-slate-800 font-mono">{batchesSummary.total_batches}</span>
                  </div>
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Unidades Ingresadas</span>
                    <span className="text-xl font-black text-indigo-600 font-mono">{batchesSummary.total_units_received} u.</span>
                  </div>
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Costo Total Compra</span>
                    <span className="text-xl font-black text-rose-600 font-mono">${parseFloat(batchesSummary.total_purchase_cost_usd || 0).toFixed(2)}</span>
                  </div>
                  <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200 shadow-sm">
                    <span className="text-[10px] text-emerald-700 font-bold uppercase block">Ganancia Proyectada</span>
                    <span className="text-xl font-black text-emerald-700 font-mono">${parseFloat(batchesSummary.total_projected_profit_usd || 0).toFixed(2)}</span>
                  </div>
                </div>
              )}

              {/* Botón de acción rápido */}
              <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Historial de Despachos de Proveedores</h3>
                  <p className="text-xs text-slate-500">Aumenta stock en lote y calcula margen de ganancia automáticamente</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBatchModal(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all active:scale-95"
                >
                  <PackagePlus className="w-4 h-4" />
                  <span>Registrar Entrada</span>
                </button>
              </div>

              {/* Lista de Lotes */}
              {loadingBatches ? (
                <div className="py-12 text-center text-slate-400">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-600" />
                  <p className="text-xs">Cargando historial de entradas...</p>
                </div>
              ) : batches.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-slate-200">
                  <Truck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">Aún no se han registrado entradas de mercancía</p>
                  <p className="text-xs text-slate-400 mt-1">Usa el botón "Registrar Entrada" para añadir despachos por lote.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {batches.map(batch => (
                    <div key={batch.id} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                            <Truck className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-sm font-black text-slate-800 block leading-tight">{batch.provider_name}</span>
                            <span className="text-xs text-slate-500">
                              {batch.invoice_number ? `Factura / Nota: ${batch.invoice_number} • ` : ''}
                              {new Date(batch.created_at).toLocaleString('es-VE')}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-right">
                          <div>
                            <span className="text-[10px] text-slate-400 block font-bold uppercase">Costo Invertido</span>
                            <span className="text-sm font-mono font-black text-slate-800">${parseFloat(batch.total_cost_usd || 0).toFixed(2)}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-emerald-600 block font-bold uppercase">Margen Promedio</span>
                            <span className="text-sm font-mono font-black text-emerald-700">
                              {parseFloat(batch.avg_margin_pct || 0).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Items del lote */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="text-slate-400 border-b border-slate-100 text-[10px] uppercase font-bold text-left">
                              <th className="pb-1.5 font-bold">Producto</th>
                              <th className="pb-1.5 font-bold text-center">Cant. Ingresada</th>
                              <th className="pb-1.5 font-bold text-right">Costo Compra</th>
                              <th className="pb-1.5 font-bold text-right">Precio Venta</th>
                              <th className="pb-1.5 font-bold text-right">Ganancia Unitaria</th>
                              <th className="pb-1.5 font-bold text-right">Margen (%)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 font-medium">
                            {batch.items?.map((item, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/50">
                                <td className="py-2 text-slate-800 font-bold">{item.product_name}</td>
                                <td className="py-2 text-center font-mono font-bold text-indigo-700">+{item.quantity} u.</td>
                                <td className="py-2 text-right font-mono text-slate-600">${parseFloat(item.cost_usd || 0).toFixed(2)}</td>
                                <td className="py-2 text-right font-mono font-bold text-slate-900">${parseFloat(item.sale_price_usd || 0).toFixed(2)}</td>
                                <td className="py-2 text-right font-mono font-bold text-emerald-700">+${parseFloat(item.unit_profit_usd || 0).toFixed(2)}</td>
                                <td className="py-2 text-right font-mono font-black text-emerald-800">
                                  {parseFloat(item.margin_pct || 0).toFixed(1)}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {batch.notes && (
                        <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-xl">
                          Nota: {batch.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* ============================================================ */}
      {/* 4. VISTA C: CONTABILIDAD Y REPORTE FINANCIERO EN TIEMPO REAL */}
      {/* ============================================================ */}
      {activeTab === 'accounting' && (
        <main className="max-w-6xl mx-auto w-full px-3 py-4 flex-1">
          {/* Header de Contabilidad con Filtro de Períodos y Acciones */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-sm mb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-emerald-600" />
                  <h2 className="text-lg sm:text-xl font-black text-slate-800">
                    Contabilidad en Tiempo Real
                  </h2>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    En Vivo
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Reporte de productos vendidos y monto total recaudado en $ USD y Bs al instante.
                </p>
              </div>

              {/* Botones de Acción */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => loadAccountingReport(accountingPeriod, accountingCustomDate)}
                  disabled={accountingLoading}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 transition-all active:scale-95 shadow-sm"
                  title="Recargar reporte en vivo"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${accountingLoading ? 'animate-spin' : ''}`} />
                  <span>{accountingLoading ? 'Actualizando...' : 'Actualizar'}</span>
                </button>

                <button
                  onClick={handleOpenReport}
                  className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all active:scale-95"
                  title="Solicitar reporte para Telegram"
                >
                  <Send className="w-3.5 h-3.5 text-slate-950" />
                  <span>Solicitar Reporte</span>
                </button>

                <button
                  onClick={handleOpenClosingModal}
                  className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-rose-500/25 transition-all active:scale-95 border border-amber-300/30"
                  title="Cierre oficial del día y reporte consolidado a Telegram"
                >
                  <Lock className="w-3.5 h-3.5 text-white" />
                  <span>Cierre de Caja</span>
                </button>

                <button
                  onClick={() => setShowClosingsHistory(!showClosingsHistory)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all active:scale-95 ${
                    showClosingsHistory
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  }`}
                  title="Ver u ocultar historial de cierres de caja anteriores"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{showClosingsHistory ? 'Ocultar Cierres' : 'Historial Cierres'}</span>
                </button>

                <button
                  onClick={handleResetSalesHistory}
                  className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all active:scale-95"
                  title="Limpiar todas las ventas y dejar el sistema en cero para iniciar jornada real (requiere PIN)"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Limpiar Ventas</span>
                </button>
              </div>
            </div>

            {/* Selector de Período / Turno / Fechas */}
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none flex-wrap sm:flex-nowrap">
              {[
                { id: 'today', label: 'Hoy (Día Completo)' },
                { id: 'yesterday', label: 'Ayer' },
                { id: 'week', label: 'Esta Semana' },
                { id: 'month', label: 'Este Mes' },
                { id: 'day', label: 'Turno 1 (08:00 - 17:30)' },
                { id: 'night', label: 'Turno 2 (18:00 - 22:00)' },
                { id: 'live', label: 'Turno Extendido' },
                { id: 'all', label: 'Todo el Histórico' },
              ].map(p => (
                <button
                  key={p.id}
                  onClick={() => {
                    setAccountingPeriod(p.id);
                    loadAccountingReport(p.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
                    accountingPeriod === p.id
                      ? 'bg-slate-900 text-emerald-400 shadow-sm border border-slate-800'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200/80'
                  }`}
                >
                  {p.label}
                </button>
              ))}

              {/* Selector de Fecha Específica */}
              <div className={`flex items-center gap-1 rounded-xl px-2 py-1 shrink-0 border transition-all ${
                accountingPeriod === 'custom'
                  ? 'bg-slate-900 text-emerald-400 border-slate-800'
                  : 'bg-slate-100 text-slate-600 border-slate-200/80'
              }`}>
                <span className="text-[11px] font-bold flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  Fecha:
                </span>
                <input
                  type="date"
                  value={accountingCustomDate}
                  onChange={(e) => {
                    setAccountingCustomDate(e.target.value);
                    setAccountingPeriod('custom');
                    loadAccountingReport('custom', e.target.value);
                  }}
                  className="bg-white border border-slate-200 rounded-lg px-1.5 py-0.5 text-xs font-mono font-bold text-slate-800 outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Tarjetas KPI de Totales ($ y Bs) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 mt-4">
              {/* Total $ USD */}
              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/40 p-3.5 rounded-2xl border border-emerald-200/70 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider">
                    Total Vendido ($)
                  </span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-emerald-700 font-mono mt-1">
                  ${(accountingData?.summary?.totalUsd || 0).toFixed(2)}
                </div>
                <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">
                  Tasa fija: 1.000 Bs/$
                </span>
              </div>

              {/* Total Bs */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100/40 p-3.5 rounded-2xl border border-blue-200/70 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-blue-800 font-bold uppercase tracking-wider">
                    Total Vendido (Bs)
                  </span>
                  <Coins className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-blue-700 font-mono mt-1">
                  Bs. {(accountingData?.summary?.totalBs || 0).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <span className="text-[10px] text-blue-600 font-semibold block mt-0.5">
                  Moneda nacional
                </span>
              </div>

              {/* Unidades Vendidas */}
              <div className="bg-gradient-to-br from-amber-50 to-amber-100/40 p-3.5 rounded-2xl border border-amber-200/70 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wider">
                    Unidades Vendidas
                  </span>
                  <Package className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-amber-800 font-mono mt-1">
                  {accountingData?.summary?.totalItemsSold || 0} u.
                </div>
                <span className="text-[10px] text-amber-700 font-semibold block mt-0.5">
                  Artículos despachados
                </span>
              </div>

              {/* Tickets / Ventas Concretadas */}
              <div className="bg-gradient-to-br from-slate-50 to-purple-50 p-3.5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-600 font-bold uppercase tracking-wider">
                    Ventas Concretadas
                  </span>
                  <Receipt className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-800 font-mono mt-1">
                  {accountingData?.summary?.totalSales || 0}
                </div>
                <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">
                  Promedio: ${(
                    accountingData?.summary?.totalSales
                      ? (accountingData.summary.totalUsd / accountingData.summary.totalSales).toFixed(2)
                      : '0.00'
                  )} / venta
                </span>
              </div>
            </div>

            {/* Desglose de Métodos de Pago */}
            <div className="mt-4 pt-3 border-t border-slate-100">
              <span className="text-[11px] font-black text-slate-600 uppercase tracking-wider block mb-2">
                Recaudación por Forma de Pago:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { key: 'Divisas', label: '💵 Divisas ($)', color: 'border-emerald-200 bg-emerald-50/50 text-emerald-800' },
                  { key: 'Pago Móvil', label: '📱 Pago Móvil', color: 'border-blue-200 bg-blue-50/50 text-blue-800' },
                  { key: 'Punto de Venta', label: '💳 Punto de Venta', color: 'border-purple-200 bg-purple-50/50 text-purple-800' },
                  { key: 'Efectivo', label: '🪙 Efectivo Bs', color: 'border-amber-200 bg-amber-50/50 text-amber-800' },
                ].map(method => {
                  const found = accountingData?.summary?.paymentBreakdown?.find(p =>
                    p.method.toLowerCase().includes(method.key.toLowerCase())
                  );
                  const sumUsd = found ? found.sumUsd : 0;
                  const sumBs = found ? found.sumBs : 0;
                  const count = found ? found.count : 0;

                  return (
                    <div key={method.key} className={`p-2.5 rounded-xl border ${method.color} flex flex-col justify-between`}>
                      <span className="text-[10px] font-bold block">{method.label}</span>
                      <div className="mt-1">
                        <span className="text-sm font-black font-mono block">${sumUsd.toFixed(2)}</span>
                        <span className="text-[10px] font-bold opacity-80 font-mono block">
                          Bs. {sumBs.toLocaleString('es-VE')} ({count} ops)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sección de Ventas y Productos Vendidos en Tiempo Real */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-sm mb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
                  <span>Productos Vendidos y Registro de Ventas</span>
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                    {accountingViewMode === 'timeline' ? `${filteredAccountingSales.length} ventas` : `${filteredAccountingProducts.length} productos`}
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  {accountingViewMode === 'timeline'
                    ? 'Historial cronológico ordenado por hora de venta de hoy con montos reales y botón de editar.'
                    : 'Unidades vendidas y monto recaudado en $ y Bs acumulado por cada producto.'}
                </p>
              </div>

              {/* Controles: Selector de Vista, Limpieza de Duplicados y Buscador */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Selector de Modo de Visualización */}
                <div className="bg-slate-100 p-1 rounded-2xl flex items-center border border-slate-200">
                  <button
                    onClick={() => setAccountingViewMode('timeline')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      accountingViewMode === 'timeline'
                        ? 'bg-white text-emerald-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Por Hora ({accountingData?.recentSales?.length || 0})</span>
                  </button>
                  <button
                    onClick={() => setAccountingViewMode('products')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      accountingViewMode === 'products'
                        ? 'bg-white text-emerald-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5 text-slate-600" />
                    <span>Por Producto ({filteredAccountingProducts.length})</span>
                  </button>
                </div>

                {/* Botón Deduplicar Ventas Clonadas */}
                <button
                  onClick={handleCleanDuplicateSales}
                  disabled={cleaningDuplicates}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 hover:border-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
                  title="Deduplica ventas que se hayan enviado repetidas en el mismo segundo y restaura el stock"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${cleaningDuplicates ? 'animate-spin' : ''}`} />
                  <span>{cleaningDuplicates ? 'Limpiando...' : 'Limpiar Duplicados'}</span>
                </button>

                {/* Buscador dentro de Contabilidad */}
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder={accountingViewMode === 'timeline' ? "Buscar por ticket o producto..." : "Filtrar producto..."}
                    value={accountingSearch}
                    onChange={e => setAccountingSearch(e.target.value)}
                    className="w-full bg-slate-100 text-slate-800 placeholder-slate-400 pl-8 pr-7 py-1.5 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  {accountingSearch && (
                    <button
                      onClick={() => setAccountingSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* VISTA 1: CRONOLÓGICA POR HORA DE VENTAS CON BOTÓN DE EDITAR Y PIN 2200 */}
            {accountingViewMode === 'timeline' && (
              <div className="mt-3">
                {accountingLoading ? (
                  <div className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-500" />
                    <p className="text-xs">Cargando ventas del período...</p>
                  </div>
                ) : filteredAccountingSales.length === 0 ? (
                  <div className="py-12 text-center">
                    <Receipt className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                    <h4 className="text-sm font-bold text-slate-700">No hay ventas registradas en este período</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      Las ventas concretadas aparecerán aquí ordenadas por hora con opción a modificarlas o anularlas.
                    </p>
                    <button
                      onClick={() => setActiveTab('pos')}
                      className="mt-3 px-4 py-2 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl shadow-sm"
                    >
                      Ir a Punto de Venta
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredAccountingSales.map((sale) => {
                      const saleDate = new Date(sale.created_at);
                      const timeFormatted = saleDate.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit', hour12: true });
                      const totalUsd = parseFloat(sale.total_usd) || 0;
                      const totalBs = parseFloat(sale.total_bs) || 0;
                      const hasVuelto = (parseFloat(sale.vuelto_usd) > 0 || parseFloat(sale.vuelto_bs) > 0);

                      return (
                        <div
                          key={sale.id}
                          className="bg-slate-50/70 hover:bg-slate-100/60 p-3.5 sm:p-4 rounded-2xl border border-slate-200 transition-all hover:shadow-sm"
                        >
                          {/* Fila Superior: Hora, Ticket, Métodos de Pago, Total y Botón Editar */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-200/80">
                            <div className="flex items-center gap-2 flex-wrap">
                              {/* Hora Formateada en Badge Destacado */}
                              <span className="bg-emerald-500 text-slate-950 font-black px-2.5 py-1 rounded-xl text-xs font-mono shadow-xs flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{timeFormatted}</span>
                              </span>

                              {/* Ticket de Venta */}
                              <span className="font-mono font-black text-slate-800 text-xs px-2 py-0.5 bg-white border border-slate-200 rounded-lg">
                                {sale.sale_number}
                              </span>

                              {/* Métodos de Pago */}
                              {sale.payments && Array.isArray(sale.payments) && sale.payments.length > 0 && (
                                <div className="flex items-center gap-1 flex-wrap">
                                  {sale.payments.map((pay, i) => (
                                    <span key={i} className="text-[10px] bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
                                      {pay.method}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Total de la Venta y Botón de Editar */}
                            <div className="flex items-center justify-between sm:justify-end gap-3">
                              <div className="text-left sm:text-right">
                                <span className="font-mono font-black text-emerald-600 text-base sm:text-lg block leading-none">
                                  ${totalUsd.toFixed(2)}
                                </span>
                                <span className="font-mono text-[11px] font-bold text-slate-500 block mt-0.5">
                                  Bs. {totalBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}
                                </span>
                              </div>

                              {/* Botones de Acción: Editar y Eliminar (con Clave 2200) */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditSale(sale)}
                                  className="px-2.5 py-1.5 bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-300 hover:border-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
                                  title="Editar cantidades o corregir productos de este ticket (PIN 2200)"
                                >
                                  <Edit className="w-3.5 h-3.5 text-amber-600" />
                                  <span>Editar</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStartDeleteSale(sale)}
                                  className="px-2.5 py-1.5 bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-300 hover:border-rose-300 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
                                  title="Eliminar ticket duplicado o erróneo y devolver stock al inventario (PIN 2200)"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                                  <span>Eliminar</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Lista de Productos Vendidos en Este Ticket */}
                          <div className="mt-2.5 space-y-1.5">
                            {sale.items && Array.isArray(sale.items) && sale.items.length > 0 ? (
                              sale.items.map((it, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between gap-2 py-1 px-2 rounded-xl bg-white/70 border border-slate-200/60 text-xs"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <div className="w-7 h-7 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                                      {it.image_url ? (
                                        <img src={it.image_url} alt={it.product_name} className="w-full h-full object-cover" onError={handleImageError} />
                                      ) : (
                                        <Package className="w-3.5 h-3.5 text-slate-400" />
                                      )}
                                    </div>
                                    <span className="font-bold text-slate-800 truncate">
                                      {it.product_name}
                                    </span>
                                    <span className="text-[11px] font-black bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-md">
                                      x{it.quantity}
                                    </span>
                                  </div>

                                  <div className="text-right shrink-0 font-mono">
                                    <span className="text-slate-500 text-[11px] mr-2">
                                      (${parseFloat(it.unit_price_usd).toFixed(2)} c/u)
                                    </span>
                                    <span className="font-bold text-slate-800">
                                      ${parseFloat(it.subtotal_usd).toFixed(2)}
                                    </span>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-xs text-slate-400 italic">
                                {sale.items_count} producto(s) registrado(s) en ticket
                              </p>
                            )}
                          </div>

                          {/* Vuelto Entregado si aplica */}
                          {hasVuelto && (
                            <div className="mt-2 pt-1.5 border-t border-slate-200/60 flex items-center gap-2 text-[11px] text-amber-800 font-mono">
                              <span className="font-bold">🔄 Vuelto Entregado:</span>
                              {parseFloat(sale.vuelto_usd) > 0 && <span>${parseFloat(sale.vuelto_usd).toFixed(2)}</span>}
                              {parseFloat(sale.vuelto_usd) > 0 && parseFloat(sale.vuelto_bs) > 0 && <span>•</span>}
                              {parseFloat(sale.vuelto_bs) > 0 && <span>Bs. {parseFloat(sale.vuelto_bs).toLocaleString('es-VE', { minimumFractionDigits: 2 })}</span>}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* VISTA 2: RESUMEN ACUMULADO POR PRODUCTO */}
            {accountingViewMode === 'products' && (
              <div className="mt-3">
                {accountingLoading ? (
                  <div className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-500" />
                    <p className="text-xs">Cargando reporte de productos vendidos...</p>
                  </div>
                ) : filteredAccountingProducts.length === 0 ? (
                  <div className="py-12 text-center">
                    <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                    <h4 className="text-sm font-bold text-slate-700">No hay productos vendidos en este período</h4>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 mt-2">
                    {filteredAccountingProducts.map((p, idx) => (
                      <div
                        key={`${p.productId || idx}-${p.productName}`}
                        className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50/70 px-2 rounded-2xl transition-all"
                      >
                        {/* Foto 1:1 Cuadrada Centrada y Nombres */}
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                          <div className="w-14 h-14 sm:w-16 sm:h-16 aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center shadow-inner">
                            <img
                              src={p.imageUrl || PRESET_IMAGES[0].url}
                              alt={p.productName}
                              className="w-full h-full object-cover object-center"
                              onError={handleImageError}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-md uppercase">
                                {p.category}
                              </span>
                              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                                {p.totalQuantity} {p.totalQuantity === 1 ? 'unidad' : 'unidades'}
                              </span>
                            </div>
                            <h4 className="text-sm font-black text-slate-800 truncate mt-0.5">
                              {p.productName}
                            </h4>
                            <span className="text-[11px] text-slate-400 font-mono block mt-0.5">
                              P. Unit: ${p.unitPriceUsd.toFixed(2)} / {p.unitPriceBs.toLocaleString('es-VE')} Bs
                            </span>
                          </div>
                        </div>

                        {/* Total Recaudado por Producto ($ y Bs) */}
                        <div className="flex items-center justify-between w-full sm:w-auto gap-4 pl-16 sm:pl-0">
                          <div className="text-left sm:text-right">
                            <span className="text-[10px] text-slate-400 font-bold uppercase block leading-none">
                              Subtotal Recaudado
                            </span>
                            <div className="text-base sm:text-lg font-black text-emerald-600 font-mono mt-0.5">
                              ${p.totalUsd.toFixed(2)}
                            </div>
                            <div className="text-xs font-bold text-slate-500 font-mono">
                              Bs. {p.totalBs.toLocaleString('es-VE', { minimumFractionDigits: 2 })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Historial de Cierres Diarios Oficiales */}
          {showClosingsHistory && (
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-sm mt-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-amber-600" />
                  <h3 className="text-base font-black text-slate-800">
                    Historial de Cierres Diarios Oficiales
                  </h3>
                  <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                    {closingsHistory.length} registros
                  </span>
                </div>
                <button
                  onClick={loadClosingsHistory}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Actualizar
                </button>
              </div>

              {closingsHistory.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs">
                  No hay cierres de caja registrados aún. Haz clic en "Cierre de Caja" para generar el primer cierre oficial.
                </div>
              ) : (
                <div className="space-y-3">
                  {closingsHistory.map(c => {
                    const closingDate = new Date(c.created_at);
                    const dateFormatted = closingDate.toLocaleDateString('es-VE', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
                    const timeFormatted = closingDate.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
                    const variance = c.difference_usd !== null && c.difference_usd !== undefined ? parseFloat(c.difference_usd) : null;

                    return (
                      <div key={c.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all text-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-slate-800 text-sm">{c.closing_date}</span>
                            <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-bold">
                              {c.cashier_name || 'Cajero Principal'}
                            </span>
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Reporte Telegram
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {dateFormatted} - {timeFormatted}
                          </span>
                        </div>

                        {/* Comparación Turnos y Total Consolidado */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-2.5">
                          <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 font-bold block uppercase">Turno 1 (Día)</span>
                            <div className="text-sm font-black text-slate-700 font-mono mt-0.5">
                              ${parseFloat(c.shift1_total_usd || 0).toFixed(2)}
                            </div>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              Bs. {parseFloat(c.shift1_total_bs || 0).toLocaleString('es-VE')} ({c.shift1_tickets_count || 0} tickets)
                            </span>
                          </div>

                          <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 font-bold block uppercase">Turno 2 (Noche)</span>
                            <div className="text-sm font-black text-slate-700 font-mono mt-0.5">
                              ${parseFloat(c.shift2_total_usd || 0).toFixed(2)}
                            </div>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              Bs. {parseFloat(c.shift2_total_bs || 0).toLocaleString('es-VE')} ({c.shift2_tickets_count || 0} tickets)
                            </span>
                          </div>

                          <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                            <span className="text-[10px] text-emerald-800 font-bold block uppercase">Total Consolidado Día</span>
                            <div className="text-base font-black text-emerald-700 font-mono mt-0.5">
                              ${parseFloat(c.day_total_usd || 0).toFixed(2)}
                            </div>
                            <span className="text-[10px] text-emerald-600 block font-mono font-bold">
                              Bs. {parseFloat(c.day_total_bs || 0).toLocaleString('es-VE')} ({c.day_tickets_count || 0} tickets)
                            </span>
                          </div>
                        </div>

                        {/* Arqueo y Notas */}
                        <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-2">
                            {c.cash_drawer_usd !== null && c.cash_drawer_usd !== undefined && (
                              <span className="text-slate-600">
                                💵 Efectivo en Caja: <strong className="font-mono">${parseFloat(c.cash_drawer_usd).toFixed(2)}</strong>
                              </span>
                            )}
                            {variance !== null && (
                              <span className={`px-2 py-0.5 rounded font-bold font-mono ${
                                variance === 0
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : variance > 0
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}>
                                {variance === 0 ? '✓ Cuadre Perfecto' : variance > 0 ? `+ Sobrante: $${variance.toFixed(2)}` : `- Faltante: -$${Math.abs(variance).toFixed(2)}`}
                              </span>
                            )}
                          </div>
                          {c.notes && (
                            <span className="text-slate-500 italic truncate max-w-xs">
                              Nota: {c.notes}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* ============================================================ */}
      {/* 4. BARRA INFERIOR FIJA (SOLO EN MODO POS / VENTA)             */}
      {/* ============================================================ */}
      {activeTab === 'pos' && (
        <>
          {/* Overlay para cerrar el desplegable al tocar fuera */}
          {showCartDropdown && (
            <div
              className="fixed inset-0 z-30 bg-black/40 backdrop-blur-[1px]"
              onClick={() => setShowCartDropdown(false)}
            />
          )}

          <footer className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md text-white border-t border-slate-800 shadow-2xl px-3 py-2.5 sm:px-6">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5 relative">
              {/* Total Acumulado en Vivo */}
              <div className="w-full md:w-auto flex items-center justify-between md:justify-start gap-4">
                <div className="relative flex items-center gap-2">
                  {/* Botón Carrito interactivo para abrir lista desplegable */}
                  <button
                    type="button"
                    onClick={() => setShowCartDropdown(prev => !prev)}
                    title="Ver productos seleccionados en el carrito"
                    className={`p-2.5 rounded-xl border transition-all flex items-center justify-center relative cursor-pointer active:scale-95 ${
                      showCartDropdown
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                        : totalItemsCount > 0
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    <ShoppingCart className="w-6 h-6" />
                    {totalItemsCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-slate-950 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-in zoom-in-50">
                        {totalItemsCount > 99 ? '99+' : totalItemsCount}
                      </span>
                    )}
                  </button>

                  <div
                    onClick={() => totalItemsCount > 0 && setShowCartDropdown(prev => !prev)}
                    className={totalItemsCount > 0 ? "cursor-pointer select-none" : "select-none"}
                  >
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block leading-none">
                      {totalItemsCount} {totalItemsCount === 1 ? 'producto' : 'productos'} seleccionados
                    </span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono tracking-tight leading-none">
                        ${totalUsd.toFixed(2)}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-300 font-mono">
                        ({totalBs.toLocaleString('es-VE')} Bs)
                      </span>
                    </div>
                  </div>

                  {/* ============================================================ */}
                  {/* LISTA DESPLEGABLE FLOTANTE DE PRODUCTOS EN CARRITO           */}
                  {/* ============================================================ */}
                  {showCartDropdown && (
                    <div className="absolute bottom-full left-0 mb-3 w-[92vw] max-w-sm sm:w-96 bg-slate-900/98 text-white border border-slate-700/80 shadow-2xl rounded-2xl p-4 z-50 backdrop-blur-xl animate-in slide-in-from-bottom-2 duration-200">
                      {/* Header del Desplegable */}
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
                            <ShoppingCart className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-slate-100 leading-none">Productos en Carrito</h4>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {totalItemsCount} {totalItemsCount === 1 ? 'unidad seleccionada' : 'unidades seleccionadas'}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowCartDropdown(false)}
                          className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                          title="Cerrar lista"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Lista de Productos */}
                      {totalItemsCount === 0 ? (
                        <div className="py-8 text-center space-y-2">
                          <div className="w-12 h-12 rounded-2xl bg-slate-800/80 text-slate-500 flex items-center justify-center mx-auto border border-slate-700/50">
                            <Package className="w-6 h-6" />
                          </div>
                          <p className="text-xs font-bold text-slate-300">El carrito está vacío</p>
                          <p className="text-[11px] text-slate-500 max-w-[220px] mx-auto">
                            Selecciona productos del catálogo para comenzar una venta.
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="max-h-60 sm:max-h-72 overflow-y-auto space-y-2.5 pr-1 divide-y divide-slate-800/60">
                            {Object.entries(cart).map(([idStr, qty]) => {
                              if (qty <= 0) return null;
                              const id = parseInt(idStr, 10);
                              const prod = products.find(p => p.id === id);
                              if (!prod) return null;
                              const itemTotalUsd = prod.price_usd * qty;
                              const itemTotalBs = itemTotalUsd * exchangeRate;

                              return (
                                <div key={id} className="pt-2.5 first:pt-0 flex items-center justify-between gap-2">
                                  {/* Info e Imagen */}
                                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                    {prod.image_url ? (
                                      <img
                                        src={prod.image_url}
                                        alt={prod.name}
                                        className="w-10 h-10 object-cover rounded-lg bg-slate-800 border border-slate-700/80 shrink-0"
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700/80 flex items-center justify-center text-slate-400 shrink-0">
                                        <Package className="w-5 h-5" />
                                      </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <h5 className="text-xs font-bold text-slate-200 truncate leading-tight" title={prod.name}>
                                        {prod.name}
                                      </h5>
                                      <div className="flex items-baseline gap-1.5 mt-0.5">
                                        <span className="text-[11px] font-mono font-bold text-emerald-400">
                                          ${prod.price_usd.toFixed(2)}
                                        </span>
                                        <span className="text-[10px] font-mono text-slate-400">
                                          c/u
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Controles de Cantidad y Subtotal */}
                                  <div className="flex items-center gap-2 shrink-0">
                                    <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5">
                                      <button
                                        type="button"
                                        onClick={() => updateQuantity(id, -1)}
                                        className="w-6 h-6 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors active:scale-90"
                                        title="Restar 1"
                                      >
                                        <Minus className="w-3 h-3" />
                                      </button>
                                      <span className="w-7 text-center font-mono font-bold text-xs text-white">
                                        {qty}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => updateQuantity(id, 1)}
                                        className="w-6 h-6 flex items-center justify-center text-emerald-400 hover:text-emerald-300 hover:bg-slate-700 rounded transition-colors active:scale-90"
                                        title="Sumar 1"
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                    </div>

                                    <div className="text-right min-w-[50px]">
                                      <span className="text-xs font-black font-mono text-slate-100 block leading-none">
                                        ${itemTotalUsd.toFixed(2)}
                                      </span>
                                      <span className="text-[10px] font-mono text-slate-400">
                                        {itemTotalBs.toLocaleString('es-VE', { maximumFractionDigits: 0 })} Bs
                                      </span>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => setDirectQuantity(id, 0)}
                                      className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors"
                                      title="Quitar producto"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Footer del Desplegable */}
                          <div className="mt-3 pt-3 border-t border-slate-800 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-400 font-semibold uppercase">Total acumulado:</span>
                              <div className="text-right">
                                <span className="text-base font-black font-mono text-emerald-400 block leading-none">
                                  ${totalUsd.toFixed(2)}
                                </span>
                                <span className="text-[11px] font-mono text-slate-300 font-bold">
                                  ({totalBs.toLocaleString('es-VE')} Bs)
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  clearCart();
                                }}
                                className="px-3 py-2 bg-slate-800 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/30 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Vaciar</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setShowCartDropdown(false);
                                  handleOpenPayment();
                                }}
                                className="flex-1 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs sm:text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4 text-slate-950" />
                                <span>CONFIRMAR COMPRA</span>
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>

              {/* Botón rápido cancelar */}
              {totalItemsCount > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 rounded-lg border border-rose-500/20 transition-all active:scale-95 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Cancelar</span>
                </button>
              )}
            </div>

            {/* Botones de Acción */}
            <div className="w-full md:w-auto flex items-center gap-2">
              {/* Botón Solicitar Reporte */}
              <button
                onClick={handleOpenReport}
                className="flex-1 md:flex-none px-3.5 py-3 bg-slate-800 hover:bg-slate-700 text-sky-400 font-bold rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 text-xs sm:text-sm transition-all active:scale-95"
              >
                <FileText className="w-4 h-4" />
                <span>Reporte</span>
              </button>

              {/* Botón Verde Concretar Venta */}
              <button
                onClick={handleOpenPayment}
                disabled={totalItemsCount === 0}
                className={`flex-2 md:flex-none px-5 py-3 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 ${
                  totalItemsCount > 0
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 text-slate-950" />
                <span>CONCRETAR VENTA</span>
              </button>
            </div>
          </div>
        </footer>
        </>
      )}

      {/* ============================================================ */}
      {/* MODAL: ENTRADA DE MERCANCÍA / PROVEEDOR (AUMENTO EN LOTE)   */}
      {/* ============================================================ */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-3xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl animate-in slide-in-from-bottom duration-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-2xl">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-800">Registrar Entrada de Mercancía</h3>
                  <p className="text-xs text-slate-500">
                    Control de bultos/cajas, costo por lote, costo unitario y margen de ganancia real
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBatchModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBatch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Proveedor / Distribuidor</label>
                  <input
                    type="text"
                    required
                    value={batchForm.provider_name}
                    onChange={e => setBatchForm(prev => ({ ...prev, provider_name: e.target.value }))}
                    placeholder="Ej: Distribuidora Polar, Mayorista El Rey..."
                    className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">N° de Factura / Nota (Opcional)</label>
                  <input
                    type="text"
                    value={batchForm.invoice_number}
                    onChange={e => setBatchForm(prev => ({ ...prev, invoice_number: e.target.value }))}
                    placeholder="Ej: FAC-9842 o NE-102"
                    className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Notas del despacho (Opcional)</label>
                <input
                  type="text"
                  value={batchForm.notes}
                  onChange={e => setBatchForm(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Ej: Despacho de brazos de cigarros y cajas de refrescos"
                  className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              {/* Lista de Productos del Lote */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-black text-slate-800 uppercase block">
                    Productos que llegaron en este pedido ({batchForm.items.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => setBatchForm(prev => ({
                      ...prev,
                      items: [
                        ...prev.items,
                        {
                          product_id: '',
                          product_name: '',
                          pack_qty: '1',
                          units_per_pack: '10',
                          quantity: '10',
                          cost_per_pack_usd: '10',
                          cost_usd: '1',
                          sale_price_usd: '2.20'
                        }
                      ]
                    }))}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Agregar otro producto
                  </button>
                </div>

                <div className="space-y-3 max-h-[46vh] overflow-y-auto pr-1">
                  {batchForm.items.map((item, idx) => {
                    const packQty = Math.max(1, parseInt(item.pack_qty, 10) || 1);
                    const unitsPerPack = Math.max(1, parseInt(item.units_per_pack, 10) || 1);
                    const totalUnits = parseInt(item.quantity, 10) || (packQty * unitsPerPack);

                    const costPack = parseFloat(item.cost_per_pack_usd) || 0;
                    const costUnit = parseFloat(item.cost_usd) || (unitsPerPack > 0 ? costPack / unitsPerPack : 0);
                    const priceUnit = parseFloat(item.sale_price_usd) || 0;

                    const profitUnit = priceUnit - costUnit;
                    const margin = priceUnit > 0 ? ((profitUnit / priceUnit) * 100).toFixed(1) : '0';
                    const totalProfitBatch = profitUnit * totalUnits;

                    return (
                      <div key={idx} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5 relative">
                        {batchForm.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setBatchForm(prev => ({
                              ...prev,
                              items: prev.items.filter((_, i) => i !== idx)
                            }))}
                            className="absolute top-2.5 right-2.5 text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                            title="Eliminar fila"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}

                        {/* Selección / Nombre del Producto */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pr-8 sm:pr-0">
                          <div>
                            <span className="text-[10px] font-bold text-slate-600 block mb-0.5">Seleccionar Producto Existente</span>
                            <select
                              value={item.product_id}
                              onChange={e => {
                                const pid = e.target.value;
                                const prod = products.find(p => p.id === parseInt(pid, 10));
                                setBatchForm(prev => {
                                  const nItems = [...prev.items];
                                  const costVal = prod?.cost_usd ? prod.cost_usd.toString() : nItems[idx].cost_usd;
                                  const currentUnitsPerPack = parseInt(nItems[idx].units_per_pack, 10) || 1;
                                  const computedPackCost = (parseFloat(costVal || 0) * currentUnitsPerPack).toFixed(2);

                                  nItems[idx] = {
                                    ...nItems[idx],
                                    product_id: pid,
                                    product_name: prod ? prod.name : nItems[idx].product_name,
                                    cost_usd: costVal,
                                    cost_per_pack_usd: computedPackCost,
                                    sale_price_usd: prod ? prod.price_usd.toString() : nItems[idx].sale_price_usd
                                  };
                                  return { ...prev, items: nItems };
                                });
                              }}
                              className="w-full bg-white px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none"
                            >
                              <option value="">-- O escribir producto nuevo --</option>
                              {products.map(p => (
                                <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-600 block mb-0.5">Nombre del Producto</span>
                            <input
                              type="text"
                              required
                              value={item.product_name}
                              onChange={e => {
                                const val = e.target.value;
                                setBatchForm(prev => {
                                  const nItems = [...prev.items];
                                  nItems[idx] = { ...nItems[idx], product_name: val };
                                  return { ...prev, items: nItems };
                                });
                              }}
                              placeholder="Ej: Cigarros Marlboro Rojo (Cajetilla)"
                              className="w-full bg-white px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Campos de Bultos / Cajas y Unidades */}
                        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                          <div>
                            <span className="text-[10px] font-bold text-slate-600 block mb-0.5" title="Bultos, cajas o brazos recibidos">
                              Bultos / Cajas
                            </span>
                            <input
                              type="number"
                              required
                              min="1"
                              value={item.pack_qty || '1'}
                              onChange={e => {
                                const pQty = e.target.value;
                                setBatchForm(prev => {
                                  const nItems = [...prev.items];
                                  const uPerPack = parseInt(nItems[idx].units_per_pack, 10) || 1;
                                  const totalCalc = (parseInt(pQty, 10) || 1) * uPerPack;
                                  nItems[idx] = {
                                    ...nItems[idx],
                                    pack_qty: pQty,
                                    quantity: totalCalc.toString()
                                  };
                                  return { ...prev, items: nItems };
                                });
                              }}
                              placeholder="1"
                              className="w-full bg-white px-2 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:outline-none"
                            />
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-slate-600 block mb-0.5" title="Unidades que contiene cada bulto/caja">
                              Unid. x Bulto
                            </span>
                            <input
                              type="number"
                              required
                              min="1"
                              value={item.units_per_pack || '10'}
                              onChange={e => {
                                const uVal = e.target.value;
                                setBatchForm(prev => {
                                  const nItems = [...prev.items];
                                  const pQty = parseInt(nItems[idx].pack_qty, 10) || 1;
                                  const parsedUnits = Math.max(1, parseInt(uVal, 10) || 1);
                                  const totalCalc = pQty * parsedUnits;
                                  const pCost = parseFloat(nItems[idx].cost_per_pack_usd) || 0;
                                  const uCost = pCost > 0 ? (pCost / parsedUnits).toFixed(2) : nItems[idx].cost_usd;

                                  nItems[idx] = {
                                    ...nItems[idx],
                                    units_per_pack: uVal,
                                    quantity: totalCalc.toString(),
                                    cost_usd: uCost
                                  };
                                  return { ...prev, items: nItems };
                                });
                              }}
                              placeholder="10"
                              className="w-full bg-white px-2 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:outline-none"
                            />
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-indigo-700 block mb-0.5 font-bold" title="Total de unidades que se sumarán al inventario">
                              Total Unidades
                            </span>
                            <input
                              type="number"
                              required
                              min="1"
                              value={item.quantity}
                              onChange={e => {
                                const val = e.target.value;
                                setBatchForm(prev => {
                                  const nItems = [...prev.items];
                                  nItems[idx] = { ...nItems[idx], quantity: val };
                                  return { ...prev, items: nItems };
                                });
                              }}
                              placeholder="10"
                              className="w-full bg-indigo-50/70 border border-indigo-200 text-indigo-900 px-2 py-1.5 rounded-xl text-xs font-black font-mono focus:outline-none"
                            />
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-slate-600 block mb-0.5" title="Costo total de la caja o bulto">
                              Costo Bulto ($)
                            </span>
                            <input
                              type="number"
                              step="0.01"
                              value={item.cost_per_pack_usd || ''}
                              onChange={e => {
                                const val = e.target.value;
                                setBatchForm(prev => {
                                  const nItems = [...prev.items];
                                  const uPerPack = Math.max(1, parseInt(nItems[idx].units_per_pack, 10) || 1);
                                  const cPack = parseFloat(val) || 0;
                                  const unitC = cPack > 0 ? (cPack / uPerPack).toFixed(2) : '';

                                  nItems[idx] = {
                                    ...nItems[idx],
                                    cost_per_pack_usd: val,
                                    cost_usd: unitC
                                  };
                                  return { ...prev, items: nItems };
                                });
                              }}
                              placeholder="10.00"
                              className="w-full bg-white px-2 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:outline-none"
                            />
                            {costPack > 0 && (
                              <span className="text-[9px] font-mono text-slate-500 font-semibold block mt-0.5 truncate">
                                ≈ Bs. {(costPack * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            )}
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-slate-600 block mb-0.5" title="Costo de cada unidad individual">
                              Costo Unid ($)
                            </span>
                            <input
                              type="number"
                              step="0.01"
                              value={item.cost_usd}
                              onChange={e => {
                                const val = e.target.value;
                                setBatchForm(prev => {
                                  const nItems = [...prev.items];
                                  const uPerPack = Math.max(1, parseInt(nItems[idx].units_per_pack, 10) || 1);
                                  const unitC = parseFloat(val) || 0;
                                  const packC = unitC > 0 ? (unitC * uPerPack).toFixed(2) : '';

                                  nItems[idx] = {
                                    ...nItems[idx],
                                    cost_usd: val,
                                    cost_per_pack_usd: packC
                                  };
                                  return { ...prev, items: nItems };
                                });
                              }}
                              placeholder="1.00"
                              className="w-full bg-white px-2 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:outline-none"
                            />
                            {costUnit > 0 && (
                              <span className="text-[9px] font-mono text-slate-500 font-semibold block mt-0.5 truncate">
                                ≈ Bs. {(costUnit * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            )}
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-emerald-700 block mb-0.5" title="Precio final de venta al cliente en la tienda">
                              PVP Venta ($)
                            </span>
                            <input
                              type="number"
                              step="0.01"
                              value={item.sale_price_usd}
                              onChange={e => {
                                const val = e.target.value;
                                setBatchForm(prev => {
                                  const nItems = [...prev.items];
                                  nItems[idx] = { ...nItems[idx], sale_price_usd: val };
                                  return { ...prev, items: nItems };
                                });
                              }}
                              placeholder="2.20"
                              className="w-full bg-emerald-50/70 border border-emerald-300 text-emerald-950 px-2 py-1.5 rounded-xl text-xs font-black font-mono focus:outline-none"
                            />
                            {priceUnit > 0 && (
                              <span className="text-[9px] font-mono text-emerald-700 font-bold block mt-0.5 truncate">
                                ≈ Bs. {(priceUnit * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Barra de Cálculos en Tiempo Real (Reflejados en $ USD y Bs de forma automática) */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 px-3 py-2 bg-slate-100/90 rounded-xl text-slate-700 text-xs border border-slate-200">
                          <div>
                            <span className="text-[10px] text-slate-500 block font-bold uppercase">Costo Unitario:</span>
                            <span className="font-mono font-black text-slate-900">${costUnit.toFixed(2)} USD</span>
                            <span className="text-[10px] font-mono text-slate-600 block">
                              Bs. {(costUnit * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block font-bold uppercase">PVP Venta:</span>
                            <span className="font-mono font-black text-emerald-700">${priceUnit.toFixed(2)} USD</span>
                            <span className="text-[10px] font-mono text-emerald-800 block font-bold">
                              Bs. {(priceUnit * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block font-bold uppercase">Ganancia c/u:</span>
                            <span className="font-mono font-black text-emerald-700">+${profitUnit.toFixed(2)} USD</span>
                            <span className="text-[10px] font-mono text-emerald-800 block">
                              +Bs. {(profitUnit * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({margin}%)
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-indigo-700 block font-bold uppercase">Ganancia Lote:</span>
                            <span className="font-mono font-black text-indigo-800">+${totalProfitBatch.toFixed(2)} USD</span>
                            <span className="text-[10px] font-mono text-indigo-900 block font-bold">
                              +Bs. {(totalProfitBatch * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowBatchModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingBatch}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 shadow-md transition-all active:scale-95"
                >
                  {savingBatch ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{savingBatch ? 'Guardando Entrada...' : 'Registrar e Incrementar Stock'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ============================================================ */}
      {/* MODAL: CALCULADORA RÁPIDA DE ALMACÉN (TASA OFICIAL BCV)     */}
      {/* ============================================================ */}
      <QuickCalculatorModal
        isOpen={showQuickCalculator}
        onClose={() => setShowQuickCalculator(false)}
        bcvDolar={bcvDolar}
        bcvEuro={bcvEuro}
        setBcvDolar={setBcvDolar}
        setBcvEuro={setBcvEuro}
        bcvSource={bcvSource}
        bcvLastUpdated={bcvLastUpdated}
        bcvLoading={bcvLoading}
        onRefreshRates={() => fetchBcvRate(true)}
      />

      {/* ============================================================ */}
      {/* 5. MODAL AGREGAR / EDITAR PRODUCTO (ALMACÉN)                 */}
      {/* ============================================================ */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl animate-in slide-in-from-bottom duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  {editingProduct ? <Edit className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-800">
                    {editingProduct ? 'Editar Producto' : 'Agregar Nuevo Producto'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Se actualizará en tiempo real y se guardará en GitHub
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowProductModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSaveProduct} className="mt-4 space-y-3.5">
              {/* Nombre */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Nombre del Producto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Doritos Mega Queso 150g"
                  value={productForm.name}
                  onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Precio y Stock */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Precio ($ USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      step="0.05"
                      required
                      placeholder="1.50"
                      value={productForm.price_usd}
                      onChange={e => setProductForm({ ...productForm, price_usd: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-7 pr-3 py-2.5 text-sm font-black font-mono focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  {productForm.price_usd && !isNaN(productForm.price_usd) && (
                    <span className="text-[11px] font-bold text-slate-500 block mt-1 font-mono">
                      = {(parseFloat(productForm.price_usd) * exchangeRate).toLocaleString('es-VE')} Bs
                    </span>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Cantidad en Stock
                  </label>
                  <input
                    type="number"
                    placeholder="20"
                    value={productForm.stock}
                    onChange={e => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-black font-mono focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Categoría con chips sugeridos */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Categoría
                </label>
                <input
                  type="text"
                  placeholder="Ej: Snacks, Bebidas, Golosinas"
                  value={productForm.category}
                  onChange={e => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {(categoriesList.length > 0 ? categoriesList.map(c => c.name) : COMMON_CATEGORIES).map(cat => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setProductForm({ ...productForm, category: cat })}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                        productForm.category === cat
                          ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(true)}
                    className="text-[10px] font-bold px-2.5 py-1 rounded-lg border border-dashed border-emerald-500 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100 transition-all flex items-center gap-1"
                    title="Crear o editar categorías"
                  >
                    <Plus className="w-3 h-3 text-emerald-600" />
                    <span>Gestionar</span>
                  </button>
                </div>
              </div>

              {/* Imagen del Producto */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    URL de Imagen del Producto
                  </label>
                  {/* Botón para subir desde el dispositivo directamente a Git */}
                  <label
                    htmlFor="device-image-upload"
                    className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-lg text-xs border border-emerald-300 transition-all active:scale-95 shadow-sm ${
                      uploadingImage ? 'opacity-50 pointer-events-none' : ''
                    }`}
                    title="Tomar foto con la cámara o seleccionar de la galería de este dispositivo"
                  >
                    {uploadingImage ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                        <span>Subiendo a Git...</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Subir desde dispositivo</span>
                      </>
                    )}
                  </label>
                  <input
                    type="file"
                    id="device-image-upload"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageFileUpload}
                    disabled={uploadingImage}
                  />
                </div>

                <div className="relative">
                  <input
                    type="url"
                    placeholder="https://... o pulsa 'Subir desde dispositivo'"
                    value={productForm.image_url}
                    onChange={e => setProductForm({ ...productForm, image_url: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none pr-8"
                  />
                  {productForm.image_url && (
                    <button
                      type="button"
                      onClick={() => setProductForm({ ...productForm, image_url: '' })}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                      title="Limpiar imagen"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Vista Previa de Imagen (Contenedor 1:1 Cuadrado) */}
                {productForm.image_url && (
                  <div className="mt-2 flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="w-14 h-14 aspect-square rounded-xl overflow-hidden bg-slate-200 border border-slate-300 shrink-0 flex items-center justify-center">
                      <img
                        src={productForm.image_url}
                        alt="Vista previa"
                        className="w-full h-full object-cover object-center"
                        onError={handleImageError}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] text-slate-400 font-bold block">Vista previa activa</span>
                      <span className="text-xs font-bold text-slate-700 truncate block">
                        {productForm.name || 'Producto'}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-mono truncate block">
                        {productForm.image_url.includes('raw.githubusercontent.com')
                          ? '✓ Guardada en repositorio GitHub'
                          : productForm.image_url.startsWith('/uploads')
                          ? '✓ Guardada localmente'
                          : 'Enlace externo web'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Galería de imágenes rápidas */}
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      O toca una imagen de muestra rápida:
                    </span>
                    {recentImages.length > 0 && (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {recentImages.length} en GitHub
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 max-h-40 overflow-y-auto p-1.5 bg-slate-50 rounded-xl border border-slate-200">
                    {/* Imágenes más recientes subidas al repositorio */}
                    {recentImages.map((imgItem, idx) => (
                      <button
                        type="button"
                        key={`recent-${idx}`}
                        onClick={() => setProductForm({ ...productForm, image_url: imgItem.url })}
                        className={`relative rounded-lg overflow-hidden border aspect-square p-0.5 transition-all group ${
                          productForm.image_url === imgItem.url
                            ? 'ring-2 ring-emerald-500 border-emerald-500 scale-95 shadow-sm'
                            : 'border-slate-200 hover:opacity-80'
                        }`}
                        title={`GitHub: ${imgItem.name}`}
                      >
                        <img
                          src={imgItem.localUrl || imgItem.url}
                          alt={imgItem.name}
                          className="w-full h-full object-cover rounded"
                          onError={handleImageError}
                        />
                        <span className="absolute bottom-0 right-0 bg-emerald-700/90 text-white text-[8px] font-bold px-1 rounded-tl leading-tight">
                          git
                        </span>
                      </button>
                    ))}

                    {/* Presets iniciales */}
                    {PRESET_IMAGES.map((preset, idx) => (
                      <button
                        type="button"
                        key={`preset-${idx}`}
                        onClick={() => setProductForm({ ...productForm, image_url: preset.url })}
                        className={`relative rounded-lg overflow-hidden border aspect-square p-0.5 transition-all ${
                          productForm.image_url === preset.url
                            ? 'ring-2 ring-emerald-500 border-emerald-500 scale-95 shadow-sm'
                            : 'border-slate-200 hover:opacity-80'
                        }`}
                        title={preset.label}
                      >
                        <img src={preset.url} alt={preset.label} className="w-full h-full object-cover rounded" onError={handleImageError} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Botones Guardar */}
              <div className="mt-5 flex gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 active:scale-95"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="flex-2 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
                >
                  {savingProduct ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{editingProduct ? 'Actualizar Producto' : 'Guardar y Subir a GitHub'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 6. MODAL DE PAGO (BOTTOM SHEET EN MÓVIL)                      */}
      {/* ============================================================ */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl animate-in slide-in-from-bottom duration-200">
            {/* Header del Modal */}
            <div className="flex items-center justify-between border-b pb-3.5">
              <div>
                <h2 className="text-lg font-black text-slate-800">Concretar Venta</h2>
                <p className="text-xs text-slate-500">Seleccione la forma de pago</p>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Resumen Total de la Venta o Servicio */}
            {serviceSale && (
              <div className="my-2.5 p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    {serviceSale.service_type === 'recarga' ? (
                      <Phone className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Banknote className="w-4 h-4 text-amber-600" />
                    )}
                    {serviceSale.title}
                  </span>
                  <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-lg text-[10px]">
                    +20% Ganancia
                  </span>
                </div>
                {serviceSale.totalChargedBs && (
                  <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                    <span>Cobro total al cliente:</span>
                    <span className="font-bold text-slate-700 font-mono">
                      Bs. {Number(serviceSale.totalChargedBs).toLocaleString('es-VE')} (${Number(serviceSale.totalChargedUsd).toFixed(2)})
                    </span>
                  </div>
                )}
              </div>
            )}
            <div className="my-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-emerald-800 uppercase block">
                  {serviceSale ? 'Ganancia a Registrar (20%)' : 'Total a Cobrar'}
                </span>
                <span className="text-3xl font-black text-emerald-700 font-mono">${currentSaleUsd.toFixed(2)}</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-emerald-600 font-bold block">
                  {serviceSale ? 'Ganancia en Bs' : 'En Bolívares'}
                </span>
                <span className="text-lg font-black text-emerald-800 font-mono">
                  {currentSaleBs.toLocaleString('es-VE')} Bs
                </span>
              </div>
            </div>

            {/* Opciones de Pago (Selección Múltiple y Pago Mixto) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                  Formas de Pago:
                </label>
                {selectedPaymentKeys.length > 1 && (
                  <span className="text-[11px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full">
                    Pago Mixto Activo ({selectedPaymentKeys.length})
                  </span>
                )}
              </div>

              {selectedPaymentKeys.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-900 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-800 leading-snug">
                    Selecciona la forma de pago con la que el cliente cancelará su compra.
                  </p>
                </div>
              )}

              {selectedPaymentKeys.length > 1 && (
                <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 text-xs text-sky-900 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-sky-800 leading-snug">
                    Ingresa el monto correspondiente a cada forma de pago hasta completar el total de <strong>${totalUsd.toFixed(2)}</strong>.
                  </p>
                </div>
              )}

              {/* 1. Divisas $ */}
              <div
                onClick={() => togglePaymentMethod('divisas')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethods.divisas.selected
                    ? 'border-emerald-500 bg-emerald-50/40 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Divisas ($ Efectivo)</h4>
                      <p className="text-[11px] text-slate-500">Billetes en USD</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={paymentMethods.divisas.selected}
                    onChange={() => {}}
                    className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                  />
                </div>

                {/* Monto específico si es pago mixto */}
                {paymentMethods.divisas.selected && selectedPaymentKeys.length > 1 && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 pt-3 border-t border-emerald-200/60 grid grid-cols-2 gap-2"
                  >
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">
                        Monto ($ USD):
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={paymentMethods.divisas.amountUsd}
                          onChange={(e) => handlePaymentAmountChangeUsd('divisas', e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-white pl-6 pr-2 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] font-bold text-slate-600 block">
                          Monto (Bs):
                        </label>
                        <button
                          type="button"
                          onClick={() => handleAssignRemaining('divisas')}
                          className="text-[9px] font-black uppercase text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-1.5 py-0.5 rounded active:scale-95 transition-all"
                        >
                          Restante
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type="number"
                          step="1"
                          value={paymentMethods.divisas.amountBs}
                          onChange={(e) => handlePaymentAmountChangeBs('divisas', e.target.value)}
                          placeholder="0"
                          className="w-full bg-white px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Input de Monto Recibido para cálculo de vuelto */}
              {paymentMethods.divisas.selected && (
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      Efectivo USD entregado por cliente:
                    </label>
                    <span className="text-[10px] font-semibold text-slate-500">Para vuelto</span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      step="0.5"
                      value={cashReceivedUsd}
                      onChange={e => setCashReceivedUsd(e.target.value)}
                      placeholder={selectedPaymentKeys.length > 1 ? (paymentMethods.divisas.amountUsd || '0') : totalUsd.toString()}
                      className="w-full bg-white pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-base font-bold font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Vuelto Calculado Automático */}
                  {vueltoCalculado.usd > 0 && (
                    <div className="mt-2.5 p-2 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-900">Vuelto calculado:</span>
                      <span className="font-black text-amber-700 font-mono text-sm">
                        ${vueltoCalculado.usd.toFixed(2)} ({vueltoCalculado.bs.toLocaleString('es-VE')} Bs)
                      </span>
                    </div>
                  )}

                  {/* Campos para registrar exactamente el monto de vuelto entregado en $ y en Bs */}
                  {(vueltoCalculado.usd > 0 || parseFloat(cashReceivedUsd) > 0) && (
                    <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold text-slate-700 block">
                          Registrar Vuelto Entregado:
                        </label>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setVueltoEntregadoUsd(vueltoCalculado.usd.toFixed(2));
                              setVueltoEntregadoBs('0');
                            }}
                            className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-md text-[10px] font-bold"
                          >
                            Todo en $
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setVueltoEntregadoBs(vueltoCalculado.bs.toFixed(0));
                              setVueltoEntregadoUsd('0');
                            }}
                            className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-md text-[10px] font-bold"
                          >
                            Todo en Bs
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] font-semibold text-slate-500 block mb-0.5">Vuelto en $</span>
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
                            <input
                              type="number"
                              step="0.01"
                              value={vueltoEntregadoUsd}
                              onChange={e => setVueltoEntregadoUsd(e.target.value)}
                              placeholder={vueltoCalculado.usd > 0 ? vueltoCalculado.usd.toFixed(2) : '0.00'}
                              className="w-full bg-white pl-6 pr-2 py-1.5 rounded-lg border border-slate-300 text-xs font-bold font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                            />
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] font-semibold text-slate-500 block mb-0.5">Vuelto en Bs</span>
                          <div className="relative">
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-[10px]">Bs</span>
                            <input
                              type="number"
                              step="10"
                              value={vueltoEntregadoBs}
                              onChange={e => setVueltoEntregadoBs(e.target.value)}
                              placeholder={vueltoCalculado.bs > 0 ? vueltoCalculado.bs.toFixed(0) : '0'}
                              className="w-full bg-white pl-7 pr-2 py-1.5 rounded-lg border border-slate-300 text-xs font-bold font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 2. Pago Móvil */}
              <div
                onClick={() => togglePaymentMethod('pagoMovil')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethods.pagoMovil.selected
                    ? 'border-sky-500 bg-sky-50/40 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-sky-100 text-sky-700">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Pago Móvil</h4>
                      <p className="text-[11px] text-slate-500">Transferencia inmediata en Bs</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={paymentMethods.pagoMovil.selected}
                    onChange={() => {}}
                    className="w-5 h-5 accent-sky-500 rounded cursor-pointer"
                  />
                </div>

                {/* Monto específico si es pago mixto */}
                {paymentMethods.pagoMovil.selected && selectedPaymentKeys.length > 1 && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 pt-3 border-t border-sky-200/60 grid grid-cols-2 gap-2"
                  >
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">
                        Monto ($ USD):
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={paymentMethods.pagoMovil.amountUsd}
                          onChange={(e) => handlePaymentAmountChangeUsd('pagoMovil', e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-white pl-6 pr-2 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] font-bold text-slate-600 block">
                          Monto (Bs):
                        </label>
                        <button
                          type="button"
                          onClick={() => handleAssignRemaining('pagoMovil')}
                          className="text-[9px] font-black uppercase text-sky-800 bg-sky-100 hover:bg-sky-200 px-1.5 py-0.5 rounded active:scale-95 transition-all"
                        >
                          Restante
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type="number"
                          step="1"
                          value={paymentMethods.pagoMovil.amountBs}
                          onChange={(e) => handlePaymentAmountChangeBs('pagoMovil', e.target.value)}
                          placeholder="0"
                          className="w-full bg-white px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:ring-2 focus:ring-sky-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Punto de Venta */}
              <div
                onClick={() => togglePaymentMethod('puntoVenta')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethods.puntoVenta.selected
                    ? 'border-purple-500 bg-purple-50/40 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Punto de Venta</h4>
                      <p className="text-[11px] text-slate-500">Tarjeta de Débito / Crédito</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={paymentMethods.puntoVenta.selected}
                    onChange={() => {}}
                    className="w-5 h-5 accent-purple-500 rounded cursor-pointer"
                  />
                </div>

                {/* Monto específico si es pago mixto */}
                {paymentMethods.puntoVenta.selected && selectedPaymentKeys.length > 1 && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 pt-3 border-t border-purple-200/60 grid grid-cols-2 gap-2"
                  >
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">
                        Monto ($ USD):
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={paymentMethods.puntoVenta.amountUsd}
                          onChange={(e) => handlePaymentAmountChangeUsd('puntoVenta', e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-white pl-6 pr-2 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] font-bold text-slate-600 block">
                          Monto (Bs):
                        </label>
                        <button
                          type="button"
                          onClick={() => handleAssignRemaining('puntoVenta')}
                          className="text-[9px] font-black uppercase text-purple-800 bg-purple-100 hover:bg-purple-200 px-1.5 py-0.5 rounded active:scale-95 transition-all"
                        >
                          Restante
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type="number"
                          step="1"
                          value={paymentMethods.puntoVenta.amountBs}
                          onChange={(e) => handlePaymentAmountChangeBs('puntoVenta', e.target.value)}
                          placeholder="0"
                          className="w-full bg-white px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Efectivo Bs */}
              <div
                onClick={() => togglePaymentMethod('efectivoBs')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethods.efectivoBs.selected
                    ? 'border-amber-500 bg-amber-50/40 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Efectivo en Bolívares</h4>
                      <p className="text-[11px] text-slate-500">Billetes en Bs</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={paymentMethods.efectivoBs.selected}
                    onChange={() => {}}
                    className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
                  />
                </div>

                {/* Monto específico si es pago mixto */}
                {paymentMethods.efectivoBs.selected && selectedPaymentKeys.length > 1 && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 pt-3 border-t border-amber-200/60 grid grid-cols-2 gap-2"
                  >
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">
                        Monto ($ USD):
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={paymentMethods.efectivoBs.amountUsd}
                          onChange={(e) => handlePaymentAmountChangeUsd('efectivoBs', e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-white pl-6 pr-2 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] font-bold text-slate-600 block">
                          Monto (Bs):
                        </label>
                        <button
                          type="button"
                          onClick={() => handleAssignRemaining('efectivoBs')}
                          className="text-[9px] font-black uppercase text-amber-800 bg-amber-100 hover:bg-amber-200 px-1.5 py-0.5 rounded active:scale-95 transition-all"
                        >
                          Restante
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type="number"
                          step="1"
                          value={paymentMethods.efectivoBs.amountBs}
                          onChange={(e) => handlePaymentAmountChangeBs('efectivoBs', e.target.value)}
                          placeholder="0"
                          className="w-full bg-white px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Cuadre de Pago Mixto */}
            {selectedPaymentKeys.length > 1 && (
              <div className={`mt-3.5 p-3.5 rounded-2xl border text-xs transition-all ${
                Math.abs(remainingToAssignUsd) <= 0.01
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : remainingToAssignUsd > 0
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}>
                <div className="flex justify-between items-center mb-1 font-bold">
                  <span>Total de la Venta:</span>
                  <span className="font-black font-mono text-sm">${totalUsd.toFixed(2)} ({totalBs.toLocaleString('es-VE')} Bs)</span>
                </div>
                <div className="flex justify-between items-center mb-1.5 text-[11px]">
                  <span>Total Asignado:</span>
                  <span className="font-bold font-mono">${totalAssignedUsd.toFixed(2)} ({(totalAssignedUsd * exchangeRate).toLocaleString('es-VE')} Bs)</span>
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between font-bold">
                  {Math.abs(remainingToAssignUsd) <= 0.01 ? (
                    <span className="text-emerald-700 flex items-center gap-1.5 font-black">
                      <CheckCircle2 className="w-4 h-4" /> ¡Montos cuadran exactamente!
                    </span>
                  ) : remainingToAssignUsd > 0 ? (
                    <span className="text-amber-800 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" /> Falta asignar: ${remainingToAssignUsd.toFixed(2)} ({(remainingToAssignUsd * exchangeRate).toLocaleString('es-VE')} Bs)
                    </span>
                  ) : (
                    <span className="text-rose-700 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" /> Excede por: ${Math.abs(remainingToAssignUsd).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Botones de Confirmación */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 py-3.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 active:scale-95 transition-all"
              >
                Regresar
              </button>
              <button
                onClick={handleConfirmSale}
                disabled={selectedPaymentKeys.length === 0 || isSubmittingSale}
                className={`flex-2 py-3.5 rounded-xl font-black text-base shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 ${
                  selectedPaymentKeys.length === 0 || isSubmittingSale
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                }`}
              >
                {isSubmittingSale ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
                <span>
                  {isSubmittingSale
                    ? 'PROCESANDO VENTA...'
                    : selectedPaymentKeys.length === 0
                    ? 'SELECCIONA FORMA DE PAGO'
                    : 'CONFIRMAR Y GUARDAR'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 7. MODAL DE VENTA EXITOSA / TICKET                            */}
      {/* ============================================================ */}
      {showSuccessModal && lastSaleData && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-black text-slate-800">
              {lastSaleData.isOffline ? '¡Venta Guardada (Offline)!' : '¡Venta Concretada!'}
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Ticket #{lastSaleData.saleNumber || lastSaleData.id}
            </p>

            {lastSaleData.isOffline && (
              <div className="mt-2 bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5">
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span>Guardada en memoria local. Se sincronizará al volver la conexión.</span>
              </div>
            )}

            <div className="my-4 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Productos:</span>
                <span className="font-bold text-slate-800">{lastSaleData.itemsCount} unidades</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Monto USD:</span>
                <span className="font-black text-emerald-600 font-mono text-sm">
                  ${lastSaleData.totalUsd?.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Monto Bs:</span>
                <span className="font-black text-slate-700 font-mono">
                  {lastSaleData.totalBs?.toLocaleString('es-VE')} Bs
                </span>
              </div>
              {lastSaleData.payments && lastSaleData.payments.length > 0 && (
                <div className="pt-2 border-t border-slate-200">
                  <span className="text-[11px] font-bold text-slate-600 block mb-1">
                    Forma(s) de Pago:
                  </span>
                  <div className="space-y-1">
                    {lastSaleData.payments.map((p, idx) => (
                      <div key={idx} className="flex justify-between text-[11px]">
                        <span className="text-slate-600">{p.method}:</span>
                        <span className="font-mono font-bold text-slate-800">
                          ${p.amount_usd.toFixed(2)} ({p.amount_bs?.toLocaleString('es-VE')} Bs)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {lastSaleData.serviceTitle && (
                <div className="p-2.5 bg-slate-100 text-slate-800 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-center gap-1.5 font-bold">
                    {lastSaleData.serviceType === 'recarga' ? (
                      <Phone className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Banknote className="w-4 h-4 text-amber-600" />
                    )}
                    <span>{lastSaleData.serviceTitle}</span>
                  </div>
                  {lastSaleData.serviceChargedBs && (
                    <div className="text-[11px] text-slate-500 text-center">
                      Cobrado al cliente: <strong className="text-slate-700">Bs. {Number(lastSaleData.serviceChargedBs).toLocaleString('es-VE')}</strong> (${Number(lastSaleData.serviceChargedUsd).toFixed(2)}) · Ganancia registrada: <strong className="text-emerald-700 font-mono">${lastSaleData.totalUsd?.toFixed(2)}</strong>
                    </div>
                  )}
                </div>
              )}
              {(lastSaleData.vuelto_usd > 0 || lastSaleData.vuelto_bs > 0 || lastSaleData.vuelto?.usd > 0 || lastSaleData.vuelto?.bs > 0) && (
                <div className="pt-2 border-t flex justify-between text-amber-700 font-bold text-xs sm:text-sm">
                  <span>Vuelto Entregado:</span>
                  <span className="font-mono">
                    {lastSaleData.vuelto_usd > 0 || lastSaleData.vuelto?.usd > 0 ? `$${(lastSaleData.vuelto_usd || lastSaleData.vuelto?.usd).toFixed(2)} ` : ''}
                    {lastSaleData.vuelto_bs > 0 || lastSaleData.vuelto?.bs > 0 ? `(${(lastSaleData.vuelto_bs || lastSaleData.vuelto?.bs).toLocaleString('es-VE')} Bs)` : ''}
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 active:scale-95 transition-all"
            >
              Nueva Venta
            </button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 8. MODAL DE SOLICITAR REPORTE (CIERRES Y TELEGRAM)             */}
      {/* ============================================================ */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-sky-500" />
                <h2 className="text-lg font-black text-slate-800">Corte de Caja y Reporte</h2>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Pestañas de Turno */}
            <div className="grid grid-cols-3 gap-1.5 my-3 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => {
                  setReportShift('day');
                  fetchReport('day');
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  reportShift === 'day' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                }`}
              >
                Turno 1
                <span className="block text-[9px] font-normal text-slate-400">08:00 - 17:30</span>
              </button>

              <button
                onClick={() => {
                  setReportShift('night');
                  fetchReport('night');
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  reportShift === 'night' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                }`}
              >
                Turno 2
                <span className="block text-[9px] font-normal text-slate-400">18:00 - 22:00</span>
              </button>

              <button
                onClick={() => {
                  setReportShift('live');
                  fetchReport('live');
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  reportShift === 'live' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-500'
                }`}
              >
                Extendido ⭐
                <span className="block text-[9px] font-normal opacity-90">18:00 - Ahora</span>
              </button>
            </div>

            {/* Contenido del Reporte */}
            {reportLoading ? (
              <div className="py-12 text-center text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                <p className="text-xs">Calculando corte...</p>
              </div>
            ) : reportData?.summary ? (
              <div className="space-y-3">
                {/* Cuadros de Totales */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Ventas Concretadas</span>
                    <span className="text-2xl font-black text-slate-800 font-mono">
                      {reportData.summary.totalSales}
                    </span>
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                    <span className="text-[10px] text-emerald-800 uppercase font-semibold block">Total General</span>
                    <span className="text-xl font-black text-emerald-700 font-mono">
                      ${reportData.summary.totalUsd?.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-emerald-600 block font-mono">
                      {reportData.summary.totalBs?.toLocaleString('es-VE')} Bs
                    </span>
                  </div>
                </div>

                {/* Desglose por Método de Pago */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                    Arqueo por Forma de Pago:
                  </h4>
                  {reportData.summary.paymentBreakdown?.length === 0 ? (
                    <p className="text-xs text-slate-400">No hay pagos registrados en este periodo.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {reportData.summary.paymentBreakdown.map((p, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <span className="font-medium text-slate-600">{p.payment_method}:</span>
                          <span className="font-bold text-slate-800 font-mono">
                            ${parseFloat(p.sum_usd).toFixed(2)} / {parseFloat(p.sum_bs).toLocaleString('es-VE')} Bs
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Estado de envío a Telegram */}
                {telegramStatus && (
                  <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs font-bold text-sky-800 text-center">
                    {telegramStatus}
                  </div>
                )}

                {/* Botón Disparar Reporte a Telegram */}
                <button
                  onClick={handleSendTelegramReport}
                  className="w-full py-3.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black rounded-xl text-sm flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"
                >
                  <Send className="w-4 h-4 text-slate-950" />
                  <span>DISPARAR REPORTE A TELEGRAM</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 9. MODAL DE GESTIÓN DE CATEGORÍAS (CREAR Y EDITAR)           */}
      {/* ============================================================ */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
                  <Tag className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-black text-base sm:text-lg text-white">
                    Gestión de Categorías
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Crea y edita las categorías del kiosco en tiempo real
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowCategoryModal(false);
                  setEditingCategoryId(null);
                }}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {/* Formulario Crear Nueva Categoría */}
              <form onSubmit={handleCreateCategory} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                  Nueva Categoría
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ej: Helados, Víveres, Enlatados..."
                    value={newCategoryName}
                    onChange={e => setNewCategoryName(e.target.value)}
                    className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={creatingCategory || !newCategoryName.trim()}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-sm shrink-0 active:scale-95"
                  >
                    {creatingCategory ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>Crear</span>
                  </button>
                </div>
              </form>

              {/* Lista de Categorías Existentes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Categorías ({categoriesList.length})
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Al editar el nombre se actualizan todos sus productos
                  </span>
                </div>

                <div className="space-y-2 max-h-[46vh] overflow-y-auto pr-1">
                  {categoriesList.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 text-xs">
                      No hay categorías registradas.
                    </div>
                  ) : (
                    categoriesList.map(cat => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all gap-2"
                      >
                        {editingCategoryId === cat.id ? (
                          // Modo Edición
                          <div className="flex items-center gap-2 flex-1">
                            <input
                              type="text"
                              value={editingCategoryName}
                              onChange={e => setEditingCategoryName(e.target.value)}
                              className="flex-1 bg-slate-50 border border-emerald-500 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => handleUpdateCategory(cat.id)}
                              disabled={savingCategory || !editingCategoryName.trim()}
                              className="p-2 bg-emerald-500 text-slate-950 rounded-xl text-xs font-bold hover:bg-emerald-400 transition-all active:scale-95 shadow-sm shrink-0"
                              title="Guardar nombre"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryId(null);
                                setEditingCategoryName('');
                              }}
                              className="p-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-300 transition-all shrink-0"
                              title="Cancelar"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          // Modo Lectura
                          <>
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs shrink-0">
                                <Tag className="w-4 h-4 text-emerald-600" />
                              </span>
                              <div className="min-w-0">
                                <span className="text-xs sm:text-sm font-bold text-slate-800 truncate block">
                                  {cat.name}
                                </span>
                                <span className="text-[10px] text-slate-400 block font-medium">
                                  {cat.product_count || 0} {(cat.product_count === 1) ? 'producto' : 'productos'}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategoryId(cat.id);
                                  setEditingCategoryName(cat.name);
                                }}
                                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-all active:scale-95"
                                title="Editar nombre de categoría"
                              >
                                <Edit className="w-3.5 h-3.5 text-slate-600" />
                                <span className="hidden sm:inline">Editar</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat)}
                                className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold transition-all active:scale-95"
                                title="Eliminar categoría"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowCategoryModal(false);
                  setEditingCategoryId(null);
                }}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs sm:text-sm font-bold transition-all active:scale-95"
              >
                Listo / Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 10. MODAL DE CLAVE DE ADMINISTRADOR (PIN 2200)               */}
      {/* ============================================================ */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-xs sm:max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-200 text-center animate-in zoom-in-95 duration-200">
            {/* Header Icon */}
            <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
              <KeyRound className="w-7 h-7 text-emerald-600" />
            </div>

            <h3 className="text-lg font-black text-slate-800">
              Acceso de Administrador
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Ingresa la clave para gestionar productos e inventario.
            </p>

            <form onSubmit={handleVerifyPin}>
              <div className="mb-4">
                <input
                  type="password"
                  maxLength={6}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError('');
                  }}
                  placeholder="••••"
                  autoFocus
                  className="w-full text-center text-3xl font-black font-mono tracking-widest py-3 px-4 bg-slate-100 border-2 border-slate-300 rounded-2xl focus:border-emerald-500 focus:bg-white focus:outline-none transition-all"
                />
                {pinError && (
                  <p className="text-xs font-bold text-rose-600 mt-2 bg-rose-50 py-1.5 px-3 rounded-xl border border-rose-200 animate-in fade-in">
                    {pinError}
                  </p>
                )}
              </div>

              {/* Teclado Numérico Táctil (Tablet / Teléfono) */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      if (pinInput.length < 6) {
                        setPinInput(prev => prev + num.toString());
                        setPinError('');
                      }
                    }}
                    className="py-3 bg-slate-100 hover:bg-slate-200 active:bg-emerald-500 active:text-white rounded-xl text-lg font-black text-slate-800 transition-all shadow-sm active:scale-95"
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setPinInput(prev => prev.slice(0, -1));
                    setPinError('');
                  }}
                  className="py-3 bg-slate-200 hover:bg-slate-300 active:bg-slate-400 rounded-xl text-xs font-bold text-slate-700 transition-all shadow-sm active:scale-95"
                >
                  Borrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (pinInput.length < 6) {
                      setPinInput(prev => prev + '0');
                      setPinError('');
                    }
                  }}
                  className="py-3 bg-slate-100 hover:bg-slate-200 active:bg-emerald-500 active:text-white rounded-xl text-lg font-black text-slate-800 transition-all shadow-sm active:scale-95"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPinInput('');
                    setPinError('');
                  }}
                  className="py-3 bg-rose-100 hover:bg-rose-200 active:bg-rose-300 rounded-xl text-xs font-bold text-rose-700 transition-all shadow-sm active:scale-95"
                >
                  C
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinModal(false);
                    setPinInput('');
                    setPinError('');
                  }}
                  className="flex-1 py-3 border border-slate-300 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 active:scale-95 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={pinLoading || !pinInput}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                >
                  {pinLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <>
                      <Unlock className="w-4 h-4" />
                      <span>Ingresar</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 10.5 MODAL DE EDICIÓN / CORRECCIÓN DE VENTA (PIN 2200)      */}
      {/* ============================================================ */}
      {showEditSaleModal && saleToEdit && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/20 rounded-xl text-indigo-400 border border-indigo-500/30">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white leading-tight flex items-center gap-2">
                    <span>Corregir Venta</span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-500/30 text-indigo-300 font-mono font-bold">
                      #{saleToEdit.sale_number || `V-${saleToEdit.id}`}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-300 font-medium">
                    Ajusta productos, cantidades o anula el ticket si fue un error
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowEditSaleModal(false);
                  setSaleToEdit(null);
                }}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              {/* Meta info de la venta */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  <span className="font-semibold">
                    {new Date(saleToEdit.created_at).toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span>{new Date(saleToEdit.created_at).toLocaleDateString('es-VE')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500 font-medium">Pago original:</span>
                  <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {saleToEdit.payment_method || 'Efectivo'}
                  </span>
                </div>
              </div>

              {/* Lista de productos editables */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                  Productos en la Venta ({editSaleItems.length})
                </label>
                
                {editSaleItems.length === 0 ? (
                  <div className="p-6 text-center bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold">
                    No quedan productos en este ticket. Si deseas descartar la venta, haz clic en "Anular Venta Completa".
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {editSaleItems.map((item, idx) => {
                      const itemSubtotal = (item.quantity || 0) * (item.unit_price_usd || 0);
                      const itemSubtotalBs = itemSubtotal * (exchangeRate || bcvRate || 1);
                      return (
                        <div
                          key={idx}
                          className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-sm hover:border-indigo-300 transition-all"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            {item.image_url ? (
                              <img
                                src={item.image_url}
                                alt={item.product_name}
                                className="w-10 h-10 object-cover rounded-xl border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border border-indigo-100">
                                <Package className="w-5 h-5" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {item.product_name}
                              </p>
                              <p className="text-[11px] text-slate-500 font-mono">
                                ${parseFloat(item.unit_price_usd).toFixed(2)} c/u
                              </p>
                            </div>
                          </div>

                          {/* Controles de Cantidad */}
                          <div className="flex items-center gap-1.5 shrink-0 bg-slate-100 p-1 rounded-xl border border-slate-200">
                            <button
                              type="button"
                              onClick={() => handleUpdateEditItemQty(idx, -1)}
                              disabled={item.quantity <= 1}
                              className="w-7 h-7 flex items-center justify-center bg-white rounded-lg text-slate-700 hover:bg-slate-200 disabled:opacity-40 font-black text-sm transition-all"
                            >
                              -
                            </button>
                            <span className="w-7 text-center font-mono font-black text-xs text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateEditItemQty(idx, 1)}
                              className="w-7 h-7 flex items-center justify-center bg-indigo-600 rounded-lg text-white hover:bg-indigo-500 font-black text-sm transition-all shadow-sm"
                            >
                              +
                            </button>
                          </div>

                          {/* Subtotal & Quitar */}
                          <div className="text-right shrink-0 min-w-[70px]">
                            <p className="text-xs font-black text-slate-900 font-mono">
                              ${itemSubtotal.toFixed(2)}
                            </p>
                            <p className="text-[10px] text-slate-500 font-mono">
                              Bs {itemSubtotalBs.toFixed(2)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveEditItem(idx)}
                            className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-all"
                            title="Quitar producto de la venta"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Vueltos y Totales Recalculados */}
              {(() => {
                const totalUsd = editSaleItems.reduce((acc, it) => acc + ((it.quantity || 0) * (it.unit_price_usd || 0)), 0);
                const currentExchangeRate = exchangeRate || bcvRate || 1;
                const totalBs = totalUsd * currentExchangeRate;
                return (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Vuelto en $ USD
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={editSaleVueltoUsd}
                          onChange={(e) => setEditSaleVueltoUsd(parseFloat(e.target.value) || 0)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-800"
                        />
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Vuelto en Bs.
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={editSaleVueltoBs}
                          onChange={(e) => setEditSaleVueltoBs(parseFloat(e.target.value) || 0)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-emerald-800 block">Total Nuevo de la Venta:</span>
                        <span className="text-[10px] text-emerald-600 font-medium">Tasa: Bs {parseFloat(currentExchangeRate).toFixed(2)}/$</span>
                      </div>
                      <div className="text-right">
                        <span className="text-base font-black text-emerald-950 font-mono block">
                          ${totalUsd.toFixed(2)}
                        </span>
                        <span className="text-xs font-bold text-emerald-700 font-mono">
                          Bs {totalBs.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <p className="text-[11px] text-slate-500 bg-amber-50/80 border border-amber-200 text-amber-800 rounded-xl p-2.5 leading-relaxed">
                ℹ️ Al guardar cambios, el inventario devolverá o restará automáticamente las unidades correspondientes a cada producto modificado.
              </p>
            </div>

            {/* Footer Buttons */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleDeleteSale(saleToEdit.id)}
                disabled={deletingSale || savingSaleEdit}
                className="px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                {deletingSale ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Anular Venta Completa</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditSaleModal(false);
                    setSaleToEdit(null);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveSaleEdit}
                  disabled={savingSaleEdit || deletingSale || editSaleItems.length === 0}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50"
                >
                  {savingSaleEdit ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Guardar Corrección</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ============================================================ */}
      {showClosingModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
            {/* Header del Modal */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/20 rounded-xl text-amber-400 border border-amber-500/30">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white leading-tight">
                    Cierre de Caja Oficial
                  </h3>
                  <p className="text-[11px] text-amber-300 font-medium">
                    Consolida Turno 1 + Turno 2 y envía reporte a Telegram
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowClosingModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-700 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cuerpo del Modal */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {closingLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
                  <RefreshCw className="w-6 h-6 animate-spin text-amber-500" />
                  <span>Calculando arqueo y consolidado del día...</span>
                </div>
              ) : closingPreview ? (
                <>
                  {/* Fecha de Cierre */}
                  <div className="flex items-center justify-between bg-amber-50 border border-amber-200/80 p-3 rounded-2xl text-xs">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-amber-700" />
                      <span className="font-bold text-amber-900">Fecha de Cierre:</span>
                    </div>
                    <span className="font-mono font-black text-amber-900 text-sm">
                      {closingPreview.date}
                    </span>
                  </div>

                  {/* Resumen de los 2 Turnos */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Turno 1 */}
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1">
                        <span>Turno 1 (Día)</span>
                        <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded font-mono">08:00 - 17:30</span>
                      </div>
                      <div className="text-base font-black text-slate-800 font-mono">
                        ${(closingPreview.shift1?.totalUsd || 0).toFixed(2)}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        Bs. {(closingPreview.shift1?.totalBs || 0).toLocaleString('es-VE')}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                        {closingPreview.shift1?.ticketsCount || 0} tickets emitidos
                      </div>
                    </div>

                    {/* Turno 2 */}
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1">
                        <span>Turno 2 (Noche)</span>
                        <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded font-mono">18:00 - 22:00</span>
                      </div>
                      <div className="text-base font-black text-slate-800 font-mono">
                        ${(closingPreview.shift2?.totalUsd || 0).toFixed(2)}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        Bs. {(closingPreview.shift2?.totalBs || 0).toLocaleString('es-VE')}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                        {closingPreview.shift2?.ticketsCount || 0} tickets emitidos
                      </div>
                    </div>
                  </div>

                  {/* Tarjeta Consolidada del Día Completo */}
                  <div className="bg-gradient-to-br from-emerald-500 to-teal-700 text-white p-4 rounded-2xl shadow-md">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100 block">
                      Total Consolidado de la Jornada
                    </span>
                    <div className="flex items-baseline justify-between mt-1">
                      <div>
                        <div className="text-2xl sm:text-3xl font-black font-mono leading-none">
                          ${(closingPreview.dayTotal?.totalUsd || 0).toFixed(2)}
                        </div>
                        <div className="text-xs font-bold text-emerald-100 font-mono mt-1">
                          Bs. {(closingPreview.dayTotal?.totalBs || 0).toLocaleString('es-VE', { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                      <div className="text-right text-xs">
                        <span className="bg-emerald-400/20 border border-emerald-300/30 px-2 py-1 rounded-lg font-bold block text-[11px]">
                          {closingPreview.dayTotal?.ticketsCount || 0} ventas totales
                        </span>
                        <span className="text-[10px] text-emerald-100 block mt-1">
                          {closingPreview.dayTotal?.itemsCount || 0} productos vendidos
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Desglose por Método de Pago */}
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs">
                    <h4 className="font-bold text-slate-700 mb-2 flex items-center justify-between">
                      <span>Recaudación por Forma de Pago:</span>
                      <span className="text-[10px] text-slate-400 font-mono">Tasa: 1.000 Bs/$</span>
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2 bg-white rounded-xl border border-slate-200">
                        <span className="text-slate-400 font-medium block">💵 Divisas ($)</span>
                        <span className="font-black text-slate-800 font-mono text-xs">
                          ${(closingPreview.paymentBreakdown?.divisaUsd?.usd || 0).toFixed(2)}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          ({closingPreview.paymentBreakdown?.divisaUsd?.ops || 0} ops)
                        </span>
                      </div>
                      <div className="p-2 bg-white rounded-xl border border-slate-200">
                        <span className="text-slate-400 font-medium block">📱 Pago Móvil</span>
                        <span className="font-black text-slate-800 font-mono text-xs">
                          Bs. {(closingPreview.paymentBreakdown?.pagoMovilBs?.bs || 0).toLocaleString('es-VE')}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          ${(closingPreview.paymentBreakdown?.pagoMovilBs?.usd || 0).toFixed(2)} ({closingPreview.paymentBreakdown?.pagoMovilBs?.ops || 0} ops)
                        </span>
                      </div>
                      <div className="p-2 bg-white rounded-xl border border-slate-200">
                        <span className="text-slate-400 font-medium block">🇻🇪 Efectivo Bs</span>
                        <span className="font-black text-slate-800 font-mono text-xs">
                          Bs. {(closingPreview.paymentBreakdown?.efectivoBs?.bs || 0).toLocaleString('es-VE')}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          ({closingPreview.paymentBreakdown?.efectivoBs?.ops || 0} ops)
                        </span>
                      </div>
                      <div className="p-2 bg-white rounded-xl border border-slate-200">
                        <span className="text-slate-400 font-medium block">💳 Punto de Venta</span>
                        <span className="font-black text-slate-800 font-mono text-xs">
                          Bs. {(closingPreview.paymentBreakdown?.puntoBs?.bs || 0).toLocaleString('es-VE')}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          ({closingPreview.paymentBreakdown?.puntoBs?.ops || 0} ops)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Arqueo de Caja / Conteo Físico en Efectivo */}
                  <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-200 text-xs">
                    <label className="block font-bold text-amber-900 mb-1">
                      Arqueo de Efectivo en Gaveta ($ USD):
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono font-bold text-slate-400">$</span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={closingCashDrawerUsd}
                          onChange={(e) => setClosingCashDrawerUsd(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 bg-white border border-amber-200 rounded-xl font-mono font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                      {closingCashDrawerUsd !== '' && (
                        <div className="text-right">
                          <span className="text-[10px] text-slate-500 font-bold block uppercase">Diferencia</span>
                          {(() => {
                            const expected = closingPreview.paymentBreakdown?.divisaUsd?.usd || 0;
                            const actual = parseFloat(closingCashDrawerUsd) || 0;
                            const diff = actual - expected;
                            return (
                              <span className={`font-mono font-black text-xs px-2 py-0.5 rounded ${
                                Math.abs(diff) < 0.01
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : diff > 0
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}>
                                {Math.abs(diff) < 0.01 ? '✓ Cuadre Exacto' : diff > 0 ? `+ Sobrante: $${diff.toFixed(2)}` : `- Faltante: -$${Math.abs(diff).toFixed(2)}`}
                              </span>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Nombre del Cajero y Notas */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Cajero / Responsable:</label>
                      <input
                        type="text"
                        value={closingCashierName}
                        onChange={(e) => setClosingCashierName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Ej. Cajero Principal"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Notas u Observaciones:</label>
                      <input
                        type="text"
                        value={closingNotes}
                        onChange={(e) => setClosingNotes(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Ej. Todo cuadrado sin novedades"
                      />
                    </div>
                  </div>

                  {/* Nota aclaratoria sobre la persistencia */}
                  <div className="p-3 bg-slate-100 rounded-xl text-[11px] text-slate-600 flex items-start gap-2">
                    <span className="text-base leading-none">ℹ️</span>
                    <div>
                      <strong>Reinicio Automático para el Siguiente Día:</strong> Todos los datos de hoy quedan archivados permanentemente en la base de datos y en el Historial de Contabilidad. A partir de medianoche o en la próxima jornada, los contadores de "Hoy" comenzarán limpios en $0.00 automáticamente.
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            {/* Footer de Acciones del Modal */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowClosingModal(false)}
                className="px-4 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 active:scale-95 transition-all"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirmDailyClosing}
                disabled={closingLoading || closingSubmitting}
                className="flex-1 py-2.5 px-4 bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 disabled:opacity-50 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-rose-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                {closingSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Guardando Cierre y Enviando...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Ejecutar Cierre y Enviar Reporte Oficial</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Botón flotante para subir rápidamente al inicio de la página */}
      <button
        onClick={scrollToTop}
        aria-label="Subir al inicio"
        className={`fixed right-4 z-40 p-3 rounded-full bg-slate-900/90 hover:bg-slate-900 text-emerald-400 hover:text-emerald-300 border border-slate-700/80 shadow-2xl backdrop-blur-md transition-all duration-300 active:scale-90 flex items-center justify-center ${
          activeTab === 'pos' ? 'bottom-28 md:bottom-24' : 'bottom-6 sm:bottom-8'
        } ${
          showScrollTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
        title="Subir al inicio"
      >
        <ArrowUp className="w-5 h-5 stroke-[2.5]" />
      </button>
    </div>
  );
}
