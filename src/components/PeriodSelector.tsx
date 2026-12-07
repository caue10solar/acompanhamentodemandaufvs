import React from 'react';
import { PeriodOption, PeriodFilterMode, OverDemandReportItem } from '../types/demand';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  BatteryWarning,
  FileSpreadsheet,
  X,
  Filter,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { formatKw } from '../utils/demandParser';

interface PeriodSelectorProps {
  periodOptions: PeriodOption[];
  selectedMonthIndex: number;
  selectedYear: number;
  onSelectPeriod: (monthIndex: number, year: number) => void;
  activeFilter: PeriodFilterMode;
  onToggleFilter: (filter: PeriodFilterMode) => void;
  onExportExcel: () => void;
  filteredCount?: number;
  overDemandItems?: OverDemandReportItem[];
  selectedUsinaId?: string;
  onSelectUsina?: (usinaId: string) => void;
  ultimaAtualizacao?: string;
}

export const PeriodSelector: React.FC<PeriodSelectorProps> = ({
  periodOptions,
  selectedMonthIndex,
  selectedYear,
  onSelectPeriod,
  activeFilter,
  onToggleFilter,
  onExportExcel,
  filteredCount,
  overDemandItems = [],
  selectedUsinaId,
  onSelectUsina,
  ultimaAtualizacao,
}) => {
  const currentOption =
    periodOptions.find((p) => p.monthIndex === selectedMonthIndex && p.year === selectedYear) ||
    periodOptions[0];

  const currentIndex = periodOptions.findIndex(
    (p) => p.monthIndex === selectedMonthIndex && p.year === selectedYear
  );

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prev = periodOptions[currentIndex - 1];
      onSelectPeriod(prev.monthIndex, prev.year);
    }
  };

  const handleNext = () => {
    if (currentIndex < periodOptions.length - 1) {
      const next = periodOptions[currentIndex + 1];
      onSelectPeriod(next.monthIndex, next.year);
    }
  };

  const availableYears = React.useMemo(() => {
    const set = new Set<number>();
    periodOptions.forEach((p) => set.add(p.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [periodOptions]);

  const isFiltered = activeFilter !== 'all';
  const isOver3Active = activeFilter === 'over_3';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 mb-6 transition-all">
      {/* Top Row: Year, Month, Controls, Filter Buttons & Excel Export */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left: Period Picker & Year Toggles */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-700 shrink-0 shadow-2xs">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Período de Análise
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                (Mês e Ano dos Dados)
              </span>
              {ultimaAtualizacao && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800">
                  <Clock className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>{ultimaAtualizacao}</span>
                </span>
              )}
            </div>

            {/* Quick dropdown with prev/next buttons and year toggle */}
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              {availableYears.length > 1 && (
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  {availableYears.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => onSelectPeriod(selectedMonthIndex, yr)}
                      className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                        selectedYear === yr
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                      }`}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex <= 0}
                  className="p-1 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  title="Mês anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <select
                  value={`${selectedYear}-${selectedMonthIndex}`}
                  onChange={(e) => {
                    const [y, m] = e.target.value.split('-').map(Number);
                    onSelectPeriod(m, y);
                  }}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-900 font-bold text-sm rounded-lg px-3 py-1 outline-hidden focus:ring-2 focus:ring-blue-500 cursor-pointer transition-colors"
                >
                  {periodOptions.map((opt) => (
                    <option key={opt.key} value={`${opt.year}-${opt.monthIndex}`}>
                      {opt.label} {opt.hasData ? `(${opt.totalUsinasCount} com medição)` : '(Sem medição)'}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={currentIndex >= periodOptions.length - 1}
                  className="p-1 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  title="Próximo mês"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Interactive Filters & Direct Excel Export */}
        {currentOption && (
          <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
            <div className="hidden xl:flex items-center gap-1 text-[11px] text-slate-400 font-medium mr-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Filtrar período:</span>
            </div>

            {/* Filter 1: Over-demand (> +2%) Button */}
            <button
              type="button"
              onClick={() => onToggleFilter(activeFilter === 'over_3' ? 'all' : 'over_3')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer select-none ${
                activeFilter === 'over_3'
                  ? 'bg-red-600 text-white border-red-700 shadow-sm ring-2 ring-red-400 ring-offset-1'
                  : currentOption.exceededCount > 0
                  ? 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                  : 'bg-slate-50 text-slate-400 border-slate-200 opacity-60'
              }`}
              title={
                activeFilter === 'over_3'
                  ? 'Filtro focado ativo! Clique para voltar a exibir todas as usinas.'
                  : `Filtrar a lista para focar apenas nas ${currentOption.exceededCount} usinas que ultrapassaram +2%`
              }
