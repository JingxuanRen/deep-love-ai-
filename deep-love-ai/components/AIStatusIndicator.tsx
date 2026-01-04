import { motion } from "motion/react";
import { Sparkles, Info } from "lucide-react";
import { useState } from "react";

interface AIStatusIndicatorProps {
  isRealAI: boolean;
}

export function AIStatusIndicator({ isRealAI }: AIStatusIndicatorProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-200">
      {isRealAI ? (
        <>
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-2 h-2 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500"
          />
          <Sparkles className="w-3.5 h-3.5 text-teal-600" />
          <span className="text-xs font-medium text-teal-700">真实AI连接</span>
        </>
      ) : (
        <>
          <div className="w-2 h-2 rounded-full bg-gray-400" />
          <span className="text-xs font-medium text-gray-600">智能模式</span>
        </>
      )}
      
      <button
        className="relative"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
      >
        <Info className="w-3.5 h-3.5 text-gray-500 hover:text-gray-700 cursor-help" />
        
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-50"
          >
            {isRealAI ? (
              <>
                <p className="font-semibold mb-1">✨ 真实AI模式</p>
                <p>已连接到DeepSeek/OpenAI，提供最智能、最自然的对话体验。</p>
              </>
            ) : (
              <>
                <p className="font-semibold mb-1">💡 智能回复模式</p>
                <p className="mb-2">当前使用本地智能回复系统，针对健康和情感话题优化。</p>
                <p className="text-teal-300">要启用真实AI，请在Supabase配置中添加DeepSeek或OpenAI API密钥。</p>
              </>
            )}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900" />
          </motion.div>
        )}
      </button>
    </div>
  );
}
