import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

const ThreadList = ({ threads, currentThread, onSelectThread, onCreateThread, onDeleteThread }) => (
  <div className="thread-list bg-gray-100 h-full w-72 border-r border-gray-200 p-4 flex flex-col">
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-lg font-semibold">Conversations</h2>
      <button
        className="bg-blue-600 text-white rounded p-2 hover:bg-blue-700"
        onClick={onCreateThread}
        title="New Conversation"
      >
        <Plus size={18} />
      </button>
    </div>
    <div className="flex-1 overflow-y-auto">
      {threads.length === 0 ? (
        <div className="text-gray-500 text-sm">No conversations yet.</div>
      ) : (
        threads.map((thread) => (
          <div
            key={thread.id}
            className={`cursor-pointer px-3 py-2 rounded-lg mb-2 flex justify-between items-center transition-colors ${
              currentThread?.id === thread.id ? 'bg-blue-100' : 'hover:bg-gray-200'
            }`}
            onClick={() => onSelectThread(thread)}
          >
            <span className="truncate max-w-xs" title={thread.title}>{thread.title}</span>
            <button
              className="ml-2 p-1 text-gray-500 hover:text-red-600"
              onClick={e => { e.stopPropagation(); onDeleteThread(thread.id); }}
              title="Delete Conversation"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))
      )}
    </div>
  </div>
);

export default ThreadList;
