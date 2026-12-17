import React, { useState } from 'react';
import { AlertCircle, Download, Send } from 'lucide-react';
import type { FollowUpEntry, HealthStatus, PlantDiagnosis } from '../types/pathology';

interface DiagnosisPanelProps {
  diagnosis: PlantDiagnosis | null;
  isAnalyzing: boolean;
  errorMessage: string | null;
  hasSpecimen: boolean;
  selectedRegionIndex: number | null;
  onSelectRegion: (index: number | null) => void;
  onRunDetection: () => void;
  followUps: FollowUpEntry[];
  isAskingFollowUp: boolean;
  followUpError: string | null;
  onAskFollowUp: (question: string) => void;
  onExportReport: () => void;
}

type ProtocolTab = 'immediate' | 'organic' | 'chemical' | 'prevention';

const STATUS_DISPLAY: Record<HealthStatus, { glyph: string; label: string; colorClass: string }> = {
  Healthy: { glyph: '●', label: 'Healthy Tissue', colorClass: 'text-emerald-700' },
  Mild: { glyph: '▲', label: 'Mild Pathology', colorClass: 'text-amber-700' },
  Moderate: { glyph: '▲', label: 'Moderate Infection', colorClass: 'text-amber-700' },
  Severe: { glyph: '✖', label: 'Severe Pathology', colorClass: 'text-rose-700' },
  Unknown: { glyph: '■', label: 'Indeterminate', colorClass: 'text-slate-600' },
};

