
import React, { useState, useMemo } from 'react';
import { ScoringRule, RuleField, RuleCondition, Lead } from '../types';
import { XIcon, PlusIcon, TrashIcon, InfoIcon } from './icons';
import { ScoreBadge } from './ScoreBadge';

interface ScoringRulesModalProps {
  rules: ScoringRule[];
  onClose: () => void;
  onSave: (rules: ScoringRule[]) => void;
}

const initialNewRuleState = {
  field: 'role' as RuleField,
  condition: 'contains' as RuleCondition,
  value: '',
  points: 10,
};

const fieldOptions: { value: RuleField; label: string }[] = [
    { value: 'role', label: 'Role' },
    { value: 'companySize', label: 'Company Size' },
    { value: 'industry', label: 'Industry' },
    { value: 'location', label: 'Location' },
    { value: 'name', label: 'Prospect Name' },
    { value: 'company', label: 'Company Name' },
];

const conditionOptions: { value: RuleCondition; label: string }[] = [
    { value: 'contains', label: 'Contains' },
    { value: 'not_contains', label: 'Does Not Contain' },
    { value: 'equals', label: 'Equals' },
    { value: 'not_equals', label: 'Does Not Equal' },
];

const calculateScore = (lead: Partial<Lead>, rules: ScoringRule[]): number => {
    let score = 50; // Base score
    rules.forEach(rule => {
        const leadValue = (lead[rule.field as keyof Lead] as string)?.toLowerCase() || '';
        const ruleValue = rule.value.toLowerCase();
        let conditionMet = false;
        
        if (!leadValue) return;

        switch (rule.condition) {
            case 'contains':
                conditionMet = leadValue.includes(ruleValue);
                break;
            case 'not_contains':
                conditionMet = !leadValue.includes(ruleValue);
                break;
            case 'equals':
                conditionMet = leadValue === ruleValue;
                break;
            case 'not_equals':
                conditionMet = leadValue !== ruleValue;
                break;
        }
        if (conditionMet) {
            score += rule.points;
        }
    });
    return Math.max(0, Math.min(100, score)); // Clamp score between 0 and 100
};

