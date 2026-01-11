import React from 'react';
import { Send, Loader2, Database } from 'lucide-react';

const MessageInput = ({ inputMessage, onInputChange, onSendMessage, isLoading, uploadedDocs }) => (
  <div className="bg-white border-t border-gray-200 p-4">
    <div className="max-w-4xl mx-auto">
      <div className="flex gap-3 items-end">
        <div className="flex-1 relative">
          <textarea
            value={inputMessage}
            onChange={onInputChange}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSendMessage();
              }
            }}
            placeholder={uploadedDocs.length > 0 ? 'Ask a question about your documents...' : 'Type your message...'}
            className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows="3"
            disabled={isLoading}
          />
        </div>
        <button
          onClick={onSendMessage}
          disabled={!inputMessage.trim() || isLoading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
        </button>
      </div>
      {uploadedDocs.length > 0 && (
        <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
          <Database size={12} />
          {uploadedDocs.length} document(s) available for context
        </div>
      )}
    </div>
  </div>
);

export default MessageInput;