export const DiagnosisPanel: React.FC<DiagnosisPanelProps> = ({
  diagnosis,
  isAnalyzing,
  errorMessage,
  hasSpecimen,
  selectedRegionIndex,
  onSelectRegion,
  onRunDetection,
  followUps,
  isAskingFollowUp,
  followUpError,
  onAskFollowUp,
  onExportReport,
}) => {
  const [activeTab, setActiveTab] = useState<ProtocolTab>('immediate');
  const [questionInput, setQuestionInput] = useState<string>('');

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed || isAskingFollowUp) return;
    onAskFollowUp(trimmed);
    setQuestionInput('');
  };

  if (errorMessage) {
    return (
      <section className="bg-white border border-rose-200 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-base font-semibold text-slate-900">
              Pathology Analysis Interrupted
            </h2>
            <p className="mt-1 text-sm text-slate-700 leading-relaxed">{errorMessage}</p>
            {hasSpecimen && (
              <button
                type="button"
                onClick={onRunDetection}
                className="mt-4 min-h-10 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Retry Detection
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (isAnalyzing) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="h-5 w-40 bg-slate-100 rounded" />
        <div className="h-8 w-3/4 bg-slate-100 rounded" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
          <div className="h-20 bg-slate-100 rounded-lg" />
          <div className="h-20 bg-slate-100 rounded-lg" />
          <div className="h-20 bg-slate-100 rounded-lg" />
          <div className="h-20 bg-slate-100 rounded-lg" />
        </div>
        <div className="h-28 bg-slate-100 rounded-lg" />
      </section>
    );
  }

  if (!diagnosis) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {hasSpecimen ? 'Specimen Ready for Diagnosis' : 'Awaiting Specimen Input'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-xl">
            {hasSpecimen
              ? 'Verify optional crop context on the left panel and select Run Detection to inspect for foliar pathogens and treatment steps.'
              : 'Upload a photograph of an affected leaf or choose a reference specimen on the left to begin clinical disease detection.'}
          </p>
        </div>
        {hasSpecimen && (
          <button
            type="button"
            onClick={onRunDetection}
            className="min-h-10 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Run Detection
          </button>
        )}
      </section>
    );
  }

  if (!diagnosis.isPlantSpecimen) {
    return (
      <section className="bg-white border border-amber-200 rounded-xl p-6">
        <p className="text-xs font-mono font-semibold text-amber-700">
          ■ Non-Botanical Input Detected
        </p>
        <h2 className="mt-2 text-lg font-semibold text-slate-900">
          Unable to Perform Plant Pathology Assessment
        </h2>
        <p className="mt-1.5 text-sm text-slate-700 leading-relaxed max-w-2xl">
          {diagnosis.rejectionReason ||
            'The mounted image does not appear to contain plant foliage, stems, or crop tissue. Please upload a focused photograph of a plant leaf against a neutral background.'}
        </p>
      </section>
    );
  }

  const statusMeta = STATUS_DISPLAY[diagnosis.healthStatus] ?? STATUS_DISPLAY.Unknown;

  const protocolItems =
    activeTab === 'immediate'
      ? diagnosis.immediateActions
      : activeTab === 'organic'
        ? diagnosis.organicTreatments
        : activeTab === 'chemical'
          ? diagnosis.chemicalControls
          : diagnosis.preventionMeasures;

  return (
    <div className="space-y-6">
      {/* Primary Diagnostic Summary Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className={`font-semibold ${statusMeta.colorClass}`}>
                {statusMeta.glyph} {statusMeta.label}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-600">{diagnosis.identifiedPlant}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-600">{diagnosis.pathogenType}</span>
            </div>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 text-balance">
              {diagnosis.diseaseName}
            </h2>
            {diagnosis.scientificName && diagnosis.scientificName !== 'N/A' && (
              <p className="mt-0.5 text-sm italic text-slate-600">
                Causal agent: {diagnosis.scientificName}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onExportReport}
            className="min-h-10 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Report
          </button>
        </div>

        {/* Precision Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500">Diagnostic Confidence</p>
            <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900">
              {diagnosis.confidencePercent.toFixed(1)}
              <span className="text-xs font-normal text-slate-500 ml-1">%</span>
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Affected Foliage Area</p>
            <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900">
              {diagnosis.affectedAreaPercent.toFixed(0)}
              <span className="text-xs font-normal text-slate-500 ml-1">%</span>
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Spread Temperature</p>
            <p className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900">
              {diagnosis.optimalSpreadConditions.tempRangeC || 'N/A'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Moisture Threshold</p>
            <p className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900">
              {diagnosis.optimalSpreadConditions.humidityPercent || 'N/A'}
            </p>
          </div>
        </div>

        {/* Clinical Summary & Symptoms */}
        <div className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Pathology Assessment</h3>
              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                {diagnosis.summary}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Transmission vector: {diagnosis.optimalSpreadConditions.vector}
              </p>
            </div>

            {diagnosis.observedSymptoms.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Observed Morphological Markers
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {diagnosis.observedSymptoms.map((symptom, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2.5">
                      <span className="text-xs font-mono tabular-nums text-slate-400 mt-0.5">
                        {String(i + 1).padStart(2, '0')}.
                      </span>
                      <span>{symptom}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Localized Regions & Differential Diagnoses */}
          <div className="lg:col-span-5 space-y-5 lg:border-l lg:border-slate-200 lg:pl-6">
            {diagnosis.affectedRegions.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Localized Symptom Regions
                </h3>
                <div className="mt-2 divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {diagnosis.affectedRegions.map((region, idx) => {
                    const isSelected = selectedRegionIndex === idx;
                    return (
                      <button
                        key={`${region.label}-${idx}`}
                        type="button"
                        onClick={() => onSelectRegion(isSelected ? null : idx)}
                        className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                          isSelected ? 'bg-emerald-50 text-emerald-950' : 'bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="truncate font-medium">
                          <span className="font-mono text-slate-400 mr-2">#{idx + 1}</span>
                          {region.label}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 shrink-0">
                          {region.severity}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {diagnosis.differentialDiagnoses.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Differential Considerations
                </h3>
                <div className="mt-2 space-y-2.5">
                  {diagnosis.differentialDiagnoses.map((diff, idx) => (
                    <div key={idx} className="text-xs border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800">{diff.name}</span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {diff.likelihoodPercent}%
                        </span>
                      </div>
                      <p className="text-slate-600 mt-0.5 leading-relaxed">
                        {diff.distinguishingNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Treatment & Management Protocol */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Management & Treatment Protocol
          </h3>

          <div
            role="tablist"
            aria-label="Management Protocols"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'immediate', label: 'Immediate Actions' },
                { id: 'organic', label: 'Organic & Biological' },
                { id: 'chemical', label: 'Chemical Controls' },
                { id: 'prevention', label: 'Prevention' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-9 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-4 space-y-2.5">
          {protocolItems.length > 0 ? (
            protocolItems.map((step, i) => (
              <li key={i} className="text-sm text-slate-700 flex items-start gap-3 leading-relaxed">
                <span className="font-mono tabular-nums text-xs text-emerald-700 font-semibold mt-1">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{step}</span>
              </li>
            ))
          ) : (
            <li className="text-sm text-slate-500">
              No specific interventions required for this category.
            </li>
          )}
        </ul>
      </section>

      {/* Agronomist Follow-Up Consultation */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900">
          Specimen Follow-Up Consultation
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Ask about pruning safety, spray intervals, companion crops, or soil remediation for this specimen.
        </p>

        {followUps.length > 0 && (
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            {followUps.map((item) => (
              <div key={item.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">Q: {item.question}</span>
                  <span className="font-mono tabular-nums text-slate-400 shrink-0">
                    {item.timestamp}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        )}

        {followUpError && (
          <p className="mt-3 text-xs text-rose-700 font-medium">{followUpError}</p>
        )}

        <form onSubmit={handleFollowUpSubmit} className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder="e.g., How soon after rain should I apply copper fungicide?"
            className="flex-1 min-h-10 px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
          />
          <button
            type="submit"
            disabled={!questionInput.trim() || isAskingFollowUp}
            className="min-h-10 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
            {isAskingFollowUp ? 'Consulting...' : 'Ask Agronomist'}
          </button>
        </form>
      </section>
    </div>
  );
};