export const ScoringRulesModal: React.FC<ScoringRulesModalProps> = ({ rules, onClose, onSave }) => {
  const [currentRules, setCurrentRules] = useState<ScoringRule[]>(rules);
  const [newRule, setNewRule] = useState({ ...initialNewRuleState });
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  const [previewData, setPreviewData] = useState({
    role: 'Director of Marketing',
    companySize: '501-1000 employees',
    industry: 'SaaS',
    location: 'New York, NY',
    name: 'Jane Doe',
    company: 'TechCorp'
  });

  const previewScore = useMemo(() => {
    return calculateScore(previewData, currentRules);
  }, [previewData, currentRules]);

  const handleAddRule = () => {
    if (!newRule.value.trim()) {
        alert('Please provide a value for the rule.');
        return;
    }
    const ruleToAdd: ScoringRule = {
      id: new Date().getTime().toString(),
      ...newRule,
    };
    setCurrentRules([...currentRules, ruleToAdd]);
    setNewRule({ ...initialNewRuleState });
    setLastAddedId(ruleToAdd.id);
  };
  
  const handleRemoveRule = (id: string) => {
    setCurrentRules(currentRules.filter(rule => rule.id !== id));
  };
  
  const handleSave = () => {
    onSave(currentRules);
  };

  const renderRule = (rule: ScoringRule) => {
    const pointsClass = rule.points > 0 ? 'text-green-400' : 'text-red-400';
    const pointsSign = rule.points > 0 ? '+' : '';
    return (
        <div key={rule.id} className={`flex items-center justify-between bg-gray-700/50 p-3 rounded-lg ${rule.id === lastAddedId ? 'animate-highlight-fade-out' : ''}`}>
            <div className="flex-1 text-sm">
                <span className="font-semibold text-white">IF</span> <span className="text-secondary">{fieldOptions.find(f => f.value === rule.field)?.label}</span> {conditionOptions.find(c => c.value === rule.condition)?.label.toLowerCase()} <span className="text-primary">"{rule.value}"</span>
            </div>
            <div className={`font-bold text-lg w-20 text-center ${pointsClass}`}>{pointsSign}{rule.points} pts</div>
            <button onClick={() => handleRemoveRule(rule.id)} className="text-gray-500 hover:text-red-500 transition-colors">
                <TrashIcon />
            </button>
        </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-4xl transform transition-all animate-fade-in-up">
        <div className="flex justify-between items-center mb-1">
            <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-white">Customize Lead Scoring</h2>
                <div className="group relative">
                    <InfoIcon className="text-gray-400 cursor-pointer" />
                    <span className="absolute bottom-full mb-2 w-72 hidden group-hover:block bg-gray-900 text-gray-300 text-xs rounded-lg p-3 shadow-lg z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                        Leads start with a base score of 50. Each rule that matches adds or subtracts points. The final score is capped between 0 and 100.
                    </span>
                </div>
            </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon />
          </button>
        </div>
         <p className="text-gray-400 mb-6 text-sm">Create rules to automatically score leads and see the impact in real-time.</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column: Rule Management */}
            <div>
                 {/* Add New Rule Form */}
                <div className="bg-gray-900/50 border border-gray-700 p-4 rounded-lg mb-6">
                    <h3 className="font-semibold text-lg mb-3 text-white">Add New Rule</h3>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                        <select value={newRule.field} onChange={e => setNewRule(r => ({ ...r, field: e.target.value as RuleField }))} className="col-span-2 md:col-span-1 bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-primary text-sm">
                            {fieldOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        <select value={newRule.condition} onChange={e => setNewRule(r => ({ ...r, condition: e.target.value as RuleCondition }))} className="col-span-2 md:col-span-1 bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-primary text-sm">
                            {conditionOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        <input type="text" placeholder="Value" value={newRule.value} onChange={e => setNewRule(r => ({ ...r, value: e.target.value }))} className="col-span-3 md:col-span-1 bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
                        <input type="number" placeholder="Points" value={newRule.points} onChange={e => setNewRule(r => ({ ...r, points: parseInt(e.target.value, 10) || 0 }))} className="col-span-2 md:col-span-1 bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
                        <button onClick={handleAddRule} className="col-span-3 md:col-span-1 bg-primary hover:bg-primary-hover text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2">
                            <PlusIcon /> Add
                        </button>
                    </div>
                </div>

                {/* Existing Rules List */}
                <h3 className="font-semibold text-lg mb-3 text-white">Current Rules</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                    {currentRules.length > 0 ? currentRules.map(renderRule) : <p className="text-center text-gray-500 italic py-4">No scoring rules defined yet.</p>}
                </div>
            </div>

            {/* Right Column: Score Preview */}
            <div className="bg-gray-900/50 border border-gray-700 p-6 rounded-lg">
                <h3 className="font-semibold text-lg text-white">Score Preview</h3>
                <p className="text-sm text-gray-400 mb-4">See how your rules affect a sample lead's score in real-time.</p>
                <div className="space-y-3">
                    {fieldOptions.filter(f => ['role', 'companySize', 'industry'].includes(f.value)).map(field => (
                        <div key={field.value}>
                            <label className="text-xs font-medium text-gray-400">{field.label}</label>
                            <input
                                type="text"
                                value={previewData[field.value as keyof typeof previewData] || ''}
                                onChange={e => setPreviewData(p => ({ ...p, [field.value]: e.target.value }))}
                                className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                            />
                        </div>
                    ))}
                </div>
                <div className="mt-6 text-center">
                    <p className="text-sm font-medium text-gray-400 mb-2">Calculated Score</p>
                    <ScoreBadge score={previewScore} />
                </div>
            </div>
        </div>

        <div className="mt-8 flex justify-end gap-4">
          <button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200">Cancel</button>
          <button onClick={handleSave} className="bg-secondary hover:bg-green-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200">Save & Recalculate</button>
        </div>
      </div>
    </div>
  );
};