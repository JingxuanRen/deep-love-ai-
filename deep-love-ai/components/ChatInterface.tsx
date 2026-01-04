import { useState, useRef, useEffect } from "react";
import { Send, Menu, Plus, Heart } from "lucide-react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { motion, AnimatePresence } from "motion/react";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { AIStatusIndicator } from './AIStatusIndicator';
import { AIDebugPanel } from './AIDebugPanel';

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

export function ChatInterface() {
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
  const [useRealAI, setUseRealAI] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const callAI = async (userInput: string, currentMessages: Message[]): Promise<string> => {
    try {
      // Call our backend API
      const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-b7836361/ai-chat`;
      
      console.log('═══════════════════════════════════════════');
      console.log('🚀 AI Request Started');
      console.log('═══════════════════════════════════════════');
      console.log('📡 Server URL:', serverUrl);
      console.log('📝 User input:', userInput);
      
      // Build conversation history from recent messages INCLUDING the new user message
      // Take the last 6 messages (5 history + 1 new) to maintain context
      const conversationHistory = currentMessages.slice(-6).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      console.log('💬 Conversation history:', conversationHistory.length, 'messages');
      console.log('📋 History preview:', conversationHistory.map(m => `${m.role}: ${m.content.substring(0, 30)}...`));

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

      console.log('📡 Backend response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Backend error:', errorText);
        throw new Error('Backend call failed');
      }

      const data = await response.json();
      console.log('✅ AI response received');
      console.log('📄 Response preview:', data.response?.substring(0, 100) + '...');
      console.log('═══════════════════════════════════════════');
      return data.response;

    } catch (error) {
      console.error('❌ Error in callAI:', error);
      console.log('⚠️  Falling back to local response');
      console.log('═══════════════════════════════════════════');
      // Silently fall back to local response
      return generateSmartResponse(userInput);
    }
  };

  const generateSmartResponse = (userInput: string): string => {
    const lowerInput = userInput.toLowerCase();
    const isEmotional = detectEmotionalTopic(userInput);
    
    // Health-related responses
    if (lowerInput.includes('睡眠') || lowerInput.includes('失眠') || lowerInput.includes('sleep')) {
      return '睡眠问题确实会影响我们的日常生活和情绪。建议你可以尝试：\n\n1. 保持规律的作息时间，每天同一时间睡觉和起床\n2. 睡前1-2小时避免使用电子设备\n3. 创造舒适的睡眠环境（适当的温度、光线和安静）\n4. 避免晚上摄入咖啡因和酒精\n5. 适度的运动可以帮助改善睡眠质量\n\n如果失眠持续时间较长，建议咨询医生获取专业建议。你最近睡眠问题严重吗？';
    }
    
    if (lowerInput.includes('焦虑') || lowerInput.includes('压力') || lowerInput.includes('anxiety') || lowerInput.includes('stress')) {
      return '我能感受到你现在承受着压力。焦虑是很正常的情绪反应，但我们可以学习管理它：\n\n• 深呼吸练习：缓慢深呼吸可以帮助平复情绪\n• 正念冥想：专注当下，不过度担忧未来\n• 适度运动：运动可以释放内啡肽，改善心情\n• 与他人交流：分享你的感受，不要独自承担\n• 写下你的担忧：有时写下来能帮助理清思绪\n\n记住，寻求专业心理咨询也是很好的选择。想跟我详细说说是什么让你感到焦虑吗？';
    }
    
    if (lowerInput.includes('抑郁') || lowerInput.includes('难过') || lowerInput.includes('depression') || lowerInput.includes('sad')) {
      return '我很高兴你愿意分享你的感受。感到难过和低落是正常的，但如果这种感觉持续存在，我们需要认真对待。\n\n请记住：\n• 你的感受是真实且重要的\n• 你并不孤单，很多人都经历过类似的情绪\n• 寻求帮助是勇敢的表现，不是软弱\n• 专业的心理咨询师可以提供有效的支持\n\n如果你有伤害自己的想法，请立即联系心理危机热线或就近医院。\n\n你愿意告诉我更多吗？我在这里倾听。';
    }
    
    // Relationship-related responses
    if (lowerInput.includes('爱情') || lowerInput.includes('恋爱') || lowerInput.includes('分手') || lowerInput.includes('失恋') || lowerInput.includes('relationship') || lowerInput.includes('love')) {
      return '感情的事情确实很复杂，也会深深影响我们的心情。无论你正在经历什么，你的感受都是值得被重视的。\n\n在感情中，记住：\n• 健康的关系应该让双方都感到被尊重和被爱\n• 通是解决问题的关键\n• 每个人都需要个人空间和成长\n• 失去一段关系很痛苦，但也是成长的机会\n\n你想跟我聊聊你的情况吗？我会认真倾听。';
    }
    
    if (lowerInput.includes('孤独') || lowerInput.includes('寂寞') || lowerInput.includes('lonely') || lowerInput.includes('alone')) {
      return '感到孤独是一种很真实的痛苦。在这个快节奏的世界里，很多人都有这种感受。\n\n一些可能帮助的建议：\n• 主动联系老朋友或家人，哪怕只是简短的问候\n• 参加兴趣小组或社区活动，认识志同道合的人\n• 培养一个爱好，投入其中可以带来满足感\n• 考虑做志愿者，帮助他人也会让自己感觉更好\n• 宠物也可以成为很好的陪伴\n\n记住，感到孤独不代表你不值得被爱。你想聊聊是什么让你感到孤独吗？';
    }
    
    // Health-related responses
    if (lowerInput.includes('健康') || lowerInput.includes('身体') || lowerInput.includes('health') || lowerInput.includes('疼痛') || lowerInput.includes('pain')) {
      return '关心自己的身体健康是非常重要的。如果你有身体不适，建议：\n\n1. 记录症状的详细情况（何时开始、持续时间、严重程度）\n2. 及时就医，不要自己诊断或延误治疗\n3. 保持健康的生活方式：均衡饮食、适度运动、充足睡眠\n4. 定期体检，预防胜于治疗\n\n请注意，我只能提供一般性建议，不能替代专业医疗诊断。如果症状严重或持续，请务必咨询医生。\n\n你能详细说说你的情况吗？';
    }
    
    // Generic emotional support
    if (isEmotional) {
      return '我理解你现在的感受。每个人都会经历情绪起伏和生活挑战，这是很正常的。\n\n请记住：\n• 你的感受是真实且重要的\n• 你并不孤单，很多人都有类似的经历\n• 寻求支持是勇敢的表现\n• 事情会慢慢变好的，给自己一些时间\n\n如果你愿意，可以详细跟我说说你的情况。我会认真倾听，尽我所能提供支持和建议。如果情况需要专业帮助，我也会建议你寻求心理咨询师或医生的帮助。\n\n你想聊聊吗？我在这里。';
    }
    
    // Default response
    return '感谢你的信任。我是Deep Love AI助手，专注于健康和情感话题。\n\n我可以帮助你：\n• 倾听你的情感困扰\n• 提供心理健康方面的建议\n• 讨论人际关系问题\n• 分享健康生活方式的建议\n\n请记住，我们的对话是私密的，你可以放心分享。同时，我的建议不能替代专业医疗或心理咨询，如有需要请寻求专业人士的帮助。\n\n你想聊些什么呢？';
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const isEmotional = detectEmotionalTopic(input);
    
    // Show privacy tip if it's an emotional topic
    if (isEmotional) {
      setShowPrivacyTip(true);
      setTimeout(() => setShowPrivacyTip(false), 5000); // Hide after 5 seconds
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
      const aiResponse = await callAI(currentInput, [...messages, userMessage]);
      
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-white">
      {/* Background text "yes, AI do." */}
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        style={{ zIndex: 0 }}
      >
        <div 
          className="opacity-[0.03] text-[180px] font-bold text-gray-900 whitespace-nowrap"
          style={{ 
            transform: 'rotate(-15deg)',
            letterSpacing: '0.1em'
          }}
        >
          yes, AI do.
        </div>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 via-cyan-400 to-teal-500 flex items-center justify-center">
              <Heart className="w-4 h-4 text-white fill-white" />
            </div>
            <div>
              <h1 className="font-semibold text-gray-900">Deep Love</h1>
              <p className="text-xs text-gray-500">健康与情感助手</p>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon">
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {/* Privacy Tip Banner */}
      <AnimatePresence>
        {showPrivacyTip && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="relative z-20 bg-gradient-to-r from-pink-50 to-rose-50 border-b border-pink-200 px-4 py-3"
          >
            <div className="max-w-3xl mx-auto flex items-center gap-2">
              <Heart className="w-4 h-4 text-pink-500 flex-shrink-0" />
              <p className="text-sm text-pink-900">
                我们的聊天是极具隐私的，放心大胆的问出你想要知道的，想要倾诉的，我在这。
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="relative">
                {/* Pink glow effect for emotional topics */}
                {message.isEmotionalTopic && message.role === 'user' && (
                  <motion.div
                    className="absolute inset-0 rounded-2xl"
                    animate={{
                      boxShadow: [
                        '0 0 20px rgba(236, 72, 153, 0.3)',
                        '0 0 30px rgba(236, 72, 153, 0.5)',
                        '0 0 20px rgba(236, 72, 153, 0.3)',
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
                  className={`relative max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? message.isEmotionalTopic 
                        ? 'bg-gradient-to-br from-pink-500 to-rose-500 text-white'
                        : 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{message.content}</p>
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

      {/* Input Area */}
      <div className="relative z-10 border-t border-gray-200 bg-white px-4 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="relative flex items-end gap-2">
            <div className="flex-1 relative">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="分享你的感受或问题..."
                className="min-h-[52px] max-h-[200px] resize-none rounded-2xl border-gray-300 focus:border-teal-400 focus:ring-teal-400 pr-12"
                rows={1}
              />
            </div>
            <Button
              onClick={handleSend}
              disabled={!input.trim()}
              size="icon"
              className="h-[52px] w-[52px] rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:bg-gray-300 disabled:from-gray-300 disabled:to-gray-300"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 text-center mt-3">
            Deep Love AI 用心倾听，但不能替代专业医疗建议。如有需要请咨询专业人士。
          </p>
        </div>
      </div>
    </div>
  );
}