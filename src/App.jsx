import React, { useState, useEffect, useRef } from 'react';
import { Star, Trophy, RefreshCcw, CheckCircle, XCircle, Calculator, BookOpen, Languages } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- 1. 音效合成器 (无需下载MP3，直接生成声音) ---
const playSound = (type) => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === 'correct') {
    // 成功音效：清脆的高音 (叮~)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } else {
    // 失败音效：低沉的嗡嗡声 (Uh-oh)
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  }
};

// --- 2. 题库数据 (语文和英语的题目放在这) ---
const ENGLISH_DATA = [
  // --- 颜色 Colors ---
  { q: 'Apple', a: '苹果', opts: ['苹果', '香蕉', '梨子', '橙子'] },
  { q: 'Banana', a: '香蕉', opts: ['苹果', '香蕉', '葡萄', '西瓜'] },
  { q: 'Red', a: '红色', opts: ['红色', '蓝色', '绿色', '黄色'] },
  { q: 'Blue', a: '蓝色', opts: ['红色', '蓝色', '绿色', '黑色'] },
  { q: 'Green', a: '绿色', opts: ['黄色', '白色', '绿色', '紫色'] },
  { q: 'Yellow', a: '黄色', opts: ['红色', '黄色', '蓝色', '橙色'] },
  { q: 'Black', a: '黑色', opts: ['黑色', '白色', '灰色', '棕色'] },
  { q: 'White', a: '白色', opts: ['黑色', '白色', '红色', '蓝色'] },
  { q: 'Orange', a: '橙色', opts: ['橙色', '苹果', '紫色', '粉色'] },
  { q: 'Pink', a: '粉色', opts: ['粉色', '红色', '紫色', '黑色'] },

  // --- 动物 Animals ---
  { q: 'Cat', a: '猫', opts: ['狗', '猫', '鸟', '鱼'] },
  { q: 'Dog', a: '狗', opts: ['猫', '狗', '猪', '羊'] },
  { q: 'Tiger', a: '老虎', opts: ['狮子', '老虎', '猫', '豹子'] },
  { q: 'Lion', a: '狮子', opts: ['老虎', '狮子', '大象', '猴子'] },
  { q: 'Elephant', a: '大象', opts: ['大象', '老鼠', '长颈鹿', '熊猫'] },
  { q: 'Monkey', a: '猴子', opts: ['猴子', '兔子', '松鼠', '考拉'] },
  { q: 'Panda', a: '熊猫', opts: ['熊猫', '熊', '猫', '狗'] },
  { q: 'Bird', a: '鸟', opts: ['鸟', '鱼', '鸡', '鸭'] },
  { q: 'Fish', a: '鱼', opts: ['鱼', '虾', '螃蟹', '乌龟'] },
  { q: 'Duck', a: '鸭子', opts: ['鸡', '鸭子', '鹅', '鸟'] },
  { q: 'Pig', a: '猪', opts: ['猪', '羊', '牛', '马'] },
  { q: 'Cow', a: '奶牛', opts: ['奶牛', '羊', '猪', '马'] },
  { q: 'Sheep', a: '绵羊', opts: ['绵羊', '山羊', '牛', '猪'] },
  { q: 'Rabbit', a: '兔子', opts: ['兔子', '老鼠', '猫', '狗'] },
  { q: 'Snake', a: '蛇', opts: ['蛇', '龙', '虫', '鱼'] },
  { q: 'Horse', a: '马', opts: ['马', '牛', '羊', '鹿'] },
  { q: 'Bear', a: '熊', opts: ['熊', '熊猫', '狮子', '老虎'] },
  { q: 'Mouse', a: '老鼠', opts: ['老鼠', '猫', '兔子', '松鼠'] },
  { q: 'Chicken', a: '鸡', opts: ['鸡', '鸭', '鹅', '鸟'] },
  { q: 'Bee', a: '蜜蜂', opts: ['蜜蜂', '蝴蝶', '蜻蜓', '苍蝇'] },

  // --- 数字 Numbers ---
  { q: 'One', a: '一', opts: ['一', '二', '三', '十'] },
  { q: 'Two', a: '二', opts: ['一', '二', '三', '四'] },
  { q: 'Three', a: '三', opts: ['二', '三', '四', '五'] },
  { q: 'Four', a: '四', opts: ['三', '四', '五', '六'] },
  { q: 'Five', a: '五', opts: ['四', '五', '六', '七'] },
  { q: 'Six', a: '六', opts: ['五', '六', '七', '八'] },
  { q: 'Seven', a: '七', opts: ['六', '七', '八', '九'] },
  { q: 'Eight', a: '八', opts: ['七', '八', '九', '十'] },
  { q: 'Nine', a: '九', opts: ['八', '九', '十', '零'] },
  { q: 'Ten', a: '十', opts: ['九', '十', '十一', '百'] },
  { q: 'Eleven', a: '十一', opts: ['十一', '十二', '十', '一'] },
  { q: 'Twelve', a: '十二', opts: ['十一', '十二', '二十', '二'] },
  { q: 'Twenty', a: '二十', opts: ['十二', '二十', '三十', '二'] },

  // --- 家庭 Family ---
  { q: 'Father', a: '爸爸', opts: ['爸爸', '妈妈', '爷爷', '奶奶'] },
  { q: 'Mother', a: '妈妈', opts: ['爸爸', '妈妈', '姐姐', '阿姨'] },
  { q: 'Brother', a: '兄弟', opts: ['兄弟', '姐妹', '爸爸', '叔叔'] },
  { q: 'Sister', a: '姐妹', opts: ['兄弟', '姐妹', '妈妈', '阿姨'] },
  { q: 'Grandpa', a: '爷爷/外公', opts: ['爷爷/外公', '奶奶/外婆', '爸爸', '叔叔'] },
  { q: 'Grandma', a: '奶奶/外婆', opts: ['爷爷/外公', '奶奶/外婆', '妈妈', '阿姨'] },
  { q: 'Uncle', a: '叔叔/舅舅', opts: ['叔叔/舅舅', '阿姨', '爸爸', '爷爷'] },
  { q: 'Aunt', a: '阿姨/姑姑', opts: ['叔叔', '阿姨/姑姑', '妈妈', '奶奶'] },

  // --- 身体 Body ---
  { q: 'Head', a: '头', opts: ['头', '手', '脚', '脸'] },
  { q: 'Eye', a: '眼睛', opts: ['眼睛', '耳朵', '鼻子', '嘴巴'] },
  { q: 'Ear', a: '耳朵', opts: ['眼睛', '耳朵', '鼻子', '头发'] },
  { q: 'Nose', a: '鼻子', opts: ['眼睛', '耳朵', '鼻子', '嘴巴'] },
  { q: 'Mouth', a: '嘴巴', opts: ['眼睛', '耳朵', '鼻子', '嘴巴'] },
  { q: 'Hand', a: '手', opts: ['手', '脚', '腿', '胳膊'] },
  { q: 'Foot', a: '脚', opts: ['手', '脚', '头', '背'] },
  { q: 'Face', a: '脸', opts: ['脸', '头', '手', '头发'] },
  { q: 'Hair', a: '头发', opts: ['头发', '脸', '眉毛', '胡子'] },
  { q: 'Arm', a: '胳膊', opts: ['胳膊', '腿', '手', '脚'] },
  { q: 'Leg', a: '腿', opts: ['胳膊', '腿', '脚', '手'] },

  // --- 学校 School ---
  { q: 'Book', a: '书', opts: ['书', '笔', '尺子', '书包'] },
  { q: 'Pen', a: '钢笔', opts: ['钢笔', '铅笔', '尺子', '橡皮'] },
  { q: 'Pencil', a: '铅笔', opts: ['钢笔', '铅笔', '蜡笔', '尺子'] },
  { q: 'Ruler', a: '尺子', opts: ['书', '笔', '尺子', '橡皮'] },
  { q: 'Eraser', a: '橡皮', opts: ['橡皮', '尺子', '笔', '书'] },
  { q: 'Bag', a: '书包', opts: ['书包', '书', '桌子', '椅子'] },
  { q: 'Desk', a: '书桌', opts: ['书桌', '椅子', '黑板', '门'] },
  { q: 'Chair', a: '椅子', opts: ['书桌', '椅子', '地板', '床'] },
  { q: 'Teacher', a: '老师', opts: ['老师', '学生', '医生', '警察'] },
  { q: 'Student', a: '学生', opts: ['老师', '学生', '孩子', '朋友'] },
  { q: 'School', a: '学校', opts: ['学校', '家', '公园', '商店'] },

  // --- 食物 Food ---
  { q: 'Apple', a: '苹果', opts: ['苹果', '香蕉', '桃子', '瓜'] },
  { q: 'Egg', a: '鸡蛋', opts: ['鸡蛋', '面包', '牛奶', '肉'] },
  { q: 'Milk', a: '牛奶', opts: ['牛奶', '水', '果汁', '茶'] },
  { q: 'Bread', a: '面包', opts: ['面包', '米饭', '面条', '蛋糕'] },
  { q: 'Rice', a: '米饭', opts: ['米饭', '面条', '面包', '汤'] },
  { q: 'Noodles', a: '面条', opts: ['米饭', '面条', '饺子', '包子'] },
  { q: 'Water', a: '水', opts: ['水', '牛奶', '果汁', '可乐'] },
  { q: 'Cake', a: '蛋糕', opts: ['蛋糕', '面包', '饼干', '糖果'] },
  { q: 'Candy', a: '糖果', opts: ['糖果', '蛋糕', '水果', '巧克力'] },
  { q: 'Ice Cream', a: '冰淇淋', opts: ['冰淇淋', '蛋糕', '布丁', '酸奶'] },
  { q: 'Juice', a: '果汁', opts: ['果汁', '水', '牛奶', '啤酒'] },

  // --- 自然 Nature ---
  { q: 'Sun', a: '太阳', opts: ['太阳', '月亮', '星星', '云'] },
  { q: 'Moon', a: '月亮', opts: ['太阳', '月亮', '星星', '天空'] },
  { q: 'Star', a: '星星', opts: ['太阳', '月亮', '星星', '灯'] },
  { q: 'Rain', a: '雨', opts: ['雨', '雪', '风', '云'] },
  { q: 'Snow', a: '雪', opts: ['雨', '雪', '冰', '水'] },
  { q: 'Wind', a: '风', opts: ['雨', '雪', '风', '火'] },
  { q: 'Flower', a: '花', opts: ['花', '草', '树', '叶子'] },
  { q: 'Tree', a: '树', opts: ['花', '草', '树', '木头'] },
  { q: 'Grass', a: '草', opts: ['花', '草', '树', '土'] },

  // --- 动词 Verbs ---
  { q: 'Run', a: '跑', opts: ['跑', '走', '跳', '坐'] },
  { q: 'Jump', a: '跳', opts: ['跑', '走', '跳', '睡'] },
  { q: 'Walk', a: '走', opts: ['跑', '走', '飞', '游'] },
  { q: 'Swim', a: '游泳', opts: ['游泳', '跑步', '飞', '爬'] },
  { q: 'Fly', a: '飞', opts: ['飞', '跑', '走', '跳'] },
  { q: 'Eat', a: '吃', opts: ['吃', '喝', '睡', '玩'] },
  { q: 'Drink', a: '喝', opts: ['吃', '喝', '看', '听'] },
  { q: 'Sleep', a: '睡觉', opts: ['睡觉', '起床', '吃饭', '走路'] },
  { q: 'Look', a: '看', opts: ['看', '听', '说', '写'] },
  { q: 'Listen', a: '听', opts: ['看', '听', '闻', '吃'] },
  { q: 'Speak', a: '说', opts: ['说', '听', '看', '写'] },
  { q: 'Write', a: '写', opts: ['写', '画', '看', '读'] },

  // --- 形容词 Adjectives ---
  { q: 'Big', a: '大', opts: ['大', '小', '长', '短'] },
  { q: 'Small', a: '小', opts: ['大', '小', '多', '少'] },
  { q: 'Long', a: '长', opts: ['长', '短', '高', '矮'] },
  { q: 'Short', a: '短/矮', opts: ['长', '短/矮', '大', '小'] },
  { q: 'Good', a: '好', opts: ['好', '坏', '美', '丑'] },
  { q: 'Bad', a: '坏', opts: ['好', '坏', '快', '慢'] },
  { q: 'Happy', a: '快乐', opts: ['快乐', '悲伤', '生气', '害怕'] },
  { q: 'Sad', a: '悲伤', opts: ['快乐', '悲伤', '兴奋', '累'] },
  { q: 'Hot', a: '热', opts: ['热', '冷', '暖', '凉'] },
  { q: 'Cold', a: '冷', opts: ['热', '冷', '快', '慢'] },
  { q: 'Fast', a: '快', opts: ['快', '慢', '高', '低'] },
  { q: 'Slow', a: '慢', opts: ['快', '慢', '好', '坏'] },
];

