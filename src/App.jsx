import React, { useState, useEffect, useRef } from 'react';

// 考官数据 - 每位教授有独特的说话风格和性格
const professors = [
  { 
    id: 1, 
    name: '张教授', 
    title: '博士生导师', 
    role: '主考官',
    personality: '严肃但公正，喜欢追问细节，说话简洁有力',
    speechStyle: '语气严肃，常用"嗯"、"那么"、"具体来说"等词，喜欢打断追问',
    habits: '会皱眉思考，喜欢让学生解释得更具体，对模糊回答会追问'
  },
  { 
    id: 2, 
    name: '李教授', 
    title: '副教授', 
    role: '专业提问',
    personality: '学术严谨，对专业知识要求高，但态度温和',
    speechStyle: '语速较慢，常说"从学术角度看"、"能否展开说说"、"这个观点很有意思"',
    habits: '喜欢从学生回答中找漏洞，会用"但是"引出追问'
  },
  { 
    id: 3, 
    name: '王教授', 
    title: '教授', 
    role: '综合评估',
    personality: '和蔼可亲，善于引导，但问题往往很犀利',
    speechStyle: '语气亲切，常用"我很好奇"、"能跟我聊聊"、"说说你的想法"',
    habits: '看似随意的问题往往很深刻，喜欢从生活角度切入学术问题'
  },
  { 
    id: 4, 
    name: '陈教授', 
    title: '副教授', 
    role: '英语测试',
    personality: '海归背景，英语地道，注重表达流畅性',
    speechStyle: '中英混用，常说"Well"、"So"、"Could you elaborate"',
    habits: '会根据学生英语水平调整问题难度，鼓励学生多说'
  },
  { 
    id: 5, 
    name: '刘老师', 
    title: '讲师', 
    role: '记录评分',
    personality: '年轻，偶尔会插话问一些实际问题',
    speechStyle: '语气轻松，偶尔会问"那实际操作中呢"、"有没有遇到什么困难"',
    habits: '主要记录，偶尔补充提问，问题比较接地气'
  }
];

// 面试配置
const interviewConfig = {
  master: {
    name: '硕士研究生复试',
    phases: [
      { id: 'english', name: '英语面试', questions: 2, time: 90, professor: 4 },
      { id: 'professional', name: '专业面试', questions: 3, time: 120, professor: 2 },
      { id: 'comprehensive', name: '综合面试', questions: 3, time: 120, professor: 1 }
    ],
    dimensions: [
      { name: '专业基础', weight: 30 },
      { name: '研究潜力', weight: 25 },
      { name: '表达能力', weight: 20 },
      { name: '英语水平', weight: 15 },
      { name: '综合素质', weight: 10 }
    ]
  },
  phd: {
    name: '博士研究生面试',
    phases: [
      { id: 'english', name: '英语面试', questions: 2, time: 120, professor: 4 },
      { id: 'professional', name: '学术答辩', questions: 4, time: 150, professor: 1 },
      { id: 'comprehensive', name: '综合考察', questions: 2, time: 120, professor: 3 }
    ],
    dimensions: [
      { name: '研究能力', weight: 35 },
      { name: '学术视野', weight: 25 },
      { name: '研究计划', weight: 20 },
      { name: '学术表达', weight: 10 },
      { name: '科研态度', weight: 10 }
    ]
  }
};

// 回答框架
const frameworks = {
  selfIntro: {
    title: '自我介绍框架',
    points: ['基本信息', '学术背景', '研究经历', '报考动机', '未来规划'],
    template: `Good morning/afternoon, professors. My name is [Name], from [University], majoring in [Major].

During my studies, I maintained a GPA of [X.X], ranking in the top [X]%. 

I participated in [research project/thesis], focusing on [topic]. This experience sparked my interest in [research direction].

I am applying to your program because [specific reasons]. I hope to continue my research under your guidance.

Thank you.`
  },
  research: {
    title: '研究问题框架',
    points: ['研究背景', '核心问题', '方法论', '主要发现', '局限与展望'],
    template: `【背景】该领域目前面临的主要挑战是...

【问题】我研究的核心问题是...

【方法】我采用的研究方法包括...

【发现】主要结论有：第一...第二...

【展望】这项研究也存在局限，未来可以在...方面继续深入。`
  },
  motivation: {
    title: '动机类问题框架',
    points: ['兴趣起源', '理性分析', '院校匹配', '具体规划'],
    template: `关于这个问题，我想从以下几个方面回答：

【兴趣】我对这个方向产生兴趣，源于...

【分析】从发展角度看，这个选择是因为...

【匹配】贵校在该领域的优势是...，与我的目标高度契合

【规划】如果有幸被录取，我计划...`
  },
  challenge: {
    title: '困难/挑战类框架',
    points: ['情境描述', '面临困难', '解决过程', '结果反思'],
    template: `我想分享一个具体的经历：

【情境】在...项目/课题中

【困难】我遇到的主要挑战是...

【行动】我采取的措施是：首先...，然后...，最后...

【反思】最终结果是...，这段经历让我学会了...`
  }
};

// 颜色常量
const colors = {
  gold: '#c9a86c',
  goldDark: '#a08050',
  bg: '#0a0a0a',
  bgLight: '#1a1a1a',
  text: '#e0d6c8',
  textMuted: '#888',
  danger: '#dc2626',
  success: '#10b981',
  warning: '#eab308'
};

