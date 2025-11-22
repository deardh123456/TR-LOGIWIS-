import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  Cpu, 
  Loader2,
  Sparkles,
  Maximize2,
  Minus,
  X,
  Save,
  Printer,
  Settings,
  PlayCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { DEFAULT_INPUTS, calculateThroughput } from './utils';
import { Inputs, CalculationResult } from './types';
import { InputGroup } from './components/InputGroup';
import { analyzeThroughput } from './services/geminiService';

const App: React.FC = () => {
  const [inputs, setInputs] = useState<Inputs>(DEFAULT_INPUTS);
  const [results, setResults] = useState<CalculationResult>(calculateThroughput(DEFAULT_INPUTS));
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Recalculate whenever inputs change
  useEffect(() => {
    const res = calculateThroughput(inputs);
    setResults(res);
    if (aiAnalysis) setAiAnalysis(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs]);

  const handleInputChange = <K extends keyof Inputs>(key: K, value: number) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const handleAiAnalysis = async () => {
    setIsAnalyzing(true);
    const analysis = await analyzeThroughput(inputs, results);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  };

  const chartData = useMemo(() => [
    { name: '加减速', value: results.accelTime, color: '#60a5fa' },
    { name: '匀速输送', value: results.constTime, color: '#3b82f6' },
    { name: '固定延时', value: results.t_ad, color: '#f59e0b' },
  ], [results]);

  return (
    // Main Application Window Container
    <div className="w-[1100px] h-[720px] bg-slate-50 rounded-lg shadow-2xl overflow-hidden flex flex-col border border-slate-400 text-sm select-none ring-1 ring-white/20">
      
      {/* Window Title Bar */}
      <div className="h-9 bg-gradient-to-r from-slate-800 to-slate-700 flex items-center justify-between px-3 flex-shrink-0 cursor-default">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-400" />
          <span className="text-slate-100 font-medium text-xs tracking-wide">移栽机输送能力计算软件 v2.0</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-8 h-6 flex items-center justify-center hover:bg-white/10 rounded transition-colors cursor-pointer"><Minus className="w-3 h-3 text-slate-300" /></div>
          <div className="w-8 h-6 flex items-center justify-center hover:bg-white/10 rounded transition-colors cursor-pointer"><Maximize2 className="w-3 h-3 text-slate-300" /></div>
          <div className="w-8 h-6 flex items-center justify-center hover:bg-red-500 hover:text-white rounded transition-colors cursor-pointer text-slate-300"><X className="w-3 h-3" /></div>
        </div>
      </div>

      {/* Menu Bar / Toolbar */}
      <div className="h-10 bg-white border-b border-slate-200 flex items-center px-2 space-x-1 flex-shrink-0">
        <button className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 rounded text-slate-700 text-xs transition-colors">
          <Save className="w-3.5 h-3.5" /> 保存配置
        </button>
        <button className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 rounded text-slate-700 text-xs transition-colors">
          <Printer className="w-3.5 h-3.5" /> 导出报告
        </button>
        <div className="w-px h-5 bg-slate-300 mx-2" />
        <button className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 rounded text-slate-700 text-xs transition-colors">
          <Settings className="w-3.5 h-3.5" /> 系统设置
        </button>
        <div className="flex-1"></div>
        <div className="flex items-center gap-2 px-2 text-xs text-slate-400">
           <div className="w-2 h-2 rounded-full bg-green-500"></div>
           <span>系统就绪</span>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Panel: Parameters */}
        <div className="w-80 bg-slate-100 border-r border-slate-200 flex flex-col overflow-y-auto">
          
          {/* Group 1: Basic Params */}
          <div className="p-4 border-b border-slate-200 bg-white">
            <div className="flex items-center gap-2 mb-3 text-blue-800">
              <Settings className="w-4 h-4" />
              <h3 className="font-bold text-xs uppercase tracking-wider">输入参数 (Inputs)</h3>
            </div>
            <div className="space-y-0 bg-slate-50 border border-slate-200 rounded p-2">
              <InputGroup 
                label="设备长度" symbol="x1"
                value={inputs.x1} onChange={(v) => handleInputChange('x1', v)} 
                unit="m"
              />
              <InputGroup 
                label="货物长度" symbol="x2"
                value={inputs.x2} onChange={(v) => handleInputChange('x2', v)} 
                unit="m"
              />
              <InputGroup 
                label="托盘输送间隙" symbol="x3"
                value={inputs.x3} onChange={(v) => handleInputChange('x3', v)} 
                unit="m"
              />
              <InputGroup 
                label="输送速度" symbol="vh"
                value={inputs.vh} onChange={(v) => handleInputChange('vh', v)} 
                unit="m/min"
              />
              <InputGroup 
                label="输送加速度" symbol="ay"
                value={inputs.ay} onChange={(v) => handleInputChange('ay', v)} 
                unit="m/s²"
              />
              <InputGroup 
                label="输送机的效率" symbol="η"
                value={inputs.eta} onChange={(v) => handleInputChange('eta', v)} 
                max={1}
                helperText="一般0.8-0.9之间"
              />
            </div>
          </div>

          {/* Group 2: Delays */}
          <div className="p-4 border-b border-slate-200 bg-white flex-1">
            <div className="flex items-center gap-2 mb-3 text-amber-700">
              <Cpu className="w-4 h-4" />
              <h3 className="font-bold text-xs uppercase tracking-wider">单一循环固定时间</h3>
            </div>
            <div className="space-y-0 bg-slate-50 border border-slate-200 rounded p-2">
              <InputGroup 
                label="动作切换时间" 
                value={inputs.tSwitch} onChange={(v) => handleInputChange('tSwitch', v)} 
                unit="s"
                helperText="暂定值，待验证"
              />
              <InputGroup 
                label="电气通讯等响应" 
                value={inputs.tComm} onChange={(v) => handleInputChange('tComm', v)} 
                unit="s"
              />
              <InputGroup 
                label="托盘离开设备延时" 
                value={inputs.tLeave} onChange={(v) => handleInputChange('tLeave', v)} 
                unit="s"
                helperText="安全离开缓冲"
              />
              <div className="mt-2 pt-2 border-t border-slate-200 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-600">总固定延时 (tad)</span>
                <span className="font-mono font-bold text-amber-600">{results.t_ad.toFixed(2)} s</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center/Right Panel: Results & Analysis */}
        <div className="flex-1 flex flex-col bg-slate-50 overflow-y-auto">
          
          {/* Top Result Dashboard */}
          <div className="p-6 bg-white border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <PlayCircle className="w-5 h-5 text-blue-600" />
              计算报告 (Calculation Report)
            </h2>
            
            <div className="grid grid-cols-2 gap-6">
              {/* KPI Box 1 */}
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 relative overflow-hidden group">
                <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Activity size={64} />
                </div>
                <p className="text-blue-600 font-medium text-xs uppercase tracking-wider mb-1">输送能力 (n)</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-blue-700 font-mono">{results.n.toFixed(1)}</span>
                  <span className="text-sm text-blue-500 font-medium">托盘 / 小时</span>
                </div>
                <p className="text-xs text-blue-400 mt-2">n = 3600 × η / tm1</p>
              </div>

              {/* KPI Box 2 */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <p className="text-slate-500 font-medium text-xs uppercase tracking-wider mb-1">平均单一作业循环时间 (tm1)</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-700 font-mono">{results.tm1.toFixed(3)}</span>
                  <span className="text-sm text-slate-500">s</span>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">设备输送所需时间 t(x1)</span>
                    <span className="font-mono text-slate-700">{results.t_transport.toFixed(3)} s</span>
                  </div>
                  <div className="flex justify-between text-xs">
                     <span className="text-slate-500">动作切换与延时 tad</span>
                     <span className="font-mono text-slate-700">{results.t_ad.toFixed(3)} s</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts & Details Row */}
          <div className="flex-1 p-6 grid grid-cols-2 gap-6 min-h-[280px]">
            
            {/* Chart */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 flex flex-col">
              <h4 className="font-bold text-xs text-slate-500 uppercase mb-4">时间构成分析</h4>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <XAxis type="number" unit="s" fontSize={10} stroke="#94a3b8" />
                    <YAxis dataKey="name" type="category" width={60} fontSize={10} stroke="#64748b" />
                    <Tooltip 
                      contentStyle={{ fontSize: '12px', borderRadius: '4px', border: 'none', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Physics Details */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
              <h4 className="font-bold text-xs text-slate-500 uppercase mb-4">物理状态详情</h4>
              <table className="w-full text-xs text-left">
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 text-slate-500">总输送距离 (x1+x2+x3)</td>
                    <td className="py-2 font-mono text-right font-medium">{results.S.toFixed(2)} m</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 text-slate-500">最大速度 (v_ms)</td>
                    <td className="py-2 font-mono text-right font-medium">{results.v_ms.toFixed(3)} m/s</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 text-slate-500">加减速耗时</td>
                    <td className="py-2 font-mono text-right font-medium">{results.accelTime.toFixed(3)} s</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 text-slate-500">匀速耗时</td>
                    <td className="py-2 font-mono text-right font-medium">{results.constTime.toFixed(3)} s</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 text-slate-500">速度状态</td>
                    <td className="py-2 text-right">
                      {results.isReachingMaxSpeed ? 
                        <span className="text-green-600 bg-green-50 px-1.5 py-0.5 rounded">达到设定速度</span> : 
                        <span className="text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">未达到 (三角波)</span>
                      }
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>

          {/* AI Analysis Panel */}
          <div className="px-6 pb-6">
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span className="font-bold text-indigo-800 text-sm">AI 智能分析助手 (Gemini 2.5)</span>
                </div>
                <button 
                  onClick={handleAiAnalysis}
                  disabled={isAnalyzing}
                  className="text-xs bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 px-3 py-1 rounded shadow-sm transition-colors disabled:opacity-50 flex items-center gap-1"
                >
                  {isAnalyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                  {isAnalyzing ? '分析中...' : '生成诊断报告'}
                </button>
              </div>
              
              {aiAnalysis ? (
                <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap bg-white p-3 rounded border border-indigo-100 h-28 overflow-y-auto custom-scrollbar">
                  {aiAnalysis}
                </div>
              ) : (
                <div className="text-xs text-indigo-400 italic text-center py-8 border border-dashed border-indigo-200 rounded">
                  点击上方按钮，AI 将根据当前物理参数分析系统瓶颈。
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
      
      {/* Status Bar */}
      <div className="h-6 bg-slate-100 border-t border-slate-300 flex items-center px-3 text-[10px] text-slate-500 justify-between flex-shrink-0">
        <div className="flex gap-4">
          <span>状态: 就绪</span>
          <span>计算引擎: 运动学模型 v1.0</span>
        </div>
        <div className="font-mono">
           RAM: 12MB | CPU: 2%
        </div>
      </div>
    </div>
  );
};

export default App;