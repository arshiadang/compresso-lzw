import { useState, useRef, useEffect } from 'react';
import {
  Play, Pause, SkipForward, SkipBack, RotateCcw, FastForward,
  Zap, BookOpen, ChevronRight, Gauge, Info, Binary,
  ArrowRightLeft
} from 'lucide-react';
import { useLZW } from './hooks/useLZW';

/* ────────────────────────────────────────────────
   PRESET STRINGS
   ──────────────────────────────────────────────── */
const PRESETS = [
  { label: '⟳ Looping', value: 'ABABABABAB', desc: 'Heavy repetition' },
  { label: '✦ Scrambled', value: 'BABAABRRRA', desc: 'Irregular mix' },
  { label: '◇ Minimal', value: 'ABCABC', desc: 'Tiny input' },
  { label: '¶ Phrase', value: 'TOBEORNOTTOBEORTOBEORNOT', desc: 'Hamlet quote' },
];

/* ────────────────────────────────────────────────
   HEADER
   ──────────────────────────────────────────────── */
function Header({ mode, switchMode }) {
  return (
    <header className="mb-10 pt-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        {/* Logo / Brand */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary border-3 border-border flex items-center justify-center" style={{boxShadow: '4px 4px 0px #111'}}>
            <Zap size={22} className="text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-text-primary leading-none">
              CompressO
            </h1>
            <span className="text-xs font-mono text-text-muted uppercase tracking-widest">LZW Playground</span>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center border-3 border-border bg-surface" style={{boxShadow: '4px 4px 0px #111'}}>
          <button
            onClick={() => switchMode('encode')}
            className={`px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-all border-r-3 border-border ${
              mode === 'encode' ? 'bg-primary text-white' : 'text-text-muted hover:bg-elevated'
            }`}
          >
            ▶ Compress
          </button>
          <button
            onClick={() => switchMode('decode')}
            className={`px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-all ${
              mode === 'decode' ? 'bg-secondary text-white' : 'text-text-muted hover:bg-elevated'
            }`}
          >
            ◀ Decompress
          </button>
        </div>
      </div>

      {/* Description bar */}
      <div className="bg-surface border-3 border-border p-4" style={{boxShadow: '4px 4px 0px #111', borderLeft: mode === 'encode' ? '6px solid #6c5ce7' : '6px solid #ff6b6b'}}>
        <p className="text-text-secondary text-sm leading-relaxed font-body">
          {mode === 'encode' 
            ? <>The LZW algorithm scans your input character by character, building a dictionary of patterns. Each time it encounters a <strong className="text-primary">new combination</strong>, it outputs a numeric code and stores the pattern for future use — achieving compression through learned repetition.</>
            : <>The decoder receives numeric codes and reconstructs the original text by <strong className="text-secondary">rebuilding the same dictionary</strong> the encoder created. It translates codes back to strings while simultaneously learning new patterns.</>}
        </p>
      </div>
    </header>
  );
}

/* ────────────────────────────────────────────────
   CONFIG PANEL
   ──────────────────────────────────────────────── */