const CHINESE_DATA = [
  // --- 古诗填空 Poetry ---
  { q: '床前明月__', a: '光', opts: ['光', '广', '关', '岗'] },
  { q: '疑是地上__', a: '霜', opts: ['霜', '双', '水', '雪'] },
  { q: '举头望明__', a: '月', opts: ['月', '日', '目', '田'] },
  { q: '低头思故__', a: '乡', opts: ['乡', '香', '相', '向'] },
  { q: '白日依山__', a: '尽', opts: ['尽', '进', '近', '金'] },
  { q: '黄河入海__', a: '流', opts: ['流', '留', '柳', '楼'] },
  { q: '欲穷千里__', a: '目', opts: ['目', '木', '暮', '路'] },
  { q: '更上一层__', a: '楼', opts: ['楼', '流', '路', '漏'] },
  { q: '锄禾日当__', a: '午', opts: ['午', '无', '五', '舞'] },
  { q: '汗滴禾下__', a: '土', opts: ['土', '涂', '图', '肚'] },
  { q: '谁知盘中__', a: '餐', opts: ['餐', '参', '惨', '菜'] },
  { q: '粒粒皆辛__', a: '苦', opts: ['苦', '库', '枯', '哭'] },
  { q: '春眠不觉__', a: '晓', opts: ['晓', '小', '笑', '少'] },
  { q: '处处闻啼__', a: '鸟', opts: ['鸟', '岛', '乌', '马'] },
  { q: '夜来风雨__', a: '声', opts: ['声', '生', '升', '身'] },
  { q: '花落知多__', a: '少', opts: ['少', '小', '绍', '哨'] },
  { q: '离离原上__', a: '草', opts: ['草', '操', '早', '吵'] },
  { q: '一岁一枯__', a: '荣', opts: ['荣', '容', '融', '绒'] },
  { q: '野火烧不__', a: '尽', opts: ['尽', '进', '近', '禁'] },
  { q: '春风吹又__', a: '生', opts: ['生', '声', '升', '身'] },
  { q: '鹅鹅鹅，曲项向__歌', a: '天', opts: ['天', '地', '水', '人'] },
  { q: '白毛浮绿__', a: '水', opts: ['水', '睡', '谁', '税'] },
  { q: '红掌拨清__', a: '波', opts: ['波', '拨', '玻', '坡'] },
  { q: '危楼高百__', a: '尺', opts: ['尺', '吃', '齿', '迟'] },
  { q: '手可摘星__', a: '辰', opts: ['辰', '晨', '沉', '尘'] },

  // --- 汉字与常识 Characters & Common Sense ---
  { q: '“人”字怎么写？', a: '人', opts: ['人', '入', '八', '大'] },
  { q: '“大”加一笔是？', a: '天', opts: ['天', '人', '口', '日'] },
  { q: '“日”加一笔是？', a: '目', opts: ['目', '月', '口', '一'] },
  { q: '“口”加一笔是？', a: '日', opts: ['日', '田', '目', '古'] },
  { q: '“木”加一笔是？', a: '禾', opts: ['禾', '米', '林', '森'] },
  { q: '“十”加一笔是？', a: '土', opts: ['土', '口', '一', '人'] },
  { q: '天上飞的是？', a: '鸟', opts: ['鸟', '鱼', '狗', '猫'] },
  { q: '水里游的是？', a: '鱼', opts: ['鱼', '鸟', '兔子', '鸡'] },
  { q: '地上跑的是？', a: '马', opts: ['马', '鱼', '鹰', '云'] },
  { q: '冬天会下？', a: '雪', opts: ['雪', '花', '草', '叶'] },
  { q: '过马路要看？', a: '红绿灯', opts: ['红绿灯', '手机', '天空', '书'] },
  { q: '吃饭用什么？', a: '筷子', opts: ['筷子', '铅笔', '尺子', '书'] },
  { q: '写字用什么？', a: '铅笔', opts: ['铅笔', '勺子', '筷子', '杯子'] },
  { q: '一年有几个季节？', a: '四个', opts: ['四个', '三个', '五个', '十二个'] },
  { q: '一周有几天？', a: '七天', opts: ['七天', '五天', '六天', '十天'] },
  { q: '中国的国旗是？', a: '五星红旗', opts: ['五星红旗', '星条旗', '米字旗', '红旗'] },

  // --- 反义词 Antonyms ---
  { q: '“大”的反义词是？', a: '小', opts: ['小', '多', '少', '高'] },
  { q: '“多”的反义词是？', a: '少', opts: ['少', '小', '无', '低'] },
  { q: '“上”的反义词是？', a: '下', opts: ['下', '低', '底', '后'] },
  { q: '“左”的反义词是？', a: '右', opts: ['右', '有', '又', '友'] },
  { q: '“黑”的反义词是？', a: '白', opts: ['白', '红', '光', '亮'] },
  { q: '“长”的反义词是？', a: '短', opts: ['短', '小', '矮', '少'] },
  { q: '“高”的反义词是？', a: '矮', opts: ['矮', '低', '短', '瘦'] },
  { q: '“冷”的反义词是？', a: '热', opts: ['热', '暖', '温', '烫'] },
  { q: '“快”的反义词是？', a: '慢', opts: ['慢', '迟', '缓', '停'] },
  { q: '“进”的反义词是？', a: '出', opts: ['出', '去', '退', '回'] },
  { q: '“开”的反义词是？', a: '关', opts: ['关', '闭', '合', '封'] },
  { q: '“哭”的反义词是？', a: '笑', opts: ['笑', '乐', '喜', '闹'] },
  { q: '“天”的反义词是？', a: '地', opts: ['地', '土', '海', '水'] },
  { q: '“早”的反义词是？', a: '晚', opts: ['晚', '迟', '夜', '午'] },
  { q: '“轻”的反义词是？', a: '重', opts: ['重', '沉', '大', '多'] },

  // --- 量词搭配 Measure Words ---
  { q: '一__牛', a: '头', opts: ['头', '只', '个', '条'] },
  { q: '一__鸟', a: '只', opts: ['只', '头', '个', '双'] },
  { q: '一__马', a: '匹', opts: ['匹', '头', '只', '个'] },
  { q: '一__书', a: '本', opts: ['本', '张', '个', '支'] },
  { q: '一__笔', a: '支', opts: ['支', '根', '个', '把'] },
  { q: '一__树', a: '棵', opts: ['棵', '颗', '个', '根'] },
  { q: '一__糖', a: '颗', opts: ['颗', '棵', '个', '块'] },
  { q: '一__鱼', a: '条', opts: ['条', '只', '个', '头'] },
  { q: '一__人', a: '个', opts: ['个', '只', '头', '条'] },
  { q: '一__车', a: '辆', opts: ['辆', '个', '架', '艘'] },
  { q: '一__纸', a: '张', opts: ['张', '本', '个', '片'] },
  { q: '一__云', a: '朵', opts: ['朵', '片', '个', '张'] },
  { q: '一__鞋', a: '双', opts: ['双', '只', '个', '对'] },
  { q: '一__水', a: '杯', opts: ['杯', '个', '只', '件'] },
  { q: '一__衣', a: '件', opts: ['件', '个', '只', '条'] },
  
  // --- 英译中 English to Chinese ---
  { q: 'sky (翻译)', a: '天', opts: ['天', '地', '人', '水'] },
  { q: 'water (翻译)', a: '水', opts: ['火', '水', '木', '土'] },
  { q: 'fire (翻译)', a: '火', opts: ['火', '水', '风', '土'] },
  { q: 'moon (翻译)', a: '月亮', opts: ['月亮', '太阳', '星星', '灯'] },
  { q: 'hand (翻译)', a: '手', opts: ['手', '脚', '头', '脸'] },
  { q: 'happy (翻译)', a: '快乐', opts: ['快乐', '悲伤', '生气', '累'] },
  { q: 'school (翻译)', a: '学校', opts: ['学校', '家', '公园', '书'] },
  { q: 'friend (翻译)', a: '朋友', opts: ['朋友', '老师', '学生', '敌人'] },
  { q: 'game (翻译)', a: '游戏', opts: ['游戏', '作业', '书', '笔'] },
];

