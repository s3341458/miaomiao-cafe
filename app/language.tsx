import { createContext, useContext } from 'react'
import { Languages } from 'lucide-react'
import { pets } from '../game/cafe'
import type { Language } from '../game/sound'

export const LanguageContext = createContext({ language: 'en' as Language, switchLanguage: () => {} })

const english: Record<string, string> = {
  客人摸猫: 'Cat visit',
  猫粮铺: 'Cat food',
  兽医诊室: 'Vet clinic',
  收银台: 'Cash register',
  领养与扩建: 'Adopt & expand',
  '解锁新猫咪！': 'New cat unlocked!',
  领养猫咪: 'Adopt a cat',
  今天不亏钱: 'Break even',

  '发现隐藏贴纸！': 'You found a sticker!',
  探索贴纸册: 'Sticker Book',
  追玩具: 'Catch the toy',
  进货商店: 'Supply shop',
  经营账本: 'Ledger',
  '今天收工啦？': 'Close for today?',
  游戏设置: 'Settings',
  今日任务: 'Daily goals',
  租下花园露台: 'Rent the garden',
  猫咪图鉴: 'My cats',
  小店长手册: 'How to play',
  重新开始: 'Restart',
  '重新开始？': 'Start over?',
  露台草莓园: 'Berry patch',
  小份食材: 'Small pack',
  '3 份，每份 1 枚': '3 supplies, 1 coin each',
  大份食材: 'Big pack',
  '6 份，省 1 枚': '6 supplies, save 1 coin',
  快速烤箱: 'Speedy oven',
  '永久快 15 分钟，电费每天加 1': 'Save 15 min per order. Power costs 1 more a day.',

  咖啡大厅: 'Café',
  甜点厨房: 'Kitchen',
  猫咪乐园: 'Cat Room',
  花园露台: 'Garden',
  小桃: 'Peach',
  乐乐: 'Leo',
  小晴: 'Sunny',
  林爷爷: 'Mr Lin',
  米娅: 'Mia',
  小宇: 'Max',
  猫爪拿铁: 'Paw Latte',
  草莓蛋糕: 'Berry Cake',
  草莓奶昔: 'Berry Shake',
  牛角面包: 'Croissant',
  最喜欢追红毛线球: 'Loves chasing red yarn',
  轻轻摸头就会呼噜呼噜: 'Purrs when you pat her head',
  听到铃铛就会跑过来: 'Runs over when a bell rings',
  喜欢在窗边晒太阳: 'Loves sunny windows',
  总能第一个找到玩具: 'Always finds the toys first',
  喜欢跟着小店长散步: 'Follows you everywhere',
  见到客人就会招手: 'Waves to every guest',
  最爱把爪爪藏起来: 'Tucks those little paws away',
  喜欢闻花园里的叶子: 'Loves sniffing garden leaves',
  睡着了也会摇尾巴: 'Wags a tail while asleep',
  是一只跳远小冠军: 'A champion long jumper',
  戴上皇冠就开始巡店: 'Patrols the café in a crown',
  初次开张: 'Opening Day',
  陪猫玩耍: 'Playtime',
  进货小能手: 'Stock Up',
  花园下午茶: 'Garden Tea',
  交个朋友: 'Make Friends',
  精打细算: 'Smart Spending',
  草莓丰收: 'Berry Harvest',
  人气乐园: 'Popular Paws',
  露台派对: 'Garden Party',
  小小会计师: 'Money Wizard',
  金牌店长: 'Café Champion',
  接待客人: 'Guests served',
  乐园陪玩: 'Play sessions',
  采购食材: 'Supplies bought',
  露台送餐: 'Garden orders',
  采摘草莓: 'Berry harvests',
  净赚金币: 'Coins earned after costs',
  开张日: 'Opening Day',
  甜点节: 'Cake Day',
  猫咪运动会: 'Kitty Games',
  草莓丰收日: 'Berry Day',
  面包节: 'Bakery Day',
  花园茶会: 'Garden Tea Party',
  '第一天先学会接单、做餐和收钱。': 'Take orders, make treats and collect coins.',
  '每单只要有草莓蛋糕，就多赚 2 枚。试试换一单。':
    'Earn 2 extra coins for each order with cake. Try swapping orders!',
  '乐园每次陪玩多赚 2 枚，记得给猫咪留时间。':
    'Each play session earns 2 extra coins. Save some time for the cats!',
  '露台今天收获 6 份食材，种下后 1 小时成熟。': 'Pick 6 supplies in the garden one hour after planting.',
  '每单只要有牛角面包，就多赚 2 枚。试试换一单。':
    'Earn 2 extra coins for each order with a croissant. Try swapping orders!',
  '每份送到露台的订单，今天额外多赚 2 枚。': 'Earn 2 more coins on every garden order today.',
  想在大厅吃: 'Seat me inside',
  想看猫咪玩: 'Play with a cat',
  想坐在露台: 'Garden seat, please',
  喜欢亮堂堂的大厅: 'Café lights on',
  想摸摸猫咪: 'Pet a kitten',
  喜欢安静的自然光: 'Café lights off',
  招财喵: 'Lucky Paws',
  冰箱里的惊喜: 'Fridge Surprise',
  猫咪的梦: 'Sweet Dreams',
  喷泉许愿: 'Wishing Fountain',
  '墙上那张笑脸喜欢被挠三次。': 'Give the smiling face on the wall three pats.',
  '厨房暗下来，冰箱里藏着什么？': 'What hides in the fridge when the kitchen is dark?',
  '在乐园扔毛线球，再点猫爬架。': 'Throw the yarn in the Cat Room, then tap the cat tree.',
  '草莓丰收后，去摸摸喷水的小猫。': 'After picking berries, tap the cat on the fountain.',
  '喵喵喵！招财猫送你一颗星星。': 'Meow! The lucky cat gave you a star.',
  '关灯后，一块小蛋糕在发光！': 'A cake glows in the dark!',
  '猫咪梦见了蓝色的小鱼！': 'Our sleepy kitten is dreaming of a blue fish!',
  '一颗爱心从喷泉里跳了出来！': 'A heart popped out of the fountain!',
}
export function useLanguage() {
  const { language, switchLanguage } = useContext(LanguageContext)
  const en = language === 'en'
  return {
    en,
    switchLanguage,
    cat: (id: number) => pets[id][en ? 1 : 0],
    t: (zh: string) => (en ? (english[zh] ?? zh) : zh),
  }
}
export function LanguageButton() {
  const { en, switchLanguage } = useLanguage()
  return (
    <button type="button" className="language pill" lang={en ? 'zh-CN' : 'en'} onClick={switchLanguage}>
      <Languages aria-hidden="true" />
      {en ? '中文' : 'English'}
    </button>
  )
}