function ConfigPanel({ onInitialize, defaultStartCode }) {
  const [draft, setDraft] = useState('BABAABRRRA');
  const [startCode, setStartCodeInput] = useState(defaultStartCode.toString());

  const handleInit = () => {
    if (draft.trim()) {
      const code = parseInt(startCode, 10);
      onInitialize(draft, isNaN(code) || code < 0 ? 1 : code);
    }
  };

  return (
    <section className="bg-surface border-3 border-border p-6 mb-8 animate-fade-in" style={{boxShadow: '5px 5px 0px #111'}}>
      <div className="flex items-center gap-2 mb-4">
        <BookOpen size={16} className="text-primary" />
        <h2 className="font-display font-bold text-sm tracking-wide text-text-primary uppercase">
          Input Setup
        </h2>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4 items-center">
        <input
          id="lzw-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
          placeholder="Enter a string (A-Z only)…"
          className="flex-1 bg-elevated border-3 border-border px-4 py-3 font-mono text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary transition-all w-full" style={{boxShadow: 'inset 3px 3px 0px rgba(0,0,0,0.06)'}}
        />
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-mono text-text-muted whitespace-nowrap">Start Code:</label>
          <input
            type="number"
            min="0"
            value={startCode}
            onChange={(e) => setStartCodeInput(e.target.value)}
            className="w-20 bg-elevated border-3 border-border px-3 py-3 font-mono text-sm text-text-primary focus:outline-none focus:border-primary transition-all" style={{boxShadow: 'inset 3px 3px 0px rgba(0,0,0,0.06)'}}
          />
        </div>
        <button
          id="btn-initialize"
          onClick={handleInit}
          disabled={!draft.trim()}
          className="w-full sm:w-auto px-6 py-3 font-display font-bold text-sm bg-primary text-white border-3 border-border cursor-pointer whitespace-nowrap uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed transition-transform active:translate-x-[2px] active:translate-y-[2px]" style={{boxShadow: '4px 4px 0px #111'}}
        >
          Run Simulation ▸
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            id={`preset-${p.label.toLowerCase()}`}
            onClick={() => {
              setDraft(p.value);
              const code = parseInt(startCode, 10);
              onInitialize(p.value, isNaN(code) ? 1 : code);
            }}
            className="group flex items-center gap-1.5 px-3 py-2 border-2 border-border bg-elevated text-xs font-mono font-bold text-text-secondary cursor-pointer transition-all hover:border-primary hover:text-primary hover:bg-primary-dim active:translate-x-[1px] active:translate-y-[1px]" style={{boxShadow: '3px 3px 0px #111'}}
          >
            <ChevronRight
              size={12}
              className="text-text-muted group-hover:text-primary transition-colors"
            />
            {p.label}
            <span className="text-text-muted">— {p.desc}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────
   PROCESS LOG TABLE
   ──────────────────────────────────────────────── */
function ProcessLog({ steps, currentStep, mode }) {
  const scrollRef = useRef(null);
  const activeRef = useRef(null);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentStep]);

  const visibleSteps = steps.slice(0, currentStep);

  return (
    <div className="bg-surface border-3 border-border flex flex-col overflow-hidden h-full" style={{boxShadow: '5px 5px 0px #111'}}>
      <div className="flex items-center gap-2 px-5 py-4 border-b-3 border-border bg-elevated">
        <div className="w-3 h-3 bg-primary" />
        <h2 className="font-display font-bold text-sm tracking-wide text-text-primary uppercase">
          Step Trace
        </h2>
        <span className="ml-auto text-xs font-mono text-text-muted">
          {currentStep} / {steps.length}
        </span>
      </div>

      <div ref={scrollRef} className="overflow-y-auto flex-1 min-h-0">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="bg-elevated text-text-secondary font-mono text-xs font-bold tracking-wider border-b-3 border-border">
              <th className="py-2.5 px-3 text-left font-medium">Step</th>
              {mode === 'encode' ? (
                <>
                  <th className="py-2.5 px-3 text-left font-medium">P</th>
                  <th className="py-2.5 px-3 text-left font-medium">C</th>
                  <th className="py-2.5 px-3 text-left font-medium">P+C in Dict?</th>
                  <th className="py-2.5 px-3 text-left font-medium">Output Code</th>
                </>
              ) : (
                <>
                  <th className="py-2.5 px-3 text-left font-medium">Code</th>
                  <th className="py-2.5 px-3 text-left font-medium">In Dict?</th>
                  <th className="py-2.5 px-3 text-left font-medium">Output String</th>
                </>
              )}
              <th className="py-2.5 px-3 text-left font-medium">Added to Dict</th>
            </tr>
          </thead>
          <tbody>
            {visibleSteps.length === 0 && (
              <tr>
                <td colSpan={mode === 'encode' ? 6 : 5} className="py-12 text-center text-text-muted text-sm">
                  <Info size={20} className="inline mb-1 opacity-40" />
                  <br />
                  Hit <span className="font-mono text-primary font-bold">▶ Play</span> or{' '}
                  <span className="font-mono text-primary font-bold">Step ▸</span> to begin
                </td>
              </tr>
            )}
            {visibleSteps.map((s, idx) => {
              const isActive = idx === currentStep - 1;
              return (
                <tr
                  key={s.index}
                  ref={isActive ? activeRef : null}
                  className={`border-b-2 border-border transition-colors duration-300 ${
                    isActive
                      ? 'bg-secondary-dim'
                      : 'bg-transparent hover:bg-elevated'
                  }`}
                >
                  <td className="py-2.5 px-3 font-mono text-text-muted">{s.index}</td>
                  
                  {mode === 'encode' ? (
                    <>
                      <td className="py-2.5 px-3 font-mono font-semibold text-text-primary">{s.P}</td>
                      <td className="py-2.5 px-3 font-mono text-text-secondary">{s.C}</td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 text-xs font-mono font-bold border-2 ${
                          s.isFinal ? 'bg-elevated border-border text-text-muted' : s.inDict ? 'bg-success/10 text-success border-success/30' : 'bg-secondary-dim text-secondary border-secondary/30'
                        }`}>
                          {s.isFinal ? 'FLUSH' : s.inDict ? 'YES' : 'NO'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold">
                        {s.output != null ? <span className="text-primary">{s.output}</span> : <span className="text-text-muted">—</span>}
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-2.5 px-3 font-mono font-bold text-primary">{s.code}</td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 text-xs font-mono font-bold border-2 ${
                          s.isFirst ? 'bg-elevated border-border text-text-muted' : s.codeInDict ? 'bg-success/10 text-success border-success/30' : 'bg-secondary-dim text-secondary border-secondary/30'
                        }`}>
                          {s.isFirst ? 'FIRST' : s.codeInDict ? 'YES' : 'NO (OLD+OLD[0])'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-text-primary">
                        {s.outputString}
                      </td>
                    </>
                  )}
                  
                  <td className="py-2.5 px-3 font-mono">
                    {s.newEntry ? (
                      <span className="text-primary font-bold">
                        {s.newEntry}
                        <span className="text-text-muted"> → </span>
                        {s.newEntryCode}
                      </span>
                    ) : (
                      <span className="text-text-muted">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   DICTIONARY PANEL
   ──────────────────────────────────────────────── */
function DictionaryPanel({ initialDict, currentDict, activeStep }) {
  const initialKeys = new Set(Object.keys(initialDict));
  const entries = Object.entries(currentDict).sort((a, b) => a[1] - b[1]);
  const latestCode = activeStep?.newEntryCode ?? null;

  return (
    <div className="bg-surface border-3 border-border flex flex-col overflow-hidden h-full" style={{boxShadow: '5px 5px 0px #111'}}>
      <div className="flex items-center gap-2 px-5 py-4 border-b-3 border-border bg-elevated">
        <div className="w-3 h-3 bg-secondary" />
        <h2 className="font-display font-bold text-sm tracking-wide text-text-primary uppercase">
          Pattern Book
        </h2>
        <span className="ml-auto text-xs font-mono text-text-muted">
          {entries.length} entries
        </span>
      </div>

      <div className="overflow-y-auto flex-1 p-4 min-h-0">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {entries.map(([key, code]) => {
            const isInitial = initialKeys.has(key) && key.length === 1;
            const isLatest = code === latestCode;

            return (
              <div
                key={code}
                className={`flex items-center justify-between px-3 py-2 border-2 text-sm font-mono font-bold transition-all duration-300 ${
                  isLatest
                    ? 'bg-primary-dim border-primary animate-pulse-glow animate-slide-in'
                    : isInitial
                    ? 'bg-elevated border-border'
                    : 'bg-surface border-border'
                }`} style={{boxShadow: isLatest ? '3px 3px 0px #6c5ce7' : '2px 2px 0px #111'}}
              >
                <span
                  className={`font-bold ${
                    isLatest
                      ? 'text-primary'
                      : isInitial
                      ? 'text-text-primary'
                      : 'text-text-secondary'
                  }`}
                >
                  {key}
                </span>
                <span
                  className={`text-xs px-1.5 py-0.5 font-bold border ${
                    isLatest
                      ? 'bg-primary/15 text-primary border-primary/30'
                      : 'bg-elevated text-text-muted border-border'
                  }`}
                >
                  {code}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-5 py-3 border-t-3 border-border text-[11px] text-text-muted font-mono font-bold">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-elevated border-2 border-border inline-block" />
          Seed
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-surface border-2 border-border inline-block" />
          Learned
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-primary-dim border-2 border-primary inline-block" />
          New
        </span>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   CONTROL BAR
   ──────────────────────────────────────────────── */
function ControlBar({
  isPlaying, currentStep, totalSteps, speed, setSpeed,
  onPlay, onPause, onStepForward, onStepBackward, onReset, onJumpToEnd,
}) {
  const atStart = currentStep <= 0;
  const atEnd = currentStep >= totalSteps;

  const btnBase =
    'flex items-center justify-center w-10 h-10 border-2 border-border transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed';
  const btnDefault = `${btnBase} bg-elevated text-text-secondary hover:bg-surface hover:text-text-primary active:translate-x-[2px] active:translate-y-[2px]`;
  const btnPrimary = `${btnBase} border-primary! bg-primary-dim text-primary hover:bg-primary-medium active:translate-x-[2px] active:translate-y-[2px]`;

  return (
    <div className="bg-surface border-3 border-border px-5 py-4 mb-8 animate-fade-in flex flex-col sm:flex-row items-center gap-4" style={{boxShadow: '5px 5px 0px #111'}}>
      <div className="flex items-center gap-2">
        <button id="btn-reset" onClick={onReset} disabled={atStart} className={btnDefault} title="Reset">
          <RotateCcw size={16} />
        </button>
        <button id="btn-step-back" onClick={onStepBackward} disabled={atStart} className={btnDefault} title="Step Backward">
          <SkipBack size={16} />
        </button>
        {isPlaying ? (
          <button id="btn-pause" onClick={onPause} className={btnPrimary} title="Pause">
            <Pause size={18} />
          </button>
        ) : (
          <button id="btn-play" onClick={onPlay} disabled={atEnd} className={btnPrimary} title="Play">
            <Play size={18} />
          </button>
        )}
        <button id="btn-step-fwd" onClick={onStepForward} disabled={atEnd} className={btnDefault} title="Step Forward">
          <SkipForward size={16} />
        </button>
        <button id="btn-jump-end" onClick={onJumpToEnd} disabled={atEnd} className={btnDefault} title="Jump to End">
          <FastForward size={16} />
        </button>
      </div>

      <div className="flex-1 w-full mx-2">
        <div className="h-3 bg-elevated border-2 border-border overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: totalSteps ? `${(currentStep / totalSteps) * 100}%` : '0%' }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-text-muted font-mono w-full sm:w-auto">
        <Gauge size={14} />
        <input
          id="speed-slider"
          type="range"
          min={200}
          max={2000}
          step={100}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-20 accent-teal"
        />
        <span className="w-12 text-right">{speed}ms</span>
      </div>
    </div>
  );
}


/* ────────────────────────────────────────────────
   OUTPUT BANNER
   ──────────────────────────────────────────────── */
function OutputBanner({ mode, inputString, currentOutput, currentDecoded, isComplete, finalOutput }) {
  const [showBinary, setShowBinary] = useState(false);
  const displayOutput = isComplete ? finalOutput : currentOutput;

  // Format integer to 8-bit binary string
  const toBinary = (num) => num.toString(2).padStart(8, '0');

  return (
    <div className={`transition-all duration-500 ${isComplete ? 'bg-surface border-3 border-primary p-0' : 'bg-surface border-3 border-border p-0'}`} style={{boxShadow: isComplete ? '5px 5px 0px #6c5ce7' : '5px 5px 0px #111'}}>
      <div className="bg-surface px-6 py-5">
        <div className="flex justify-between items-start mb-4">
          <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 w-full items-center">
            {/* Input Side */}
            <div>
              <span className="text-[11px] font-mono text-text-muted tracking-wider uppercase block mb-1.5">
                {mode === 'encode' ? 'Original String' : 'Encoded Input Codes'}
              </span>
              <p className="font-mono text-sm text-text-primary break-all leading-relaxed bg-elevated px-3 py-2 border-2 border-border" style={{boxShadow: 'inset 2px 2px 0px rgba(0,0,0,0.05)'}}>
                {mode === 'encode' ? (
                  inputString
                ) : (
                  finalOutput.map((c, i) => <span key={i} className="text-primary font-bold">{c}{i < finalOutput.length-1 ? ', ' : ''}</span>)
                )}
              </p>
            </div>
            
            <ArrowRightLeft className="text-text-muted hidden md:block" size={20} />

            {/* Output Side */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-mono text-text-muted tracking-wider uppercase block">
                  {mode === 'encode' ? 'Encoded Output' : 'Decoded String'} {isComplete && '✓'}
                </span>
                {mode === 'encode' && (
                  <button 
                    onClick={() => setShowBinary(!showBinary)}
                    className={`flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 border-2 transition-colors ${showBinary ? 'bg-primary-dim border-primary text-primary' : 'bg-elevated border-border text-text-muted hover:text-text-primary'}`}
                  >
                    <Binary size={12} /> {showBinary ? 'Binary' : 'Int'}
                  </button>
                )}
              </div>
              <p className="font-mono text-sm break-all leading-relaxed bg-elevated px-3 py-2 border-2 border-border min-h-[38px]" style={{boxShadow: 'inset 2px 2px 0px rgba(0,0,0,0.05)'}}>
                {mode === 'encode' ? (
                  displayOutput.length > 0 ? (
                    displayOutput.map((code, i) => (
                      <span key={i} className="inline-block mr-1.5 mb-1">
                        {showBinary ? (
                          <span className="text-primary font-mono text-xs px-1 bg-primary-dim border border-primary/20">{toBinary(code)}</span>
                        ) : (
                          <span className="text-primary font-bold">{code}</span>
                        )}
                        {i < displayOutput.length - 1 && !showBinary && <span className="text-text-muted">, </span>}
                      </span>
                    ))
                  ) : <span className="text-text-muted">—</span>
                ) : (
                  currentDecoded ? <span className="text-primary font-bold">{currentDecoded}</span> : <span className="text-text-muted">—</span>
                )}
              </p>
            </div>
          </div>
        </div>

        {isComplete && mode === 'encode' && (
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-mono font-bold text-text-muted pt-3 border-t-2 border-border">
            <span>Input: <span className="text-text-primary font-bold">{inputString.length}</span> chars</span>
            <span className="text-border-strong">│</span>
            <span>Output: <span className="text-text-primary font-bold">{finalOutput.length}</span> codes</span>
            <span className="text-border-strong">│</span>
            <span>Savings: <span className="text-success font-bold">{((1 - finalOutput.length / inputString.length) * 100).toFixed(1)}% fewer symbols</span></span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   APP
   ──────────────────────────────────────────────── */
export default function App() {
  const lzw = useLZW();

  return (
    <div className="min-h-screen px-4 pb-12">
      <div className="max-w-7xl mx-auto">
        <Header mode={lzw.mode} switchMode={lzw.switchMode} />

        <ConfigPanel onInitialize={lzw.initialize} defaultStartCode={lzw.startCode} />

        {lzw.isInitialized && (
          <>
            <ControlBar
              isPlaying={lzw.isPlaying} currentStep={lzw.currentStep} totalSteps={lzw.steps.length} speed={lzw.speed} setSpeed={lzw.setSpeed}
              onPlay={lzw.play} onPause={lzw.pause} onStepForward={lzw.stepForward} onStepBackward={lzw.stepBackward} onReset={lzw.reset} onJumpToEnd={lzw.jumpToEnd}
            />

            <div className="grid lg:grid-cols-[7fr_5fr] gap-6 mb-6 animate-fade-in">
              <div className="min-h-[360px] max-h-[520px]">
                <ProcessLog steps={lzw.steps} currentStep={lzw.currentStep} mode={lzw.mode} />
              </div>
              <div className="flex flex-col gap-6 min-h-[360px] max-h-[520px]">
                <div className="flex-1 min-h-0">
                  <DictionaryPanel initialDict={lzw.initialDict} currentDict={lzw.currentDict} activeStep={lzw.activeStep} />
                </div>
              </div>
            </div>

            <OutputBanner
              mode={lzw.mode} inputString={lzw.inputString} currentOutput={lzw.currentOutput} currentDecoded={lzw.currentDecoded}
              isComplete={lzw.isComplete} finalOutput={lzw.finalOutput}
            />
          </>
        )}
      </div>
    </div>
  );
}
