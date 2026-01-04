import { useState } from 'react';
import { Button } from './ui/button';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function AIDebugPanel() {
  const [testResult, setTestResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const testAPI = async () => {
    setIsLoading(true);
    setTestResult('正在测试...');
    
    try {
      const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-b7836361/ai-chat`;
      
      console.log('Testing URL:', serverUrl);
      
      const response = await fetch(serverUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          message: '你好',
          conversationHistory: []
        })
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        setTestResult(`❌ 错误 (${response.status}): ${errorText}`);
        return;
      }

      const data = await response.json();
      setTestResult(`✅ 成功!\n\nAI回复: ${data.response}`);
      
    } catch (error) {
      setTestResult(`❌ 网络错误: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const checkEnv = () => {
    const info = `
🔍 环境信息:
- Project ID: ${projectId}
- API Key: ${publicAnonKey ? `${publicAnonKey.substring(0, 10)}...` : '未找到'}
- Backend URL: https://${projectId}.supabase.co/functions/v1/make-server-b7836361/ai-chat
    `.trim();
    
    setTestResult(info);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-white border-2 border-gray-300 rounded-lg shadow-xl p-4 max-w-md">
      <h3 className="font-bold text-sm mb-3">🔧 AI调试面板</h3>
      
      <div className="flex gap-2 mb-3">
        <Button 
          onClick={testAPI} 
          disabled={isLoading}
          size="sm"
          className="text-xs"
        >
          测试API连接
        </Button>
        <Button 
          onClick={checkEnv}
          size="sm"
          variant="outline"
          className="text-xs"
        >
          检查环境
        </Button>
      </div>
      
      {testResult && (
        <div className="bg-gray-50 rounded p-3 text-xs font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
          {testResult}
        </div>
      )}
    </div>
  );
}
