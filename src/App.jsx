import React, { useState, useEffect, useRef } from 'react';
import ThreadList from './components/ThreadList';
import MessageList from './components/MessageList';
import MessageInput from './components/MessageInput';
import DocumentManager from './components/DocumentManager';

const RAGChatbot = () => {
  const [threads, setThreads] = useState([]);
  const [currentThread, setCurrentThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => { loadThreads(); }, []);
  useEffect(() => {
    if (currentThread) {
      loadMessages(currentThread.id);
      loadDocuments(currentThread.id);
    }
  }, [currentThread]);
  useEffect(() => { scrollToBottom(); }, [messages, streamingMessage]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Thread Management
  const loadThreads = async () => {
    try {
      const storedThreads = JSON.parse(localStorage.getItem('chatThreads') || '[]');
      setThreads(storedThreads);
      if (storedThreads.length > 0 && !currentThread) {
        setCurrentThread(storedThreads[0]);
      }
    } catch (error) {
      console.error('Error loading threads:', error);
    }
  };

  const createNewThread = async () => {
    const newThread = {
      id: `thread_${Date.now()}`,
      title: 'New Conversation',
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      messageCount: 0
    };
    const updatedThreads = [newThread, ...threads];
    setThreads(updatedThreads);
    setCurrentThread(newThread);
    setMessages([]);
    setUploadedDocs([]);
    localStorage.setItem('chatThreads', JSON.stringify(updatedThreads));
  };

  const deleteThread = async (threadId) => {
    if (!window.confirm('Are you sure you want to delete this conversation?')) return;
    const updatedThreads = threads.filter(t => t.id !== threadId);
    setThreads(updatedThreads);
    localStorage.setItem('chatThreads', JSON.stringify(updatedThreads));
    localStorage.removeItem(`messages_${threadId}`);
    localStorage.removeItem(`docs_${threadId}`);
    if (currentThread?.id === threadId) {
      setCurrentThread(updatedThreads[0] || null);
      setMessages([]);
      setUploadedDocs([]);
    }
  };

  const updateThreadTitle = (threadId, firstMessage) => {
    const title = firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : '');
    const updatedThreads = threads.map(t =>
      t.id === threadId ? { ...t, title, lastUpdated: new Date().toISOString() } : t
    );
    setThreads(updatedThreads);
    localStorage.setItem('chatThreads', JSON.stringify(updatedThreads));
  };

  // Message Management
  const loadMessages = async (threadId) => {
    try {
      const storedMessages = JSON.parse(localStorage.getItem(`messages_${threadId}`) || '[]');
      setMessages(storedMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const saveMessage = (threadId, message) => {
    const storedMessages = JSON.parse(localStorage.getItem(`messages_${threadId}`) || '[]');
    const updatedMessages = [...storedMessages, message];
    localStorage.setItem(`messages_${threadId}`, JSON.stringify(updatedMessages));
    setMessages(updatedMessages);
    const updatedThreads = threads.map(t =>
      t.id === threadId
        ? { ...t, lastUpdated: new Date().toISOString(), messageCount: updatedMessages.length }
        : t
    );
    setThreads(updatedThreads);
    localStorage.setItem('chatThreads', JSON.stringify(updatedThreads));
  };

  // Document Management
  const loadDocuments = async (threadId) => {
    try {
      const storedDocs = JSON.parse(localStorage.getItem(`docs_${threadId}`) || '[]');
      setUploadedDocs(storedDocs);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0 || !currentThread) return;
    setUploadProgress({ total: files.length, current: 0 });
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const validTypes = ['.pdf', '.txt', '.docx', '.md'];
      const fileExt = '.' + file.name.split('.').pop().toLowerCase();
      if (!validTypes.includes(fileExt)) {
        alert(`Invalid file type: ${file.name}. Supported: PDF, TXT, DOCX, MD`);
        continue;
      }
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await fetch('http://localhost:3000/api/upload/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (data.success) {
          setUploadProgress({ total: files.length, current: i + 1 });
          // Optionally reload docs from backend
          loadDocuments(currentThread.id);
        } else {
          alert('Upload failed: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        alert('Upload error: ' + err.message);
      }
    }
    setTimeout(() => setUploadProgress(null), 2000);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };


  const removeDocument = (docId) => {
    const updatedDocs = uploadedDocs.filter(d => d.id !== docId);
    setUploadedDocs(updatedDocs);
    localStorage.setItem(`docs_${currentThread.id}`, JSON.stringify(updatedDocs));
  };

  // Message Sending with Streaming
  const sendMessage = async () => {
    if (!inputMessage.trim() || !currentThread) return;
    const userMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString(),
    };
    saveMessage(currentThread.id, userMessage);
    if (messages.length === 0) {
      updateThreadTitle(currentThread.id, inputMessage);
    }
    setInputMessage('');
    setIsLoading(true);
    setStreamingMessage('');
    try {
      const res = await fetch('http://localhost:3000/api/query/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: inputMessage }),
      });
      const data = await res.json();
      const assistantMessage = {
        id: `msg_${Date.now() + 1}`,
        role: 'assistant',
        content: data.answer || 'No answer generated.',
        timestamp: new Date().toISOString(),
        sources: data.sources,
        documentsUsed: data.referencedDocs,
      };
      saveMessage(currentThread.id, assistantMessage);
      setStreamingMessage('');
    } catch (error) {
      const errorMessage = {
        id: `msg_${Date.now() + 1}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date().toISOString(),
        error: true,
      };
      saveMessage(currentThread.id, errorMessage);
    } finally {
      setIsLoading(false);
    }
  };


  // Simulate streaming response for demo
  const simulateStreamingResponse = async (query, useWebSearch) => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          content: `This is a simulated response to: "${query}"${useWebSearch ? ' (with web search)' : ''}`,
          sources: useWebSearch ? [
            { url: 'https://example.com', title: 'Example Source' }
          ] : undefined,
          documentsUsed: uploadedDocs.length > 0 ? uploadedDocs.map(doc => ({ ...doc, relevance: Math.random() })) : undefined
        });
      }, 1500);
    });
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <ThreadList
        threads={threads}
        currentThread={currentThread}
        onSelectThread={setCurrentThread}
        onCreateThread={createNewThread}
        onDeleteThread={deleteThread}
      />
      {/* Main Chat Area */}
      <div className="flex flex-col flex-1 h-full">
        <MessageList
          messages={messages}
          streamingMessage={streamingMessage}
          messagesEndRef={messagesEndRef}
        />
        <DocumentManager
          uploadedDocs={uploadedDocs}
          onFileUpload={handleFileUpload}
          onRemoveDocument={removeDocument}
          uploadProgress={uploadProgress}
          fileInputRef={fileInputRef}
        />
        {currentThread && (
          <MessageInput
            inputMessage={inputMessage}
            onInputChange={e => setInputMessage(e.target.value)}
            onSendMessage={sendMessage}
            isLoading={isLoading}
            uploadedDocs={uploadedDocs}
          />
        )}
      </div>
    </div>
  );
};

export default RAGChatbot;
