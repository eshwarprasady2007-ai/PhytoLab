import React, { useState } from 'react';
import { Leaf } from 'lucide-react';
import { SAMPLE_SPECIMENS } from '../data/specimens';
import type { SampleSpecimen } from '../types/pathology';

interface SampleSpecimensViewProps {
  onSelectSpecimen: (specimen: SampleSpecimen, autoAnalyze: boolean) => void;
}

export const SampleSpecimensView: React.FC<SampleSpecimensViewProps> = ({
  onSelectSpecimen,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Calibrated Botanical Specimen Library
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Select any laboratory reference leaf below to mount it on the optical stage and run a live pathology detection scan.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
          {SAMPLE_SPECIMENS.length} reference plates
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SAMPLE_SPECIMENS.map((specimen) => {
          const isFailed = failedImages[specimen.id];
          return (
            <article
              key={specimen.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 border-b border-slate-200 overflow-hidden">
                {isFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-slate-600 bg-gradient-to-br from-slate-100 to-slate-200">
                    <Leaf className="w-8 h-8 text-emerald-700 mb-2" />
                    <span className="text-xs font-medium">{specimen.title}</span>
                  </div>
                ) : (
                  <img
                    src={specimen.imageUrl}
                    alt={`${specimen.hostCrop} botanical leaf specimen`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [specimen.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{specimen.hostCrop}</span>
                    <span aria-hidden="true">·</span>
                    <span className="italic">{specimen.botanicalName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{specimen.defaultStage}</span>
                  </div>
                  <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                    {specimen.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {specimen.fieldNote}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 truncate">
                    {specimen.defaultEnvironment}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectSpecimen(specimen, true)}
                    className="min-h-10 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Mount & Analyze
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