// --- 3. 题目生成逻辑 ---
const generateProblem = (subject, grade) => {
  // === 数学逻辑 ===
  if (subject === 'math') {
    let num1, num2, operator, answer;
    const operators = grade === 1 ? ['+', '-'] : ['+', '-', '×'];
    operator = operators[Math.floor(Math.random() * operators.length)];

    if (grade === 1) { // 1年级 20以内
      if (operator === '+') {
        num1 = Math.floor(Math.random() * 11);
        num2 = Math.floor(Math.random() * (21 - num1));
      } else {
        num1 = Math.floor(Math.random() * 21);
        num2 = Math.floor(Math.random() * (num1 + 1));
      }
    } else { // 2年级 100以内
      if (operator === '×') {
        num1 = Math.floor(Math.random() * 9) + 1;
        num2 = Math.floor(Math.random() * 9) + 1;
      } else {
        num1 = Math.floor(Math.random() * 51);
        num2 = Math.floor(Math.random() * 50);
      }
    }

    if (operator === '+') answer = num1 + num2;
    else if (operator === '-') answer = num1 - num2;
    else if (operator === '×') answer = num1 * num2;

    let options = new Set([answer]);
    while (options.size < 4) {
      let fake = Math.random() > 0.5 ? answer + Math.floor(Math.random() * 5) + 1 : answer - Math.floor(Math.random() * 5) - 1;
      if (fake >= 0) options.add(fake);
    }

    return {
      text: `${num1} ${operator} ${num2} = ?`,
      answer: answer,
      options: Array.from(options).sort(() => Math.random() - 0.5)
    };
  } 
  
  // === 英语逻辑 (随机抽取) ===
  else if (subject === 'english') {
    const item = ENGLISH_DATA[Math.floor(Math.random() * ENGLISH_DATA.length)];
    return { text: item.q, answer: item.a, options: item.opts.sort(() => Math.random() - 0.5) };
  } 
  
  // === 语文逻辑 (随机抽取) ===
  else if (subject === 'chinese') {
    const item = CHINESE_DATA[Math.floor(Math.random() * CHINESE_DATA.length)];
    return { text: item.q, answer: item.a, options: item.opts.sort(() => Math.random() - 0.5) };
  }
};

