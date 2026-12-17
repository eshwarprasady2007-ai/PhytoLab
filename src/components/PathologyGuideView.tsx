import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { PATHOLOGY_GUIDE } from '../data/specimens';
import type { PathogenType } from '../types/pathology';

const FILTER_OPTIONS: Array<{ id: 'All' | PathogenType; label: string }> = [
  { id: 'All', label: 'All Pathogens' },
  { id: 'Fungal', label: 'Fungal' },
  { id: 'Oomycete', label: 'Oomycete' },
  { id: 'Bacterial', label: 'Bacterial' },
];

export const PathologyGuideView: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'All' | PathogenType>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PATHOLOGY_GUIDE.filter((entry) => {
      const matchesType = typeFilter === 'All' || entry.pathogenType === typeFilter;
      const matchesQuery =
        !q ||
        entry.diseaseName.toLowerCase().includes(q) ||
        entry.scientificName.toLowerCase().includes(q) ||
        entry.primaryHosts.toLowerCase().includes(q) ||
        entry.keyMarkers.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [query, typeFilter]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Foliar Pathology Field Reference
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Diagnostic morphological markers, environmental favorability thresholds, and standard agronomic interventions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter disease, host, or symptom..."
              className="min-h-10 pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600 w-64"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTypeFilter(opt.id)}
                className={`min-h-8 px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  typeFilter === opt.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Disease & Pathogen</th>
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4">Primary Hosts</th>
                <th className="py-3 px-4">Diagnostic Markers</th>
                <th className="py-3 px-4">Temp Range</th>
                <th className="py-3 px-4">Moisture</th>
                <th className="py-3 px-4">Control Strategy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 px-4 text-center text-slate-500">
                    No matching pathology entries found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="align-top hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{item.diseaseName}</div>
                      <div className="text-xs italic text-slate-500">{item.scientificName}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {item.pathogenType}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 min-w-[140px]">
                      {item.primaryHosts}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 min-w-[240px] leading-relaxed">
                      {item.keyMarkers}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-800 whitespace-nowrap">
                      {item.favorableTempC}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-800 whitespace-nowrap">
                      {item.favorableHumidity}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 min-w-[240px] leading-relaxed">
                      {item.primaryControl}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
