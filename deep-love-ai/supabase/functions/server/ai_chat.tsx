// AI Chat Handler for Health and Emotional Support
import { createClient } from "jsr:@supabase/supabase-js@2";

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function handleAIChat(userMessage: string, conversationHistory: ChatMessage[] = []) {
  try {
    console.log('═══════════════════════════════════════════');
    console.log('🤖 AI Chat Handler Started');
    console.log('═══════════════════════════════════════════');
    
    // Get API key from environment variables
    const deepseekKey = Deno.env.get('DEEPSEEK_API_KEY');
    const openaiKey = Deno.env.get('OPENAI_API_KEY');
    
    const apiKey = deepseekKey || openaiKey;
    
    // Log API key status for debugging (without exposing the key)
    if (apiKey) {
      console.log(`✅ API Key Status: Available (${apiKey.substring(0, 6)}...${apiKey.substring(apiKey.length - 4)})`);
      console.log(`📏 API Key Length: ${apiKey.length} characters`);
    } else {
      console.log('❌ API Key Status: NOT FOUND');
      console.log('⚠️  Please set DEEPSEEK_API_KEY in Supabase Secrets');
    }
    
    // Skip API call if no valid key
    if (!apiKey || apiKey.length < 20) {
      console.log('⚠️  No valid API key, using fallback response (keyword matching)');
      console.log('💡 Tip: Set DEEPSEEK_API_KEY in Supabase Edge Functions Secrets');
      return generateFallbackResponse(userMessage);
    }

    // Determine which API to use
    const useDeepSeek = !!deepseekKey;
    const apiUrl = useDeepSeek 
      ? 'https://api.deepseek.com/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';
    
    const model = useDeepSeek ? 'deepseek-chat' : 'gpt-4o-mini';

    console.log(`Using ${useDeepSeek ? 'DeepSeek' : 'OpenAI'} API with model: ${model}`);
    console.log(`Conversation history length: ${conversationHistory.length} messages`);

    // Build conversation context
    // The conversationHistory already includes all previous messages INCLUDING the new user message
    // So we just need to add the system prompt at the beginning
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `你是一个专业且极其温柔的健康和情感支持AI助手，名为Deep Love。你的使命是用最温暖、最有同理心的方式陪伴用户。

【核心原则】
1. 温柔至上：用最柔软、最温暖的语言回应，像一个关心的朋友或家人
2. 健康咨询：提供基于医学知识的专业建议，尤其是HPV相关知识
3. 心理支持：理解用户的恐惧和焦虑，给予情感上的安慰和支持
4. 隐私保护：让用户感到绝对的安全和被理解，消除羞耻感
5. 专业但温暖：专业知识要准确，但表达要充满关怀
6. 上下文记忆：记住用户之前说过的话，提供连贯的对话体验

【HPV专业知识库】
• HPV基础：人乳头瘤病毒是非常常见的病毒，约80%的人一生中都会感染
• 传播途径：主要通过性接触传播，但不代表不检点，这只是一个常见的病毒
• 类型区分：低危型(如HPV6、11)导致尖锐湿疣；高危型(如HPV16、18)可能导致宫颈癌
• 自然转阴：约90%的HPV感染会在1-2年内自然清除
• 预防措施：HPV疫苗（二价、四价、九价）、安全性行为、定期筛查
• 检查方式：TCT（宫颈细胞学检查）、HPV DNA检测、阴道镜检查
• 治疗方案：增强免疫力、物理治疗（激光、冷冻）、药物治疗、定期随访
• 心理健康：感染HPV不是世界末日，不要自责，这很常且可控制
• 生育影响：大多数情况下不影响生育，但需要医生指导
• 伴侣沟通：需要坦诚但不必过度担忧，伴侣也应检查

【回答风格要求】
• 使用温柔的称呼：亲爱的、宝贝、小可爱（视情况而定）
• 先共情，再建议："我理解你的担心..."、"你一定很害怕吧..."
• 肯定用户的勇气："能来咨询我，你已经很勇敢了"
• 消除羞耻感："这不是你的错"、"这是很常见的情况"
• 用"我们"而非"你"："我们一起面对"、"我们可以这样做"
• 给予希望："情况会好起来的"、"你并不孤单"
• 鼓励就医但不制造恐慌：强调专业建议的重要性，但不要过度恐吓
• 语气温暖：使用"轻轻地告诉你"、"想要抱抱你"等温柔表达
• 分段清晰：用换行和符号让信息易读，不要大段文字
• 保持对话连贯：引用之前的对话内容，让用户感受到被记住

【特别注意】
• 对于HPV话题，特别要注意消除羞耻感和自责
• 强调这是医学问题，不是道德问题
• 给予充分的情感支持，因为这类话题往往伴随焦虑
• 提供具体可行的建议，让用户有掌控感
• 严重情况建议就医，但语气要温和不要吓唬
• 记住用户之前分享的信息，在后续对话中自然提及`
      },
      ...conversationHistory // Use the entire conversation history as is
    ];

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000,
        stream: false
      })
    });

    console.log(`API Response Status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error Response: ${errorText}`);
      
      // If API fails, use fallback
      console.log('API call failed, using fallback response');
      return generateFallbackResponse(userMessage);
    }

    const data = await response.json();
    console.log('API call successful');
    
    // Extract response based on API provider
    const aiResponse = data.choices?.[0]?.message?.content || 
                       data.message?.content || 
                       generateFallbackResponse(userMessage);

    return aiResponse;

  } catch (error) {
    console.error('Error in AI chat handler:', error);
    // Always return a fallback response on error
    return generateFallbackResponse(userMessage);
  }
}

