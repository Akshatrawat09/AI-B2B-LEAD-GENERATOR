
import React, { useState } from 'react';
import { enrichLead } from '../services/geminiService';
import { Lead, LeadStatus } from '../types';
import { XIcon, SpinnerIcon } from './icons';

interface LeadFormModalProps {
  onClose: () => void;
  onAddLead: (lead: Lead) => void;
}

export const LeadFormModal: React.FC<LeadFormModalProps> = ({ onClose, onAddLead }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    linkedinUrl: '',
    notes: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.company || !formData.linkedinUrl) {
      setError('Name, Company, and LinkedIn URL are required.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const enrichedData = await enrichLead(formData);
      
      const newLead: Lead = {
        id: new Date().getTime().toString(),
        ...formData,
        ...enrichedData,
        score: 50, // Base score, will be recalculated in dashboard
        status: LeadStatus.New,
        createdAt: new Date().toISOString(),
      };

      onAddLead(newLead);
    } catch (err) {
      setError('Failed to enrich lead data. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-2xl transform transition-all animate-fade-in-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Add New Prospect</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          {error && <p className="text-red-400 mb-4">{error}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} className="bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary" required />
            <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} className="bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary" />
            <input type="text" name="company" placeholder="Company Name" value={formData.company} onChange={handleChange} className="bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary" required />
            <input type="tel" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} className="bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary" />
            <div className="md:col-span-2">
              <input type="url" name="linkedinUrl" placeholder="LinkedIn Profile URL" value={formData.linkedinUrl} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary" required />
            </div>
            <div className="md:col-span-2">
              <textarea name="notes" placeholder="Notes" value={formData.notes} onChange={handleChange} rows={3} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary"></textarea>
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={onClose} disabled={isLoading} className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200 disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary-hover text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {isLoading && <SpinnerIcon />}
              {isLoading ? 'Enriching...' : 'Add & Enrich Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
