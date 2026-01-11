import React from 'react';
import { Upload, X } from 'lucide-react';
import { formatFileSize } from '../utils/format';

const DocumentManager = ({ uploadedDocs, onFileUpload, onRemoveDocument, uploadProgress, fileInputRef }) => (
  <div className="bg-white border-t border-gray-200 px-4 py-2 flex flex-col">
    <div className="flex items-center gap-2 mb-2">
      <label className="flex items-center gap-2 cursor-pointer">
        <Upload size={16} />
        <span className="text-sm text-blue-700 hover:underline">Upload Documents</span>
        <input
          type="file"
          multiple
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={onFileUpload}
        />
      </label>
      {uploadProgress && (
        <span className="text-xs text-gray-500 ml-2">
          Uploading {uploadProgress.current}/{uploadProgress.total}...
        </span>
      )}
    </div>
    {uploadedDocs.length > 0 && (
      <div className="flex flex-col gap-1">
        {uploadedDocs.map(doc => (
          <div key={doc.id} className="flex items-center justify-between bg-gray-100 rounded px-2 py-1 text-xs">
            <span>{doc.name} ({formatFileSize(doc.size)})</span>
            <button className="ml-2 text-red-500 hover:text-red-700" onClick={() => onRemoveDocument(doc.id)} title="Remove">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default DocumentManager;