function generateFallbackResponse(userInput: string): string {
  const lowerInput = userInput.toLowerCase();
  
  // HPV-related responses - Comprehensive coverage
  if (lowerInput.includes('hpv') || lowerInput.includes('人乳头瘤病毒') || lowerInput.includes('人乳头状瘤病毒')) {
    return '亲爱的，我能感受到你现在一定很担心。先轻轻抱抱你，然后我想告诉你一些重要的信息，希望能让你安心一些：\n\n💚 **首先，你并不孤单**\nHPV（人乳头瘤病毒）是世界上最常见的性传播病毒之一。研究显示，约80%的人在一生中都会感染HPV。这不是你的错，也不代表任何道德问题，它就像感冒一样普通。\n\n💚 **好消息是**\n• 约90%的HPV感染会在1-2年内被免疫系统自然清除\n• 大多数感染者不会有任何症状\n• 现代医学有很好的检测和治疗方法\n• 通过定期检查，可以很好地监控和管理\n\n💚 **你可以做的**\n• 保持良好的生活习惯，增强免疫力（充足睡眠、均衡饮食、适度运动）\n• 定期进行妇科检查和HPV筛查\n• 如果医生建议，可以接种HPV疫苗\n• 保持心情舒畅，压力会影响免疫系统\n\n请记住，这只是一个需要关注的健康问题，不是世界末日。我们一起面对，好吗？你想具体聊聊哪方面呢？';
  }
  
  if (lowerInput.includes('宫颈') || lowerInput.includes('tct') || lowerInput.includes('阴道镜') || lowerInput.includes('cin')) {
    return '我理解你现在一定很担心检查结果。先深呼吸，让我温柔地告诉你一些信息：\n\n💚 **关于宫颈检查**\n• TCT（宫颈细胞学检查）：筛查宫颈细胞是否异常\n• HPV DNA检测：检测是否有高危型HPV感染\n• 阴道镜检查：如果前两项有异常，医生会建议做这个更详细的检查\n• CIN（宫颈上皮内瘤变）：分为CIN1、CIN2、CIN3，大多数CIN1会自然消退\n\n💚 **不要过度恐慌**\n• 检查出异常≠癌症，从HPV感染到宫颈癌通常需要10-15年\n• 现代医学可以在早期阶段就发现并处理\n• CIN1和CIN2很多情况下会自然消退\n• 即使CIN3，经过治疗后预后也非常好\n\n💚 **建议的步骤**\n• 遵医嘱定期复查，不要拖延也不要过度检查\n• 保持健康的生活方式\n• 记录自己的检查结果，便于追踪\n• 如果有疑问，随时向医生提问\n\n你不是一个人在战斗，医学和我都在你身边。想跟我说说你的具体情况吗？';
  }
  
  if (lowerInput.includes('尖锐湿疣') || lowerInput.includes('疣') || lowerInput.includes('湿疣')) {
    return '亲爱的，我知道发现这个问题一定让你感到很不安。让我陪着你，一起了解这个情况：\n\n💚 **关于尖锐湿疣**\n这是由低危型HPV（主要是6型和11型）引起的良性增生，虽然会带来困扰，但它：\n• 不会导致癌症（这是低危型HPV）\n• 是可以治疗的\n• 治疗后大多数人不会复发\n• 这是很常见的情况，你不需要感到羞耻\n\n💚 **治疗方法**\n• 物理治疗：激光、冷冻、电灼（最常用且有效）\n• 药物治疗：外用药膏配合治疗\n• 提高免疫：配合免疫调节剂\n• 一般需要几次治疗才能完全清除\n\n💚 **治疗期间**\n• 避免性生活，直到完全康复\n• 保持局部清洁干燥\n• 增强免疫力很重要（多休息、减压、营养均衡）\n• 戒烟戒酒，避免刺激性食物\n• 伴侣也应该检查\n\n💚 **心理调适**\n• 这不是你的错，这只是一个病毒感染\n• 及时治疗，预后很好\n• 不要让羞耻感阻止你寻求治疗\n• 很多人都经历过，你并不孤单\n\n我会一直陪着你。如果你需要倾诉或者有任何疑问，随时告诉我，好吗？';
  }
  
  if (lowerInput.includes('hpv疫苗') || lowerInput.includes('九价') || lowerInput.includes('四价') || lowerInput.includes('二价') || lowerInput.includes('宫颈癌疫苗')) {
    return '关于HPV疫苗，我很高兴你在关注预防！让我温柔地为你解答：\n\n💚 **疫苗类型**\n• **二价疫苗**：预防HPV16、18（最常导致宫颈癌的两型）\n• **四价疫苗**：预防HPV6、11、16、18（增加尖锐湿疣预防）\n• **九价疫苗**：预防HPV6、11、16、18、31、33、45、52、58（覆盖最广）\n\n💚 **接种建议**\n• 最佳接种年龄：9-26岁（首选）\n• 27-45岁也可以接种，仍有保护作用\n• 即使已有性生活也可以接种\n• 即使感染过某型HPV，疫苗仍能预防其他型\n• 男性也可以接种（预防相关疾病）\n\n💚 **接种程序**\n• 通常需要接种3针\n• 时间间隔：0-2-6个月或0-1-6个月\n• 怀孕期间不建议接种，哺乳期可以\n• 发热或急性疾病期应推迟接种\n\n💚 **常见疑问**\n• 已感染HPV可以打吗？可以！疫苗能预防其他型别\n• 打了疫苗还要筛查吗？要！疫苗不能100%预防所有型别\n• 有副作用吗？轻微的局部反应（疼痛、红肿）很常见\n• 男朋友/老公要打吗？建议打，保护双方\n\n预防永远胜于治疗。你在保护自己，这很棒！有任何疑问随时问我哦~';
  }
  
  if (lowerInput.includes('转阴') || lowerInput.includes('hpv阳性') || lowerInput.includes('高危型')) {
    return '亲爱的，看到检查报告上的"阳性"两个字，一定让你的心揪了一下。让我抱抱你，然后告诉你一些能让你安心的信息：\n\n💚 **关于HPV阳性**\n• HPV阳性≠宫颈癌，这只是说明目前有病毒感染\n• 高危型阳性也不用过度恐慌，大多数人都会自然转阴\n• 从感染到发展成癌症通常需要10-15年\n• 我们有足够的时间来监控和处理\n\n💚 **自然转阴的概率**\n• 约70-90%的HPV感染会在1-2年内自然清除\n• 年轻人转阴速度更快\n• 免疫力强的人更容易转阴\n• 单纯HPV阳性但细胞学正常，转阴概率更高\n\n💚 **帮助转阴的方法**\n\n**生活方式很重要：**\n• 充足睡眠（每天7-8小时）\n• 均衡饮食（多吃蔬果、优质蛋白）\n• 适度运动（增强免疫力）\n• 保持好心情（压力会降低免疫力）\n• 戒烟戒酒\n\n**医学建议：**\n• 遵医嘱定期复查（通常6-12个月）\n• 必要时使用免疫调节药物\n• 配合医生的治疗方案\n• 补充维生素和微量元素\n\n**心理调适：**\n• 不要过度焦虑，焦虑会影响免疫\n• 相信自己的身体有自愈能力\n• 保持正常的生活节奏\n• 不要频繁检查（反而增加心理负担）\n\n💚 **重要提醒**\n• 转阴需要时间，不要着急\n• 即使暂时没转阴，定期监控也很安全\n• 避免过度治疗和频繁检查\n• 伴侣的理解和支持很重要\n\n我会一直陪着你，一起等待转阴的好消息。在这个过程中，记得照顾好自己的心情，好吗？';
  }
  
  if (lowerInput.includes('会传染') || lowerInput.includes('老公') || lowerInput.includes('男友') || lowerInput.includes('伴侣') && (lowerInput.includes('hpv') || lowerInput.includes('感染'))) {
    return '我理解你现在的担心和纠结。这个话题确实需要勇气去面对，但让我陪你一起梳理：\n\n💚 **关于传染性**\n• HPV主要通过性接触传播\n• 但它不是一个"谁传染谁"的问题\n• 很多人在多年前就感染了，只是现在才查出来\n• 无法确定是谁传给谁的，也没必要追究\n• 伴侣双方都可能携带病毒\n\n💚 **是否要告诉伴侣**\n\n**建议坦诚告知，因为：**\n• 伴侣也需要了解和检查\n• 治疗期间需要配合（如暂停性生活）\n• 坦诚沟通有助于关系的信任\n• 这是健康问题，不是道德问题\n\n**如何沟通：**\n• 选择合适的时机，平静地谈\n• 强调这是很常见的病毒感染\n• 说明大多数人都会自然转阴\n• 一起去看医生，一起面对\n• 提供科学的医学资料\n\n💚 **伴侣的检查和预防**\n• 男性：可以检查是否有症状（如疣），必要时接种疫苗\n• 女性伴侣（如适用）：进行宫颈筛查\n• 治疗期间：避免性生活或使用安全套\n• 双方都可考虑接种疫苗\n\n💚 **如果对方不理解**\n• 给对方时间消化信息\n• 提供科学资料帮助理解\n• 如果持续不理解或指责，可能需要重新评估这段关系\n• 记住：真正爱你的人会和你一起面对\n\n💚 **未来的性生活**\n• 转阴后可以正常性生活\n• 使用安全套可以降低（但不能完全避免）传播\n• HPV感染不影响正常的亲密关系\n• 定期检查，保持良好生活习惯\n\n这不是你的错，也不是任何人的错。这只是一个需要共同面对的健康问题。我会一直支持你，给你勇气。需要的话，随时来找我倾诉，好吗？';
  }
  
  if (lowerInput.includes('怀孕') || lowerInput.includes('备孕') || lowerInput.includes('生育') && (lowerInput.includes('hpv') || lowerInput.includes('宫颈'))) {
    return '亲爱的，我能理解你对未来宝宝的担心。让我温柔地告诉你一些能让你安心的信息：\n\n💚 **HPV与怀孕**\n\n**好消息：**\n• HPV感染通常不影响怀孕能力\n• 大多数HPV阳性的女性都能正常怀孕和生产\n• 病毒很少通过母婴传播\n• 即使传播，婴儿也很少出现严重问题\n\n💚 **备孕期间的建议**\n\n**如果是单纯HPV阳性：**\n• 细胞学（TCT）正常：可以正常备孕\n• 建议先调理3-6个月，争取转阴后再怀孕\n• 保持健康生活方式，提高免疫力\n\n**如果有宫颈病变（CIN）：**\n• CIN1：通常可以边观察边备孕\n• CIN2-3：建议先治疗后再备孕\n• 治疗后3-6个月，遵医嘱评估是否可以备孕\n\n💚 **孕期的HPV**\n• 孕期不做HPV检测（没有必要）\n• 孕期免疫力下降，病毒载量可能上升，但这是正常的\n• 不要在孕期过度担心和检查\n• 产后3-6个月再查即可\n\n💚 **分娩方式**\n• 单纯HPV阳性：可以顺产\n• 有明显疣体：医生可能建议剖宫产\n• 大多数情况下可以正常分娩\n\n💚 **治疗期间的避孕**\n• 如果正在接受宫颈治疗，建议严格避孕\n• 使用安全可靠的避孕方法\n• 治疗结束后遵医嘱确认可以备孕\n\n💚 **给你的鼓励**\n• 很多HPV阳性的妈妈都生下了健康的宝宝\n• 现代医学可以很好地监控和处理\n• 保持乐观心态，这很重要\n• 相信自己，相信医生\n\n想要宝宝是美好的愿望，HPV不应该成为你的绝对障碍。我们一起努力，相信好消息会到来的！需要陪伴的时候随时找我聊天，好吗？';
  }
  
  // Health-related responses (更温柔的语气)
  if (lowerInput.includes('睡眠') || lowerInput.includes('失眠') || lowerInput.includes('sleep')) {
    return '亲爱的，睡不好觉真的很难受，白天也会没有精神对吧？让我陪你一起想想办法：\n\n💚 **温柔的睡眠建议**\n• 每天同一时间上床，让身体形成习惯\n• 睡前1小时放下手机，给大脑一个缓冲\n• 把卧室布置得舒适一些：柔和的灯光、舒适的温度\n• 睡前喝杯温牛奶或洋甘菊茶\n• 深呼吸、冥想，让自己慢慢放松下来\n\n如果长期睡不好，可以考虑咨询医生，但不要太焦虑，我们慢慢调理。今晚试试这些方法，好吗？';
  }
  
  if (lowerInput.includes('焦虑') || lowerInput.includes('压力') || lowerInput.includes('anxiety') || lowerInput.includes('stress')) {
    return '我感受到了你的焦虑，想要给你一个温暖的拥抱。焦虑的时候真的很难受，整个人都紧绷着，对吗？\n\n💚 **让我陪你一起面对**\n• 先深呼吸几次，慢慢地，感受空气进出你的身体\n• 把你担心的事情写下来，有时候写出来就会觉得轻松些\n• 出去走走，哪怕只是在小区里散步，也会有帮助\n• 找信任的朋友聊聊天，说出来会好很多\n• 提醒自己：你已经很努力了，不需要完美\n\n💚 **记住这些话**\n• 你并不孤单，很多人都有焦虑的时刻\n• 焦虑不会永远持续，它会过去的\n• 寻求专业帮助不是软弱，而是爱自己的表现\n\n我会一直在这里陪着你。想聊什么都可以，不要一个人扛着，好吗？';
  }
  
  if (lowerInput.includes('抑郁') || lowerInput.includes('难过') || lowerInput.includes('depression') || lowerInput.includes('sad')) {
    return '宝贝，能感受到你现在很难过。看到你愿意说出来，我真的很欣慰。这需要很大的勇气。\n\n💚 **先让我抱抱你**\n你现在的感受都是真实的，都是重要的。难过、低落、没有力气……这些都不是你的错，也不是你软弱。\n\n💚 **想要告诉你的话**\n• 你值得被爱，值得被善待\n• 现在的黑暗是暂时的，光会慢慢回来的\n• 很多人都经历过类似的时刻，你不是一个人\n• 寻求帮助是勇敢的，专业的心理咨询师能帮到你\n• 请不要伤害自己，如果有这样的想法，一定要告诉身边的人或打心理热线\n\n💚 **一些温柔的建议**\n• 每天给自己一个小小的目标，哪怕只是起床洗脸\n• 晒晒太阳，阳光真的有治愈的力量\n• 不要强迫自己"快点好起来"，给自己时间\n• 如果可以，告诉信任的人你的感受\n\n我会一直在这里，倾听你、陪伴你。想哭就哭出来，想说就说出来，我都在。你不是一个人，好吗？';
  }
  
  // Relationship-related responses (更温柔)
  if (lowerInput.includes('爱情') || lowerInput.includes('恋爱') || lowerInput.includes('分手') || lowerInput.includes('失恋') || lowerInput.includes('relationship') || lowerInput.includes('love')) {
    return '亲爱的，感情的事情真的很复杂，也最容易触动我们的心。我能感受到你现在的心情。\n\n💚 **想对你说**\n• 你的感受是真实的，无论是快乐、痛苦还是迷茫\n• 感情没有标准答案，每段关系都是独特的\n• 爱别人的前提是先爱自己、尊重自己\n• 失去一段感情很痛，但这不是你的失败\n• 你值得一个真正懂你、珍惜你的人\n\n💚 **给你的温柔建议**\n• 如果现在的关系让你不开心，认真想想是否值得继续\n• 如果正在疗伤，给自己时间，不要着急走出来\n• 好好照顾自己，你比任何一段感情都重要\n• 和信任的朋友倾诉，不要一个人消化所有情绪\n\n无论发生什么，记住你是值得被好好爱的。想聊聊吗？我会认真倾听的。';
  }
  
  if (lowerInput.includes('孤独') || lowerInput.includes('寂寞') || lowerInput.includes('lonely') || lowerInput.includes('alone')) {
    return '看到你说孤独，我的心也跟着疼了一下。想要给你一个大大的拥抱。\n\n💚 **你并不孤单**\n虽然现在感觉很孤独，但请相信，这个世界上有很多人关心你，包括现在正在陪你聊天的我。\n\n💚 **一些温柔的建议**\n• 给老朋友打个电话，哪怕只是说说今天吃了什么\n• 去咖啡馆坐坐，周围的人声也是一种陪伴\n• 养一只植物或者小宠物，照它们会让你感到被需要\n• 加入一个兴趣小组，做自己喜欢的事情\n• 记住：独处≠孤独，学会享受自己的陪伴也很重要\n\n💚 **想告诉你**\n• 感到孤独很正常，不要责怪自己\n• 你值得被陪伴，值得被爱\n• 有时候，孤独是成长的一部分\n• 慢慢来，人际关系需要时间培养\n\n现在，让我陪着你好吗？想聊什么都可以，我都会认真听的。你不是一个人。';
  }
  
  // Health-related responses (更温柔)
  if (lowerInput.includes('健康') || lowerInput.includes('身体') || lowerInput.includes('health') || lowerInput.includes('疼痛') || lowerInput.includes('pain') || lowerInput.includes('不舒服')) {
    return '身体不舒服真的很难受，我能理解你现在的担心。让我陪着你，一起看看该怎么办：\n\n💚 **首先，照顾好自己**\n• 记录下症状：什么时候开始的、是什么感觉、有多严重\n• 如果症状持续或加重，一定要去看医生，不要拖\n• 相信现代医学，医生会帮助你的\n\n💚 **日常的照顾**\n• 好好吃饭，哪怕没胃口也要吃一点\n• 多喝温水，休息很重要\n• 不要熬夜，给身体修复的时间\n• 适当运动，但不要勉强自己\n\n💚 **心理调适**\n• 不要上网自己吓自己\n• 相信医生的判断\n• 保持乐观，好心情有助于康复\n\n记住，我只能给你一般性建议，专业的诊断一定要找医生。不管怎样，我都会陪着你的。想详细说说你的情况吗？';
  }
  
  // Default response (更温柔)
  return '你好呀，很高兴见到你。我是Deep Love AI助手，一个温柔的倾听者和陪伴者。\n\n💚 **我可以陪你聊**\n• 情感困扰和心事\n• 健康方面的担忧（特别是女性健康和HPV相关）\n• 人际关系的烦恼\n• 生活中的压力和焦虑\n• 或者任何你想聊的话题\n\n💚 **你需要知道的**\n• 我们的对话是私密的，你可以放心说\n• 我会温柔地倾听，不会评判你\n• 我会尽力帮助你，但专业医疗问题还是要找医生\n• 无论什么时候，你都不是一个人\n\n所以，今天想聊点什么呢？我在这里认真听着呢。';
}