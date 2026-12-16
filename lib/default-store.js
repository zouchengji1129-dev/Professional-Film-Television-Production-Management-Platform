const fs = require('node:fs');
const path = require('node:path');
const { createInfiniteCanvasSchedule } = require('./project-schedule');

function readContent(filename) {
  const contentPath = path.join(__dirname, '..', 'content', filename);
  try {
    return fs.readFileSync(contentPath, 'utf8');
  } catch {
    return '';
  }
}

function createDefaultStore() {
  const now = new Date().toISOString();
  const episodeScript = readContent('第01集-先导片.md');
  const episodeVideoPrompts = readContent('第01集-视频提示词.md');
  const worldNotes = readContent('项目设定与制作规范.md');

  return {
    version: 1,
    project: {
      title: '无限画布',
      englishTitle: 'INFINITE CANVAS',
      subtitle: '一天，一个人的愿望。',
      status: '开发中',
      genre: '奇幻 / 治愈 / 悬疑',
      format: '横屏 16:9 · 真人 + 二维动画',
      targetDuration: '每集 6–8 分钟',
      logline:
        '不会许愿的视觉设计师林见，意外获得一台每天只能替一个人实现愿望的电脑。画布借来的东西只能维持一天，不能复制，也不能续期。',
      synopsis:
        '十二岁以前的记忆，林见只剩下雨声、一台旧显示器和一张没有取走的底片。十二年后，一只来自屏幕的二维生物阿零闯进她的生活。每一天，画布只承接一个人的愿望；每一个愿望，都只能被借来一天。第一位愿望对象，是即将关掉照相馆的许婆婆。她想在最后一天，再看一次亡夫的笑。',
      theme:
        '画布只能把愿望借来一天。真正能留下来的，是人类愿意好好告别的那句话。',
      visualStyle:
        '潮湿青灰的现实旧城区，与纯白无限画布形成强对比。愿望线使用琥珀橙；暗房使用低饱和红；画布内部只保留白、黑、铅笔线和极少量的红。只在林见视角出现的铅笔字倒计时，是固定视觉符号。',
      rules: [
        '画布一天只承接一个人的愿望，一集只讲一个人的故事。',
        '由画布生成、还原、改写或临时改变的东西，只能维持到当天 24:00。',
        '画布生成物不能复制、转存或续期；照片、截图、录音中的对应部分会同时消失。',
        '人亲手完成的事会留下，例如冲洗真实底片、拍下真实照片、关掉一间店。',
        '画布不能复活死者、凭空造物或控制人心，只能借用记忆与现实中已有的可能。',
        '每次借用一天，都会消耗一段“不被需要的记忆”，与林见十二岁前的空白有关。'
      ],
      worldNotes,
      coverImageUrl: '/seed/ep01-cover-landscape.svg',
      createdAt: now,
      updatedAt: now
    },
    episodes: [
      {
        id: 'ep-01',
        number: 1,
        title: '画布醒来',
        status: '剧本初稿',
        duration: '7 分 20 秒',
        logline:
          '在老照相馆关门的最后一天，林见用画布为许婆婆借回了亡夫的一个笑容。它只能存在到午夜十二点，却也让一段被藏了十二年的旧底片重新回到林见手里。',
        script: episodeScript,
        videoPrompts: episodeVideoPrompts,
        notes:
          '本集只讲许婆婆一个人的故事。重点是让“一天只借一个人、生成物只能存在一天”成为情绪压力，而不是设定说明。林见想复制照片时被阻止，结尾让真正留下来的东西来自许婆婆亲手交给她的真实底片。',
        keyBeats: [
          '冷开场：电脑比林见先醒，白色无限画布出现。',
          '阿零登场，说明今天只有一个人的愿望，画布借来的东西只到午夜。',
          '许婆婆希望再看一次亡夫的笑，林见用她记得的细节还原出只存在一天的照片。',
          '许婆婆重开照相馆最后营业一天，并替年轻女孩冲洗真实的母女底片。',
          '林见想用手机拍下照片，被阿零阻止；画布生成物无法被复制保存。',
          '午夜照片消失，许婆婆好好告别，并把十二年前林见母亲未取走的底片交给她。',
          '结尾：底片里出现十二岁的林见、母亲、旧显示器，以及还没有名字的阿零。'
        ],
        nextActions: [
          '确定许婆婆与老照相馆的最终视觉设定。',
          '把 7 分 20 秒剧本拆成 32–42 个横屏镜头。',
          '制作“照片从边缘褪成空白”的消失测试。',
          '确认 2014 年底片的道具设计，保证它能承担第二集线索。',
          '录制阿零声音样本，确定它更像一个在克制情绪的孩子，而不是机械助手。'
        ],
        characterIds: ['char-lin-jian', 'char-a-ling', 'char-xu-grandma'],
        assetIds: ['asset-lin-jian', 'asset-a-ling', 'asset-xu-grandma', 'asset-photo-studio', 'asset-old-negative', 'asset-ep01-cover'],
        coverImageUrl: '/seed/ep01-cover-landscape.svg',
        progress: 31,
        schedule: createInfiniteCanvasSchedule(now),
        publishCopy:
          '如果画布能借你一天，让你再见一次想见的人，你会用来做什么？#无限画布 #先导片 #奇幻短剧',
        createdAt: now,
        updatedAt: now
      }
    ],
    characters: [
      {
        id: 'char-lin-jian',
        name: '林见',
        role: '主角',
        age: '24 岁',
        species: '人类',
        color: '#e6aa57',
        description:
          '自由视觉设计师。嘴上嫌麻烦，实际上比谁都容易心软。擅长画分镜和路线图，却从不肯画自己的愿望。十二岁以前的记忆有一段明显的空白。',
        visualNotes:
          '短发、深灰外套、随身速写本、左手腕红绳。眼神清醒但疲惫，不要甜妹化。',
        primaryImageUrl: '/seed/lin-jian.svg',
        episodeIds: ['ep-01'],
        tags: ['常驻', '核心人物', '视觉设计师'],
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'char-a-ling',
        name: '阿零',
        role: '画布维护体 07',
        age: '未知',
        species: '二维生命',
        color: '#f0a84a',
        description:
          '来自屏幕另一侧的二维生命，已经在地球上住了十一天，平时藏在林见的显示器里。它负责维护画布，也负责在每天午夜把借出去的东西收回来。',
        visualNotes:
          '二维逐帧 + 轻微 3D 起伏。进入现实时边缘有像素溶解，不能做成光滑的 3D 毛绒角色。',
        primaryImageUrl: '/seed/a-ling.svg',
        episodeIds: ['ep-01'],
        tags: ['常驻', '非人类', '画布', '倒计时执行者'],
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'char-xu-grandma',
        name: '许婆婆',
        role: '本集唯一愿望对象',
        age: '76 岁',
        species: '人类',
        color: '#d87858',
        description:
          '老照相馆最后一位店主。丈夫老许去世后，她独自把店守到今天。她不是想用画布让丈夫复活，而是想在关门前，好好看一眼他的笑，再说一次再见。',
        visualNotes:
          '银白盘发、细框老花镜、深棕开衫。手上有一枚旧婚戒，暗房红灯下皮肤有温暖的颗粒感。',
        primaryImageUrl: '/seed/xu-grandma.svg',
        episodeIds: ['ep-01'],
        tags: ['唯一愿望对象', '照相馆', '情感线', '告别'],
        createdAt: now,
        updatedAt: now
      }
    ],
    assets: [
      {
        id: 'asset-lin-jian',
        name: '林见 · 角色概念',
        category: '人物',
        characterId: 'char-lin-jian',
        imageUrl: '/seed/lin-jian.svg',
        notes: '首版概念。红绳和速写本需要成为固定识别点。',
        episodeIds: ['ep-01'],
        tags: ['定妆参考', '主角'],
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'asset-a-ling',
        name: '阿零 · 角色概念',
        category: '人物',
        characterId: 'char-a-ling',
        imageUrl: '/seed/a-ling.svg',
        notes: '首版概念。进一步测试墨点拉伸、折叠和像素碎裂的动画规则。',
        episodeIds: ['ep-01'],
        tags: ['角色设计', '二维动画'],
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'asset-xu-grandma',
        name: '许婆婆 · 角色概念',
        category: '人物',
        characterId: 'char-xu-grandma',
        imageUrl: '/seed/xu-grandma.svg',
        notes: '暗房红光与老花镜是识别重点。手里常拿旧相片，左手戴旧婚戒。',
        episodeIds: ['ep-01'],
        tags: ['唯一愿望对象', '暗房', '告别'],
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'asset-photo-studio',
        name: '老街照相馆 · 场景概念',
        category: '场景',
        characterId: null,
        imageUrl: '/seed/photo-studio.svg',
        notes: '主要陈设为老式相框、底片柜、暗房红灯、旧幕布和玻璃门贴字。',
        episodeIds: ['ep-01'],
        tags: ['场景', '暗房', '最后一天营业'],
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'asset-old-negative',
        name: '2014 年未取底片 · 关键道具',
        category: '道具',
        characterId: null,
        imageUrl: '/seed/old-negative.svg',
        notes: '牛皮纸信封内是一张未冲洗底片。举到白画布前时，能看见十二岁的林见、母亲、旧显示器和睁着一只眼睛的阿零。',
        episodeIds: ['ep-01'],
        tags: ['关键道具', '主线索', '2014'],
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'asset-ep01-cover',
        name: '第 01 集 · 先导片横屏封面',
        category: '封面物料',
        characterId: null,
        imageUrl: '/seed/ep01-cover-landscape.svg',
        notes: '横屏 16:9 封面方向：无限白画布、屏幕里的单眼墨点、琥珀色愿望线与一天倒计时。',
        episodeIds: ['ep-01'],
        tags: ['封面', '横屏 16:9', '发布物料'],
        createdAt: now,
        updatedAt: now
      }
    ]
  };
}

module.exports = { createDefaultStore };
