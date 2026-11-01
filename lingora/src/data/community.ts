import type { CommunityUser, Post } from "../types";

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();

export const communityUsers: CommunityUser[] = [
  { id: "c1", name: "佐藤葵", color: "#c9482f", bio: "日语 · N3 → N2", xp: 1820 },
  { id: "c2", name: "Min", color: "#2f6b5c", bio: "英语 · B1 冲 B2", xp: 1640 },
  { id: "c3", name: "哈娜", color: "#3d4f8c", bio: "韩语 · A2", xp: 1490 },
  { id: "c4", name: "Theo", color: "#b98a2f", bio: "英语 · 听力专项", xp: 980 },
  { id: "c5", name: "小满", color: "#6b4f86", bio: "日语 · A1", xp: 760 },
];

export const seedPosts: Post[] = [
  {
    id: "p1",
    authorId: "c1",
    lang: "ja",
    text:
      "今天终于把「〜ていただけますか」用对了。跟读三遍之后，敬语的语调真的会变自然。\n\n我的方法：先听原句，再拆成短块，最后整句连起来。",
    at: hoursAgo(2),
    likes: ["c2", "c3"],
    comments: [
      { id: "c1-1", authorId: "c5", text: "这个拆块法受教了，我一直整句硬背。", at: hoursAgo(1) },
      { id: "c1-2", authorId: "c3", text: "敬语跟读确实需要慢速，我一般用 0.75 倍。", at: hoursAgo(1) },
    ],
  },
  {
    id: "p2",
    authorId: "c2",
    lang: "en",
    text:
      "分享一个连读练习：把 “Could you recommend something light?” 放慢到 0.75 倍听三遍，再正常速度跟读。\n\n注意 Could you 会读成 /kʊdʒə/，第一次听会以为是一个词。",
    at: hoursAgo(5),
    likes: ["c1", "c4", "c5"],
    comments: [{ id: "p2-1", authorId: "c4", text: "难怪我总听不出来 could you，原来是连读。", at: hoursAgo(4) }],
  },
  {
    id: "p3",
    authorId: "c3",
    lang: "ko",
    text: "在首尔点单实战成功：라면 하나 주세요 被老板娘听懂了，还夸我发音不错。\n\n下一步想练 갈아타다，换乘的时候总是反应慢半拍。",
    at: hoursAgo(9),
    likes: ["c2", "c5"],
    comments: [],
  },
  {
    id: "p4",
    authorId: "c4",
    lang: "en",
    text: "问一个听力问题：美式发音里 “I'd like” 总是听成 “I like”，有没有专门的辨音练习？",
    at: hoursAgo(20),
    likes: ["c2"],
    comments: [{ id: "p4-1", authorId: "c2", text: "我推荐把 d 的爆破音单独截出来听，多听十几遍就敏感了。", at: hoursAgo(19) }],
  },
  {
    id: "p5",
    authorId: "c5",
    lang: "ja",
    text: "连续学习 12 天啦。每天早上十分钟词汇，晚上十分钟跟读，比一次学两小时更有效。",
    at: hoursAgo(30),
    likes: ["c1", "c3"],
    comments: [],
  },
];

export const trendingTopics = [
  { tag: "#跟读打卡", count: "1.2k 条讨论" },
  { tag: "#连读辨音", count: "864 条讨论" },
  { tag: "#敬语场景", count: "521 条讨论" },
  { tag: "#旅行口语", count: "417 条讨论" },
];

export const weeklyChallenge = {
  title: "七天开口挑战",
  desc: "每天完成一次口语跟读，连续七天即可点亮限定徽章。",
  done: 4,
  total: 7,
};

export const demoUsers: { email: string; password: string; name: string }[] = [
  { email: "demo@lingora.app", password: "lingora", name: "阿澪" },
];
