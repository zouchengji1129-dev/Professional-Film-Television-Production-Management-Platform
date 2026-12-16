'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_DIR = process.env.ZNEE_DATA_DIR ? path.resolve(process.env.ZNEE_DATA_DIR) : path.join(__dirname, '..', 'data');
const CACHE_FILE = path.join(DATA_DIR, 'hot-topics-cache.json');
const MANUAL_FILE = path.join(DATA_DIR, 'hot-topics-manual.json');
const CACHE_TTL_MS = 5 * 60 * 1000;

const SOURCE_META = {
  bilibili: {
    platform: 'bilibili',
    name: '哔哩哔哩',
    note: '公开热词接口',
    color: '#76aeba'
  },
  douyin: {
    platform: 'douyin',
    name: '抖音',
    note: '公开热榜接口',
    color: '#2a2527'
  },
  xiaohongshu: {
    platform: 'xiaohongshu',
    name: '小红书',
    note: '官方页面需登录，支持手动录入',
    color: '#d95b62'
  }
};

function classifyTopic(title) {
  const t = String(title || '');
  const rules = [
    ['二次元', /罗小黑|动画|动漫|漫展|cos|二次元|番剧|手办|游戏角色/i],
    ['影视娱乐', /电影|电视剧|综艺|开播|定档|票房|导演|演员|明星|剧集|首映|角色/i],
    ['体育赛事', /篮球|足球|国足|男篮|女篮|比赛|赛事|冠军|世界杯|奥运|U17|NBA|CBA/i],
    ['财经商业', /A股|股票|基金|经济|市场|车展|汽车|品牌|消费|房价|黄金|纪念币/i],
    ['科技AI', /AI|人工智能|机器人|芯片|手机|航天|天宫|科技|苹果|华为|算法|模型/i],
    ['社会民生', /政策|通知|电视|广告|求职|就业|风险|城市|交通|天气|教育|医院|民生/i],
    ['音乐现场', /音乐|歌曲|歌手|演唱会|弦乐|乐队|舞台|歌词|live/i],
    ['生活方式', /穿搭|美食|旅行|旅游|周末|家居|秋冬|冷感|烟火|咖啡|餐厅|城市生活/i],
    ['情感关系', /爱情|恋爱|拥抱|分手|婚姻|家庭|妈妈|爸爸|父亲|母亲|遗憾|告别|回家|暗恋/i],
    ['职场打工人', /打工|上班|老板|加班|同事|职场|求职|面试|工资|裁员/i]
  ];
  for (const [category, pattern] of rules) {
    if (pattern.test(t)) return category;
  }
  return '综合热点';
}

function topicAngles(category) {
  const map = {
    二次元: [
      '设定一个“纸片角色突然拥有今天记忆”的奇幻单元故事。',
      '把热门角色讨论改写成主角与虚拟角色互相拯救的一天。'
    ],
    影视娱乐: [
      '让主角在片场/首映日发现作品与现实开始互相改写。',
      '用“一个道具比演员先知道结局”切入娱乐行业故事。'
    ],
    体育赛事: [
      '比赛最后十秒，主角许了一个会改变全队命运的愿望。',
      '从一个普通球迷的视角拍“全场都看见了他没看见的瞬间”。'
    ],
    财经商业: [
      '一张突然多出两个零的收据，引发普通家庭的一天。',
      '用一个品牌危机拍“所有人都在说真话，只有产品不会说话”。'
    ],
    科技AI: [
      '设备开始替人保存记忆，但只能保存一天。',
      '让一个普通人收到来自未来的产品更新通知。'
    ],
    社会民生: [
      '从一个人的日常困境切入，让政策/新闻成为故事的背景压力。',
      '用荒诞的小后果让宏观话题落到一顿饭、一次回家上。'
    ],
    音乐现场: [
      '同一首歌让三个陌生人回到同一天。',
      '演唱会散场后，主角发现所有人都听见了不同的歌词。'
    ],
    生活方式: [
      '把穿搭/美食/旅行热点变成人物的一次身份选择。',
      '用一个很小的生活仪式连接两个关系疏远的人。'
    ],
    情感关系: [
      '用一件物品承载一句来不及说出口的话。',
      '热点里的一个细节，成为主角与家人和解的触发器。'
    ],
    职场打工人: [
      '让主角获得“替别人完成一个工作愿望”的能力，但只能维持一天。',
      '办公室突然开始实时显示每个人没说出口的离职理由。'
    ],
    综合热点: [
      '把热点当成人物今天必须解决的一件小事。',
      '让一个普通人意外成为热点中心，但他真正想解决的只是回家。'
    ]
  };
  return map[category] || map['综合热点'];
}

