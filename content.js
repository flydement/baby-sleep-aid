(function () {
  'use strict';

  const AGE_PRESETS = [
    {
      id: '0-3m',
      range: '0-3 月',
      tag: '新生儿',
      defaultMinutes: 45,
      tip: '初生婴儿熟悉低沉连续的节律，心跳配合布朗低频与轻柔嘘声，能缓解惊跳反射与哭闹。',
      mix: { womb: 0.68, brown: 0.52, shush: 0.34 },
      guide: {
        wakeWindow: '单次清醒约 45-90 分钟（含喂奶与换尿布），满月前常短至 40-60 分钟。',
        sleepCues: '眼神发直或避开视线、肢体动作变慢、打第一个哈欠；若开始哭闹踢腿往往已过度疲劳。',
        soothingSteps: [
          '拉上遮光帘调暗卧室，提前开启子宫心跳与布朗噪音铺设连续底声。',
          '按月龄做好襁褓包裹或穿好防惊跳睡袋，侧抱轻拍背部并配合温和嘘声。',
          '待呼吸放缓、眼皮下垂但尚未完全睡熟时，先臀部后头部平稳仰卧放入小床。'
        ],
        safetyTip: '始终仰卧于偏硬平整的独立婴儿床垫，床面不放枕头、毛绒玩具与松软被褥，手机离宝宝头部至少 1-2 米。'
      }
    },
    {
      id: '3-6m',
      range: '3-6 月',
      tag: '接觉期',
      defaultMinutes: 45,
      tip: '对环境声响逐渐敏锐，粉红噪音与细雨铺成平缓底噪，遮挡关门与脚步声，帮助顺利接觉。',
      mix: { pink: 0.50, rain: 0.58, ocean: 0.25 },
      guide: {
        wakeWindow: '单次清醒约 1.5-2.5 小时，白天通常安排 3-4 次小睡，傍晚最后一觉宜短。',
        sleepCues: '揉眼睛、抓耳朵、把脸埋进大人肩窝、对玩具失去兴趣并轻轻哼唧。',
        soothingSteps: [
          '捕捉到犯困信号后 15 分钟内进入卧室，开启粉红噪音与夜雨遮蔽日常动静。',
          '若已出现翻身迹象需停用裹襁褓，改穿双臂自由的活动睡袋，抱起轻拍至情绪平静。',
          '小睡满 30-45 分钟出现动静时，先观察片刻或轻抚胸口配合底噪尝试接觉，不必急于抱起。'
        ],
        safetyTip: '会翻身后务必改用无束缚睡袋，床栏四周不装防撞软围，室温保持在 20-22 摄氏度避免过热。'
      }
    },
    {
      id: '6-12m',
      range: '6-12 月',
      tag: '仪式期',
      defaultMinutes: 30,
      tip: '适合建立固定睡前信号，慢速八音盒伴随轻缓海浪，30 分钟后渐弱静音，培养入睡节奏。',
      mix: { musicbox: 0.62, ocean: 0.36, pink: 0.20 },
      guide: {
        wakeWindow: '单次清醒约 2.5-3.5 小时，白天逐渐过渡并稳定为上下午共 2 次规律小睡。',
        sleepCues: '趴在大人身上不愿独处、动作发软揉鼻梁、专注力下降且容易因小事烦躁。',
        soothingSteps: [
          '睡前 20 分钟按固定顺序完成洗漱、抚触、穿睡袋与低声读绘本，不玩追逐抛接游戏。',
          '关灯开启暗房夜灯，播放慢速八音盒与轻缓海浪，让固定旋律成为入睡提示信号。',
          '将昏昏欲睡的宝宝放入小床轻拍至安静，利用 30 分钟定时平滑淡出，减少整夜声源依赖。'
        ],
        safetyTip: '宝宝能扶站后请及时将婴儿床板调至最低档，移走床边窗帘拉绳、充电线与护肤杂物。'
      }
    },
    {
      id: '1-3y',
      range: '1-3 岁',
      tag: '安眠期',
      defaultMinutes: 30,
      tip: '睡前思绪容易活跃，温暖摇篮曲与窗外夜雨帮助平复白天兴奋感，在柔和淡出中自主入睡。',
      mix: { lullaby: 0.66, rain: 0.34 },
      guide: {
        wakeWindow: '单次清醒约 4-6 小时，15-18 月龄前后大多合并为午后 1 次 1.5-2 小时午睡。',
        sleepCues: '步态变慢容易磕碰、反复要求抱抱或寻找熟悉安抚物、情绪敏感易哭闹。',
        soothingSteps: [
          '晚间提前 30 分钟调暗全屋灯光并收起玩具，用温水洗漱与轻声交谈替代屏幕刺激。',
          '躺好后开启摇篮曲与温柔夜雨，轻声约定听着音乐闭眼休息，给予清晰平静的边界。',
          '音乐在 30 分钟后渐弱停止，若夜间翻身轻哼先等待 1-2 分钟，留出自主重新入睡的空间。'
        ],
        safetyTip: '身高接近 90 厘米或尝试翻越床栏时，建议更换低矮幼儿床并做好卧室内柜体防倾倒固定。'
      }
    },
    {
      id: '3-6y',
      range: '3-6 岁',
      tag: '学龄前',
      defaultMinutes: 30,
      tip: '学龄前儿童睡前想象力丰富、偶有怕黑情绪，温柔夜雨配轻缓海浪与淡雅摇篮曲，帮助大脑从白天兴奋平滑过渡到安稳入睡。',
      mix: { rain: 0.48, ocean: 0.36, lullaby: 0.42 },
      guide: {
        wakeWindow: '白天通常不再需要小睡或仅午休 30-60 分钟；若下午 3 点后才睡午觉，容易推迟晚间入睡。',
        sleepCues: '频繁拖延找水喝或要求再讲一个故事、情绪变得固执爱顶嘴、揉眼打哈欠或黏人寻求陪伴。',
        soothingSteps: [
          '睡前 45 分钟关闭平板与电视屏幕，用温水洗漱、亲子绘本和聊聊白天开心的小事帮大脑减速。',
          '若孩子怕黑，可开启极暗暖琥珀夜灯并播放温柔夜雨与轻缓摇篮曲，约定音乐渐弱后闭眼数呼吸。',
          '给予清晰温和的睡前边界与安全感（如固定拥抱和晚安句），避免在床上反复讲刺激情节的故事。'
        ],
        safetyTip: '保持卧室凉爽安静，避免夜间使用蓝光或冷白小夜灯影响褪黑素分泌；若偶发夜惊或做噩梦，先轻声安抚陪伴至情绪平复。'
      }
    }
  ];

  const TRACKS = [
    { id: 'womb', name: '子宫心跳', meta: '68 BPM 搏动', defaultVol: 0.65 },
    { id: 'brown', name: '布朗噪音', meta: '醇厚低频无刺音', defaultVol: 0.52 },
    { id: 'pink', name: '粉红噪音', meta: '均衡遮蔽突发声', defaultVol: 0.50 },
    { id: 'shush', name: '轻柔嘘声', meta: '模拟轻拍安抚', defaultVol: 0.38 },
    { id: 'rain', name: '温柔夜雨', meta: '窗外绵密细雨', defaultVol: 0.55 },
    { id: 'ocean', name: '微风海浪', meta: '缓慢潮汐呼吸', defaultVol: 0.48 },
    { id: 'warmpad', name: '暖音长垫', meta: '绵长和音无旋律', defaultVol: 0.50 },
    { id: 'crickets', name: '夏夜虫鸣', meta: '远处轻柔蟋蟀', defaultVol: 0.42 },
    // group: 'melody' 的旋律同时只播一首，避免调子互相打架
    { id: 'musicbox', name: '八音盒', meta: '慢速小星星', defaultVol: 0.60, group: 'melody' },
    { id: 'lullaby', name: '摇篮曲', meta: '柔音勃拉姆斯', defaultVol: 0.64, group: 'melody' },
    { id: 'hum', name: '轻声哼唱', meta: '民谣小宝贝别哭', defaultVol: 0.60, group: 'melody' },
    { id: 'mobile', name: '床铃', meta: '舒伯特摇篮曲', defaultVol: 0.58, group: 'melody' },
    { id: 'harp', name: '竖琴', meta: '帕赫贝尔卡农', defaultVol: 0.58, group: 'melody' },
    { id: 'piano', name: '轻柔钢琴', meta: '法国童谣月光下', defaultVol: 0.58, group: 'melody' },
    { id: 'kalimba', name: '拇指琴', meta: '江南小调茉莉花', defaultVol: 0.58, group: 'melody' }
  ];

  const SCENE_RECIPES = [
    {
      id: 'colic',
      name: '肠胀气安抚',
      subtitle: '心跳嘘声包裹哭闹',
      minutes: 45,
      toneWarmth: 'deep',
      mix: { womb: 0.74, shush: 0.52, brown: 0.56 }
    },
    {
      id: 'nap',
      name: '小睡接觉',
      subtitle: '平缓遮蔽白天动静',
      minutes: 45,
      toneWarmth: 'standard',
      mix: { pink: 0.54, rain: 0.56 }
    },
    {
      id: 'ritual',
      name: '睡前仪式',
      subtitle: '固定旋律培养睡意',
      minutes: 30,
      toneWarmth: 'standard',
      mix: { musicbox: 0.60, ocean: 0.38 }
    },
    {
      id: 'dawn',
      name: '凌晨接觉',
      subtitle: '深沉低频防早醒',
      minutes: 60,
      toneWarmth: 'deep',
      mix: { brown: 0.60, ocean: 0.42, womb: 0.36 }
    },
    {
      id: 'travel',
      name: '外出遮噪',
      subtitle: '推车安全座椅隔音',
      minutes: 0,
      toneWarmth: 'standard',
      mix: { pink: 0.62, brown: 0.48 }
    },
    {
      id: 'nightfeed',
      name: '夜喂复睡',
      subtitle: '柔音摇篮助再入睡',
      minutes: 30,
      toneWarmth: 'deep',
      mix: { lullaby: 0.54, rain: 0.42 }
    },
    {
      id: 'hum-hold',
      name: '抱睡哼唱',
      subtitle: '轻声哼唱陪着入睡',
      minutes: 30,
      toneWarmth: 'deep',
      mix: { hum: 0.58, warmpad: 0.30 }
    },
    {
      id: 'summer-night',
      name: '夏夜床铃',
      subtitle: '摇篮曲伴远处虫鸣',
      minutes: 30,
      toneWarmth: 'standard',
      mix: { mobile: 0.56, crickets: 0.32 }
    }
  ];

  const SLEEP_FAQ = [
    {
      q: '白噪音放多大音量合适，手机该摆在哪里？',
      a: '请将手机放在距离婴儿床头至少 1-2 米的稳固台面上，不要放入婴儿床内或紧贴耳边。宝宝耳畔音量宜控制在 50 分贝以内，约相当于轻柔淋浴或窗外小雨的响度；安静卧室中通常将主音量调至 40%-60% 即可。'
    },
    {
      q: '应该定时渐弱关闭，还是整晚持续播放？',
      a: '日常夜晚建议设定 30-45 分钟定时淡出，在宝宝进入深睡眠后回归自然安静。若遇到肠胀气夜醒、临街嘈杂、节庆声响或外出住宿等环境干扰较大的时刻，可开启持续播放并打开夜深柔音滤除高频，待环境平稳后再恢复定时。'
    },
    {
      q: '长期使用白噪音会产生依赖、以后难戒除吗？',
      a: '白噪音属于温和的睡眠环境提示，满 6 个月后睡眠节律趋于成熟，可用阶梯减量法平稳撤出：每 3-4 天将主音量调低约 10%，同时把定时从 45 分钟依次缩短至 30 分钟、15 分钟，约 2 周即可自然过渡到安静入睡。'
    },
    {
      q: '夜间床头陪护有哪些需要留意的睡眠安全细节？',
      a: '请坚持仰卧入睡、同房不同床、偏硬平整床垫与清空床面四项原则：婴儿床内不放枕头、松软被褥、毛绒玩具或防撞床围，以合身睡袋替代盖被；室温保持在 20-22 摄氏度，电源线远离床栏，夜喂查看时间优先使用暖琥珀或暗赤红夜灯而非开顶灯。'
    },
    {
      q: '1-6 岁孩子怕黑、拖延入睡或偶发夜惊时怎么安抚？',
      a: '幼儿与学龄前儿童想象力活跃，睡前 45 分钟建议远离电子屏幕，改用温水洗漱、固定绘本与柔和声景建立安全感。若孩子怕黑，可开启极暗暖琥珀或暗赤红夜灯，避免冷白与蓝光抑制褪黑素分泌；遇到偶发夜惊或噩梦时，不必强行唤醒，只需轻声陪伴确认安全，待呼吸平稳后再继续入睡。'
    }
  ];

  /**
   * 阶梯减量计划：按「睡眠锦囊」里给出的撤出方法执行，
   * 每 3 天下调一档音量并缩短定时，约两周完成自然过渡。
   */
  const TAPER_STEPS = [
    { days: 0, volumeFactor: 1.00, minutes: 45, label: '第 1 步 · 原音量 · 45 分钟' },
    { days: 3, volumeFactor: 0.90, minutes: 30, label: '第 2 步 · 音量 -10% · 30 分钟' },
    { days: 6, volumeFactor: 0.80, minutes: 30, label: '第 3 步 · 音量 -20% · 30 分钟' },
    { days: 9, volumeFactor: 0.70, minutes: 15, label: '第 4 步 · 音量 -30% · 15 分钟' },
    { days: 12, volumeFactor: 0.60, minutes: 15, label: '第 5 步 · 音量 -40% · 15 分钟' },
    { days: 15, volumeFactor: 0.50, minutes: 15, label: '第 6 步 · 音量 -50% · 15 分钟' }
  ];

  window.XiaomianContent = {
    TAPER_STEPS: TAPER_STEPS,
    AGE_PRESETS: AGE_PRESETS,
    TRACKS: TRACKS,
    SCENE_RECIPES: SCENE_RECIPES,
    SLEEP_FAQ: SLEEP_FAQ
  };
})();
