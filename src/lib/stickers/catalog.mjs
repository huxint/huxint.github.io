// The sticker set. Authors type :id: in Markdown; art.mjs draws each sticker
// as a minimalist ink-line meme doodle from the parts named here. label is the
// alt text and catalogue name. Memes carry a bold ink caption and show larger
// in text than small emotes. After adding or changing a caption, run
// `node scripts/sticker-glyphs.mjs`.

import { C } from './draw.mjs';

export const groups = [
  { id: 'emotion', label: '情绪' },
  { id: 'reaction', label: '反应' },
  { id: 'gesture', label: '手势' },
  { id: 'meme', label: '梗图' },
  { id: 'code', label: '编程与刷题' },
  { id: 'life', label: '生活' },
];

const sticker = (id, label, group, parts) => ({ id, label, group, ...parts });

export const stickers = [
  // Emotions
  sticker('smile', '微笑', 'emotion', {
    eyes: 'bean',
    mouth: 'smile',
    cheeks: true,
    blink: true,
  }),
  sticker('grin', '大笑', 'emotion', {
    eyes: 'happy',
    brows: 'raised',
    mouth: 'grin',
    cheeks: true,
    tilt: -5,
  }),
  sticker('laugh_cry', '笑哭', 'emotion', {
    eyes: 'joy',
    brows: 'raised',
    mouth: 'big',
    tilt: 7,
    extras: ['tears_joy'],
    motion: 'bounce',
  }),
  sticker('happy', '开心', 'emotion', {
    eyes: 'happy',
    brows: 'raised',
    mouth: 'grin',
    cheeks: true,
    hands: ['cheer'],
    extras: ['burst'],
    motion: 'bounce',
  }),
  sticker('love', '喜欢', 'emotion', {
    eyes: 'heart',
    mouth: 'cat',
    extras: ['blush', 'hearts'],
  }),
  sticker('blush', '害羞', 'emotion', {
    eyes: 'dot',
    look: [-4, 3],
    brows: 'worried',
    mouth: 'cat',
    tilt: 9,
    extras: ['blush'],
  }),
  sticker('kiss', '亲亲', 'emotion', {
    eyes: ['closed', 'bean'],
    brows: ['none', 'raised'],
    mouth: 'kiss',
    cheeks: true,
    tilt: -6,
    extras: ['hearts'],
  }),
  sticker('wink', '眨眼', 'emotion', {
    eyes: ['bean', 'happy'],
    brows: ['none', 'raised'],
    mouth: 'tongue',
    cheeks: true,
    tilt: 6,
    extras: ['sparkles'],
  }),
  sticker('cool', '酷', 'emotion', {
    glasses: 'shades',
    mouth: 'smirk',
    tilt: -5,
    hands: ['thumb'],
  }),
  sticker('cry', '哭泣', 'emotion', {
    eyes: 'dot',
    brows: 'sad',
    mouth: 'frown',
    extras: ['tears_stream'],
  }),
  sticker('sob', '大哭', 'emotion', {
    shape: 'squish',
    eyes: 'joy',
    brows: 'worried',
    mouth: 'wail',
    extras: ['tears_fountain'],
    motion: 'shake',
  }),
  sticker('sad', '难过', 'emotion', {
    shape: 'hunch',
    eyes: 'dot',
    look: [0, 3],
    brows: 'worried',
    mouth: 'frown',
    extras: ['rain'],
  }),
  sticker('angry', '生气', 'emotion', {
    eyes: 'dot',
    brows: 'fierce',
    mouth: 'grit',
    extras: ['vein'],
    motion: 'shake',
  }),

  // Reactions
  sticker('surprise', '惊讶', 'reaction', {
    eyes: 'wide',
    brows: 'raised',
    mouth: 'o',
    extras: ['exclaim'],
  }),
  sticker('shock', '震惊', 'reaction', {
    shape: 'tall',
    eyes: 'pinpoint',
    brows: 'high',
    mouth: 'scream',
    extras: ['impact', 'sweat'],
    motion: 'shake',
  }),
  sticker('confused', '疑惑', 'reaction', {
    eyes: 'dot',
    look: [4, -2],
    brows: ['raised', 'angry'],
    mouth: 'flat',
    tilt: 10,
    extras: ['question'],
  }),
  sticker('speechless', '无语', 'reaction', {
    eyes: 'half',
    mouth: 'flat',
    extras: ['gloom', 'speech_dots'],
  }),
  // Classic 流汗黄豆 (😅) meme energy!
  sticker('awkward', '尴尬', 'reaction', {
    eyes: 'dot',
    look: [-5, -1],
    brows: 'worried',
    mouth: 'awkward',
    extras: ['sweat'],
  }),
  // Classic WeChat [捂脸] meme!
  sticker('facepalm', '捂脸', 'reaction', {
    eyes: ['closed', 'half'],
    brows: 'sad',
    mouth: 'flat',
    tilt: -5,
    hands: ['facepalm'],
    extras: ['tear_right'],
  }),
  sticker('dizzy', '头晕', 'reaction', {
    eyes: 'spiral',
    mouth: 'wavy',
    extras: ['stars'],
    motion: 'wobble',
  }),
  sticker('sleepy', '犯困', 'reaction', {
    eyes: 'line',
    mouth: 'yawn',
    tilt: -6,
    extras: ['eyebags', 'snot'],
  }),
  sticker('sleep', '睡觉', 'reaction', {
    eyes: 'closed',
    mouth: 'pout',
    tilt: 5,
    extras: ['pillow', 'zzz'],
    motion: 'sway',
  }),
  // 🥺👉👈 Pleading shy finger poke!
  sticker('pitiful', '可怜', 'reaction', {
    eyes: 'plead',
    brows: 'worried',
    mouth: 'pout',
    tilt: 6,
    lift: -5,
    hands: ['poke'],
    extras: ['tears_well'],
  }),

  // Gestures
  sticker('thumbs_up', '点赞', 'gesture', {
    eyes: ['bean', 'happy'],
    mouth: 'smile',
    cheeks: true,
    tilt: -4,
    hands: ['thumb'],
  }),
  sticker('clap', '鼓掌', 'gesture', {
    eyes: 'happy',
    brows: 'raised',
    mouth: 'grin',
    cheeks: true,
    lift: -7,
    hands: ['clap'],
    motion: 'bounce',
  }),
  sticker('ok', '好的', 'gesture', {
    eyes: 'bean',
    mouth: 'smile',
    cheeks: true,
    hands: ['ok'],
  }),
  sticker('wave', '挥手', 'gesture', {
    eyes: 'bean',
    mouth: 'grin',
    cheeks: true,
    tilt: -5,
    hands: ['wave'],
  }),
  // Classic o7 stoic tear of respect salute!
  sticker('salute', '敬礼', 'gesture', {
    eyes: 'dot',
    brows: 'flat',
    mouth: 'flat',
    hands: ['salute'],
    extras: ['tear_right'],
  }),
  sticker('pray', '拜托', 'gesture', {
    eyes: 'plead',
    brows: 'worried',
    mouth: 'smile',
    lift: -7,
    hands: ['pray'],
  }),
  sticker('fist', '加油', 'gesture', {
    eyes: 'dot',
    brows: 'fierce',
    mouth: 'grin',
    hands: ['fist'],
    extras: ['headband'],
    motion: 'bounce',
  }),
  sticker('heart_hands', '比心', 'gesture', {
    eyes: 'happy',
    mouth: 'smile',
    lift: -5,
    hands: ['heart_hands'],
    extras: ['blush', 'hearts'],
  }),
  sticker('think', '思考', 'gesture', {
    eyes: 'dot',
    look: [5, -4],
    brows: ['raised', 'low'],
    mouth: 'flat',
    tilt: 6,
    hands: ['think'],
    extras: ['thought'],
  }),
  sticker('shush', '嘘', 'gesture', {
    eyes: 'huaji',
    look: [-4, 0],
    mouth: 'pout',
    tilt: 4,
    hands: ['shush'],
  }),

  // Memes
  sticker('rofl', '笑死', 'meme', {
    caption: '笑死',
    shape: 'squish',
    eyes: 'joy',
    brows: 'raised',
    mouth: 'big',
    tilt: -10,
    extras: ['impact', 'tears_fountain'],
    motion: 'shake',
  }),
  // Classic 滑稽 / 歪嘴战神 extreme side-eye!
  sticker('smug', '得意', 'meme', {
    caption: '就这？',
    eyes: 'huaji',
    look: [4.5, 0],
    brows: ['low', 'high'],
    mouth: 'smirk',
    tilt: 7,
  }),
  sticker('eyeroll', '白眼', 'meme', {
    caption: '呵呵',
    eyes: 'roll',
    mouth: 'tiny_smile',
    tilt: -6,
  }),
  sticker('mock', '略略略', 'meme', {
    caption: '略略略',
    eyes: 'joy',
    brows: 'raised',
    mouth: 'blep',
    tilt: 10,
    lift: -3,
    hands: ['taunt'],
    motion: 'wobble',
  }),
  // 🫵🤣 Point & laugh!
  sticker('point_laugh', '嘲笑', 'meme', {
    caption: '哈哈哈',
    eyes: 'joy',
    brows: 'raised',
    mouth: 'big',
    tilt: 7,
    hands: ['point'],
    extras: ['tears_joy'],
    motion: 'shake',
  }),
  sticker('thumbs_down', '差评', 'meme', {
    caption: '不行',
    eyes: 'half',
    mouth: 'frown',
    hands: ['thumb_down'],
  }),
  // 懵逼大小眼 + 问号!
  sticker('derp', '傻眼', 'meme', {
    caption: '啊？',
    shape: 'squish',
    eyes: 'derp',
    brows: ['raised', 'sad'],
    mouth: 'drool',
    tilt: 11,
    extras: ['question_one'],
  }),
  sticker('dead', '寄了', 'meme', {
    caption: '寄了',
    shape: 'hunch',
    eyes: 'x',
    mouth: 'blep',
    tilt: 11,
    extras: ['halo', 'soul'],
  }),
  sticker('melt', '麻了', 'meme', {
    caption: '麻了',
    shape: 'puddle',
    eyes: 'line',
    mouth: 'wavy',
    lift: -8,
    extras: ['gloom'],
  }),
  // Actual jagged split crown!
  sticker('crack', '裂开', 'meme', {
    caption: '裂开了',
    shape: 'crack',
    eyes: 'pinpoint',
    brows: 'worried',
    mouth: 'wavy',
    extras: ['sweat'],
    motion: 'shake',
  }),
  // Deadpan minimalist 小丑竟是我!
  sticker('clown', '小丑', 'meme', {
    caption: '小丑竟是我',
    eyes: 'dot',
    look: [0, 2],
    brows: 'worried',
    mouth: 'frown',
    tilt: -5,
    extras: ['clown_tufts', 'clown_nose', 'tear'],
  }),
  // 吃瓜看戏 extreme side-eye!
  sticker('melon', '吃瓜', 'meme', {
    caption: '吃瓜',
    eyes: 'huaji',
    look: [-4.5, 0],
    brows: ['flat', 'raised'],
    mouth: 'chew',
    tilt: 5,
    extras: ['melon'],
  }),
  // ¯\_(ツ)_/¯
  sticker('shrug', '摊手', 'meme', {
    caption: '随便',
    eyes: 'half',
    brows: 'raised',
    mouth: 'flat',
    tilt: -5,
    hands: ['shrug'],
  }),
  sticker('safe', '保命', 'meme', {
    caption: '保命',
    eyes: 'dot',
    brows: 'worried',
    mouth: 'awkward',
    hands: ['hands_up'],
    extras: ['sweat_many'],
  }),
  sticker('evil', '坏笑', 'meme', {
    caption: '嘿嘿',
    eyes: 'huaji',
    look: [4.5, 0],
    brows: 'angry',
    mouth: 'sly',
    tilt: -8,
    extras: ['sparkles'],
  }),
  sticker('rage', '红温', 'meme', {
    caption: '红温了',
    captionColor: C.red,
    flush: true,
    eyes: 'pinpoint',
    brows: 'fierce',
    mouth: 'grit',
    extras: ['vein', 'steam'],
    motion: 'shake',
  }),
  sticker('broken', '破防', 'meme', {
    caption: '破防了',
    captionColor: C.red,
    eyes: 'plead',
    brows: 'worried',
    mouth: 'wail',
    extras: ['tears_fountain', 'broken_heart'],
  }),
  sticker('woohoo', '芜湖', 'meme', {
    caption: '芜湖',
    eyes: 'happy',
    brows: 'raised',
    mouth: 'big',
    cheeks: true,
    hands: ['cheer'],
    extras: ['burst'],
    motion: 'bounce',
  }),

  // Programming and judging
  sticker('ac', '通过', 'code', {
    caption: '一发过',
    captionColor: C.green,
    eyes: 'happy',
    brows: 'raised',
    mouth: 'grin',
    cheeks: true,
    hands: ['thumb'],
    extras: ['stamp_ac'],
  }),
  sticker('wa', '答案错误', 'code', {
    caption: 'WA 了',
    captionColor: C.red,
    eyes: 'dot',
    look: [0, 3],
    brows: 'sad',
    mouth: 'wail',
    extras: ['tears_stream', 'stamp_wa'],
  }),
  sticker('tle', '超时', 'code', {
    caption: '超时了',
    shape: 'tall',
    eyes: 'pinpoint',
    brows: 'high',
    mouth: 'scream',
    extras: ['stamp_tle', 'sweat_many'],
    motion: 'shake',
  }),
  sticker('mle', '爆内存', 'code', {
    caption: '爆内存',
    shape: 'squish',
    eyes: 'wide',
    brows: 'worried',
    mouth: 'o',
    extras: ['stamp_mle', 'sweat'],
    motion: 'pulse',
  }),
  // Frantically smashing the keyboard!
  sticker('coding', '敲代码', 'code', {
    caption: '敲代码',
    eyes: 'dot',
    look: [0, 4],
    brows: 'angry',
    mouth: 'flat',
    lift: -8,
    hands: ['smash'],
    extras: ['laptop'],
    blink: true,
  }),
  // Right eye magnified big behind the magnifying glass!
  sticker('debug', '调试', 'code', {
    caption: '找 bug',
    eyes: ['dot', 'wide'],
    brows: ['low', 'raised'],
    mouth: 'flat',
    tilt: -5,
    extras: ['magnifier'],
  }),
  sticker('bug', '有虫', 'code', {
    caption: '有 bug',
    eyes: 'cross',
    brows: 'worried',
    mouth: 'wavy',
    extras: ['bug_on_head', 'sweat'],
  }),
  sticker('lgtm', '没问题', 'code', {
    caption: '没问题',
    eyes: 'happy',
    mouth: 'smirk',
    cheeks: true,
    hands: ['ok'],
    extras: ['stamp_lgtm'],
  }),
  sticker('ship', '上线', 'code', {
    caption: '上线！',
    captionColor: C.red,
    eyes: 'star',
    brows: 'raised',
    mouth: 'grin',
    cheeks: true,
    extras: ['rocket'],
  }),
  sticker('idea', '灵光一闪', 'code', {
    caption: '想到了',
    eyes: 'wide',
    brows: 'raised',
    mouth: 'grin',
    cheeks: true,
    tilt: 5,
    extras: ['bulb'],
  }),
  sticker('duck', '小黄鸭', 'code', {
    caption: '小黄鸭',
    eyes: 'bean',
    mouth: 'smile',
    cheeks: true,
    tilt: -4,
    extras: ['duck'],
  }),
  sticker('coffee', '续命', 'code', {
    caption: '续命',
    eyes: 'half',
    mouth: 'tiny_smile',
    extras: ['eyebags', 'mug'],
  }),
  sticker('read', '读书', 'code', {
    caption: '读书',
    glasses: 'round',
    eyes: 'dot',
    look: [0, 4],
    mouth: 'flat',
    lift: -8,
    extras: ['book'],
  }),
  // Classic ☝️🤓 meme!
  sticker('actually', '其实', 'code', {
    caption: '其实啊',
    glasses: 'glare',
    brows: ['raised', 'flat'],
    mouth: 'buck',
    tilt: 6,
    hands: ['finger_up'],
  }),

  // Everyday life
  sticker('eat', '干饭', 'life', {
    caption: '干饭',
    eyes: 'plead',
    brows: 'raised',
    mouth: 'chew',
    cheeks: true,
    lift: -8,
    extras: ['bowl'],
    motion: 'munch',
  }),
  sticker('milk_tea', '奶茶', 'life', {
    caption: '奶茶',
    eyes: 'happy',
    mouth: 'cat',
    extras: ['blush', 'tea'],
  }),
  sticker('mooncake', '月饼', 'life', {
    caption: '月饼',
    eyes: 'star',
    mouth: 'smile',
    cheeks: true,
    extras: ['mooncake', 'moon'],
  }),
  // Deadpan 打工人搬砖!
  sticker('work', '搬砖', 'life', {
    caption: '搬砖',
    eyes: 'line',
    mouth: 'flat',
    extras: ['gloom', 'sweat', 'brick'],
  }),
  sticker('poor', '吃土', 'life', {
    caption: '吃土',
    shape: 'hunch',
    eyes: 'dot',
    look: [0, 4],
    brows: 'worried',
    mouth: 'frown',
    lift: -8,
    extras: ['bowl_dirt'],
  }),
  // 暴富搞钱 ¥ ¥!
  sticker('rich', '暴富', 'life', {
    caption: '暴富',
    eyes: 'yuan',
    brows: 'raised',
    mouth: 'big',
    extras: ['money'],
  }),
  sticker('run', '润了', 'life', {
    caption: '润了',
    eyes: 'wide',
    look: [4, 0],
    brows: 'worried',
    mouth: 'scream',
    tilt: 13,
    extras: ['dash'],
    motion: 'shake',
  }),
  // Dedicated horizontal 躺平 / 摆烂 figure!
  sticker('lie_flat', '摆烂', 'life', {
    caption: '摆烂',
    shape: 'slump',
    eyes: 'half',
    mouth: 'flat',
    lift: -8,
    blink: true,
  }),
  sticker('overtime', '加班', 'life', {
    caption: '加班',
    eyes: 'half',
    mouth: 'wavy',
    extras: ['eyebags', 'gloom', 'moon', 'clock'],
  }),
  sticker('off_work', '下班', 'life', {
    caption: '下班！',
    captionColor: C.red,
    eyes: 'joy',
    brows: 'raised',
    mouth: 'big',
    cheeks: true,
    hands: ['cheer'],
    extras: ['burst'],
    motion: 'bounce',
  }),
];

