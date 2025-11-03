
import React, { useState } from 'react';
import { Lead, LeadStatus } from '../types';
import { ScoreBadge } from './ScoreBadge';
import { MailIcon, EditIcon, TrashIcon, ChevronDownIcon, PhoneIcon, CalendarIcon, NoteIcon, LinkIcon } from './icons';

interface LeadTableProps {
  leads: Lead[];
  isGenerating: boolean;
  onDelete: (id: string) => void;
  onGenerateEmail: (lead: Lead) => void;
  onUpdateLeadStatus: (leadId: string, newStatus: LeadStatus) => void;
}

const LeadTableSkeleton: React.FC = () => (
    <>
      {[...Array(3)].map((_, i) => (
        <tr key={i} className="animate-pulse">
          <td className="px-6 py-4">
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
            <div className="h-3 bg-gray-700 rounded w-1/2 mt-2"></div>
          </td>
          <td className="px-6 py-4">
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
            <div className="h-3 bg-gray-700 rounded w-1/2 mt-2"></div>
          </td>
          <td className="px-6 py-4">
            <div className="h-8 bg-gray-700 rounded-full w-12"></div>
          </td>
          <td className="px-6 py-4">
            <div className="h-6 bg-gray-700 rounded-full w-20"></div>
          </td>
          <td className="px-6 py-4">
            <div className="flex items-center gap-4">
              <div className="h-6 w-6 bg-gray-700 rounded"></div>
              <div className="h-6 w-6 bg-gray-700 rounded"></div>
              <div className="h-6 w-6 bg-gray-700 rounded"></div>
            </div>
          </td>
        </tr>
      ))}
    </>
);

const engagementIcons = {
  'Email Sent': <MailIcon />,
  'Call Logged': <PhoneIcon />,
  'Meeting Booked': <CalendarIcon />,
  'Note Added': <NoteIcon />,
}

const statusColors: { [key in LeadStatus]: string } = {
  [LeadStatus.New]: 'bg-blue-500/20 text-blue-300',
  [LeadStatus.Contacted]: 'bg-cyan-500/20 text-cyan-300',
  [LeadStatus.Qualified]: 'bg-green-500/20 text-green-300',
  [LeadStatus.Lost]: 'bg-red-500/20 text-red-300',
};

