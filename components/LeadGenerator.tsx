
import React, { useState, useRef } from 'react';
import { generateLeadsFromInput } from '../services/geminiService';
import { Lead } from '../types';
import { SpinnerIcon, DocumentIcon } from './icons';

interface LeadGeneratorProps {
  onLeadsGenerated: (leads: Lead[]) => void;
  // FIX: Add isGenerating to props to fix reference errors.
  isGenerating: boolean;
  setIsGenerating: (isGenerating: boolean) => void;
}

// FIX: Destructure isGenerating from props to use it in the component.
export const LeadGenerator: React.FC<LeadGeneratorProps> = ({ onLeadsGenerated, isGenerating, setIsGenerating }) => {
  const [topic, setTopic] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
        if (selectedFile.size > 2 * 1024 * 1024) { // 2MB limit
            setError('File is too large. Please upload a file smaller than 2MB.');
            setFile(null);
        } else {
            setFile(selectedFile);
            setTopic(''); // Clear topic if file is selected
            setError('');
        }
    }
  };

  const handleTopicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTopic(e.target.value);
    if (file) {
        setFile(null); // Clear file if topic is typed
        if(fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic && !file) {
      setError('Please enter a topic or upload a document.');
      return;
    }
    setError('');
    setIsGenerating(true);
    
    try {
      const generatedLeads = await generateLeadsFromInput({ topic, file });
      onLeadsGenerated(generatedLeads);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleRemoveFile = () => {
    setFile(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 shadow-2xl mb-12">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col md:flex-row items-center gap-4">
          <input
            type="text"
            value={topic}
            onChange={handleTopicChange}
            placeholder="e.g., 'A serverless observability platform for enterprise applications'"
            className="flex-grow w-full bg-gray-900 border border-gray-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            disabled={!!file}
          />
          
          <span className="text-gray-500">or</span>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".txt,.md,.pdf"
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="w-full md:w-auto flex-shrink-0 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-5 rounded-lg transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2">
            <DocumentIcon />
            {file ? "Change Document" : "Upload Document"}
          </label>
          
          <button
            type="submit"
            disabled={isGenerating}
            className="w-full md:w-auto flex-shrink-0 bg-primary hover:bg-primary-hover text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isGenerating && <SpinnerIcon />}
            {isGenerating ? 'Analyzing...' : 'Generate Leads'}
          </button>
        </div>
        
        {file && (
          <div className="mt-4 text-center text-sm text-green-400 flex items-center justify-center gap-2">
            <span>{file.name}</span>
            <button type="button" onClick={handleRemoveFile} className="text-red-500 hover:text-red-400 font-bold text-lg">&times;</button>
          </div>
        )}

        {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
      </form>
    </div>
  );
};