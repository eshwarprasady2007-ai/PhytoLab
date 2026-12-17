import React, { useState } from 'react';
import { Crosshair, Grid, Leaf, RotateCcw, Upload, ZoomIn, ZoomOut } from 'lucide-react';
import type { AffectedRegion } from '../types/pathology';

interface OpticalViewportProps {
  imageSrc: string | null;
  specimenLabel: string;
  dimensions?: { width: number; height: number } | null;
  regions: AffectedRegion[];
  selectedRegionIndex: number | null;
  onSelectRegion: (index: number | null) => void;
  isAnalyzing: boolean;
  onTriggerUpload: () => void;
  onFileDrop: (file: File) => void;
}

export const OpticalViewport: React.FC<OpticalViewportProps> = ({
  imageSrc,
  specimenLabel,
  dimensions,
  regions,
  selectedRegionIndex,
  onSelectRegion,
  isAnalyzing,
  onTriggerUpload,
  onFileDrop,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showMarkers, setShowMarkers] = useState<boolean>(true);
  const [probeCoords, setProbeCoords] = useState<{ x: number; y: number } | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setProbeCoords({ x, y });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileDrop(file);
    }
  };

  const severityStroke = (severity: AffectedRegion['severity']) => {
    if (severity === 'high') return 'border-rose-600 bg-rose-500/15 text-rose-900';
    if (severity === 'medium') return 'border-amber-600 bg-amber-500/15 text-amber-900';
    return 'border-emerald-600 bg-emerald-500/15 text-emerald-900';
  };

  return (
    <section
      aria-label="Optical Specimen Viewport"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
    >
      {/* Top optical calibration strip */}
      <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-semibold text-slate-800 truncate">
            {specimenLabel || 'No specimen mounted'}
          </span>
          {dimensions && (
            <>
              <span aria-hidden="true" className="text-slate-300 text-xs">
                /
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                {dimensions.width} × {dimensions.height} px
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-600">
          <span>
            Probe:{' '}
            {probeCoords
              ? `X ${probeCoords.x.toFixed(1)}% · Y ${probeCoords.y.toFixed(1)}%`
              : 'X — · Y —'}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            |
          </span>
          <span>Mag: {zoom.toFixed(1)}×</span>
        </div>
      </div>

      {/* Main viewport stage */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setProbeCoords(null)}
        className={`relative w-full aspect-[4/3] max-h-[540px] bg-slate-100 overflow-hidden select-none ${
          imageSrc ? 'cursor-crosshair' : 'cursor-pointer'
        } ${isDragOver ? 'ring-2 ring-inset ring-emerald-600 bg-emerald-50/40' : ''}`}
      >
        {!imageSrc ? (
          <button
            type="button"
            onClick={onTriggerUpload}
            className="w-full h-full flex flex-col items-center justify-center p-8 text-center hover:bg-slate-100/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 mb-4">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-base font-semibold text-slate-900">
              Mount a leaf or crop specimen for inspection
            </p>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md">
              Drag and drop a JPEG, PNG, or WebP photograph here, or select a sample specimen from the left bench.
            </p>
          </button>
        ) : imgFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-700">
            <Leaf className="w-10 h-10 text-emerald-700 mb-3" />
            <p className="text-sm font-semibold">{specimenLabel}</p>
            <p className="text-xs text-slate-500 mt-1">
              Optical preview could not be rendered
            </p>
          </div>
        ) : (
          <div
            className="relative w-full h-full transition-transform duration-150 ease-out"
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
          >
            <img
              src={imageSrc}
              alt={specimenLabel || 'Plant leaf specimen under examination'}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              onLoad={() => setImgFailed(false)}
              className="w-full h-full object-contain"
            />

            {/* Coordinate Reticle Grid Overlay */}
            {showGrid && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(15, 23, 42, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.08) 1px, transparent 1px)',
                  backgroundSize: '12.5% 12.5%',
                }}
              />
            )}

            {/* Localized Pathology Regions */}
            {showMarkers &&
              regions.map((region, idx) => {
                const isSelected = selectedRegionIndex === idx;
                const diameter = Math.max(8, Math.min(44, region.radiusPercent * 2));
                return (
                  <button
                    key={`${region.label}-${idx}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectRegion(isSelected ? null : idx);
                    }}
                    title={`${region.label} (${region.severity} severity)`}
                    style={{
                      left: `${region.xPercent}%`,
                      top: `${region.yPercent}%`,
                      width: `${diameter}%`,
                      height: `${diameter}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`absolute rounded-full border-2 transition-transform duration-150 cursor-pointer flex items-center justify-center ${severityStroke(
                      region.severity
                    )} ${isSelected ? 'ring-4 ring-white/80 scale-105' : 'hover:scale-105'}`}
                  >
                    <span className="px-1.5 py-0.5 text-[11px] font-mono font-semibold bg-white/95 text-slate-900 rounded border border-slate-300 shadow-xs">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
          </div>
        )}

        {/* Active optical scanning scrim */}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-[1px] flex flex-col items-center justify-center text-white p-6">
            <div className="w-8 h-8 border-2 border-white/30 border-t-emerald-400 rounded-full animate-spin mb-3" />
            <p className="text-sm font-semibold">Running foliar pathology scan</p>
            <p className="text-xs text-slate-200 mt-1">
              Evaluating lesions, chlorosis gradients, and pathogen markers
            </p>
          </div>
        )}
      </div>

      {/* Bottom optical overlay controls */}
      <div className="px-4 py-2.5 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!imageSrc}
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            aria-label="Zoom out"
            className="min-h-10 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="px-2 text-xs font-mono tabular-nums text-slate-700 min-w-12 text-center">
            {zoom.toFixed(1)}×
          </span>
          <button
            type="button"
            disabled={!imageSrc}
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
            aria-label="Zoom in"
            className="min-h-10 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!imageSrc || zoom === 1}
            onClick={() => setZoom(1)}
            className="min-h-10 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGrid((prev) => !prev)}
            className={`min-h-10 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              showGrid
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            Coordinate Grid
          </button>
          <button
            type="button"
            disabled={regions.length === 0}
            onClick={() => setShowMarkers((prev) => !prev)}
            className={`min-h-10 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              showMarkers && regions.length > 0
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            Lesion Markers ({regions.length})
          </button>
        </div>
      </div>
    </section>
  );
};