const ExpandedRow: React.FC<{ lead: Lead }> = ({ lead }) => (
    <tr className="bg-gray-700/20">
        <td colSpan={5} className="p-0">
          <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-6 animate-fade-in-down text-sm">
            
            {/* Contact & Company Details */}
            <div className="md:col-span-4 space-y-4">
                <div>
                    <h4 className="font-semibold text-gray-300 mb-2 border-b border-gray-600 pb-1">Contact Details</h4>
                     <dl className="space-y-2">
                        <div className="grid grid-cols-3 gap-1">
                            <dt className="text-gray-400 col-span-1 flex items-center gap-2"><MailIcon className="h-4 w-4" /> Email</dt>
                            <dd className="text-gray-200 col-span-2 truncate">{lead.email}</dd>
                        </div>
                        {lead.phone && (
                            <div className="grid grid-cols-3 gap-1">
                                <dt className="text-gray-400 col-span-1 flex items-center gap-2"><PhoneIcon className="h-4 w-4" /> Phone</dt>
                                <dd className="text-gray-200 col-span-2">{lead.phone}</dd>
                            </div>
                        )}
                    </dl>
                </div>
                <div>
                    <h4 className="font-semibold text-gray-300 mb-2 border-b border-gray-600 pb-1">Company Information</h4>
                    <dl className="space-y-2">
                         <div className="grid grid-cols-3 gap-1">
                            <dt className="text-gray-400 col-span-1">Location</dt>
                            <dd className="text-gray-200 col-span-2">{lead.location}</dd>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <dt className="text-gray-400 col-span-1">Industry</dt>
                            <dd className="text-gray-200 col-span-2">{lead.industry}</dd>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <dt className="text-gray-400 col-span-1">Size</dt>
                            <dd className="text-gray-200 col-span-2">{lead.companySize || 'N/A'}</dd>
                        </div>
                    </dl>
                </div>
            </div>

            {/* AI Rationale & Sources */}
            <div className="md:col-span-4">
               <h4 className="font-semibold text-gray-300 mb-2 border-b border-gray-600 pb-1">AI Rationale</h4>
               <p className="text-gray-400 italic leading-relaxed">{lead.rationale || "No rationale provided."}</p>
                {lead.sources && lead.sources.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-semibold text-gray-300 text-xs uppercase tracking-wider mb-2">Sources</h5>
                    <ul className="space-y-1">
                      {lead.sources.map((source, index) => (
                        <li key={index}>
                          <a href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 text-primary/80 hover:text-primary transition-colors text-xs group">
                            <LinkIcon className="h-4 w-4 flex-shrink-0 mt-0.5 text-gray-500 group-hover:text-primary transition-colors" />
                            <span className="truncate group-hover:underline">{source.title}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>
            
            {/* Engagement History */}
            <div className="md:col-span-4">
              <h4 className="font-semibold text-gray-300 mb-2 border-b border-gray-600 pb-1">Engagement History</h4>
              <div className="space-y-3 max-h-40 overflow-y-auto pr-2">
                {lead.engagementHistory && lead.engagementHistory.length > 0 ? (
                  lead.engagementHistory.map((entry, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="mt-1 text-primary">
                        {engagementIcons[entry.type]}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-300">{entry.type} - <span className="font-normal text-gray-400 text-xs">{new Date(entry.date).toLocaleDateString()}</span></p>
                        <p className="text-gray-400">{entry.notes}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No engagement history yet.</p>
                )}
              </div>
            </div>

          </div>
        </td>
    </tr>
);

export const LeadTable: React.FC<LeadTableProps> = ({ leads, isGenerating, onDelete, onGenerateEmail, onUpdateLeadStatus }) => {
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedLeadId(prevId => (prevId === id ? null : id));
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-700/50">
        <thead className="bg-gray-700/30">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Prospect</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Company</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Score</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-gray-800/30 divide-y divide-gray-700/50">
          {isGenerating && leads.length === 0 ? <LeadTableSkeleton /> : (
            leads.length > 0 ? leads.map((lead) => (
             <React.Fragment key={lead.id}>
                <tr onClick={() => toggleExpand(lead.id)} className="hover:bg-gray-700/40 transition-colors duration-150 cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                        <div>
                            <div className="text-sm font-medium text-white">{lead.name}</div>
                            <div className="text-xs text-gray-400">{lead.role || 'N/A'}</div>
                        </div>
                        <ChevronDownIcon className={`ml-auto h-5 w-5 text-gray-500 transition-transform ${expandedLeadId === lead.id ? 'rotate-180' : ''}`} />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-white">{lead.company}</div>
                    <a href={lead.linkedinUrl} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="text-xs text-primary/80 hover:text-primary">LinkedIn</a>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <ScoreBadge score={lead.score} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="relative" onClick={e => e.stopPropagation()}>
                        <select
                            value={lead.status}
                            onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                            className={`appearance-none text-center text-xs leading-5 font-semibold rounded-full py-1 pl-3 pr-8 w-28 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-primary ${statusColors[lead.status]}`}
                        >
                            {Object.values(LeadStatus).map(status => (
                                <option key={status} value={status} className="bg-gray-700 text-white">{status}</option>
                            ))}
                        </select>
                         <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                           <ChevronDownIcon className="h-4 w-4" />
                         </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-4">
                      <button onClick={() => onGenerateEmail(lead)} className="text-primary hover:text-primary-hover transition-colors" title="Generate Email">
                        <MailIcon />
                      </button>
                      <button className="text-gray-400 hover:text-white transition-colors" title="Edit Lead">
                        <EditIcon />
                      </button>
                      <button onClick={() => onDelete(lead.id)} className="text-red-500 hover:text-red-400 transition-colors" title="Delete Lead">
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
                {expandedLeadId === lead.id && <ExpandedRow lead={lead} />}
             </React.Fragment>
            )) : (
              <tr>
                <td colSpan={5} className="text-center py-10 text-gray-400">
                  No prospects found. Use the generator above or add a prospect manually.
                </td>
              </tr>
            )
          )}
          {isGenerating && leads.length > 0 && <LeadTableSkeleton />}
        </tbody>
      </table>
    </div>
  );
};
