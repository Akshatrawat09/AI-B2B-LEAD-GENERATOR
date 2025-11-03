

import React, { useState } from 'react';
import { LeadDashboard } from './components/LeadDashboard';
import { LeadGenerator } from './components/LeadGenerator';
import { Lead } from './types';
import { INITIAL_LEADS } from './constants';
import { GithubIcon } from './components/icons';

const App: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleLeadsGenerated = (newLeads: Lead[]) => {
    setLeads(prevLeads => [...newLeads, ...prevLeads]);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <header className="bg-gray-900/50 backdrop-blur-sm border-b border-gray-700/50 sticky top-0 z-40">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            <h1 className="text-xl font-bold text-white">TechLeads AI</h1>
          </div>
          <a href="https://github.com/google/aistudio-applications/tree/main/demos/ai-b2b-lead-gen" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <GithubIcon />
          </a>
        </nav>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
           <div className="text-center mb-10 relative py-12 px-6 rounded-2xl overflow-hidden bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-gray-700/50">
             <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMiAzMiIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMTM4LDE0MiwxNTMsMC4xNSkiIHN0cm9rZS13aWR0aD0iMiI+PHBhdGggZD0iTTAgLjUgMzIgLjVtMCAxNi0zMiAwTTYuNSAwIDYuNSAzMm0xMC0zMiAxMCAzMm0tMjAgMTAtNiA2IDYgNm0xMCAwIDYtNi02LTZtLTIgNCA2IDYgNi02bS0xMiAwaC02IiAvPjwvc3ZnPg==')] opacity-50"></div>
            <div className="relative">
              <h2 className="text-4xl font-extrabold text-white sm:text-5xl tracking-tight">
                Find Your Next High-Value Tech Customer
              </h2>
              <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
                Describe your software, service, or ideal customer profile. Our AI scours the entire internet—from news sites and social media to company blogs and professional networks—to find real-time buying signals and deliver leads ready to convert.
              </p>
            </div>
          </div>


          <LeadGenerator
            onLeadsGenerated={handleLeadsGenerated}
            isGenerating={isGenerating}
            setIsGenerating={setIsGenerating}
          />
        </div>

        <LeadDashboard leads={leads} setLeads={setLeads} isGenerating={isGenerating} />
      </main>
      
      <footer className="text-center py-6 text-sm text-gray-500">
        <p>Powered by Gemini</p>
      </footer>
    </div>
  );
};

export default App;