
import React, { useState, useEffect, useCallback } from 'react';
import { generateEmail } from '../services/geminiService';
import { Lead, EmailTone } from '../types';
import { XIcon, SpinnerIcon, SendIcon, RefreshIcon } from './icons';

interface EmailModalProps {
  lead: Lead;
  onClose: () => void;
}

const TONES: EmailTone[] = ['Friendly', 'Formal', 'Direct'];

export const EmailModal: React.FC<EmailModalProps> = ({ lead, onClose }) => {
  const [emailContent, setEmailContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTone, setSelectedTone] = useState<EmailTone>('Friendly');

  const fetchEmail = useCallback(async (tone: EmailTone) => {
    setIsLoading(true);
    setError('');
    try {
      const content = await generateEmail(lead, tone);
      setEmailContent(content);
    } catch (err) {
      setError('Failed to generate email. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [lead]);

  useEffect(() => {
    fetchEmail(selectedTone);
  }, [fetchEmail, selectedTone]);

  const handleToneChange = (tone: EmailTone) => {
    setSelectedTone(tone);
  };

  const handleSend = () => {
    alert(`Email sent to ${lead.email}! (Mock Action)`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-3xl transform transition-all animate-fade-in-up">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Generate Email</h2>
            <p className="text-gray-400">For: {lead.name} at {lead.company}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon />
          </button>
        </div>
        
        <div className="flex items-center gap-4 mb-4">
            <label className="text-sm font-semibold text-gray-300">Tone:</label>
            <div className="flex items-center bg-gray-900/50 border border-gray-700/50 rounded-lg p-1">
                {TONES.map(tone => (
                    <button
                        key={tone}
                        onClick={() => handleToneChange(tone)}
                        className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
                            selectedTone === tone
                                ? 'bg-primary text-white'
                                : 'text-gray-400 hover:bg-gray-700'
                        }`}
                    >
                        {tone}
                    </button>
                ))}
            </div>
        </div>

        <div className="relative">
          <textarea
            value={emailContent}
            onChange={(e) => setEmailContent(e.target.value)}
            rows={15}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-primary text-sm leading-relaxed transition-opacity duration-300"
            placeholder="Email content..."
            disabled={isLoading}
            style={{ opacity: isLoading ? 0.5 : 1 }}
          />
           {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/50 rounded-lg">
                <SpinnerIcon />
                <p className="mt-2 text-gray-400">Writing...</p>
            </div>
            )}
        </div>
        
        {error && <p className="text-red-400 text-center mt-4">{error}</p>}
        
        <div className="mt-8 flex justify-end gap-4">
          <button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200">Close</button>
          <button
            onClick={handleSend}
            disabled={isLoading || !!error}
            className="bg-secondary hover:bg-green-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SendIcon />
            Send Email
          </button>
        </div>
      </div>
    </div>
  );
};