function hashId(input) {
  return crypto.createHash('sha1').update(String(input)).digest('hex').slice(0, 10);
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

async function writeJson(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await fs.rename(tmp, file);
}

async function fetchJson(url, headers = {}) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36',
      'Accept': 'application/json,text/plain,*/*',
      ...headers
    },
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function normalizeTopic(platform, title, rank, heatScore, raw = {}) {
  const category = classifyTopic(title);
  return {
    id: `${platform}-${hashId(`${platform}:${title}`)}`,
    platform,
    title,
    rank: Number(rank) || null,
    heatScore: Number(heatScore) || null,
    heatLabel: heatScore ? formatHeat(heatScore) : '',
    category,
    angles: topicAngles(category),
    url: platform === 'bilibili'
      ? `https://search.bilibili.com/all?keyword=${encodeURIComponent(title)}`
      : `https://www.douyin.com/search/${encodeURIComponent(title)}?type=general`,
    manual: Boolean(raw.manual),
    fetchedAt: raw.fetchedAt || new Date().toISOString(),
    sourceMeta: SOURCE_META[platform]
  };
}

function formatHeat(value) {
  const number = Number(value) || 0;
  if (number >= 100000000) return `${(number / 100000000).toFixed(1)}亿`;
  if (number >= 10000) return `${(number / 10000).toFixed(1)}万`;
  return String(number);
}

async function fetchBilibili() {
  const data = await fetchJson('https://s.search.bilibili.com/main/hotword?limit=20');
  if (data.code !== 0 || !Array.isArray(data.list)) throw new Error('哔哩哔哩热词返回异常');
  return data.list.map((item, index) => normalizeTopic(
    'bilibili',
    item.show_name || item.keyword || item.name,
    item.pos || index + 1,
    item.heat_score || 0
  )).filter((item) => item.title);
}

async function fetchDouyin() {
  const data = await fetchJson('https://www.iesdouyin.com/web/api/v2/hotsearch/billboard/word/');
  if (data.status_code !== 0 || !Array.isArray(data.word_list)) throw new Error('抖音热榜返回异常');
  return data.word_list.slice(0, 30).map((item, index) => normalizeTopic(
    'douyin',
    item.word,
    index + 1,
    item.hot_value || 0
  )).filter((item) => item.title);
}

async function readManualTopics() {
  const list = await readJson(MANUAL_FILE, []);
  return (Array.isArray(list) ? list : []).map((item) => ({
    ...item,
    platform: 'xiaohongshu',
    category: item.category || classifyTopic(item.title),
    angles: topicAngles(item.category || classifyTopic(item.title)),
    heatLabel: formatHeat(item.heatScore),
    sourceMeta: SOURCE_META.xiaohongshu
  }));
}

async function readCache() {
  return readJson(CACHE_FILE, {
    updatedAt: null,
    platforms: {
      bilibili: { status: 'idle', topics: [], updatedAt: null, error: '' },
      douyin: { status: 'idle', topics: [], updatedAt: null, error: '' }
    }
  });
}

