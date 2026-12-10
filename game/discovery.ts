import { type Game, type Room } from './cafe'

export const secrets = [
  {
    room: 'cafe',
    name: '招财喵',
    hint: '墙上那张笑脸喜欢被挠三次。',
    prize: 'star',
    line: '喵喵喵！招财猫送你一颗星星。',
  },
  {
    room: 'kitchen',
    name: '冰箱里的惊喜',
    hint: '厨房暗下来，冰箱里藏着什么？',
    prize: 'cake',
    line: '关灯后，一块小蛋糕在发光！',
  },
  {
    room: 'lounge',
    name: '桥上的梦',
    hint: '让红毛线球去找吊桥上睡觉的猫。',
    prize: 'fish',
    line: '它正梦见一条蓝色的小鱼！',
  },
  {
    room: 'garden',
    name: '喷泉许愿',
    hint: '草莓丰收后，去摸摸喷水的小猫。',
    prize: 'heart',
    line: '一颗爱心从喷泉里跳了出来！',
  },
] as const
export function discover(s: Game, index: number, active: number) {
  if (!secrets[index] || s.secrets.includes(index) || s.room !== secrets[index].room) return s
  return { ...s, secrets: [...s.secrets, index], hats: s.hats.map((h, i) => (i === active ? index : h)) }
}
export function flip(s: Game, room: Room) {
  if (room === 'garden') return s
  return { ...s, lights: { ...s.lights, [room]: !s.lights[room] } }
}
