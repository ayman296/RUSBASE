import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Paperclip, Image } from 'lucide-react';
import { chatAPI } from '../api';
import { PageLoader, Spinner } from '../components/UI';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function ChatPage() {
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadConversations();
    // Socket.IO
    socketRef.current = io(API_URL);
    socketRef.current.emit('join_admin');
    socketRef.current.on('new_message', ({ conversationId, message }) => {
      loadConversations();
      if (selected?._id === conversationId) {
        setMessages(prev => [...prev, message]);
      }
    });
    return () => socketRef.current?.disconnect();
  }, []);

  useEffect(() => {
    if (selected) {
      chatAPI.markRead(selected._id).catch(() => {});
      const conv = conversations.find(c => c._id === selected._id);
      if (conv) setMessages(conv.messages || []);
    }
  }, [selected]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadConversations = async () => {
    const res = await chatAPI.getAll().catch(() => ({ data: { data: [] } }));
    setConversations(res.data.data || []);
    setLoading(false);
  };

  const openConversation = async (conv) => {
    setSelected(conv);
    const res = await chatAPI.getOne(conv._id).catch(() => null);
    if (res?.data?.data) setMessages(res.data.data.messages || []);
    chatAPI.markRead(conv._id).catch(() => {});
    loadConversations();
  };

  const handleSend = async () => {
    if (!reply.trim() && !file) return;
    if (!selected) return;
    setSending(true);
    try {
      const fd = new FormData();
      if (reply.trim()) fd.append('content', reply);
      if (file) fd.append('file', file);
      const res = await chatAPI.reply(selected._id, fd);
      setMessages(prev => [...prev, res.data.data]);
      setReply(''); setFile(null);
      loadConversations();
    } catch { toast.error('Failed to send message'); }
    finally { setSending(false); }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="fade-in h-[calc(100vh-8rem)] flex gap-0 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Conversations List */}
      <div className="w-80 border-r flex flex-col flex-shrink-0">
        <div className="px-4 py-4 border-b">
          <h2 className="font-semibold text-gray-900">Conversations</h2>
          <p className="text-xs text-gray-400 mt-0.5">{conversations.length} total</p>
        </div>
        {loading ? <div className="flex-1 flex items-center justify-center"><Spinner /></div> : (
          <div className="flex-1 overflow-y-auto divide-y">
            {conversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm gap-2">
                <MessageSquare size={28} />No conversations yet
              </div>
            ) : conversations.map(conv => (
              <button key={conv._id} onClick={() => openConversation(conv)}
                className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${selected?._id === conv._id ? 'bg-blue-50 border-r-2 border-blue-600' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm flex-shrink-0">
                    {conv.student?.fullName?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900 truncate">{conv.student?.fullName || 'Unknown'}</span>
                      {conv.unreadByAdmin > 0 && (
                        <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center flex-shrink-0 ml-1">
                          {conv.unreadByAdmin}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-400 truncate mt-0.5">
                      {conv.lastMessage?.content || 'No messages yet'}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col">
        {selected ? (
          <>
            {/* Header */}
            <div className="px-5 py-4 border-b flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold">
                {selected.student?.fullName?.[0] || '?'}
              </div>
              <div>
                <div className="font-semibold text-gray-900">{selected.student?.fullName}</div>
                <div className="text-xs text-gray-400">{selected.student?.email}</div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md ${msg.sender === 'admin' ? 'msg-admin' : 'msg-student'} px-4 py-2.5`}>
                    {msg.content && <p className="text-sm">{msg.content}</p>}
                    {msg.fileUrl && msg.fileType === 'image' && (
                      <img src={msg.fileUrl} alt="" className="max-w-full rounded-lg mt-1 cursor-pointer" onClick={() => window.open(msg.fileUrl, '_blank')} />
                    )}
                    {msg.fileUrl && msg.fileType === 'document' && (
                      <a href={msg.fileUrl} target="_blank" rel="noreferrer"
                        className={`flex items-center gap-2 text-xs mt-1 underline ${msg.sender === 'admin' ? 'text-blue-100' : 'text-blue-600'}`}>
                        <Paperclip size={12} /> {msg.fileName || 'File'}
                      </a>
                    )}
                    <div className={`text-xs mt-1 ${msg.sender === 'admin' ? 'text-blue-200' : 'text-gray-400'}`}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-4 border-t">
              {file && (
                <div className="flex items-center gap-2 mb-2 px-3 py-1.5 bg-blue-50 rounded-lg text-xs text-blue-700">
                  <Paperclip size={12} /> {file.name}
                  <button onClick={() => setFile(null)} className="ml-auto text-blue-400 hover:text-blue-700">×</button>
                </div>
              )}
              <div className="flex items-end gap-2">
                <input type="file" ref={fileInputRef} className="hidden" onChange={e => setFile(e.target.files[0])} />
                <button onClick={() => fileInputRef.current?.click()} className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0">
                  <Paperclip size={18} />
                </button>
                <textarea
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[42px] max-h-32"
                  placeholder="Type your reply... (Enter to send)"
                  value={reply} onChange={e => setReply(e.target.value)}
                  onKeyDown={handleKeyDown} rows={1}
                />
                <button onClick={handleSend} disabled={sending || (!reply.trim() && !file)}
                  className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-40 transition-colors flex-shrink-0">
                  {sending ? <Spinner size="sm" /> : <Send size={18} />}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
            <MessageSquare size={40} className="text-gray-200" />
            <p className="text-sm">Select a conversation to start replying</p>
          </div>
        )}
      </div>
    </div>
  );
}
