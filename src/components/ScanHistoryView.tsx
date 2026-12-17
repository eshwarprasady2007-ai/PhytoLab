import React from 'react';
import { Leaf, Trash2 } from 'lucide-react';
import type { HealthStatus, ScanRecord } from '../types/pathology';

interface ScanHistoryViewProps {
  records: ScanRecord[];
  onLoadRecord: (record: ScanRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onGoToBench: () => void;
}

const STATUS_LABEL: Record<HealthStatus, { glyph: string; text: string; color: string }> = {
  Healthy: { glyph: '●', text: 'Healthy', color: 'text-emerald-700' },
  Mild: { glyph: '▲', text: 'Mild', color: 'text-amber-700' },
  Moderate: { glyph: '▲', text: 'Moderate', color: 'text-amber-700' },
  Severe: { glyph: '✖', text: 'Severe', color: 'text-rose-700' },
  Unknown: { glyph: '■', text: 'Unknown', color: 'text-slate-600' },
};

export const ScanHistoryView: React.FC<ScanHistoryViewProps> = ({
  records,
  onLoadRecord,
  onDeleteRecord,
  onClearAll,
  onGoToBench,
}) => {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Local Diagnostic Scan Log
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Previous botanical pathology evaluations saved in your browser for quick comparison and review.
          </p>
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-10 px-3.5 py-2 text-xs font-medium text-rose-700 bg-white hover:bg-rose-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Clear All Records
          </button>
        )}
      </div>

      {records.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-base font-semibold text-slate-900">No scans recorded yet</p>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            Run a leaf pathology detection on the Diagnostic Bench to archive findings and localized region coordinates here.
          </p>
          <button
            type="button"
            onClick={onGoToBench}
            className="mt-5 min-h-10 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Open Diagnostic Bench
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Specimen</th>
                  <th className="py-3 px-4">Identified Host</th>
                  <th className="py-3 px-4">Diagnosis</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4 text-right">Confidence</th>
                  <th className="py-3 px-4 text-right">Affected</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {records.map((rec) => {
                  const status =
                    STATUS_LABEL[rec.diagnosis.healthStatus] ?? STATUS_LABEL.Unknown;
                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {rec.thumbnailDataUrl ? (
                            <img
                              src={rec.thumbnailDataUrl}
                              alt={rec.specimenLabel}
                              referrerPolicy="no-referrer"
                              className="w-11 h-9 object-cover rounded border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-11 h-9 rounded border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
                              <Leaf className="w-4 h-4 text-emerald-700" />
                            </div>
                          )}
                          <span className="font-medium text-slate-900 truncate max-w-[180px]">
                            {rec.specimenLabel}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {rec.diagnosis.identifiedPlant}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">
                          {rec.diagnosis.diseaseName}
                        </div>
                        {rec.diagnosis.scientificName !== 'N/A' && (
                          <div className="text-xs italic text-slate-500">
                            {rec.diagnosis.scientificName}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`text-xs font-semibold ${status.color}`}>
                          {status.glyph} {status.text}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                        {rec.diagnosis.confidencePercent.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                        {rec.diagnosis.affectedAreaPercent.toFixed(0)}%
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                        {new Date(rec.timestamp).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onLoadRecord(rec)}
                            className="px-2.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer"
                          >
                            Inspect
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${rec.specimenLabel}`}
                            onClick={() => onDeleteRecord(rec.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