// --- 4. 主程序组件 ---
function App() {
  const [gameState, setGameState] = useState('menu'); 
  const [subject, setSubject] = useState('math'); // math, english, chinese
  const [grade, setGrade] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [problem, setProblem] = useState(null);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState(null); // correct, wrong
  const [shake, setShake] = useState(false); // 震动动画控制

  // 颜色主题配置
  const THEMES = {
    math: { bg: 'bg-blue-50', main: 'text-blue-600', btn: 'bg-blue-500 hover:bg-blue-600', light: 'bg-blue-100', border: 'border-blue-200' },
    english: { bg: 'bg-purple-50', main: 'text-purple-600', btn: 'bg-purple-500 hover:bg-purple-600', light: 'bg-purple-100', border: 'border-purple-200' },
    chinese: { bg: 'bg-red-50', main: 'text-red-600', btn: 'bg-red-500 hover:bg-red-600', light: 'bg-red-100', border: 'border-red-200' }
  };
  const currentTheme = THEMES[subject];

  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) endGame();
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const startGame = (selSubject, selGrade) => {
    setSubject(selSubject);
    setGrade(selGrade);
    setScore(0);
    setStreak(0);
    setTimeLeft(60);
    setGameState('playing');
    setProblem(generateProblem(selSubject, selGrade));
  };

  const handleAnswer = (option) => {
    if (option === problem.answer) {
      // 答对
      playSound('correct');
      setScore(score + 10 + (streak * 2));
      setStreak(streak + 1);
      setFeedback('correct');
      if (streak > 2) confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      
      setTimeout(() => {
        setFeedback(null);
        setProblem(generateProblem(subject, grade));
      }, 500);
    } else {
      // 答错
      playSound('wrong');
      setStreak(0);
      setFeedback('wrong');
      setShake(true); // 触发震动
      setTimeout(() => {
        setFeedback(null);
        setShake(false);
      }, 500);
    }
  };

  const endGame = () => {
    setGameState('finished');
    if (score > 50) confetti();
  };

  // --- 菜单界面 ---
  if (gameState === 'menu') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 font-sans">
        <h1 className="text-5xl font-black text-slate-700 mb-10 tracking-wider">
          全科探险岛 🚀
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
          {/* 数学卡片 */}
          <div className="bg-white p-6 rounded-3xl shadow-xl border-b-8 border-blue-200 hover:-translate-y-2 transition-transform">
            <div className="flex justify-center mb-4"><Calculator className="w-16 h-16 text-blue-500" /></div>
            <h2 className="text-2xl font-bold text-center text-slate-700 mb-4">数学 Math</h2>
            <div className="space-y-3">
              <button onClick={() => startGame('math', 1)} className="w-full py-3 bg-blue-400 hover:bg-blue-500 text-white font-bold rounded-xl shadow">一年级 (计算)</button>
              <button onClick={() => startGame('math', 2)} className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow">二年级 (乘法)</button>
            </div>
          </div>

          {/* 英语卡片 */}
          <div className="bg-white p-6 rounded-3xl shadow-xl border-b-8 border-purple-200 hover:-translate-y-2 transition-transform">
            <div className="flex justify-center mb-4"><Languages className="w-16 h-16 text-purple-500" /></div>
            <h2 className="text-2xl font-bold text-center text-slate-700 mb-4">英语 English</h2>
            <div className="space-y-3">
              <button onClick={() => startGame('english', 1)} className="w-full py-3 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-xl shadow">开始挑战</button>
            </div>
          </div>

          {/* 语文卡片 */}
          <div className="bg-white p-6 rounded-3xl shadow-xl border-b-8 border-red-200 hover:-translate-y-2 transition-transform">
            <div className="flex justify-center mb-4"><BookOpen className="w-16 h-16 text-red-500" /></div>
            <h2 className="text-2xl font-bold text-center text-slate-700 mb-4">语文 Chinese</h2>
            <div className="space-y-3">
              <button onClick={() => startGame('chinese', 1)} className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow">古诗与常识</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- 结算界面 ---
  if (gameState === 'finished') {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-4 ${currentTheme.bg}`}>
        <div className="bg-white p-10 rounded-3xl shadow-2xl text-center max-w-md w-full border-4 border-slate-200">
          <Trophy className="w-24 h-24 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-slate-700 mb-2">挑战结束！</h2>
          <p className="text-slate-500">最终得分</p>
          <div className={`text-6xl font-black my-6 ${currentTheme.main}`}>{score}</div>
          <button onClick={() => setGameState('menu')} className="flex items-center justify-center gap-2 w-full bg-slate-700 text-white text-xl font-bold py-3 rounded-xl hover:bg-slate-800 transition">
            <RefreshCcw /> 返回主菜单
          </button>
        </div>
      </div>
    );
  }

  // --- 游戏界面 ---
  return (
    <div className={`min-h-screen flex flex-col items-center pt-8 px-4 font-sans transition-colors duration-500 ${currentTheme.bg}`}>
      {/* 状态栏 */}
      <div className="w-full max-w-xl flex justify-between items-center mb-8 bg-white/80 backdrop-blur p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 text-yellow-500 font-bold text-xl">
          <Star className="fill-current" /> {score}
        </div>
        <div className={`text-2xl font-bold font-mono ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-slate-700'}`}>
          {timeLeft}s
        </div>
      </div>

      {/* 题目卡片 (带震动动画) */}
      <div className={`relative w-full max-w-xl bg-white rounded-3xl shadow-xl p-8 mb-8 text-center border-b-8 transition-all duration-300 ${shake ? 'translate-x-[-10px] translate-x-[10px] animate-pulse border-red-300' : currentTheme.border}`}>
        {feedback === 'correct' && (
          <div className="absolute inset-0 flex items-center justify-center bg-green-100/90 rounded-3xl z-10 animate-in zoom-in duration-200">
            <CheckCircle className="w-24 h-24 text-green-500" />
          </div>
        )}
        {feedback === 'wrong' && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-100/90 rounded-3xl z-10 animate-in zoom-in duration-200">
            <XCircle className="w-24 h-24 text-red-500" />
          </div>
        )}

        <h2 className="text-slate-400 font-bold mb-4 uppercase tracking-widest text-sm">Question</h2>
        <div className="text-5xl md:text-6xl font-black text-slate-700 py-4 break-words">
          {problem ? problem.text : '...'}
        </div>
      </div>

      {/* 选项按钮 */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-xl">
        {problem && problem.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswer(option)}
            className={`${currentTheme.light} ${currentTheme.main} hover:brightness-95 text-2xl md:text-3xl font-bold py-6 rounded-2xl shadow-sm border-b-4 border-black/5 active:border-b-0 active:translate-y-1 transition-all`}
          >
            {option}
          </button>
        ))}
      </div>
      
      {streak > 1 && (
        <div className={`mt-8 ${currentTheme.main} font-black text-2xl animate-bounce bg-white px-6 py-2 rounded-full shadow-lg`}>
          🔥 {streak} 连对！ x{Math.min(streak, 5)}倍得分
        </div>
      )}
    </div>
  );
}

export default App;