
import React, { useState, useMemo, useEffect } from 'react';
import { Lead, LeadStatus, ScoringRule } from '../types';
import { LeadTable } from './LeadTable';
import { EmailModal } from './EmailModal';
import { LeadFormModal } from './LeadFormModal';
import { ScoringRulesModal } from './ScoringRulesModal';
import { ChevronDownIcon, SearchIcon, PlusIcon, SettingsIcon } from './icons';
import { DEFAULT_SCORING_RULES } from '../constants';

interface LeadDashboardProps {
  leads: Lead[];
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
  isGenerating: boolean;
}

export const LeadDashboard: React.FC<LeadDashboardProps> = ({ leads, setLeads, isGenerating }) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isScoringModalOpen, setIsScoringModalOpen] = useState(false);
  
  const [scoringRules, setScoringRules] = useState<ScoringRule[]>(DEFAULT_SCORING_RULES);
  
  // State for filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');

  const calculateScore = (lead: Lead, rules: ScoringRule[]): number => {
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

  useEffect(() => {
    // Recalculate scores for initial leads based on default rules
    setLeads(prevLeads => 
      prevLeads.map(lead => ({
        ...lead,
        score: calculateScore(lead, scoringRules)
      }))
    );
  }, []); // Run only once on mount

  const handleSaveRules = (newRules: ScoringRule[]) => {
    setScoringRules(newRules);
    setLeads(prevLeads => {
        return prevLeads.map(lead => ({
            ...lead,
            score: calculateScore(lead, newRules)
        }));
    });
    setIsScoringModalOpen(false);
  };

  const handleDeleteLead = (id: string) => {
    if (window.confirm('Are you sure you want to remove this lead from the list?')) {
      setLeads(prev => prev.filter(lead => lead.id !== id));
    }
  };

  const handleUpdateLeadStatus = (leadId: string, newStatus: LeadStatus) => {
    setLeads(prevLeads =>
      prevLeads.map(lead =>
        lead.id === leadId ? { ...lead, status: newStatus } : lead
      )
    );
  };

  const handleAddLead = (newLead: Lead) => {
    const scoredLead = {
        ...newLead,
        score: calculateScore(newLead, scoringRules)
    };
    setLeads(prev => [scoredLead, ...prev]);
    setIsFormModalOpen(false);
  };

  const handleOpenEmailModal = (lead: Lead) => {
    setSelectedLead(lead);
    setIsEmailModalOpen(true);
  };
  
  const industries = useMemo(() => {
    const uniqueIndustries = new Set(leads.map(lead => lead.industry).filter(Boolean) as string[]);
    return ['all', ...Array.from(uniqueIndustries)];
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const lowercasedQuery = searchQuery.toLowerCase();
    return leads
      .filter(lead => {
        if (!lowercasedQuery) return true;
        const inName = lead.name.toLowerCase().includes(lowercasedQuery);
        const inCompany = lead.company.toLowerCase().includes(lowercasedQuery);
        const inRole = lead.role?.toLowerCase().includes(lowercasedQuery) ?? false;
        return inName || inCompany || inRole;
      })
      .filter(lead => {
        if (statusFilter === 'all') return true;
        return lead.status === statusFilter;
      })
      .filter(lead => {
        if (scoreFilter === 'all') return true;
        if (scoreFilter === 'hot') return lead.score > 80;
        if (scoreFilter === 'warm') return lead.score > 60 && lead.score <= 80;
        if (scoreFilter === 'cold') return lead.score <= 60;
        return true;
      })
      .filter(lead => {
        if (industryFilter === 'all') return true;
        return lead.industry === industryFilter;
      });
  }, [leads, searchQuery, statusFilter, scoreFilter, industryFilter]);

  return (
    <div className="mt-12">
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 gap-4">
        <h2 className="text-2xl font-bold text-white">Prospects Dashboard</h2>
        <div className="flex items-center gap-2">
         <button
            onClick={() => setIsScoringModalOpen(true)}
            className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <SettingsIcon />
            Scoring Rules
          </button>
         <button
          onClick={() => setIsFormModalOpen(true)}
          className="bg-primary hover:bg-primary-hover text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <PlusIcon />
          Add Prospect
        </button>
        </div>
      </div>

      {/* Filter & Search Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <div className="lg:col-span-1 relative">
           <input
             type="text"
             value={searchQuery}
             onChange={e => setSearchQuery(e.target.value)}
             placeholder="Search name, company, role..."
             className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 pl-4 pr-10 focus:outline-none focus:ring-2 focus:ring-primary"
           />
           <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
             <SearchIcon className="h-5 w-5 text-gray-400" />
           </div>
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
          >
            <option value="all">All Statuses</option>
            {Object.values(LeadStatus).map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
            <ChevronDownIcon className="h-4 w-4" />
          </div>
        </div>
        <div className="relative">
          <select
            value={scoreFilter}
            onChange={e => setScoreFilter(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
          >
            <option value="all">All Scores</option>
            <option value="hot">Hot (> 80)</option>
            <option value="warm">Warm (61-80)</option>
            <option value="cold">Cold (≤ 60)</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
            <ChevronDownIcon className="h-4 w-4" />
          </div>
        </div>
        <div className="relative">
          <select
            value={industryFilter}
            onChange={e => setIndustryFilter(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
            disabled={industries.length <= 1}
          >
            {industries.map(industry => (
              <option key={industry} value={industry}>
                {industry === 'all' ? 'All Industries' : industry}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
            <ChevronDownIcon className="h-4 w-4" />
          </div>
        </div>
      </div>

      <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg shadow-lg overflow-hidden transition-all duration-300">
        <LeadTable
          leads={filteredLeads}
          isGenerating={isGenerating}
          onDelete={handleDeleteLead}
          onGenerateEmail={handleOpenEmailModal}
          onUpdateLeadStatus={handleUpdateLeadStatus}
        />
      </div>

      {isEmailModalOpen && selectedLead && (
        <EmailModal
          lead={selectedLead}
          onClose={() => setIsEmailModalOpen(false)}
        />
      )}
      
      {isFormModalOpen && (
        <LeadFormModal
          onClose={() => setIsFormModalOpen(false)}
          onAddLead={handleAddLead}
        />
      )}

      {isScoringModalOpen && (
        <ScoringRulesModal
          rules={scoringRules}
          onClose={() => setIsScoringModalOpen(false)}
          onSave={handleSaveRules}
        />
      )}
    </div>
  );
};
