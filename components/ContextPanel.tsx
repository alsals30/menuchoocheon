import React from 'react';
import { UserContext, OCCASIONS, EATING_TYPES } from '../types';
import { Users, MapPin, Utensils, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

interface ContextPanelProps {
  context: UserContext;
  setContext: React.Dispatch<React.SetStateAction<UserContext>>;
  isOpen: boolean;
  toggleOpen: () => void;
  onUpdate: () => void;
}

const ContextPanel: React.FC<ContextPanelProps> = ({ context, setContext, isOpen, toggleOpen, onUpdate }) => {
  const handleChange = <K extends keyof UserContext>(key: K, value: UserContext[K]) => {
    setContext(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className={`
      fixed inset-y-0 left-0 z-30 w-80 bg-white shadow-xl transform transition-transform duration-300 ease-in-out border-r border-slate-200
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      md:relative md:translate-x-0 md:w-80 md:block flex flex-col h-full
    `}>
      <div className="p-6 bg-orange-50 border-b border-orange-100 flex justify-between items-center">
        <h2 className="text-xl font-bold text-orange-800 flex items-center gap-2">
           🧞‍♂️ 설정
        </h2>
        <button onClick={toggleOpen} className="md:hidden text-orange-800 hover:bg-orange-200 rounded p-1">
          <ChevronDown />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Group Size */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
            <Users size={16} /> 인원 수
          </label>
          <div className="flex items-center gap-3">
             <input 
              type="range" 
              min="1" 
              max="20" 
              value={context.groupSize} 
              onChange={(e) => handleChange('groupSize', parseInt(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
            <span className="text-orange-600 font-bold min-w-[3rem] text-right">{context.groupSize}명</span>
          </div>
        </div>

        {/* Eating Type */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
            <Utensils size={16} /> 식사 방식
          </label>
          <div className="grid grid-cols-1 gap-2">
            {EATING_TYPES.map(type => (
              <button
                key={type.value}
                onClick={() => handleChange('eatingType', type.value as any)}
                className={`px-3 py-2 text-sm rounded-lg border transition-colors text-left ${
                  context.eatingType === type.value
                    ? 'bg-orange-100 border-orange-300 text-orange-700 font-medium'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Occasion */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
            <MapPin size={16} /> 상황/목적
          </label>
          <select 
            value={context.occasion}
            onChange={(e) => handleChange('occasion', e.target.value)}
            className="w-full p-2.5 bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block"
          >
            {OCCASIONS.map(occ => (
              <option key={occ.value} value={occ.label}>{occ.label}</option>
            ))}
          </select>
        </div>

        {/* Dietary Notes */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
            <AlertTriangle size={16} /> 특이사항 (알러지/선호)
          </label>
          <textarea
            value={context.dietaryNotes}
            onChange={(e) => handleChange('dietaryNotes', e.target.value)}
            placeholder="예: 매운거 못먹음, 오이 싫어함, 해산물 알러지"
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-200 resize-none h-24"
          />
        </div>

         <div className="pt-4">
            <button 
                onClick={onUpdate}
                className="w-full py-2 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-900 transition-colors shadow-md"
            >
                설정 적용하여 AI에 알리기
            </button>
            <p className="text-xs text-slate-400 mt-2 text-center">
                * 대화 도중 설정을 바꾸면 버튼을 눌러주세요.
            </p>
        </div>

      </div>
      
      <div className="p-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-400 text-center">
        MenuGenie v1.0 • Powered by Gemini
      </div>
    </div>
  );
};

export default ContextPanel;