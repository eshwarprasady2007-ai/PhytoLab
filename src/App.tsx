import React, { useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { TopBar, type ActiveView } from './components/TopBar';
import { OpticalViewport } from './components/OpticalViewport';
import { DiagnosisPanel } from './components/DiagnosisPanel';
import { SampleSpecimensView } from './components/SampleSpecimensView';
import { ScanHistoryView } from './components/ScanHistoryView';
import { PathologyGuideView } from './components/PathologyGuideView';
import { SAMPLE_SPECIMENS } from './data/specimens';
import {
  fileToProcessedPayload,
  urlToProcessedPayload,
  type ProcessedImagePayload,
} from './utils/imageHelpers';
import type {
  FollowUpEntry,
  PlantDiagnosis,
  SampleSpecimen,
  ScanRecord,
  SpecimenContext,
} from './types/pathology';

const STORAGE_KEY = 'phytolab_scan_history_v1';

const GROWTH_STAGES = [
  'Unspecified',
  'Seedling',
  'Vegetative',
  'Flowering',
  'Fruiting',
  'Mature Flush',
];

const ENVIRONMENTS = [
  'Unspecified',
  'Open Field · Humid',
  'Open Field · Arid',
  'Greenhouse · Controlled',
  'Orchard · Cool & Wet',
  'Container / Indoor',
];

export default function App() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeView, setActiveView] = useState<ActiveView>('bench');
  const [specimenLabel, setSpecimenLabel] = useState<string>(SAMPLE_SPECIMENS[0].title);
  const [imagePayload, setImagePayload] = useState<ProcessedImagePayload | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(SAMPLE_SPECIMENS[0].imageUrl);
  const [context, setContext] = useState<SpecimenContext>({
    cropHint: SAMPLE_SPECIMENS[0].hostCrop,
    growthStage: SAMPLE_SPECIMENS[0].defaultStage,
    environment: SAMPLE_SPECIMENS[0].defaultEnvironment,
  });

  const [diagnosis, setDiagnosis] = useState<PlantDiagnosis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedRegionIndex, setSelectedRegionIndex] = useState<number | null>(null);

  const [followUps, setFollowUps] = useState<FollowUpEntry[]>([]);
  const [isAskingFollowUp, setIsAskingFollowUp] = useState<boolean>(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);

  const [scanHistory, setScanHistory] = useState<ScanRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ScanRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scanHistory));
    } catch {
      // Ignore storage quota issues silently
    }
  }, [scanHistory]);

  // Preload initial sample image payload cleanly so Run Detection works immediately
  useEffect(() => {
    let active = true;
    urlToProcessedPayload(SAMPLE_SPECIMENS[0].imageUrl)
      .then((payload) => {
        if (active && !imagePayload) {
          setImagePayload(payload);
        }
      })
      .catch(() => {
        // Handled cleanly if user initiates detection
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const runDiagnosis = async (
    payloadToUse?: ProcessedImagePayload | null,
    labelToUse?: string,
    ctxToUse?: SpecimenContext
  ) => {
    const activePayload = payloadToUse ?? imagePayload;
    const activeLabel = labelToUse ?? specimenLabel;
    const activeContext = ctxToUse ?? context;

    if (!activePayload) {
      setErrorMessage('No specimen image is currently mounted for analysis.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);
    setSelectedRegionIndex(null);
    setFollowUps([]);
    setFollowUpError(null);

    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: activePayload.base64Data,
          mimeType: activePayload.mimeType,
          cropHint: activeContext.cropHint,
          growthStage: activeContext.growthStage === 'Unspecified' ? '' : activeContext.growthStage,
          environment: activeContext.environment === 'Unspecified' ? '' : activeContext.environment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Server returned status ${res.status}`);
      }

      const nextDiagnosis = data.diagnosis as PlantDiagnosis;
      setDiagnosis(nextDiagnosis);

      if (nextDiagnosis.isPlantSpecimen) {
        const record: ScanRecord = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
          specimenLabel: activeLabel,
          thumbnailDataUrl: activePayload.thumbnailDataUrl,
          context: { ...activeContext },
          diagnosis: nextDiagnosis,
        };
        setScanHistory((prev) => [record, ...prev].slice(0, 25));
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete pathology scan.';
      setErrorMessage(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileSelected = async (file: File) => {
    setActiveView('bench');
    setErrorMessage(null);
    setDiagnosis(null);
    setFollowUps([]);
    setSelectedRegionIndex(null);

    try {
      const payload = await fileToProcessedPayload(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const nextContext: SpecimenContext = {
        cropHint: '',
        growthStage: 'Unspecified',
        environment: 'Unspecified',
      };
      setSpecimenLabel(cleanName || 'Uploaded Leaf Specimen');
      setImagePayload(payload);
      setPreviewUrl(payload.previewDataUrl);
      setContext(nextContext);
      await runDiagnosis(payload, cleanName || 'Uploaded Leaf Specimen', nextContext);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to process uploaded image file.'
      );
    }
  };

  const handleSelectSample = async (specimen: SampleSpecimen, autoAnalyze: boolean) => {
    setActiveView('bench');
    setErrorMessage(null);
    setDiagnosis(null);
    setFollowUps([]);
    setSelectedRegionIndex(null);

    const nextContext: SpecimenContext = {
      cropHint: specimen.hostCrop,
      growthStage: specimen.defaultStage,
      environment: specimen.defaultEnvironment,
    };
    setSpecimenLabel(specimen.title);
    setPreviewUrl(specimen.imageUrl);
    setContext(nextContext);

    try {
      const payload = await urlToProcessedPayload(specimen.imageUrl);
      setImagePayload(payload);
      if (autoAnalyze) {
        await runDiagnosis(payload, specimen.title, nextContext);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to load reference specimen.'
      );
    }
  };

  const handleAskFollowUp = async (question: string) => {
    if (!diagnosis) return;
    setIsAskingFollowUp(true);
    setFollowUpError(null);

    try {
      const res = await fetch('/api/diagnose/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          diagnosisContext: diagnosis,
          imageBase64: imagePayload?.base64Data,
          mimeType: imagePayload?.mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Follow-up request failed.');
      }

      setFollowUps((prev) => [
        ...prev,
        {
          id: `${Date.now()}`,
          question,
          answer: data.answer,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } catch (err: unknown) {
      setFollowUpError(
        err instanceof Error ? err.message : 'Unable to reach agronomist service.'
      );
    } finally {
      setIsAskingFollowUp(false);
    }
  };

  const handleExportReport = () => {
    if (!diagnosis) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      specimenLabel,
      fieldContext: context,
      diagnosis,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `phytolab-report-${specimenLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadRecord = (record: ScanRecord) => {
    setSpecimenLabel(record.specimenLabel);
    setContext(record.context);
    setDiagnosis(record.diagnosis);
    setPreviewUrl(record.thumbnailDataUrl);
    setImagePayload(null);
    setErrorMessage(null);
    setFollowUps([]);
    setSelectedRegionIndex(null);
    setActiveView('bench');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            handleFileSelected(file);
            e.target.value = '';
          }
        }}
      />

      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onTriggerUpload={triggerFilePicker}
        historyCount={scanHistory.length}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeView === 'bench' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Control & Specimen Column */}
            <aside className="lg:col-span-4 xl:col-span-3 space-y-5">
              <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
                <div>
                  <h1 className="text-base font-bold tracking-tight text-slate-900">
                    Specimen Parameters
                  </h1>
                  <p className="mt-1 text-xs text-slate-600">
                    Upload a leaf photograph or supply optional field metadata before running pathology detection.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={triggerFilePicker}
                  className="w-full min-h-11 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-300 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-emerald-700" />
                  Select Leaf Image (JPG, PNG, WebP)
                </button>

                <div className="space-y-3.5 pt-2 border-t border-slate-100">
                  <div>
                    <label
                      htmlFor="crop-hint"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Host Crop (Optional)
                    </label>
                    <input
                      id="crop-hint"
                      type="text"
                      value={context.cropHint}
                      onChange={(e) =>
                        setContext((prev) => ({ ...prev, cropHint: e.target.value }))
                      }
                      placeholder="e.g., Tomato, Apple, Maize"
                      className="w-full min-h-10 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="growth-stage"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Growth Stage
                    </label>
                    <select
                      id="growth-stage"
                      value={context.growthStage}
                      onChange={(e) =>
                        setContext((prev) => ({ ...prev, growthStage: e.target.value }))
                      }
                      className="w-full min-h-10 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
                    >
                      {GROWTH_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="environment-select"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Field Conditions
                    </label>
                    <select
                      id="environment-select"
                      value={context.environment}
                      onChange={(e) =>
                        setContext((prev) => ({ ...prev, environment: e.target.value }))
                      }
                      className="w-full min-h-10 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
                    >
                      {ENVIRONMENTS.map((env) => (
                        <option key={env} value={env}>
                          {env}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!previewUrl || isAnalyzing}
                  onClick={() => runDiagnosis()}
                  className="w-full min-h-11 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {isAnalyzing ? 'Analyzing Specimen...' : 'Run Detection'}
                </button>
              </section>

              {/* Quick Sample Specimens Drawer */}
              <section className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Reference Specimens
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveView('specimens')}
                    className="text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap"
                  >
                    View All
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {SAMPLE_SPECIMENS.map((sample) => {
                    const isMounted = previewUrl === sample.imageUrl;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleSelectSample(sample, true)}
                        className={`w-full p-2.5 rounded-lg border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                          isMounted
                            ? 'bg-emerald-50/70 border-emerald-300'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <img
                          src={sample.imageUrl}
                          alt={sample.hostCrop}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 object-cover rounded border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {sample.hostCrop}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {sample.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </aside>

            {/* Main Optical Viewport + Diagnostic Stage */}
            <div className="lg:col-span-8 xl:col-span-9 space-y-6">
              <OpticalViewport
                imageSrc={previewUrl}
                specimenLabel={specimenLabel}
                dimensions={
                  imagePayload
                    ? { width: imagePayload.width, height: imagePayload.height }
                    : null
                }
                regions={diagnosis?.affectedRegions ?? []}
                selectedRegionIndex={selectedRegionIndex}
                onSelectRegion={setSelectedRegionIndex}
                isAnalyzing={isAnalyzing}
                onTriggerUpload={triggerFilePicker}
                onFileDrop={handleFileSelected}
              />

              <DiagnosisPanel
                diagnosis={diagnosis}
                isAnalyzing={isAnalyzing}
                errorMessage={errorMessage}
                hasSpecimen={Boolean(previewUrl)}
                selectedRegionIndex={selectedRegionIndex}
                onSelectRegion={setSelectedRegionIndex}
                onRunDetection={() => runDiagnosis()}
                followUps={followUps}
                isAskingFollowUp={isAskingFollowUp}
                followUpError={followUpError}
                onAskFollowUp={handleAskFollowUp}
                onExportReport={handleExportReport}
              />
            </div>
          </div>
        )}

        {activeView === 'specimens' && (
          <SampleSpecimensView onSelectSpecimen={handleSelectSample} />
        )}

        {activeView === 'history' && (
          <ScanHistoryView
            records={scanHistory}
            onLoadRecord={handleLoadRecord}
            onDeleteRecord={(id) =>
              setScanHistory((prev) => prev.filter((item) => item.id !== id))
            }
            onClearAll={() => setScanHistory([])}
            onGoToBench={() => setActiveView('bench')}
          />
        )}

        {activeView === 'guide' && <PathologyGuideView />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>PhytoLab Botanical Diagnostics</span>
          <span>
            Advisory foliar assessment only — confirm critical agricultural interventions with local extension services.
          </span>
        </div>
      </footer>
    </div>
  );
}
