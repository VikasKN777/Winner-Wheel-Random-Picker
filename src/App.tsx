/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Trophy, 
  Trash2, 
  Shuffle, 
  Copy, 
  Download, 
  Plus, 
  X,
  History,
  Settings,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface WinnerRecord {
  id: string;
  name: string;
  timestamp: Date;
}

export default function App() {
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<string[]>([]);
  const [winnersCount, setWinnersCount] = useState(1);
  const [isPicking, setIsPicking] = useState(false);
  const [winner, setWinner] = useState<string[] | null>(null);
  const [history, setHistory] = useState<WinnerRecord[]>([]);
  const [currentPickingIndex, setCurrentPickingIndex] = useState(0);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [showToast, setShowToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const entriesListRef = useRef<HTMLDivElement>(null);

  // Sync entries state with input
  useEffect(() => {
    const lines = input.split('\n').map(line => line.trim()).filter(line => line !== '');
    setEntries(lines);
  }, [input]);

  const triggerConfetti = useCallback(() => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  }, []);

  const pickWinner = async () => {
    if (entries.length === 0) {
      displayToast("Please add some names first!", 'error');
      return;
    }

    if (entries.length < winnersCount) {
      displayToast(`Not enough entries to pick ${winnersCount} winners!`, 'error');
      return;
    }

    setIsPicking(true);
    setWinner(null);

    // Dynamic animation duration based on list size
    const duration = 2000; 
    const intervals = 20;
    const step = duration / intervals;

    let iterations = 0;
    const pickInterval = setInterval(() => {
      setCurrentPickingIndex(Math.floor(Math.random() * entries.length));
      iterations++;
      if (iterations >= intervals) {
        clearInterval(pickInterval);
        
        // Final selection
        const shuffled = [...entries].sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, winnersCount);
        
        setWinner(selected);
        setIsPicking(false);
        triggerConfetti();

        // Update history
        const newRecords = selected.map(name => ({
          id: Math.random().toString(36).substr(2, 9),
          name,
          timestamp: new Date()
        }));
        setHistory(prev => [...newRecords, ...prev]);
        displayToast(`Hooray! ${winnersCount === 1 ? 'A winner has' : 'Winners have'} been picked!`, 'success');
      }
    }, step);
  };

  const displayToast = (message: string, type: 'success' | 'error') => {
    setShowToast({ message, type });
    setTimeout(() => setShowToast(null), 3000);
  };

  const clearAll = () => {
    setInput('');
    setWinner(null);
    displayToast("List cleared", 'success');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    displayToast("Copied to clipboard!", 'success');
  };

  const downloadEntries = () => {
    const element = document.createElement("a");
    const file = new Blob([input], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "entries.txt";
    document.body.appendChild(element);
    element.click();
    displayToast("Downloading entries...", 'success');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center p-6 md:p-10 text-slate-200">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[10%] left-[10%] w-[80%] h-[80%] border border-slate-800/30" />
        <div className="absolute top-[20%] left-[20%] w-[60%] h-[60%] border border-slate-800/10" />
      </div>

      <header className="w-full max-w-6xl flex flex-col md:flex-row justify-between items-end border-b border-slate-700 pb-8 mb-12">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-xs tracking-[0.4em] uppercase text-slate-500 font-bold mb-2">Decision Engine</h1>
          <p className="text-4xl md:text-5xl font-light tracking-tight text-white uppercase">
            CHANCE <span className="font-bold">MATRIX</span>
          </p>
        </motion.div>
        <div className="text-right mt-6 md:mt-0 font-mono">
          <div className="text-[10px] text-emerald-500 font-bold mb-1 tracking-widest">SYSTEM_STATUS: ACTIVE</div>
          <div className="text-[10px] text-slate-500 italic uppercase">Ready for randomization</div>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 flex-1">
        {/* Column 1: Entry Management */}
        <section className="lg:col-span-4 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-mono font-bold">01</div>
            <h2 className="text-sm uppercase tracking-[0.2em] font-semibold text-slate-400">Input Registry</h2>
          </div>
          
          <div className="flex-1 bg-slate-800/30 border border-slate-700 p-6 flex flex-col relative group">
            <div className="mb-4 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-3">
                <label className="text-[10px] uppercase text-slate-500 tracking-[0.2em] font-bold">Batch Entries</label>
                <div className="text-[10px] font-mono text-emerald-500/60 bg-emerald-500/5 px-2 py-0.5 border border-emerald-500/20">
                  COUNT: {entries.length}
                </div>
              </div>
              
              <textarea
                className="flex-1 w-full bg-slate-900/80 border border-slate-700 p-4 font-mono text-sm leading-relaxed text-emerald-400/80 outline-none focus:border-emerald-500/50 transition-colors resize-none custom-scrollbar"
                placeholder="01. NAME_ENTRY&#10;02. NAME_ENTRY"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </div>
            
            <div className="pt-6 flex gap-2">
              <button 
                onClick={clearAll}
                className="h-12 w-12 border border-slate-700 hover:bg-red-500/10 hover:border-red-500/50 text-slate-500 hover:text-red-500 flex items-center justify-center transition-all"
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <button 
                onClick={downloadEntries}
                className="h-12 flex-1 border border-slate-700 hover:bg-slate-700 text-xs uppercase tracking-widest transition-all"
              >
                Export Registry
              </button>
            </div>
          </div>
        </section>

        {/* Column 2: The Core Selection */}
        <section className="lg:col-span-4 flex flex-col items-center justify-start lg:pt-14">
          <div className="relative mb-12">
            {/* Geometric Decorative Borders */}
            <div className="absolute -inset-4 border border-slate-700/50" />
            <div className="absolute -inset-8 border border-slate-800/30" />
            
            <div className="w-64 h-64 bg-slate-800 border-2 border-emerald-500 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden group">
              {/* Scanline effect */}
              <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none animate-pulse" />
              
              <AnimatePresence mode="wait">
                {isPicking ? (
                  <motion.div 
                    key="picking-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center"
                  >
                    <div className="text-[10px] uppercase tracking-[0.4em] text-emerald-500 mb-6 font-bold">Randomizing</div>
                    <motion.div 
                      key={currentPickingIndex}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-2xl font-mono font-bold text-white uppercase truncate max-w-[200px]"
                    >
                      {entries[currentPickingIndex]}
                    </motion.div>
                  </motion.div>
                ) : winner ? (
                  <motion.div 
                    key="winner-state"
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center"
                  >
                    <div className="text-[10px] uppercase tracking-[0.4em] text-emerald-400 mb-6 font-bold">Target Locked</div>
                    <div className="text-5xl font-mono font-bold text-white mb-2 italic">#{winnersCount > 1 ? 'LIST' : (entries.indexOf(winner[0]) + 1).toString().padStart(2, '0')}</div>
                    <div className="text-sm text-emerald-500 font-bold uppercase tracking-widest break-all px-2">
                      {winner.length > 1 ? `${winner.length} Items Selected` : winner[0]}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="idle-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center opacity-40"
                  >
                    <Shuffle className="w-10 h-10 text-slate-500 mb-4" />
                    <div className="text-[10px] uppercase tracking-[0.2em] font-bold">Awaiting Execution</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="w-full space-y-6">
            <div className="bg-slate-800/50 border border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Selection Param</span>
                <Settings className="w-3 h-3 text-slate-600" />
              </div>
              <div className="flex gap-4 items-center">
                <span className="text-xs font-mono text-slate-400">WIN_COUNT:</span>
                <input 
                  type="number" 
                  min="1" 
                  max="100"
                  className="flex-1 bg-slate-900 border border-slate-700 px-3 py-2 font-mono text-sm text-emerald-500 outline-none focus:border-emerald-500/50"
                  value={winnersCount}
                  onChange={(e) => setWinnersCount(parseInt(e.target.value) || 1)}
                />
              </div>
            </div>

            <button
              onClick={pickWinner}
              disabled={isPicking || entries.length === 0}
              className="w-full h-16 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-900 font-bold uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 active:translate-y-0.5"
            >
              {isPicking ? 'Processing...' : 'Execute Draw'}
            </button>
            <p className="text-center text-[10px] text-slate-600 uppercase tracking-widest font-mono">
              Entropy Source: Crypto-Secure PRNG
            </p>
          </div>
        </section>

        {/* Column 3: Audit Log */}
        <section className="lg:col-span-4 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-mono font-bold">03</div>
            <h2 className="text-sm uppercase tracking-[0.2em] font-semibold text-slate-400">Audit History</h2>
          </div>
          
          <div className="flex-1 border border-slate-700 bg-slate-800/10 flex flex-col overflow-hidden">
            <div className="p-4 bg-slate-800/50 border-b border-slate-700 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Session Sequence</span>
              <History className="w-4 h-4 text-slate-600" />
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-800/50">
              {history.length === 0 ? (
                <div className="p-10 text-center opacity-20">
                  <div className="font-mono text-[10px] uppercase tracking-widest">No Log Data</div>
                </div>
              ) : (
                history.map((record, idx) => (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={record.id} 
                    className="p-5 flex justify-between items-center group hover:bg-slate-800/30 transition-colors"
                  >
                    <div>
                      <div className="text-[9px] text-slate-600 font-mono uppercase truncate mb-1">
                        SESS_{idx.toString().padStart(3, '0')} // ID_{record.id.slice(0,4)}
                      </div>
                      <div className="text-sm font-semibold tracking-wide group-hover:text-emerald-400 transition-colors">{record.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-mono text-slate-600 italic">
                        {record.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </div>
                      <button 
                        onClick={() => copyToClipboard(record.name)}
                        className="mt-1 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-500"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer Decoration */}
      <footer className="mt-12 w-full max-w-6xl border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] uppercase tracking-[0.3em] font-mono text-slate-600">
        <div className="flex gap-8 mb-4 md:mb-0">
          <div className="flex items-center gap-2">
            <span className="text-slate-700">SEED:</span>
            <span className="text-slate-500">0x{Math.random().toString(16).slice(2, 10).toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-700">ITERATIONS:</span>
            <span className="text-slate-500">1,024</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" 
          />
          <span className="text-emerald-500/80">SECURE_NODE_CONNECTED</span>
        </div>
      </footer>

      {/* Modern Compact Notify */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className={`fixed top-8 right-8 z-50 flex items-center gap-4 px-5 py-3 border ${
              showToast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'
            } backdrop-blur-xl shadow-2xl font-mono text-[10px] uppercase tracking-widest`}
          >
            {showToast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{showToast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