async function refreshHotTopics({ force = false } = {}) {
  const now = Date.now();
  const cache = await readCache();
  const fresh = cache.updatedAt && now - new Date(cache.updatedAt).getTime() < CACHE_TTL_MS;
  if (!force && fresh) {
    return buildResponse(cache, await readManualTopics());
  }

  const next = {
    updatedAt: new Date().toISOString(),
    platforms: {
      bilibili: { ...(cache.platforms?.bilibili || {}) },
      douyin: { ...(cache.platforms?.douyin || {}) }
    }
  };

  await Promise.all([
    fetchBilibili()
      .then((topics) => {
        next.platforms.bilibili = { status: 'ok', topics, updatedAt: new Date().toISOString(), error: '' };
      })
      .catch((error) => {
        next.platforms.bilibili = {
          ...(cache.platforms?.bilibili || { topics: [] }),
          status: 'error',
          error: error.message || '刷新失败',
          updatedAt: cache.platforms?.bilibili?.updatedAt || null
        };
      }),
    fetchDouyin()
      .then((topics) => {
        next.platforms.douyin = { status: 'ok', topics, updatedAt: new Date().toISOString(), error: '' };
      })
      .catch((error) => {
        next.platforms.douyin = {
          ...(cache.platforms?.douyin || { topics: [] }),
          status: 'error',
          error: error.message || '刷新失败',
          updatedAt: cache.platforms?.douyin?.updatedAt || null
        };
      })
  ]);

  await writeJson(CACHE_FILE, next);
  return buildResponse(next, await readManualTopics());
}

function buildResponse(cache, manualTopics) {
  const bili = cache.platforms?.bilibili || { status: 'error', topics: [], updatedAt: null, error: '' };
  const douyin = cache.platforms?.douyin || { status: 'error', topics: [], updatedAt: null, error: '' };
  const sources = [
    {
      ...SOURCE_META.bilibili,
      status: bili.status,
      error: bili.error || '',
      count: bili.topics?.length || 0,
      updatedAt: bili.updatedAt
    },
    {
      ...SOURCE_META.douyin,
      status: douyin.status,
      error: douyin.error || '',
      count: douyin.topics?.length || 0,
      updatedAt: douyin.updatedAt
    },
    {
      ...SOURCE_META.xiaohongshu,
      status: 'manual',
      error: '',
      count: manualTopics.length,
      updatedAt: manualTopics[0]?.fetchedAt || null
    }
  ];
  return {
    updatedAt: cache.updatedAt,
    nextRefreshAt: new Date(new Date(cache.updatedAt).getTime() + CACHE_TTL_MS).toISOString(),
    cacheTtlMs: CACHE_TTL_MS,
    topics: [
      ...(douyin.topics || []),
      ...(bili.topics || []),
      ...manualTopics
    ],
    sources
  };
}

async function addManualTopic(input) {
  const title = String(input.title || '').trim();
  if (!title) throw Object.assign(new Error('请填写热点标题'), { status: 400 });
  const list = await readManualTopics();
  const topic = {
    id: `xiaohongshu-${hashId(`xiaohongshu:${title}:${Date.now()}`)}`,
    platform: 'xiaohongshu',
    title,
    rank: Number(input.rank) || null,
    heatScore: Number(input.heatScore) || null,
    heatLabel: formatHeat(input.heatScore),
    category: String(input.category || classifyTopic(title)).trim(),
    angles: topicAngles(String(input.category || classifyTopic(title)).trim()),
    url: String(input.url || `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(title)}`),
    manual: true,
    fetchedAt: new Date().toISOString(),
    sourceMeta: SOURCE_META.xiaohongshu
  };
  list.unshift(topic);
  await writeJson(MANUAL_FILE, list.slice(0, 100));
  return topic;
}

async function deleteManualTopic(id) {
  const list = await readManualTopics();
  const next = list.filter((item) => item.id !== id);
  await writeJson(MANUAL_FILE, next);
  return next;
}

module.exports = {
  CACHE_TTL_MS,
  SOURCE_META,
  refreshHotTopics,
  addManualTopic,
  deleteManualTopic
};