const byId = new Map(stickers.map((entry) => [entry.id, entry]));
const marker = /:([a-z][a-z0-9_]*):/y;

// The sticker written at text[index], if the text there is a known :id:.
// Unknown names are not stickers, so 12:30:45 and :nope: stay as typed.
export function stickerAt(text, index) {
  marker.lastIndex = index;
  const match = marker.exec(text);
  const found = match && byId.get(match[1]);
  return found && { sticker: found, end: index + match[0].length };
}

// Plain text with every sticker replaced by its name in brackets.
export function stickerText(text) {
  let result = '';
  let from = 0;
  for (let at = text.indexOf(':'); at !== -1; at = text.indexOf(':', at + 1)) {
    const hit = stickerAt(text, at);
    if (!hit) continue;
    result += `${text.slice(from, at)}[${hit.sticker.label}]`;
    from = hit.end;
    at = hit.end - 1;
  }
  return result + text.slice(from);
}

// Memes with a caption show larger than the small emotes.
export function stickerClasses(sticker, large = false) {
  return [
    'sticker',
    ...(sticker.caption ? ['has-caption'] : []),
    ...(large ? ['is-large'] : []),
  ];
}

// Attributes shared by the Markdown and the title/description renderers.
export function stickerAttributes(sticker) {
  return {
    src: `/stickers/${sticker.id}.svg`,
    alt: sticker.label,
    title: `:${sticker.id}:`,
    width: 128,
    height: 128,
    loading: 'lazy',
    decoding: 'async',
  };
}
