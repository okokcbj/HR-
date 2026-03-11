/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, ChangeEvent } from 'react';
import { Users, Gift, Upload, Play, Trash2, Download, FileText } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [names, setNames] = useState<string[]>([]);
  const [mode, setMode] = useState<'draw' | 'group'>('draw');
  
  // Draw state
  const [pool, setPool] = useState<string[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [repeatable, setRepeatable] = useState(false);

  // Group state
  const [groupSize, setGroupSize] = useState(2);
  const [groups, setGroups] = useState<string[][]>([]);

  // Duplicates
  const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
  const hasDuplicates = duplicates.length > 0;

  useEffect(() => {
    setPool(names);
    setWinner(null);
    setGroups([]);
  }, [names]);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').map(line => line.trim()).filter(line => line !== '');
      setNames(lines);
    };
    reader.readAsText(file);
  };

  const generateMockNames = () => {
    setNames(["員工 A", "員工 B", "員工 C", "員工 D", "員工 E", "員工 F", "員工 G", "員工 H", "員工 I", "員工 J", "員工 A", "員工 C"]);
  };

  const removeDuplicates = () => {
    setNames([...new Set(names)]);
  };

  const startDraw = () => {
    if (pool.length === 0) return;
    setIsDrawing(true);
    setWinner(null);

    let counter = 0;
    const interval = setInterval(() => {
      setWinner(pool[Math.floor(Math.random() * pool.length)]);
      counter++;
      if (counter > 20) {
        clearInterval(interval);
        const finalWinner = pool[Math.floor(Math.random() * pool.length)];
        setWinner(finalWinner);
        setIsDrawing(false);
        if (!repeatable) {
          setPool(pool.filter(n => n !== finalWinner));
        }
      }
    }, 100);
  };

  const performGrouping = () => {
    const shuffled = [...names].sort(() => 0.5 - Math.random());
    const result: string[][] = [];
    for (let i = 0; i < shuffled.length; i += groupSize) {
      result.push(shuffled.slice(i, i + groupSize));
    }
    setGroups(result);
  };

  const downloadGroupingCSV = () => {
    const csvContent = "\uFEFF" + groups.map((g, i) => g.map(name => `第 ${i+1} 組,${name}`).join('\n')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', '分組結果.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="min-h-screen bg-stone-50 p-6 font-sans">
      <header className="mb-8 flex items-center justify-between border-b border-stone-200 pb-6">
        <h1 className="text-3xl font-bold text-stone-900">HR 抽籤與分組工具</h1>
        <div className="flex gap-2">
          <button 
            onClick={() => setMode('draw')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 ${mode === 'draw' ? 'bg-stone-900 text-white' : 'bg-white text-stone-700 border border-stone-200'}`}
          >
            <Gift size={18} /> 獎品抽籤
          </button>
          <button 
            onClick={() => setMode('group')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 ${mode === 'group' ? 'bg-stone-900 text-white' : 'bg-white text-stone-700 border border-stone-200'}`}
          >
            <Users size={18} /> 自動分組
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <section className="md:col-span-1 bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Upload size={20} /> 名單來源
          </h2>
          <div className="flex gap-2 mb-4">
            <input type="file" accept=".csv" onChange={handleFileUpload} className="w-full text-sm text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-stone-100 file:text-stone-700 hover:file:bg-stone-200" />
            <button onClick={generateMockNames} className="bg-stone-100 p-2 rounded-lg hover:bg-stone-200" title="產生模擬名單"><FileText size={20}/></button>
          </div>
          <textarea 
            className="w-full h-40 p-3 rounded-lg border border-stone-200 focus:ring-2 focus:ring-stone-900 focus:border-transparent"
            placeholder="或在此貼上姓名 (每行一個)..."
            value={names.join('\n')}
            onChange={(e) => setNames(e.target.value.split('\n').map(l => l.trim()).filter(l => l !== ''))}
          />
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-stone-500">目前人數: {names.length}</p>
              {hasDuplicates && <button onClick={removeDuplicates} className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800"><Trash2 size={16}/> 移除重複</button>}
            </div>
            <div className="max-h-40 overflow-y-auto border border-stone-200 rounded-lg p-2">
              {names.map((name, i) => (
                <div key={i} className={`text-sm ${duplicates.includes(name) ? 'text-red-600 font-bold' : 'text-stone-700'}`}>
                  {name} {duplicates.includes(name) && '(重複)'}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="md:col-span-2 bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
          {mode === 'draw' ? (
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-6">獎品抽籤</h2>
              <div className="mb-6 flex items-center justify-center gap-4">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={repeatable} onChange={(e) => setRepeatable(e.target.checked)} />
                  允許重複中獎
                </label>
              </div>
              <div className="h-40 flex items-center justify-center text-6xl font-bold text-stone-900 mb-8">
                {winner || '準備抽籤'}
              </div>
              <button 
                onClick={startDraw}
                disabled={isDrawing || pool.length === 0}
                className="flex items-center gap-2 mx-auto bg-stone-900 text-white px-8 py-3 rounded-lg font-semibold hover:bg-stone-800 disabled:bg-stone-300"
              >
                <Play size={20} /> 開始抽籤
              </button>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">自動分組</h2>
                {groups.length > 0 && <button onClick={downloadGroupingCSV} className="flex items-center gap-2 bg-stone-100 text-stone-900 px-4 py-2 rounded-lg font-semibold hover:bg-stone-200"><Download size={18}/> 下載 CSV</button>}
              </div>
              <div className="mb-6 flex items-center gap-4">
                <label>每組人數:</label>
                <input type="number" min="1" value={groupSize} onChange={(e) => setGroupSize(parseInt(e.target.value))} className="w-20 p-2 border border-stone-200 rounded-lg" />
                <button onClick={performGrouping} className="bg-stone-900 text-white px-4 py-2 rounded-lg font-semibold hover:bg-stone-800">開始分組</button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {groups.map((group, index) => (
                  <div key={index} className="p-4 bg-stone-100 rounded-lg border border-stone-200">
                    <h3 className="font-bold mb-2">第 {index + 1} 組</h3>
                    <ul>
                      {group.map((name, i) => <li key={i}>{name}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
