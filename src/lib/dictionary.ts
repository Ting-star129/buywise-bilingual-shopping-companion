// src/lib/dictionary.ts

import type { ScenarioId } from "./scenarios";

type ScenarioCopy = {
  no: string;
  title: string;
  en: string;
  desc: string;
  example: string;
  welcome: string;
  replyIntro: string;
};

const zh = {
  nav: { home: "首页", about: "产品介绍", start: "开始体验", menu: "菜单" },
  hero: {
    eyebrow: "AI Personal Shopping Agent",
    title1: "看到喜欢的，",
    title2: "剩下的交给购有谱。",
    subtitle:
      "丢进来一个链接、一张截图，或者直接描述——购有谱帮你比价、验搭配、做决策。",
    placeholder:
      "把你看到的帖子链接丢进来，或者直接说：「我在小红书看到一件米色羊毛大衣，帮我找同款比价，预算 600 以内。」",
    button: "开始体验",
    suggestions: [
      "小红书看到一件大衣，帮我找同款比价",
      "下周去云南旅游，帮我用现有衣服搭行李",
      "这条裤子抖音和淘宝哪个更划算",
      "我买了这件外套，帮我搭上衣",
    ],
    platforms: "覆盖平台",
  },
  scenes: {
    title: "不止推荐商品，更懂你的购物场景。",
    subtitle:
      "无论你是想买一件商品，还是规划一次完整购物，购有谱都能帮你。",
    try: "试一试",
  },
  workflow: {
    title: "从一个想法，到一份完整的购物方案。",
    steps: [
      { en: "Understand", label: "理解需求", desc: "听懂你的目标、预算与偏好。" },
      { en: "Plan", label: "拆解任务", desc: "把一个目标拆成清晰的购买清单。" },
      { en: "Discover", label: "发现商品", desc: "跨四大平台寻找候选好物。" },
      { en: "Compare", label: "比较决策", desc: "对比品质、口碑和真实到手价。" },
      { en: "Decide", label: "生成方案", desc: "给出一份可直接执行的购物方案。" },
    ],
  },
  cta: {
    title: "让每一次购物，都更有谱。",
    subtitle: "把你看到喜欢的丢给购有谱，剩下的它来搞定。",
    button: "立即开始体验",
  },
  footer: {
    tagline: "Your Personal AI Shopping Agent.",
    demo: "产品 Demo · 商品数据为模拟数据",
  },
  about: {
    eyebrow: "A smarter way to shop.",
    title: "让购物，从搜索商品变成解决需求。",
    intro:
      "购有谱是一款 AI Personal Shopping Agent。它能够理解用户的购物需求，拆解购物任务，比较商品和优惠价格，并根据用户反馈持续优化推荐结果。",
    painTitle: "今天的购物，为什么这么累？",
    pains: [
      { title: "信息分散", desc: "商品分布在多个平台，搜索成本高。" },
      { title: "选择困难", desc: "商品太多，不知道哪个更适合自己。" },
      { title: "优惠复杂", desc: "不同平台优惠规则难以比较。" },
      { title: "缺少个性化", desc: "普通推荐无法真正理解个人需求。" },
    ],
    capTitle: "四大核心能力",
    caps: [
      "从目标出发，自动规划商品组合与预算。",
      "分析优缺点、适配度并给出替代选择。",
      "跨平台比价，算清优惠后的真实到手价。",
      "结合个人风格与衣柜，推荐整套穿搭。",
    ],
    agentTitle: "一个会主动做事的 Agent，而不是聊天机器人。",
    agentSub:
      "购有谱会主动澄清需求、规划任务并逐步执行，每一步都清晰可见。",
    agentSteps: [
      "理解需求",
      "主动澄清",
      "拆解任务",
      "搜索商品",
      "评估商品",
      "比较价格",
      "生成推荐",
      "持续优化",
    ],
    valueTitle: "购有谱带来的改变",
    values: [
      { title: "更少搜索", desc: "一句话代替几十次搜索。" },
      { title: "更快决策", desc: "关键信息一屏看清。" },
      { title: "更合适的商品", desc: "推荐基于你的真实需求。" },
      { title: "更透明的价格", desc: "到手价与优惠一目了然。" },
    ],
    cta: "开始你的智能购物之旅",
  },
  exp: {
    newTask: "新建购物任务",
    scenes: "购物场景",
    recent: "最近购物记录",
    recents: ["云南旅游行李搭配", "羊毛大衣比价", "通勤穿搭方案"],
    prefs: "我的偏好",
    wardrobe: "我的衣柜",
    settings: "设置",
    user: "体验用户",
    welcomeTitle: "把你看到喜欢的丢给我。",
    welcomeSub:
      "链接、截图、或者直接描述都行——我来帮你比价、验搭配、做决策。你负责发现喜欢的，剩下的交给购有谱。",
    placeholder:
      "丢进来一个链接或截图，或者直接说：「我在抖音看到一件大衣，帮我比价」「下周去云南，帮我搭行李」……",
    send: "发送",
    clear: "清空对话",
    hint: "Enter 发送，Shift + Enter 换行",
    untitled: "新的购物任务",
    taskLabel: "当前任务",
    progressTitle: "Agent 任务进度",
    progress: [
      "理解购物需求",
      "拆解购物任务",
      "搜索候选商品",
      "评估商品质量",
      "比较平台价格",
      "生成购物方案",
    ],
    status: { pending: "待执行", running: "进行中", done: "已完成" },
    thinking: "正在思考…",
    replyOutro:
      "你可以把喜欢的商品加入右侧购物清单，或者告诉我需要调整的地方。",
    panelTitle: "你的购物空间",
    budget: "预算概览",
    budgetOf: "预算",
    used: "已用",
    list: "商品清单",
    selected: "已选商品",
    total: "预计总价",
    empty: "还没有商品",
    emptySub:
      "把你看到喜欢的丢给购有谱，喜欢的商品可以一键加入这里。",
    recommended: "推荐商品",
    collapse: "收起购物面板",
    expand: "展开购物面板",
    chatTab: "对话",
    panelTab: "购物面板",
    toastAdded: "已加入购物清单",
    toastSoon: "该功能将在后续版本开放",
    actionsLabel: "快速调整",
    actions: { cheaper: "换成更便宜的", refresh: "换一批看看", shoes: "再加一双鞋" },
    actionReply: {
      cheaper: "已换成同品类里更省钱的选择：",
      refresh: "换了一批同品类的备选：",
      shoes: "已为这套搭配加上一双鞋：",
    },
  },
  product: {
    add: "加入清单",
    added: "已加入",
    remove: "移除",
    final: "到手价",
    match: "匹配度",
    ad: "广告",
    reason: "推荐理由",
    swap: "换一件",
    prices: "比价",
    best: "最低",
  },
  scenario: {
    plan: {
      no: "01",
      title: "场景购物",
      en: "Shopping Plan",
      desc: "从一个购物目标出发，自动拆解需求，规划商品组合与整体预算。",
      example: "下周去云南旅游，帮我用现有衣服搭配行李，缺什么再补。",
      welcome:
        "告诉我你的目标场景和预算，我会拆解成一份完整的购物清单。旅游、换季、特定活动都可以。",
      replyIntro:
        "我已经把你的目标拆成 3 个品类，并在预算内挑出了优先推荐：",
    },
    select: {
      no: "02",
      title: "个人选品",
      en: "Product Selection",
      desc: "看到喜欢的商品不确定值不值得买？丢给我，AI 帮你分析优缺点、适配度和替代选择。",
      example: "这件小红书种草的大衣值得买吗？帮我分析一下。",
      welcome:
        "把你看中的商品链接或截图发给我，我来分析值不值得买，并给出更合适的替代选择。",
      replyIntro:
        "这件大衣面料和版型口碑不错，以下是我的分析和两个替代选择：",
    },
    price: {
      no: "03",
      title: "价格决策",
      en: "Price Comparison",
      desc: "跨平台比较同款商品价格，算清优惠券和满减后的真实到手价，告诉你在哪买最划算。",
      example: "这款羽绒服抖音和淘宝哪个更划算？帮我算清楚。",
      welcome:
        "告诉我你想买的商品，我会比较四大平台的价格和优惠，算出真实到手价，直接告诉你在哪买。",
      replyIntro:
        "我比较了四个平台的价格与优惠，下面按到手价从低到高排列：",
    },
    outfit: {
      no: "04",
      title: "服装搭配",
      en: "Outfit Matching",
      desc: "告诉我你有什么、要去哪，AI 从你的衣柜里搭出来，缺的单品也帮你找到。",
      example:
        "我明天要去面试，衣柜里有米色大衣、黑色直筒裤、白衬衫，帮我搭一套。",
      welcome:
        "告诉我你有什么衣服、要去哪里或者什么场合——我从你现有的里面搭，搭不出来的缺口我来告诉你补什么。",
      replyIntro: "结合你衣柜里的单品，我推荐这套搭配，理由如下：",
    },
  } satisfies Record<ScenarioId, ScenarioCopy>,
  platforms: { douyin: "抖音", xhs: "小红书", taobao: "淘宝", jd: "京东" },
};

