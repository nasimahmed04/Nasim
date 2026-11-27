import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'bot',
      text: 'আসসালামু আলাইকুম! Toto Company Tour & Travels (TCTT)-এর কাস্টমার সাপোর্টে স্বাগতম। কোন ট্যুর প্যাকেজ, বাস সিট বা ইনভয়েস সম্পর্কে জানতে চান?',
      time: 'এখন',
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const getBotResponse = (query: string): string => {
    const q = query.toLowerCase();

    if (q.includes('কক্সবাজার') || q.includes('cox')) {
      return 'কক্সবাজার সমুদ্র বিলাস ট্যুর: ৪ দিন ৩ রাতের প্যাকেজ। সিংগেল বা ফ্রেন্ডস জনপ্রতি ৳৫০০, কাপল ৳১,০০০ এবং ফ্যামিলি ৳২,০০০। এতে ৪-স্টার রিসোর্টে থাকা, দৈনিক ৩ বেলা খাবার এবং এসি বাস সার্ভিস অন্তর্ভুক্ত।';
    }
    if (q.includes('সাজেক') || q.includes('sajek')) {
      return 'সাজেক ভ্যালি মেঘের রাজ্য ট্যুর: ৩ দিন ২ রাতের ভ্রমণ। মেঘমাচাং কটেজ, ব্যাম্বো চিকেন লাঞ্চ ও চান্দের গাড়ি সাফারি সহ সিংগেল ৳৬০০ এবং কাপল ৳১,২০০!';
    }
    if (q.includes('সুন্দরবন') || q.includes('sundarban')) {
      return 'সুন্দরবন ম্যানগ্রোভ ক্রুজ: লাক্সারি এসি ফ্লোটিং জাহাজে থাকা ও খাওয়া সহ ক্যানাল ক্রুজিং ও হরিণ প্রজনন কেন্দ্র পরিদর্শন!';
    }
    if (q.includes('খাবার') || q.includes('মেনু') || q.includes('food') || q.includes('meal')) {
      return 'টোটো কম্পানিতে প্রতিদিন ৩ বেলা মূল খাবার ও বিকেলে স্ন্যাকস/চা সরবরাহ করা হয়।';
    }
    if (q.includes('সিট') || q.includes('seat') || q.includes('সবুজ') || q.includes('লাল')) {
      return 'খালি সিটগুলো সবুজ এবং বুক হওয়া সিটগুলো লাল রঙে থাকে। সবুজ সিটে ক্লিক করে বুকিং ও ইনভয়েস তৈরি করতে পারবেন।';
    }
    if (q.includes('ইনভয়েস') || q.includes('invoice') || q.includes('পিডিএফ') || q.includes('pdf')) {
      return 'বুকিং সম্পন্ন হলে সাথে সাথেই ৮.২×৩.৮৭ ইঞ্চি বাস টিকিট ও A5 ইনভয়েস PDF/PNG ডাউনলোড এবং প্রিন্ট করতে পারবেন।';
    }
    if (q.includes('টাকা') || q.includes('খরচ') || q.includes('price') || q.includes('হিসাব')) {
      return 'সিংগেল ও ফ্রেন্ডস জনপ্রতি রেট × সংখ্যা অনুযায়ী এবং কাপল ও ফ্যামিলি প্যাকেজ রেট অনুযায়ী মোট টাকা স্বয়ংক্রিয়ভাবে হিসাব হয়।';
    }
    if (q.includes('পেমেন্ট') || q.includes('bkash') || q.includes('বিকাশ')) {
      return 'Cash, bKash, Nagad, Rocket এবং Card/Bank পেমেন্ট গ্রহণ করা হয়।';
    }

    return 'ধন্যবাদ আপনার বার্তার জন্য! Toto Company Tour & Travels হটলাইন: ০১৭০০-০০০০০০।';
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userText = inputMessage;
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: userText,
      time: 'এখন',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = getBotResponse(userText);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: reply,
        time: 'এখন',
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 500);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 no-print">
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-full shadow-xl transition-colors cursor-pointer font-bold text-xs sm:text-sm"
          aria-label="কাস্টমার সাপোর্ট চ্যাটবট খুলুন"
        >
          <Bot className="w-4 h-4" />
          <span>টোটো সাপোর্ট</span>
        </button>
      )}

      {isOpen && (
        <div className="w-[92vw] sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[500px] max-h-[85vh]">
          <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">TCTT সাপোর্ট</h3>
                <p className="text-[11px] text-blue-200">২৪/৭ গ্রাহক সেবা</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-slate-50 p-2.5 border-b border-slate-200 overflow-x-auto flex gap-1.5 text-[11px] shrink-0">
            <button
              type="button"
              onClick={() => setInputMessage('কক্সবাজার ট্যুরের ট্রাভেল ফি কত?')}
              className="bg-white border border-slate-200 hover:border-blue-500 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-semibold"
            >
              কক্সবাজার ফি
            </button>
            <button
              type="button"
              onClick={() => setInputMessage('খাবার কয় বেলা দিবে?')}
              className="bg-white border border-slate-200 hover:border-blue-500 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-semibold"
            >
              খাবারের মেনু
            </button>
            <button
              type="button"
              onClick={() => setInputMessage('সিট বুকিং এবং ইনভয়েস নিয়ম')}
              className="bg-white border border-slate-200 hover:border-blue-500 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-semibold"
            >
              সিট ও ইনভয়েস
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] p-3 rounded-2xl leading-relaxed shadow-2xs ${
                    m.sender === 'user'
                      ? 'bg-blue-600 text-white font-medium'
                      : 'bg-white text-slate-800 border border-slate-200'
                  }`}
                >
                  <p>{m.text}</p>
                  <span
                    className={`text-[10px] mt-1 block ${
                      m.sender === 'user' ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {m.time}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="text-slate-500 text-xs font-medium">উত্তর প্রস্তুত হচ্ছে...</div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="আপনার প্রশ্ন লিখুন..."
              className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
