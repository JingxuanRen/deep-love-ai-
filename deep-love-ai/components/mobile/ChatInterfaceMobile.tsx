import { useState, useRef, useEffect } from "react";
import { Send, ArrowLeft, Heart, MoreVertical } from "lucide-react";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { motion, AnimatePresence } from "motion/react";
import { projectId, publicAnonKey } from '../../utils/supabase/info';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isEmotionalTopic?: boolean;
}

// Function to detect if the message is about health or emotional topics
function detectEmotionalTopic(text: string): boolean {
  const keywords = [
    // Emotional keywords (Chinese)
    '心情', '情绪', '感觉', '难过', '开心', '快乐', '悲伤', '焦虑', '抑郁', '压力', 
    '烦恼', '困扰', '伤心', '痛苦', '失落', '孤独', '寂寞', '想念', '爱情', '恋爱',
    '分手', '失恋', '友情', '亲情', '家人', '父母', '孩子', '伴侣', '朋友', '倾诉',
    // Health keywords (Chinese) - Enhanced with HPV-related
    '健康', '身体', '生病', '疾病', '症状', '疼痛', '不舒服', '医生', '治疗', '药',
    '睡眠', '失眠', '饮食', '营养', '锻炼', '运动', '体重', '减肥', '怀孕', '月经',
    'hpv', '人乳头瘤病毒', '宫颈', '尖锐湿疣', '疫苗', '九价', '四价', '二价',
    'tct', '阴道镜', 'cin', '转阴', '阳性', '高危型', '低危型', '备孕', '生育',
    // English equivalents
    'feel', 'feeling', 'emotion', 'sad', 'happy', 'love', 'heart', 'hurt', 'pain',
    'health', 'sick', 'disease', 'symptom', 'doctor', 'medicine', 'sleep', 'stress',
    'anxiety', 'depression', 'worry', 'worried', 'lonely', 'alone', 'relationship', 'family',
    'mental', 'physical', 'wellbeing', 'wellness', 'cervical', 'vaccine'
  ];
  
  const lowerText = text.toLowerCase();
  return keywords.some(keyword => lowerText.includes(keyword));
}

interface ChatInterfaceMobileProps {
  onBack: () => void;
}

export function ChatInterfaceMobile({ onBack }: ChatInterfaceMobileProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '你好！我是Deep Love AI助手，专注于健康和情感话题。无论你想聊什么，我都会认真倾听。请放心，我们的对话是私密的。'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showPrivacyTip, setShowPrivacyTip] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const callAI = async (userInput: string): Promise<string> => {
    try {
      const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-b7836361/ai-chat`;
      
      console.log('🚀 [Mobile] Calling AI backend:', serverUrl);
      
      const conversationHistory = messages.slice(-5).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      const response = await fetch(serverUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          message: userInput,
          conversationHistory
        })
      });

      console.log('📡 [Mobile] Backend response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ [Mobile] Backend error:', errorText);
        throw new Error('Backend call failed');
      }

      const data = await response.json();
      console.log('✅ [Mobile] AI response received');
      return data.response;

    } catch (error) {
      console.error('Error calling AI:', error);
      return generateSmartResponse(userInput);
    }
  };

  const generateSmartResponse = (userInput: string): string => {
    const lowerInput = userInput.toLowerCase();
    
    if (lowerInput.includes('hpv') || lowerInput.includes('人乳头瘤病毒')) {
      return '亲爱的，我理解你对HPV的担心。首先要知道，HPV感染是非常常见的，大约80%的人一生中都会感染HPV，大多数情况下我们的免疫系统会自然清除病毒。\n\n这不是你的错，也不代表任何道德问题。重要的是：\n• 定期检查和随访\n• 保持健康的生活方式增强免疫力\n• 如果是低危型，转阴的可能性很大\n• 如果有任何疑问，及时咨询专业医生\n\n你想聊聊具体的情况吗？我在这里陪你。';
    }
    
    if (lowerInput.includes('焦虑') || lowerInput.includes('压力')) {
      return '我能感受到你现在承受着压力。焦虑是很正常的情绪反应。深呼吸，我们一起慢慢来。你愿意告诉我是什么让你感到焦虑吗？';
    }

    return '感谢你的信任。我是Deep Love AI助手，专注于健康和情感话题。我会认真倾听你的每一句话。你想聊些什么呢？';
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const isEmotional = detectEmotionalTopic(input);
    
    if (isEmotional) {
      setShowPrivacyTip(true);
      setTimeout(() => setShowPrivacyTip(false), 4000);
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      isEmotionalTopic: isEmotional
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);

    try {
      const aiResponse = await callAI(currentInput);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse,
        isEmotionalTopic: isEmotional
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-white">
      {/* Background text - smaller for mobile */}
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        style={{ zIndex: 0 }}
      >
        <div 
          className="opacity-[0.02] text-[80px] font-bold text-gray-900 whitespace-nowrap"
          style={{ 
            transform: 'rotate(-15deg)',
            letterSpacing: '0.05em'
          }}
        >
          yes, AI do.
        </div>
      </div>

      {/* Mobile Header - Fixed */}
      <div className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onBack}
          className="h-9 w-9"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 via-cyan-400 to-teal-500 flex items-center justify-center">
            <Heart className="w-4 h-4 text-white fill-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-gray-900">Deep Love</h1>
            <p className="text-xs text-gray-500">健康与情感助手</p>
          </div>
        </div>

        <Button variant="ghost" size="icon" className="h-9 w-9">
          <MoreVertical className="w-5 h-5" />
        </Button>
      </div>

      {/* Privacy Tip Banner */}
      <AnimatePresence>
        {showPrivacyTip && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="relative z-20 bg-gradient-to-r from-pink-50 to-rose-50 border-b border-pink-200 px-4 py-2"
          >
            <div className="flex items-start gap-2">
              <Heart className="w-4 h-4 text-pink-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-pink-900 leading-relaxed">
                我们的聊天是极具隐私的，放心大胆的问出你想要知道的，想要倾诉的，我在这。
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages - Scrollable */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 py-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="relative max-w-[85%]">
                {/* Pink glow for emotional topics */}
                {message.isEmotionalTopic && message.role === 'user' && (
                  <motion.div
                    className="absolute inset-0 rounded-2xl"
                    animate={{
                      boxShadow: [
                        '0 0 15px rgba(236, 72, 153, 0.3)',
                        '0 0 25px rgba(236, 72, 153, 0.5)',
                        '0 0 15px rgba(236, 72, 153, 0.3)',
                      ]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                )}
                
                <div
                  className={`relative rounded-2xl px-4 py-3 text-sm ${
                    message.role === 'user'
                      ? message.isEmotionalTopic 
                        ? 'bg-gradient-to-br from-pink-500 to-rose-500 text-white'
                        : 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area - Fixed at bottom */}
      <div className="relative z-10 border-t border-gray-200 bg-white px-3 py-3 safe-bottom">
        <div className="flex items-end gap-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="分享你的感受..."
            className="flex-1 min-h-[44px] max-h-[120px] resize-none rounded-xl border-gray-300 focus:border-teal-400 focus:ring-teal-400 text-sm"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim()}
            size="icon"
            className="h-[44px] w-[44px] rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:bg-gray-300"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-gray-500 text-center mt-2 leading-tight">
          Deep Love AI 用心倾听，不能替代专业医疗建议
        </p>
      </div>
    </div>
  );
}