export type Dict = typeof zh;

const en: Dict = {
  nav: { home: "Home", about: "About", start: "Try it now", menu: "Menu" },
  hero: {
    eyebrow: "AI Personal Shopping Agent",
    title1: "You find what you love.",
    title2: "BuyWise handles the rest.",
    subtitle:
      "Drop in a link, a screenshot, or just describe it — BuyWise compares prices, checks the fit, and helps you decide.",
    placeholder:
      'Drop a link or screenshot, or just say: "I saw a beige wool coat on Xiaohongshu, find me the best price under ¥600."',
    button: "Start now",
    suggestions: [
      "Saw a coat on Xiaohongshu — find me the best price",
      "Trip to Yunnan next week — pack outfits from my wardrobe",
      "Same pants on Douyin vs Taobao — which is cheaper?",
      "I bought this jacket — help me style it",
    ],
    platforms: "Platforms",
  },
  scenes: {
    title: "More than recommendations. It understands how you shop.",
    subtitle:
      "Whether it's a single item or a full shopping plan, BuyWise has you covered.",
    try: "Try it",
  },
  workflow: {
    title: "From one idea to a complete shopping plan.",
    steps: [
      { en: "Understand", label: "Understand", desc: "Grasps your goal, budget and taste." },
      { en: "Plan", label: "Plan", desc: "Breaks a goal into a clear shopping list." },
      { en: "Discover", label: "Discover", desc: "Finds candidates across four platforms." },
      { en: "Compare", label: "Compare", desc: "Weighs quality, reviews and final price." },
      { en: "Decide", label: "Decide", desc: "Delivers a plan you can act on." },
    ],
  },
  cta: {
    title: "Make every purchase a sure thing.",
    subtitle: "Drop what you love into BuyWise. It handles the rest.",
    button: "Start now",
  },
  footer: {
    tagline: "Your Personal AI Shopping Agent.",
    demo: "Product demo · product data is simulated",
  },
  about: {
    eyebrow: "A smarter way to shop.",
    title: "Shopping that solves needs, not just searches.",
    intro:
      "BuyWise is an AI Personal Shopping Agent. It understands your shopping needs, breaks them into tasks, compares products and deals, and keeps improving its picks based on your feedback.",
    painTitle: "Why does shopping feel so exhausting?",
    pains: [
      { title: "Scattered info", desc: "Products live across many platforms, searching is costly." },
      { title: "Choice overload", desc: "Too many options, hard to know what fits you." },
      { title: "Complex deals", desc: "Discount rules differ and are hard to compare." },
      { title: "No personalization", desc: "Generic recommendations miss what you really need." },
    ],
    capTitle: "Four core capabilities",
    caps: [
      "Starts from a goal and plans items and budget.",
      "Weighs pros, cons and fit, with alternatives.",
      "Compares platforms and calculates the real final price.",
      "Builds full outfits from your style and wardrobe.",
    ],
    agentTitle: "An agent that acts, not a chatbot that talks.",
    agentSub:
      "BuyWise asks clarifying questions, plans tasks and executes them step by step, with every step visible.",
    agentSteps: [
      "Understand",
      "Clarify",
      "Plan",
      "Search",
      "Evaluate",
      "Compare",
      "Recommend",
      "Optimize",
    ],
    valueTitle: "What BuyWise changes",
    values: [
      { title: "Less searching", desc: "One sentence replaces dozens of searches." },
      { title: "Faster decisions", desc: "Key information on one screen." },
      { title: "Better-fit products", desc: "Picks based on your real needs." },
      { title: "Transparent prices", desc: "Final price and deals at a glance." },
    ],
    cta: "Start your smart shopping journey",
  },
  exp: {
    newTask: "New shopping task",
    scenes: "Scenarios",
    recent: "Recent",
    recents: ["Yunnan trip packing", "Wool coat prices", "Commute outfits"],
    prefs: "My preferences",
    wardrobe: "My wardrobe",
    settings: "Settings",
    user: "Demo user",
    welcomeTitle: "Drop what you love. I'll handle the rest.",
    welcomeSub:
      "A link, a screenshot, or just describe it — I'll compare prices, check how it fits your wardrobe, and help you decide. You find it, BuyWise figures it out.",
    placeholder:
      'Drop a link or screenshot, or just say: "I saw a coat on Douyin, compare the price" or "Trip to Yunnan next week, help me pack"…',
    send: "Send",
    clear: "Clear chat",
    hint: "Enter to send, Shift + Enter for a new line",
    untitled: "New shopping task",
    taskLabel: "Current task",
    progressTitle: "Agent progress",
    progress: [
      "Understand needs",
      "Break down tasks",
      "Search candidates",
      "Evaluate quality",
      "Compare prices",
      "Build the plan",
    ],
    status: { pending: "Pending", running: "Running", done: "Done" },
    thinking: "Thinking…",
    replyOutro:
      "Add anything you like to your shopping list on the right, or tell me what to adjust.",
    panelTitle: "Your shopping space",
    budget: "Budget",
    budgetOf: "Budget",
    used: "Used",
    list: "Shopping list",
    selected: "Items selected",
    total: "Estimated total",
    empty: "Nothing here yet",
    emptySub: "Drop something you love into the chat, then add items here in one tap.",
    recommended: "Recommended",
    collapse: "Collapse panel",
    expand: "Expand panel",
    chatTab: "Chat",
    panelTab: "Shopping",
    toastAdded: "Added to your list",
    toastSoon: "Coming in a later version",
    actionsLabel: "Quick adjustments",
    actions: { cheaper: "Show cheaper options", refresh: "Show different picks", shoes: "Add a pair of shoes" },
    actionReply: {
      cheaper: "Here are more affordable picks in the same categories:",
      refresh: "Here is a fresh set in the same categories:",
      shoes: "I added a pair of shoes to go with these:",
    },
  },
  product: {
    add: "Add",
    added: "Added",
    remove: "Remove",
    final: "Final",
    match: "Match",
    ad: "Ad",
    reason: "Why",
    swap: "Swap",
    prices: "Prices",
    best: "Best",
  },
  scenario: {
    plan: {
      no: "01",
      title: "Shopping Plan",
      en: "Shopping Plan",
      desc: "Start from a goal — a trip, a season change, an event. It plans what to pack or buy.",
      example: "Trip to Yunnan next week — pack outfits from what I own, tell me what to buy.",
      welcome:
        "Tell me your scenario and budget — trip, season change, special occasion. I'll build a full plan from what you have.",
      replyIntro:
        "I split your goal into 3 categories and picked top choices within budget:",
    },
    select: {
      no: "02",
      title: "Product Selection",
      en: "Product Selection",
      desc: "Not sure if something is worth it? Drop the link or screenshot and AI tells you honestly.",
      example: "Is this coat from Xiaohongshu worth buying? Give me an honest take.",
      welcome:
        "Drop the link or screenshot of what you're considering. I'll tell you if it's worth it and show you better alternatives.",
      replyIntro:
        "This coat has well-reviewed fabric and fit. Here's my take plus two alternatives:",
    },
    price: {
      no: "03",
      title: "Price Comparison",
      en: "Price Comparison",
      desc: "Same item, four platforms. After coupons and discounts — where should you actually buy it?",
      example: "Same puffer jacket on Douyin and Taobao — which is actually cheaper after deals?",
      welcome:
        "Tell me the item and I'll compare all four platforms after coupons and discounts, then tell you exactly where to buy.",
      replyIntro:
        "I compared prices and deals on four platforms, sorted by final price:",
    },
    outfit: {
      no: "04",
      title: "Outfit Matching",
      en: "Outfit Matching",
      desc: "Tell me what you own and where you're going. I'll build outfits from your wardrobe and flag what's missing.",
      example:
        "Job interview tomorrow. I have a beige coat, black trousers, white shirt — build me an outfit.",
      welcome:
        "Tell me what's in your wardrobe and where you're headed. I'll put together outfits from what you own and tell you what gaps to fill.",
      replyIntro: "Using the pieces you own, here's the outfit I'd put together and why:",
    },
  } satisfies Record<ScenarioId, ScenarioCopy>,
  platforms: { douyin: "Douyin", xhs: "Xiaohongshu", taobao: "Taobao", jd: "JD" },
};

export type Lang = "zh" | "en";
export const dict: Record<Lang, Dict> = { zh, en };
