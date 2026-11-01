import type { GrammarPoint, GrammarQuestion, ListeningItem, SpeakingItem, Unit, VocabEntry } from "../types";

const v = (word: string, reading: string, pos: string, meaning: string, example: string, exampleCn: string): VocabEntry => ({
  word,
  reading,
  pos,
  meaning,
  example,
  exampleCn,
});

const q = (stem: string, options: string[], answer: number, explanation: string): GrammarQuestion => ({
  stem,
  options,
  answer,
  explanation,
});

const g = (title: string, explain: string, questions: GrammarQuestion[]): GrammarPoint => ({ title, explain, questions });

const l = (transcript: string, translation: string, questions: ListeningItem["questions"]): ListeningItem => ({
  transcript,
  translation,
  questions,
});

const s = (text: string, translation: string, tip?: string): SpeakingItem => ({ text, translation, tip });

export const englishUnits: Unit[] = [
  {
    id: "en-a1-1",
    lang: "en",
    level: "A1",
    title: "初次见面",
    subtitle: "打招呼、介绍自己与询问来处",
    theme: "生活",
    vocab: [
      v("hello", "/həˈloʊ/", "int.", "你好", "Hello, I'm Kenji.", "你好，我是健二。"),
      v("name", "/neɪm/", "n.", "名字", "My name is Mira.", "我的名字是米拉。"),
      v("meet", "/miːt/", "v.", "认识；见面", "Nice to meet you.", "很高兴认识你。"),
      v("hometown", "/ˈhoʊmtaʊn/", "n.", "家乡", "My hometown is Busan.", "我的家乡是釜山。"),
      v("live", "/lɪv/", "v.", "居住", "I live near the river.", "我住在河边。"),
      v("friend", "/frend/", "n.", "朋友", "She is my best friend.", "她是我最好的朋友。"),
    ],
    grammar: [
      g("be 动词的现在时", "am / is / are 是英语里最基础的系动词。I 用 am，he / she / it 与单数名词用 is，you / we / they 与复数名词用 are。", [
        q("___ you from Japan?", ["Are", "Is", "Do", "Does"], 0, "主语 you 搭配 are，构成一般疑问句 Are you from Japan?"),
        q("She ___ a language teacher.", ["is", "are", "am", "be"], 0, "第三人称单数 she 搭配 is。"),
      ]),
      g("一般疑问句与简短回答", "把 be 动词提到句首即可构成疑问句；回答时用 Yes / No + 对应主语与 be 动词。", [
        q("— Are you a student? — Yes, ___.", ["I am", "I do", "I'm not", "you are"], 0, "问句用 Are you，肯定回答用 Yes, I am。"),
        q("— Is this your first visit? — No, it ___.", ["isn't", "aren't", "doesn't", "not"], 0, "this 用 is，否定简答为 No, it isn't。"),
      ]),
    ],
    listening: [
      l(
        "Hi, I'm Emma. I'm from Toronto, and I live in Seoul now. I study Korean and teach English.",
        "嗨，我是艾玛。我来自多伦多，现在住在首尔。我学韩语，也教英语。",
        [
          { q: "Where is Emma from?", options: ["Toronto", "Seoul", "London", "Busan"], answer: 0 },
          { q: "What does Emma teach?", options: ["English", "Korean", "Math", "Music"], answer: 0 },
        ],
      ),
      l(
        "Good morning. My name is Daniel. I'm a new student here. My hometown is Sydney, but I live in Tokyo.",
        "早上好，我叫丹尼尔，是这里的新学生。我的家乡是悉尼，但我住在东京。",
        [
          { q: "Who is Daniel?", options: ["A new student", "A teacher", "A doctor", "A traveler"], answer: 0 },
          { q: "Where does Daniel live?", options: ["Tokyo", "Sydney", "Toronto", "Osaka"], answer: 0 },
        ],
      ),
    ],
    speaking: [
      s("Hi, I'm Lina. Nice to meet you.", "嗨，我是莉娜。很高兴认识你。", "meet 稍重读，句尾语调自然上扬。"),
      s("Where are you from?", "你来自哪里？"),
      s("I live in Shanghai with my family.", "我和家人住在上海。"),
    ],
  },
  {
    id: "en-a1-2",
    lang: "en",
    level: "A1",
    title: "每日节奏",
    subtitle: "描述日常作息与频率",
    theme: "生活",
    vocab: [
      v("morning", "/ˈmɔːrnɪŋ/", "n.", "早晨", "I read the news every morning.", "我每天早晨看新闻。"),
      v("breakfast", "/ˈbrekfəst/", "n.", "早餐", "We make breakfast together.", "我们一起做早餐。"),
      v("commute", "/kəˈmjuːt/", "n./v.", "通勤", "My commute takes forty minutes.", "我的通勤要四十分钟。"),
      v("schedule", "/ˈskedʒuːl/", "n.", "日程表", "My schedule is busy on Mondays.", "我周一的日程很满。"),
      v("evening", "/ˈiːvnɪŋ/", "n.", "傍晚", "I walk after dinner in the evening.", "傍晚我会在晚饭后散步。"),
      v("hobby", "/ˈhɑːbi/", "n.", "爱好", "Photography is my new hobby.", "摄影是我的新爱好。"),
    ],
    grammar: [
      g("一般现在时：第三人称单数", "描述习惯和日常事实时用一般现在时；主语为 he / she / it 时，动词要加 -s 或 -es。", [
        q("She ___ to work by subway.", ["goes", "go", "going", "went"], 0, "主语 she 为第三人称单数，go 变为 goes。"),
        q("My brother ___ coffee every morning.", ["drinks", "drink", "drinking", "drank"], 0, "my brother 是第三人称单数，用 drinks。"),
      ]),
      g("频度副词的位置", "always / usually / often / sometimes / never 通常放在实义动词之前、be 动词之后。", [
        q("I ___ get up before seven.", ["usually", "usual", "am usually", "usualy"], 0, "频度副词修饰实义动词 get up，放在动词之前。"),
        q("He is ___ late for class.", ["never", "not never", "never not", "no"], 0, "频度副词放在 be 动词 is 之后。"),
      ]),
    ],
    listening: [
      l(
        "I usually get up at six thirty. I make a quick breakfast, then take the bus to the office. My commute takes about half an hour.",
        "我通常六点半起床。我快速做份早餐，然后坐公交去办公室。通勤大约要半小时。",
        [
          { q: "When does the speaker get up?", options: ["At 6:30", "At 7:30", "At 8:00", "At 5:30"], answer: 0 },
          { q: "How long is the commute?", options: ["About 30 minutes", "About 10 minutes", "About an hour", "About 45 minutes"], answer: 0 },
        ],
      ),
      l(
        "In the evening, I cook dinner and practice Japanese for twenty minutes. On weekends, I often go hiking with friends.",
        "晚上我会做晚饭，练二十分钟日语。周末我经常和朋友去徒步。",
        [
          { q: "What does the speaker do in the evening?", options: ["Cook and study", "Go hiking", "Watch a movie", "Meet friends"], answer: 0 },
          { q: "What does the speaker often do on weekends?", options: ["Go hiking", "Work late", "Study Japanese", "Cook dinner"], answer: 0 },
        ],
      ),
    ],
    speaking: [
      s("I usually get up at seven and make breakfast.", "我通常七点起床，然后做早餐。"),
      s("How do you spend your evening?", "你晚上一般怎么过？", "spend 的 d 与 your 连读，语速放慢更清晰。"),
      s("On weekends, I often go hiking with friends.", "周末我经常和朋友去徒步。"),
    ],
  },
  {
    id: "en-a2-1",
    lang: "en",
    level: "A2",
    title: "出行与问路",
    subtitle: "问路、指路与乘坐公共交通",
    theme: "旅行",
    vocab: [
      v("station", "/ˈsteɪʃn/", "n.", "车站", "The station is two blocks away.", "车站在两个街区外。"),
      v("direction", "/dəˈrekʃn/", "n.", "方向", "Could you give me directions?", "你能给我指路吗？"),
      v("corner", "/ˈkɔːrnər/", "n.", "拐角", "Turn right at the next corner.", "在下一个拐角右转。"),
      v("transfer", "/ˈtrænsfər/", "v./n.", "换乘", "You need to transfer at Central.", "你需要在中央站换乘。"),
      v("nearby", "/ˈnɪrbaɪ/", "adj./adv.", "附近的", "Is there a pharmacy nearby?", "附近有药店吗？"),
      v("ticket", "/ˈtɪkɪt/", "n.", "车票", "I bought a one-way ticket.", "我买了一张单程票。"),
    ],
    grammar: [
      g("can / could 提出请求", "can 更直接，could 更礼貌；结构为 could + 主语 + 动词原形。", [
        q("___ you tell me how to get to the museum?", ["Could", "Are", "Do", "Have"], 0, "向陌生人问路用 Could you... 更礼貌。"),
        q("You can ___ the number 5 bus at the corner.", ["take", "takes", "taking", "took"], 0, "情态动词 can 后接动词原形 take。"),
      ]),
      g("方位介词", "across from 表示“在……对面”，between 表示“在两者之间”，next to 表示“紧邻”。", [
        q("The bank is ___ from the station.", ["across", "between", "behind", "among"], 0, "across from 表示在……对面。"),
        q("The café is ___ the bookstore and the bank.", ["between", "across", "next", "over"], 0, "between A and B 表示在两者之间。"),
      ]),
    ],
    listening: [
      l(
        "Excuse me, how do I get to the art museum? Go straight for two blocks, then turn left at the traffic light. It's across from the park.",
        "打扰一下，请问艺术博物馆怎么走？直走两个街区，然后在红绿灯处左转，就在公园对面。",
        [
          { q: "Where should the listener turn left?", options: ["At the traffic light", "At the bank", "At the museum", "At the park"], answer: 0 },
          { q: "What is the museum across from?", options: ["The park", "The station", "The bank", "The school"], answer: 0 },
        ],
      ),
      l(
        "Take the green line to Central Station. Transfer to the blue line and get off at Riverside. The exit is right next to the ferry terminal.",
        "坐绿线到中央站，换乘蓝线在河畔站下车。出口就在渡轮码头旁边。",
        [
          { q: "Where does the listener transfer?", options: ["Central Station", "Riverside", "The ferry terminal", "Green Park"], answer: 0 },
          { q: "What is next to the exit?", options: ["The ferry terminal", "A museum", "A bookstore", "The park"], answer: 0 },
        ],
      ),
    ],
    speaking: [
      s("Excuse me, how can I get to the museum?", "打扰一下，请问博物馆怎么走？", "Excuse me 用降调，how can I 连读成 how-can-I。"),
      s("Go straight and turn left at the corner.", "直走，然后在拐角处左转。"),
      s("Is it within walking distance?", "走路能到吗？"),
    ],
  },
  {
    id: "en-a2-2",
    lang: "en",
    level: "A2",
    title: "咖啡与点餐",
    subtitle: "点单、推荐与处理特殊需求",
    theme: "生活",
    vocab: [
      v("order", "/ˈɔːrdər/", "v./n.", "点单；订单", "Are you ready to order?", "你准备好点单了吗？"),
      v("recommend", "/ˌrekəˈmend/", "v.", "推荐", "What do you recommend?", "你有什么推荐？"),
      v("receipt", "/rɪˈsiːt/", "n.", "收据", "Could I have the receipt?", "可以给我收据吗？"),
      v("refill", "/ˌriːˈfɪl/", "n./v.", "续杯", "Can I get a refill, please?", "可以续杯吗？"),
      v("spicy", "/ˈspaɪsi/", "adj.", "辣的", "The curry is quite spicy.", "这道咖喱挺辣的。"),
      v("allergy", "/ˈælərdʒi/", "n.", "过敏", "I have a nut allergy.", "我对坚果过敏。"),
    ],
    grammar: [
      g("some 与 any", "some 多用于肯定句，any 多用于否定句和疑问句；不可数名词与复数名词都可以搭配。", [
        q("Do you have ___ oat milk?", ["any", "some", "many", "a"], 0, "疑问句中通常用 any。"),
        q("I'd like ___ sparkling water, please.", ["some", "any", "a", "many"], 0, "肯定句中用 some，sparkling water 不可数。"),
      ]),
      g("would like 表达意愿", "would like 比 want 更礼貌，后可接名词或 to do。", [
        q("I ___ like a flat white, please.", ["would", "will", "am", "do"], 0, "点单用 I would like...，缩写成 I'd like..."),
        q("She would like ___ a table by the window.", ["to have", "have", "having", "has"], 0, "would like 后接 to do 结构。"),
      ]),
    ],
    listening: [
      l(
        "Good afternoon. I'd like a large latte and a blueberry muffin. No sugar, please. Would you like it hot or iced? Iced, please.",
        "下午好，我要一大杯拿铁和一个蓝莓松饼，不要糖。要热的还是冰的？冰的，谢谢。",
        [
          { q: "What DOESN'T the customer want?", options: ["Sugar", "Milk", "Ice", "A muffin"], answer: 0 },
          { q: "How does the customer want the latte?", options: ["Iced", "Hot", "Extra hot", "Without milk"], answer: 0 },
        ],
      ),
      l(
        "Welcome! Have you decided? I'm not sure. What would you recommend? Our salmon bowl is light and popular. Does it contain nuts? No, it doesn't.",
        "欢迎光临！想好点什么了吗？还没。有什么推荐？我们的三文鱼碗清淡又受欢迎。含坚果吗？不含。",
        [
          { q: "What does the server recommend?", options: ["Salmon bowl", "Beef curry", "Blueberry muffin", "Latte"], answer: 0 },
          { q: "What does the dish NOT contain?", options: ["Nuts", "Fish", "Rice", "Vegetables"], answer: 0 },
        ],
      ),
    ],
    speaking: [
      s("I'd like a flat white, please.", "我要一杯澳白，谢谢。", "I'd 读作 /aɪd/，不要拆成 I would。"),
      s("Could you recommend something light?", "可以推荐点清淡的吗？"),
      s("Could I have the receipt, please?", "可以给我收据吗？"),
    ],
  },
  {
    id: "en-b1-1",
    lang: "en",
    level: "B1",
    title: "职场沟通",
    subtitle: "会议协作、进度同步与礼貌请求",
    theme: "职场",
    vocab: [
      v("deadline", "/ˈdedlaɪn/", "n.", "截止日期", "The deadline is next Friday.", "截止日期是下周五。"),
      v("feedback", "/ˈfiːdbæk/", "n.", "反馈", "Thanks for your detailed feedback.", "感谢你详细的反馈。"),
      v("attach", "/əˈtætʃ/", "v.", "附上；附加", "I'll attach the file to this email.", "我会把文件附在这封邮件里。"),
      v("follow up", "/ˈfoʊloʊ ʌp/", "phr.", "跟进", "Let's follow up after the demo.", "演示结束后我们再跟进。"),
      v("agenda", "/əˈdʒendə/", "n.", "议程", "Please review the agenda before the call.", "请在会议前看一下议程。"),
      v("delegate", "/ˈdelɪɡeɪt/", "v.", "委派", "We should delegate this task.", "我们应该把这项任务委派出去。"),
    ],
    grammar: [
      g("现在完成时", "have / has + 过去分词表示与现在相关的完成动作；常与 already、just、yet 连用。", [
        q("I ___ just sent you the updated agenda.", ["have", "has", "am", "did"], 0, "主语 I 用 have + 过去分词 sent。"),
        q("She hasn't reviewed the contract ___.", ["yet", "already", "just", "since"], 0, "否定句和疑问句中用 yet 表示“还没”。"),
      ]),
      g("被动语态", "be + 过去分词，强调动作的承受者；现在时用 am / is / are done，过去时用 was / were done。", [
        q("The report ___ by the finance team every Monday.", ["is reviewed", "reviews", "reviewing", "has review"], 0, "报告被审阅，用现在时被动 is reviewed。"),
        q("The new process ___ last month.", ["was approved", "approved", "has approve", "is approving"], 0, "last month 是过去时间，用过去时被动 was approved。"),
      ]),
    ],
    listening: [
      l(
        "Quick update on the launch. The design is finalized, but we still need legal approval. I've asked the legal team to prioritize it. Can we get feedback by Thursday?",
        "关于上线做个简短同步：设计已定稿，但还需要法务批准。我已经请法务团队优先处理。周四前能拿到反馈吗？",
        [
          { q: "What is still missing?", options: ["Legal approval", "Design work", "A launch date", "Feedback forms"], answer: 0 },
          { q: "When does the speaker need feedback?", options: ["By Thursday", "By Friday", "Next month", "Today"], answer: 0 },
        ],
      ),
      l(
        "I'm afraid I can't join the client call tomorrow. No problem. Could you send me your notes afterwards? Of course. I'll attach the slides as well.",
        "抱歉我明天没法参加客户会议。没问题。会后能把笔记发我吗？当然，我也会附上幻灯片。",
        [
          { q: "Why can't the speaker join the call?", options: ["The audio cuts off before a reason", "They are on holiday", "They are late", "They quit"], answer: 0 },
          { q: "What will the speaker attach?", options: ["The slides", "The contract", "The agenda", "The receipts"], answer: 0 },
        ],
      ),
    ],
    speaking: [
      s("I've just shared the updated agenda in the chat.", "我刚在群里发了更新后的议程。"),
      s("Could you review the draft by Friday?", "你能在周五前审阅一下草稿吗？"),
      s("Let's follow up on this after the client call.", "客户电话之后我们再跟进这件事。"),
    ],
  },
  {
    id: "en-b1-2",
    lang: "en",
    level: "B1",
    title: "表达观点",
    subtitle: "讨论、让步与寻找折中方案",
    theme: "职场",
    vocab: [
      v("perspective", "/pərˈspektɪv/", "n.", "视角", "Try to see it from her perspective.", "试着从她的视角看这件事。"),
      v("evidence", "/ˈevɪdəns/", "n.", "证据", "The evidence is still limited.", "证据仍然有限。"),
      v("compromise", "/ˈkɑːmprəmaɪz/", "n./v.", "折中", "We reached a fair compromise.", "我们达成了公平的折中方案。"),
      v("concern", "/kənˈsɜːrn/", "n./v.", "担忧；关切", "I understand your concern.", "我理解你的担忧。"),
      v("convince", "/kənˈvɪns/", "v.", "说服", "The data convinced the board.", "数据说服了董事会。"),
      v("trade-off", "/ˈtreɪd ɔːf/", "n.", "权衡取舍", "Every plan involves a trade-off.", "每个方案都涉及取舍。"),
    ],
    grammar: [
      g("条件句", "第一条件句用 if + 一般现在时，主句用 will；第二条件句用 if + 过去时，主句用 would。", [
        q("If we ___ the trial, we will learn more.", ["extend", "will extend", "extended", "extending"], 0, "第一条件句 if 从句用一般现在时 extend。"),
        q("If I were you, I ___ ask for more data.", ["would", "will", "am", "do"], 0, "第二条件句主句用 would + 动词原形。"),
      ]),
      g("让步连接词", "although / even though 后接完整句子；despite / in spite of 后接名词或动名词。", [
        q("___ the cost, the plan still looks promising.", ["Despite", "Although", "Even though", "However"], 0, "后接名词 the cost，用 Despite。"),
        q("___ the deadline is tight, the team is confident.", ["Although", "Despite", "Because of", "During"], 0, "后接完整句子，用 Although。"),
      ]),
    ],
    listening: [
      l(
        "I think remote work improves focus, but it weakens informal learning. That's a fair point. Maybe we should try two days at home and three days in the office.",
        "我认为远程办公能提升专注度，但会削弱非正式学习。说得有道理。也许我们可以试试两天在家、三天到办公室。",
        [
          { q: "What is the speaker's concern about remote work?", options: ["Weaker informal learning", "Higher costs", "Longer meetings", "Fewer clients"], answer: 0 },
          { q: "What does the speaker suggest?", options: ["A hybrid schedule", "All remote work", "A longer trial", "Hiring more staff"], answer: 0 },
        ],
      ),
      l(
        "The evidence for the new feature is thin. I agree, but the early numbers are encouraging. Let's run a two-week test before we decide.",
        "这项新功能的证据还比较薄弱。我同意，但早期数据挺鼓舞人。我们先做两周测试再决定吧。",
        [
          { q: "What does the first speaker think about the evidence?", options: ["It is thin", "It is strong", "It is fake", "It is complete"], answer: 0 },
          { q: "What do they agree to do?", options: ["Run a two-week test", "Launch immediately", "Cancel the feature", "Ask the client"], answer: 0 },
        ],
      ),
    ],
    speaking: [
      s("From my perspective, flexibility matters more than speed.", "在我看来，灵活性比速度更重要。", "从 my 到 perspective 注意浊辅音，句尾降调。"),
      s("I see your point, but the evidence is still thin.", "我理解你的观点，但证据仍然不足。"),
      s("Let's find a compromise that works for both teams.", "我们找一个对两个团队都可行的折中方案吧。"),
    ],
  },
];