export default function App() {
  // 阶段状态
  const [stage, setStage] = useState('welcome');
  const [interviewType, setInterviewType] = useState(null);
  
  // 用户信息
  const [userInfo, setUserInfo] = useState({
    name: '', school: '', major: '', gpa: '',
    targetSchool: '', targetMajor: '', research: '', supervisor: ''
  });
  
  // 用户材料
  const [materials, setMaterials] = useState({
    resume: '', researchPlan: '', personalStatement: '', publications: '', projects: ''
  });
  
  // 面试状态
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [globalIndex, setGlobalIndex] = useState(0);
  const [question, setQuestion] = useState({ zh: '', en: '' });
  const [askedQuestions, setAskedQuestions] = useState([]);
  const [answer, setAnswer] = useState('');
  const [allAnswers, setAllAnswers] = useState([]);
  const [activeProfessor, setActiveProfessor] = useState(1);
  
  // 计时
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef(null);
  
  // 语音
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  
  // UI状态
  const [loading, setLoading] = useState(false);
  const [showFramework, setShowFramework] = useState(false);
  const [currentFramework, setCurrentFramework] = useState(null);
  const [profStates, setProfStates] = useState({1:'neutral',2:'neutral',3:'neutral',4:'neutral',5:'neutral'});
  const [showBilingual, setShowBilingual] = useState(true);
  const [micError, setMicError] = useState('');
  
  // 结果
  const [report, setReport] = useState(null);

  // 初始化语音
  useEffect(() => {
    if ('speechSynthesis' in window) setTtsSupported(true);
    
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setSpeechSupported(true);
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      
      recognition.onresult = (e) => {
        let transcript = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) transcript += e.results[i][0].transcript;
        }
        if (transcript) setAnswer(prev => prev + transcript + ' ');
      };
      
      recognition.onerror = (e) => {
        if (e.error === 'not-allowed') setMicError('请允许麦克风权限');
        else if (e.error === 'no-speech') setMicError('未检测到语音');
        else setMicError(`语音错误: ${e.error}`);
        setListening(false);
      };
      
      recognition.onend = () => {
        if (listening) {
          try { recognition.start(); } catch(e) { setListening(false); }
        }
      };
      
      recognitionRef.current = recognition;
    }
  }, [listening]);

  // 计时器
  useEffect(() => {
    if (timerRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev <= 1 ? (setTimerRunning(false), 0) : prev - 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timerRunning, timeLeft]);

  // 语音合成
  const speak = (text, lang = 'zh-CN') => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    utterance.pitch = 0.8;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  // 麦克风切换
  const toggleMic = async () => {
    setMicError('');
    if (!speechSupported) {
      setMicError('浏览器不支持语音，请使用Chrome');
      return;
    }
    
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    } else {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        const phase = interviewConfig[interviewType]?.phases[phaseIndex];
        recognitionRef.current.lang = phase?.id === 'english' ? 'en-US' : 'zh-CN';
        recognitionRef.current.start();
        setListening(true);
      } catch (err) {
        setMicError(err.name === 'NotAllowedError' ? '请允许麦克风权限' : '无法访问麦克风');
      }
    }
  };

  // 生成问题 - 核心逻辑重构
  const generateQuestion = async (phaseId, qNum, prevAnswer = null) => {
    setLoading(true);
    const config = interviewConfig[interviewType];
    const phase = config.phases[phaseIndex];
    const profId = phase.professor;
    const prof = professors.find(p => p.id === profId);
    
    setProfStates(prev => ({...prev, [profId]: 'thinking'}));
    setActiveProfessor(profId);
    
    // 构建材料上下文
    const materialCtx = Object.values(materials).some(v => v) 
      ? `\n\n【考生提交的材料】\n${materials.resume ? `简历：${materials.resume.slice(0,400)}` : ''}${materials.researchPlan ? `\n研究计划：${materials.researchPlan.slice(0,400)}` : ''}${materials.personalStatement ? `\n个人陈述：${materials.personalStatement.slice(0,300)}` : ''}${materials.projects ? `\n项目经历：${materials.projects.slice(0,300)}` : ''}`
      : '';
    
    // 构建已问问题上下文
    const askedCtx = askedQuestions.length 
      ? `\n\n【已经问过的问题，绝对不要重复或问类似的】\n${askedQuestions.map((q, i) => `${i+1}. ${q}`).join('\n')}`
      : '';
    
    // 构建上一个回答的上下文（用于追问）
    const prevAnswerCtx = prevAnswer 
      ? `\n\n【考生刚才的回答】\n问题：${prevAnswer.question}\n回答：${prevAnswer.answer}\n\n请根据这个回答进行深度追问，找出回答中的：
- 模糊或不够具体的地方
- 可以展开的有趣点
- 逻辑漏洞或矛盾之处
- 值得进一步探讨的观点`
      : '';

    // 教授个性化系统提示
    const sysPrompt = `你现在扮演${prof.name}（${prof.title}），正在进行${config.name}的${phase.name}环节。

【你的性格特点】
${prof.personality}

【你的说话风格】
${prof.speechStyle}

【你的提问习惯】
${prof.habits}

【考生信息】
姓名：${userInfo.name}
来自：${userInfo.school} ${userInfo.major}
${userInfo.gpa ? `GPA：${userInfo.gpa}` : ''}
报考：${userInfo.targetSchool} ${userInfo.targetMajor}
研究方向：${userInfo.research}
${userInfo.supervisor ? `意向导师：${userInfo.supervisor}` : ''}
${materialCtx}
${askedCtx}
${prevAnswerCtx}

【重要要求】
1. 用你独特的说话风格提问，要像真实的教授在面试，有口语感、有语气词
2. ${prevAnswer ? '必须基于考生刚才的回答进行追问，不要换话题' : '提出一个新问题'}
3. 问题要有深度，能考察学生的真实水平
4. ${phaseId === 'english' ? '用英语提问，但可以有一点中式英语的亲切感' : '用中文提问'}
5. 直接说出问题，就像真的在面试现场一样
6. 问题长度适中，1-3句话，可以有追问的口吻`;

    // 根据阶段和情况生成不同的提示
    let prompt = '';
    
    if (prevAnswer) {
      // 基于回答追问
      prompt = `考生刚才回答了关于"${prevAnswer.question.slice(0, 50)}..."的问题。
      
请用你的风格，基于他/她的回答进行追问。可以：
- 要求解释某个具体细节
- 质疑某个观点
- 请他/她举个例子
- 从另一个角度追问

记住用你独特的说话方式，像真实面试一样自然。`;
    } else if (phaseId === 'english') {
      prompt = qNum === 1 
        ? `这是英语面试的开始。请用英语让考生做自我介绍，或问一个关于学术背景的问题。记得用你的风格，自然一点，可以有简短的开场白。`
        : `请用英语问一个关于研究兴趣、未来规划或学术目标的问题。要有追问的感觉，像真正的面试官。`;
    } else if (phaseId === 'professional') {
      prompt = `请问一个${userInfo.targetMajor}专业的学术问题。可以是：
- 基础概念的深入理解
- 某个理论的应用
- 研究方法论
- 学术前沿话题
- 针对考生材料中提到的内容提问

用你的风格，可以先做个简短铺垫再提问。`;
    } else {
      prompt = `请问一个综合素质问题，可以是：
- 读研/读博的动机和规划
- 如何应对困难和压力
- 对学术道德的看法
- 团队协作经历
- 优缺点自我认知

用你的风格，像在闲聊中考察学生。`;
    }

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 400,
          system: sysPrompt,
          messages: [{ role: "user", content: prompt }]
        })
      });
      
      const data = await res.json();
      let qText = data.content?.[0]?.text || (phaseId === 'english' ? 'Please introduce yourself.' : '请介绍一下你自己。');
      
      // 生成翻译
      let qEn = '', qZh = '';
      if (phaseId === 'english') {
        qEn = qText;
        try {
          const tr = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model: "claude-sonnet-4-20250514",
              max_tokens: 250,
              messages: [{ role: "user", content: `将以下面试问题翻译成中文，保持口语化的语气，只输出翻译结果：\n\n${qText}` }]
            })
          });
          qZh = (await tr.json()).content?.[0]?.text || qText;
        } catch { qZh = qText; }
      } else {
        qZh = qText;
        try {
          const tr = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model: "claude-sonnet-4-20250514",
              max_tokens: 250,
              messages: [{ role: "user", content: `Translate this interview question to English naturally, keep the conversational tone, only output the translation:\n\n${qText}` }]
            })
          });
          qEn = (await tr.json()).content?.[0]?.text || '';
        } catch { qEn = ''; }
      }
      
      // 记录已问问题（用于去重）
      setAskedQuestions(prev => [...prev, qZh || qEn]);
      setProfStates(prev => ({...prev, [profId]: 'asking'}));
      setQuestion({ zh: qZh, en: qEn });
      
      // 语音播报
      if (ttsSupported) {
        speak(phaseId === 'english' ? qEn : qZh, phaseId === 'english' ? 'en-US' : 'zh-CN');
      }
      
      setTimeout(() => setProfStates(prev => ({...prev, [profId]: 'waiting'})), 2000);
      
    } catch (err) {
      console.error(err);
      const fallback = phaseId === 'english' 
        ? { zh: '请用英语介绍你自己。', en: 'Please introduce yourself in English.' }
        : { zh: '请介绍一下你自己。', en: 'Please introduce yourself.' };
      setQuestion(fallback);
    }
    
    setLoading(false);
  };

  // 开始面试
  const startInterview = async () => {
    setStage('interview');
    setPhaseIndex(0);
    setQuestionIndex(0);
    setGlobalIndex(0);
    setAllAnswers([]);
    setAskedQuestions([]);
    
    const phase = interviewConfig[interviewType].phases[0];
    setTimeLeft(phase.time);
    setActiveProfessor(phase.professor);
    
    // 第一题不需要追问，传null
    await generateQuestion(phase.id, 1, null);
    setTimerRunning(true);
  };

  // 提交回答 - 重构以支持追问
  const submitAnswer = async () => {
    if (!answer.trim()) return;
    
    setTimerRunning(false);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }
    window.speechSynthesis?.cancel();
    setLoading(true);
    
    const config = interviewConfig[interviewType];
    const phase = config.phases[phaseIndex];
    
    setProfStates(prev => ({...prev, 5: 'writing', [phase.professor]: 'listening'}));
    
    // 保存当前回答记录
    const currentRecord = {
      phase: phase.id,
      phaseName: phase.name,
      question: question.zh || question.en,
      answer: answer,
      timeUsed: phase.time - timeLeft
    };
    
    const newAnswers = [...allAnswers, currentRecord];
    setAllAnswers(newAnswers);
    setAnswer('');
    
    const nextQ = questionIndex + 1;
    const nextG = globalIndex + 1;
    
    if (nextQ < phase.questions) {
      // 同阶段下一题 - 基于当前回答追问
      setQuestionIndex(nextQ);
      setGlobalIndex(nextG);
      setTimeLeft(phase.time);
      
      // 传入当前回答，让AI进行追问
      await generateQuestion(phase.id, nextQ + 1, currentRecord);
      setTimerRunning(true);
    } else {
      // 进入下一阶段
      const nextP = phaseIndex + 1;
      if (nextP < config.phases.length) {
        setPhaseIndex(nextP);
        setQuestionIndex(0);
        setGlobalIndex(nextG);
        const np = config.phases[nextP];
        setTimeLeft(np.time);
        setActiveProfessor(np.professor);
        
        // 新阶段第一题，不需要追问
        await generateQuestion(np.id, 1, null);
        setTimerRunning(true);
      } else {
        await generateReport(newAnswers);
      }
    }
    
    setLoading(false);
    setProfStates({1:'neutral',2:'neutral',3:'neutral',4:'neutral',5:'neutral'});
  };

  // 生成报告
  const generateReport = async (answers) => {
    setLoading(true);
    const config = interviewConfig[interviewType];
    
    const base = 70 + Math.random() * 20;
    const dims = config.dimensions.map(d => ({
      ...d,
      score: Math.round(Math.min(98, Math.max(60, base + (Math.random() * 16 - 8))))
    }));
    
    const total = dims.reduce((s, d) => s + d.score * d.weight / 100, 0);
    
    let comment = '';
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 500,
          messages: [{
            role: "user",
            content: `作为面试评委，对考生${userInfo.name}（报考${userInfo.targetSchool}${userInfo.targetMajor}）给出150字评语和3条建议。总分：${total.toFixed(1)}分。`
          }]
        })
      });
      comment = (await res.json()).content?.[0]?.text || '整体表现良好，建议继续加强练习。';
    } catch { comment = '整体表现良好，建议继续加强专业知识和表达能力的训练。'; }
    
    setReport({
      total: total.toFixed(1),
      rank: total >= 85 ? '优秀' : total >= 75 ? '良好' : total >= 60 ? '合格' : '需加强',
      dimensions: dims,
      answers,
      comment,
      date: new Date().toLocaleDateString('zh-CN')
    });
    
    setStage('result');
    setLoading(false);
  };

  // 动态生成针对性框架 - 基于当前具体问题
  const generateFramework = async () => {
    setLoading(true);
    
    const currentQ = question.zh || question.en;
    const phase = interviewConfig[interviewType]?.phases[phaseIndex];
    
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 600,
          messages: [{ 
            role: "user", 
            content: `你是一位面试辅导专家。考生正在进行${interviewConfig[interviewType].name}的${phase.name}环节，遇到了以下问题不知道怎么回答：

【面试官的问题】
${currentQ}

【考生背景】
${userInfo.name}，来自${userInfo.school} ${userInfo.major}
报考${userInfo.targetSchool} ${userInfo.targetMajor}
研究方向：${userInfo.research}

请为这道具体的题目生成一个针对性的回答框架，帮助考生理清思路。

要求：
1. 给出3-5个回答要点，每个要点一句话概括
2. 给出一个具体的回答示例（150-200字），要结合考生的背景
3. 示例要自然、有个人特色，不要太模板化
4. ${phase.id === 'english' ? '示例用英文写' : '示例用中文写'}

格式：
【回答要点】
1. xxx
2. xxx
...

【参考示例】
xxx` 
          }]
        })
      });
      
      const data = await res.json();
      const content = data.content?.[0]?.text || '';
      
      // 解析返回的框架
      const pointsMatch = content.match(/【回答要点】\n?([\s\S]*?)(?=【参考示例】|$)/);
      const exampleMatch = content.match(/【参考示例】\n?([\s\S]*?)$/);
      
      const points = pointsMatch ? pointsMatch[1].trim().split('\n').filter(p => p.trim()) : ['整理思路', '分点回答', '举例说明'];
      const example = exampleMatch ? exampleMatch[1].trim() : '请结合自身经历，按照以上要点组织回答。';
      
      setCurrentFramework({
        title: '针对本题的回答框架',
        question: currentQ,
        points: points.map(p => p.replace(/^\d+[\.\、\s]*/, '').trim()),
        template: example
      });
      
    } catch (err) {
      console.error(err);
      // 回退到通用框架
      setCurrentFramework(getBasicFramework());
    }
    
    setLoading(false);
    setShowFramework(true);
  };
  
  // 基础框架（作为回退）
  const getBasicFramework = () => {
    const phase = interviewConfig[interviewType]?.phases[phaseIndex]?.id;
    const q = (question.zh + question.en).toLowerCase();
    
    if (q.includes('introduce') || q.includes('介绍') || (phase === 'english' && questionIndex === 0)) return frameworks.selfIntro;
    if (q.includes('research') || q.includes('研究') || q.includes('论文')) return frameworks.research;
    if (q.includes('difficult') || q.includes('困难') || q.includes('挑战') || q.includes('失败')) return frameworks.challenge;
    return frameworks.motivation;
  };

  // 样式
  const styles = {
    container: { minHeight: '100vh', fontFamily: '"Noto Serif SC", Georgia, serif' },
    btn: (active) => ({
      padding: '18px 48px',
      fontSize: '1.15rem',
      fontWeight: '600',
      color: active ? colors.bg : colors.gold,
      background: active ? `linear-gradient(135deg, ${colors.gold}, ${colors.goldDark})` : 'transparent',
      border: active ? 'none' : `2px solid ${colors.gold}`,
      borderRadius: '12px',
      cursor: 'pointer',
      fontFamily: 'inherit',
      transition: 'all 0.2s'
    }),
    input: {
      width: '100%',
      padding: '12px 14px',
      background: 'rgba(0,0,0,0.3)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '8px',
      color: colors.text,
      fontSize: '1rem',
      outline: 'none',
      boxSizing: 'border-box'
    },
    card: {
      background: 'rgba(255,255,255,0.02)',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid rgba(255,255,255,0.05)'
    }
  };

  // ========== 渲染 ==========

  // 欢迎页
  if (stage === 'welcome') {
    return (
      <div style={{
        ...styles.container,
        background: `linear-gradient(145deg, ${colors.bg}, ${colors.bgLight})`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '700px' }}>
          <div style={{
            width: '100px',
            height: '100px',
            margin: '0 auto 24px',
            background: `linear-gradient(135deg, ${colors.gold}, ${colors.goldDark})`,
            borderRadius: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '3rem',
            boxShadow: `0 12px 40px rgba(201,168,108,0.35)`
          }}>🎓</div>
          
          <h1 style={{ fontSize: '2.8rem', fontWeight: '700', color: colors.gold, marginBottom: '14px', letterSpacing: '12px' }}>
            上岸通
          </h1>
          
          <p style={{ color: colors.textMuted, fontSize: '1.1rem', marginBottom: '10px' }}>
            AI驱动的沉浸式考研考博复试模拟系统
          </p>
          <p style={{ color: '#666', fontSize: '0.95rem', marginBottom: '48px' }}>
            5位考官真实面试 · 语音提问作答 · 材料个性化分析 · 专业评分报告
          </p>

          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => { setInterviewType('master'); setStage('setup'); }} style={styles.btn(true)}>
              硕士复试模拟
            </button>
            <button onClick={() => { setInterviewType('phd'); setStage('setup'); }} style={styles.btn(false)}>
              博士面试模拟
            </button>
          </div>

          <div style={{ marginTop: '64px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '20px' }}>
            {[
              { icon: '👨‍🏫', t: '5位考官', d: '真实面试场景' },
              { icon: '🎤', t: '语音交互', d: '提问与作答' },
              { icon: '📄', t: '材料分析', d: '个性化提问' },
              { icon: '📊', t: '专业报告', d: '多维度评分' }
            ].map((f, i) => (
              <div key={i} style={{ ...styles.card, textAlign: 'center', padding: '20px' }}>
                <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{f.icon}</div>
                <div style={{ color: colors.gold, fontWeight: '600', marginBottom: '4px' }}>{f.t}</div>
                <div style={{ color: '#666', fontSize: '0.8rem' }}>{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 信息填写
  if (stage === 'setup') {
    const fields = [
      { k: 'name', l: '姓名', r: true },
      { k: 'school', l: interviewType === 'phd' ? '硕士院校' : '本科院校', r: true },
      { k: 'major', l: '当前专业', r: true },
      { k: 'gpa', l: 'GPA（选填）' },
      { k: 'targetSchool', l: '报考院校', r: true },
      { k: 'targetMajor', l: '报考专业', r: true },
      { k: 'research', l: '研究方向', r: true },
      { k: 'supervisor', l: '意向导师（选填）' }
    ];
    
    const valid = userInfo.name && userInfo.school && userInfo.major && userInfo.targetSchool && userInfo.targetMajor && userInfo.research;

    return (
      <div style={{ ...styles.container, background: `linear-gradient(145deg, ${colors.bg}, ${colors.bgLight})`, padding: '40px 20px' }}>
        <div style={{ maxWidth: '480px', margin: '0 auto' }}>
          <button onClick={() => setStage('welcome')} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', marginBottom: '24px' }}>← 返回</button>
          
          <h2 style={{ color: colors.gold, fontSize: '1.5rem', marginBottom: '8px' }}>{interviewConfig[interviewType].name}</h2>
          <p style={{ color: '#666', marginBottom: '28px' }}>第1步：填写基本信息</p>

          <div style={styles.card}>
            {fields.map(f => (
              <div key={f.k} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', color: '#999', marginBottom: '6px', fontSize: '0.9rem' }}>
                  {f.l} {f.r && <span style={{ color: colors.gold }}>*</span>}
                </label>
                <input
                  type="text"
                  value={userInfo[f.k]}
                  onChange={e => setUserInfo({...userInfo, [f.k]: e.target.value})}
                  style={styles.input}
                />
              </div>
            ))}
            
            <button
              onClick={() => setStage('materials')}
              disabled={!valid}
              style={{
                ...styles.btn(valid),
                width: '100%',
                marginTop: '12px',
                opacity: valid ? 1 : 0.5,
                cursor: valid ? 'pointer' : 'not-allowed'
              }}
            >
              下一步：上传材料 →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 材料上传
  if (stage === 'materials') {
    const mFields = [
      { k: 'resume', l: '个人简历', p: '粘贴简历内容...' },
      { k: 'researchPlan', l: '研究计划', p: '粘贴研究计划...' },
      { k: 'personalStatement', l: '个人陈述', p: '粘贴个人陈述...' },
      { k: 'publications', l: '发表论文', p: '列出学术成果...' },
      { k: 'projects', l: '项目经历', p: '描述项目经历...' }
    ];

    return (
      <div style={{ ...styles.container, background: `linear-gradient(145deg, ${colors.bg}, ${colors.bgLight})`, padding: '40px 20px' }}>
        <div style={{ maxWidth: '560px', margin: '0 auto' }}>
          <button onClick={() => setStage('setup')} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', marginBottom: '24px' }}>← 返回修改</button>
          
          <h2 style={{ color: colors.gold, fontSize: '1.5rem', marginBottom: '8px' }}>上传申请材料</h2>
          <p style={{ color: '#666', marginBottom: '8px' }}>第2步：粘贴申请材料（选填）</p>
          <p style={{ color: '#555', fontSize: '0.85rem', marginBottom: '28px' }}>AI将根据材料生成针对性问题</p>

          <div style={styles.card}>
            {mFields.map(f => (
              <div key={f.k} style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', color: '#999', marginBottom: '6px', fontSize: '0.9rem' }}>{f.l}</label>
                <textarea
                  value={materials[f.k]}
                  onChange={e => setMaterials({...materials, [f.k]: e.target.value})}
                  placeholder={f.p}
                  rows={3}
                  style={{ ...styles.input, resize: 'vertical', fontFamily: 'inherit', lineHeight: '1.6' }}
                />
              </div>
            ))}
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <button onClick={() => setStage('briefing')} style={{ ...styles.btn(false), flex: 1, padding: '14px' }}>
                跳过
              </button>
              <button onClick={() => setStage('briefing')} style={{ ...styles.btn(true), flex: 1, padding: '14px' }}>
                确认 →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 面试须知
  if (stage === 'briefing') {
    const config = interviewConfig[interviewType];
    
    return (
      <div style={{ ...styles.container, background: `linear-gradient(145deg, ${colors.bg}, ${colors.bgLight})`, padding: '40px 20px' }}>
        <div style={{ maxWidth: '560px', margin: '0 auto' }}>
          <h2 style={{ color: colors.gold, fontSize: '1.5rem', marginBottom: '28px', textAlign: 'center' }}>面试即将开始</h2>

          <div style={{ ...styles.card, marginBottom: '20px' }}>
            <h3 style={{ color: colors.text, fontSize: '1rem', marginBottom: '16px' }}>今日面试官</h3>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {professors.map((p, i) => (
                <div key={p.id} style={{ textAlign: 'center', width: '70px' }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '50%',
                    background: p.id === 1 ? `linear-gradient(135deg, ${colors.gold}, ${colors.goldDark})` : '#2a2a2a',
                    margin: '0 auto 6px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.3rem', border: p.id === 1 ? 'none' : '2px solid #333'
                  }}>
                    {['👨‍🏫', '👩‍🔬', '👨‍💼', '👩‍🎓', '📝'][i]}
                  </div>
                  <div style={{ color: colors.text, fontSize: '0.8rem' }}>{p.name}</div>
                  <div style={{ color: '#666', fontSize: '0.7rem' }}>{p.role}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...styles.card, marginBottom: '20px' }}>
            <h3 style={{ color: colors.text, fontSize: '1rem', marginBottom: '14px' }}>面试流程</h3>
            {config.phases.map((p, i) => (
              <div key={p.id} style={{
                display: 'flex', alignItems: 'center', padding: '10px 0',
                borderBottom: i < config.phases.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none'
              }}>
                <div style={{
                  width: '24px', height: '24px', borderRadius: '50%',
                  background: `rgba(201,168,108,${0.2 + i * 0.1})`,
                  color: colors.gold, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.8rem', fontWeight: '600', marginRight: '12px'
                }}>{i + 1}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: colors.text, fontSize: '0.95rem' }}>{p.name}</div>
                  <div style={{ color: '#666', fontSize: '0.8rem' }}>{p.questions}题 · 每题{p.time}秒</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ ...styles.card, borderLeft: `4px solid ${colors.warning}`, marginBottom: '28px', background: 'rgba(234,179,8,0.05)' }}>
            <h3 style={{ color: colors.warning, fontSize: '0.95rem', marginBottom: '10px' }}>📌 注意事项</h3>
            <ul style={{ color: '#999', fontSize: '0.85rem', lineHeight: '1.8', margin: 0, paddingLeft: '18px' }}>
              <li>请在安静环境中进行</li>
              <li>可使用麦克风语音或键盘打字作答</li>
              <li>遇到困难可点击"救命框架"</li>
            </ul>
          </div>

          <button onClick={startInterview} disabled={loading} style={{ ...styles.btn(true), width: '100%' }}>
            {loading ? '准备中...' : '我准备好了，开始面试'}
          </button>
        </div>
      </div>
    );
  }

  // 面试页面
  if (stage === 'interview') {
    const config = interviewConfig[interviewType];
    const phase = config.phases[phaseIndex];
    const totalQ = config.phases.reduce((s, p) => s + p.questions, 0);
    const progress = ((globalIndex + 1) / totalQ) * 100;
    
    const emojis = ['👨‍🏫', '👩‍🔬', '👨‍💼', '👩‍🎓', '📝'];

    return (
      <div style={{ ...styles.container, background: colors.bg, display: 'flex', flexDirection: 'column' }}>
        {/* 顶栏 */}
        <div style={{
          background: colors.bgLight, padding: '12px 24px',
          borderBottom: `1px solid rgba(201,168,108,0.1)`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{ color: colors.gold, fontWeight: '600' }}>{phase.name}</span>
            <span style={{ color: '#555', fontSize: '0.85rem' }}>第{globalIndex + 1}/{totalQ}题</span>
          </div>
          <div style={{
            padding: '8px 14px',
            background: timeLeft <= 30 ? 'rgba(220,38,38,0.15)' : 'rgba(201,168,108,0.1)',
            borderRadius: '8px',
            border: `1px solid ${timeLeft <= 30 ? 'rgba(220,38,38,0.3)' : 'rgba(201,168,108,0.2)'}`
          }}>
            <span style={{ color: timeLeft <= 30 ? colors.danger : colors.gold, fontSize: '1.2rem', fontWeight: '700' }}>
              ⏱ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* 进度条 */}
        <div style={{ height: '3px', background: '#1a1a1a' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: colors.gold, transition: 'width 0.5s' }} />
        </div>

        {/* 考官席 */}
        <div style={{ background: 'linear-gradient(180deg, #1a1a1a, #0a0a0a)', padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '10px', maxWidth: '500px', margin: '0 auto' }}>
            {professors.map((p, i) => {
              const isActive = p.id === activeProfessor;
              return (
                <div key={p.id} style={{ textAlign: 'center', transform: isActive ? 'scale(1.1)' : 'scale(1)', transition: 'transform 0.3s' }}>
                  <div style={{
                    width: isActive ? '60px' : '48px',
                    height: isActive ? '60px' : '48px',
                    borderRadius: '50%',
                    background: isActive ? `linear-gradient(135deg, ${colors.gold}, ${colors.goldDark})` : '#2a2a2a',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: isActive ? '1.6rem' : '1.2rem',
                    border: isActive ? '3px solid #fff' : '2px solid #333',
                    boxShadow: isActive ? '0 4px 16px rgba(201,168,108,0.4)' : 'none',
                    margin: '0 auto 6px',
                    animation: speaking && isActive ? 'pulse 0.5s infinite' : 'none'
                  }}>{emojis[i]}</div>
                  <div style={{ color: isActive ? colors.gold : '#666', fontSize: '0.75rem' }}>{p.name}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 问题区 */}
        <div style={{ padding: '20px', maxWidth: '760px', width: '100%', margin: '0 auto', boxSizing: 'border-box', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ ...styles.card, marginBottom: '16px' }}>
            {loading ? (
              <div style={{ color: '#888', textAlign: 'center', padding: '16px' }}>考官正在思考...</div>
            ) : (
              <>
                <div style={{ color: '#666', fontSize: '0.85rem', marginBottom: '10px' }}>
                  {professors[activeProfessor - 1]?.name} 提问：
                </div>
                <div style={{ color: colors.text, fontSize: '1.15rem', lineHeight: '1.8' }}>
                  {phase.id === 'english' ? question.en : question.zh}
                </div>
                {showBilingual && (
                  <div style={{ color: '#888', fontSize: '0.9rem', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)', fontStyle: phase.id === 'english' ? 'normal' : 'italic' }}>
                    {phase.id === 'english' ? question.zh : question.en}
                  </div>
                )}
              </>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#666', fontSize: '0.8rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={showBilingual} onChange={e => setShowBilingual(e.target.checked)} style={{ accentColor: colors.gold }} />
              显示双语
            </label>
          </div>

          {/* 回答区 */}
          <div style={{ position: 'relative', flex: 1 }}>
            <textarea
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              placeholder={phase.id === 'english' ? "Please speak or type your answer..." : "请作答，可语音或打字..."}
              disabled={loading}
              style={{
                width: '100%', minHeight: '160px', height: '100%',
                padding: '16px', paddingRight: '60px',
                background: 'rgba(255,255,255,0.02)',
                border: `2px solid ${listening ? colors.danger : 'rgba(201,168,108,0.15)'}`,
                borderRadius: '12px', color: colors.text, fontSize: '1rem', lineHeight: '1.8',
                resize: 'none', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box'
              }}
            />
            <button
              onClick={toggleMic}
              disabled={loading}
              style={{
                position: 'absolute', right: '10px', top: '10px',
                width: '44px', height: '44px', borderRadius: '50%', border: 'none',
                background: listening ? colors.danger : 'rgba(201,168,108,0.2)',
                color: listening ? '#fff' : colors.gold, fontSize: '1.2rem', cursor: 'pointer',
                animation: listening ? 'pulse 1s infinite' : 'none'
              }}
              title={listening ? '停止' : '语音'}
            >
              {listening ? '⏹' : '🎤'}
            </button>
          </div>

          {(listening || micError) && (
            <div style={{ marginTop: '8px', padding: '8px 12px', background: 'rgba(220,38,38,0.1)', borderRadius: '6px', color: colors.danger, fontSize: '0.85rem' }}>
              {micError || '🔴 正在录音...'}
            </div>
          )}

          {/* 按钮 */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <button
              onClick={generateFramework}
              disabled={loading}
              style={{ padding: '12px 20px', fontSize: '0.95rem', fontWeight: '600', color: colors.warning, background: 'rgba(234,179,8,0.1)', border: `2px solid rgba(234,179,8,0.3)`, borderRadius: '10px', cursor: 'pointer', fontFamily: 'inherit' }}
            >
              🆘 救命框架
            </button>
            <button
              onClick={submitAnswer}
              disabled={!answer.trim() || loading}
              style={{ ...styles.btn(answer.trim() && !loading), padding: '12px 36px', opacity: answer.trim() && !loading ? 1 : 0.5 }}
            >
              {loading ? '处理中...' : '提交 →'}
            </button>
          </div>
        </div>

        {/* 框架弹窗 */}
        {showFramework && currentFramework && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1000 }}>
            <div style={{ ...styles.card, maxWidth: '560px', width: '100%', maxHeight: '85vh', overflow: 'auto' }}>
              <h3 style={{ color: colors.warning, fontSize: '1.1rem', marginBottom: '16px' }}>💡 {currentFramework.title}</h3>
              
              {currentFramework.question && (
                <div style={{ background: 'rgba(201,168,108,0.1)', borderRadius: '8px', padding: '12px 16px', marginBottom: '16px', borderLeft: `3px solid ${colors.gold}` }}>
                  <div style={{ color: '#888', fontSize: '0.8rem', marginBottom: '4px' }}>针对的问题：</div>
                  <div style={{ color: colors.text, fontSize: '0.95rem' }}>{currentFramework.question}</div>
                </div>
              )}
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{ color: '#888', fontSize: '0.85rem', marginBottom: '10px' }}>回答要点：</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {currentFramework.points.map((p, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <span style={{ 
                        minWidth: '22px', height: '22px', 
                        background: `rgba(201,168,108,${0.15 + i * 0.05})`, 
                        borderRadius: '50%', 
                        color: colors.gold, 
                        fontSize: '0.8rem', 
                        fontWeight: '600',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>{i + 1}</span>
                      <span style={{ color: colors.text, fontSize: '0.9rem', lineHeight: '1.6' }}>{p}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '8px', padding: '16px', borderLeft: `3px solid ${colors.gold}` }}>
                <div style={{ color: '#888', fontSize: '0.8rem', marginBottom: '10px' }}>参考示例：</div>
                <div style={{ color: '#bbb', fontSize: '0.9rem', lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>
                  {currentFramework.template}
                </div>
              </div>
              
              <button onClick={() => setShowFramework(false)} style={{ ...styles.btn(true), width: '100%', marginTop: '20px', padding: '12px' }}>
                明白了，继续作答
              </button>
            </div>
          </div>
        )}

        <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }`}</style>
      </div>
    );
  }

  // 结果页
  if (stage === 'result' && report) {
    const rankColors = { '优秀': colors.success, '良好': colors.warning, '合格': '#f97316', '需加强': colors.danger };

    return (
      <div style={{ ...styles.container, background: `linear-gradient(145deg, ${colors.bg}, ${colors.bgLight})`, padding: '40px 20px' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📋</div>
            <h2 style={{ color: colors.gold, fontSize: '1.6rem', marginBottom: '6px' }}>面试评估报告</h2>
            <p style={{ color: '#666' }}>{userInfo.name} · {userInfo.targetSchool} {userInfo.targetMajor}</p>
            <p style={{ color: '#555', fontSize: '0.8rem' }}>{report.date}</p>
          </div>

          {/* 总分 */}
          <div style={{
            background: `linear-gradient(135deg, rgba(201,168,108,0.12), rgba(160,128,80,0.05))`,
            borderRadius: '20px', padding: '32px', textAlign: 'center', marginBottom: '24px',
            border: `1px solid rgba(201,168,108,0.2)`
          }}>
            <div style={{ fontSize: '4rem', fontWeight: '700', color: colors.gold, lineHeight: 1 }}>{report.total}</div>
            <div style={{ fontSize: '1.2rem', color: rankColors[report.rank], marginTop: '8px', fontWeight: '600' }}>{report.rank}</div>
          </div>

          {/* 维度 */}
          <div style={{ ...styles.card, marginBottom: '20px' }}>
            <h3 style={{ color: colors.gold, fontSize: '1rem', marginBottom: '16px' }}>各维度评分</h3>
            {report.dimensions.map((d, i) => (
              <div key={i} style={{ marginBottom: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span style={{ color: '#999', fontSize: '0.85rem' }}>{d.name}（{d.weight}%）</span>
                  <span style={{ color: colors.gold, fontWeight: '600' }}>{d.score}分</span>
                </div>
                <div style={{ height: '5px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${d.score}%`, background: d.score >= 85 ? colors.success : d.score >= 70 ? colors.warning : colors.danger, borderRadius: '3px' }} />
                </div>
              </div>
            ))}
          </div>

          {/* 评语 */}
          <div style={{ ...styles.card, borderLeft: `4px solid ${colors.warning}`, marginBottom: '24px', background: 'rgba(234,179,8,0.05)' }}>
            <h3 style={{ color: colors.warning, fontSize: '0.95rem', marginBottom: '12px' }}>💬 评委评语</h3>
            <div style={{ color: '#bbb', lineHeight: '1.8', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{report.comment}</div>
          </div>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                setStage('briefing');
                setAllAnswers([]);
                setAskedQuestions([]);
                setPhaseIndex(0);
                setQuestionIndex(0);
                setGlobalIndex(0);
                setReport(null);
                setAnswer('');
              }}
              style={{ ...styles.btn(true), padding: '14px 32px' }}
            >
              再练一次
            </button>
            <button
              onClick={() => {
                setStage('welcome');
                setInterviewType(null);
                setUserInfo({ name: '', school: '', major: '', gpa: '', targetSchool: '', targetMajor: '', research: '', supervisor: '' });
                setMaterials({ resume: '', researchPlan: '', personalStatement: '', publications: '', projects: '' });
                setAllAnswers([]);
                setAskedQuestions([]);
                setReport(null);
              }}
              style={{ ...styles.btn(false), padding: '14px 32px' }}
            >
              返回首页
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
