import React from 'react';
import { Loader2, Globe, Database } from 'lucide-react';
import { formatTime } from '../utils/format';

const MessageList = ({ messages, streamingMessage, messagesEndRef }) => (
  <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
    {messages.length === 0 ? (
      <div className="text-gray-400 text-lg text-center mt-32">No messages yet. Start the conversation!</div>
    ) : (
      messages.map((message, idx) => (
        <div key={message.id} className={`flex gap-4 mb-6 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-3xl ${message.role === 'user' ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm' : 'bg-white text-gray-900 rounded-2xl rounded-tl-sm'} shadow-sm border border-gray-200 px-5 py-3`}>
            <div className="text-sm whitespace-pre-wrap">{message.content}</div>
            {message.documentsUsed && (
              <div className="mt-3 pt-3 border-t border-gray-200 text-xs">
                <div className="font-semibold mb-2 flex items-center gap-1">
                  <Database size={12} />
                  Documents Used:
                </div>
                {message.documentsUsed.map((doc, i) => (
                  <div key={doc.id || i} className="ml-4">
                    • {doc.name} ({(doc.relevance * 100).toFixed(0)}% relevant)
                  </div>
                ))}
              </div>
            )}
            {message.sources && (
              <div className="mt-3 pt-3 border-t border-gray-200 text-xs">
                <div className="font-semibold mb-2 flex items-center gap-1">
                  <Globe size={12} />
                  Web Sources:
                </div>
                {message.sources.map((source, idx) => (
                  <div key={idx} className="text-blue-600 hover:underline ml-4">
                    <a href={source.url} target="_blank" rel="noopener noreferrer">
                      • {source.title}
                    </a>
                  </div>
                ))}
              </div>
            )}
            <div className={`text-xs mt-2 ${message.role === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>{formatTime(message.timestamp)}</div>
          </div>
        </div>
      ))
    )}
    {streamingMessage && (
      <div className="flex gap-4 justify-start">
        <div className="max-w-3xl bg-white text-gray-900 rounded-2xl rounded-tl-sm shadow-sm border border-gray-200 px-5 py-3">
          <div className="text-sm">{streamingMessage}</div>
          <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
            <Loader2 size={12} className="animate-spin" />
            Generating...
          </div>
        </div>
      </div>
    )}
    <div ref={messagesEndRef} />
  </div>
);

export default MessageList;
