export const ingredients = {
  beans: { en: 'Coffee beans', zh: '咖啡豆', icon: '🫘' },
  milk: { en: 'Milk', zh: '牛奶', icon: '🥛' },
  mix: { en: 'Baking mix', zh: '烘焙粉', icon: '🌾' },
  berries: { en: 'Strawberries', zh: '草莓', icon: '🍓' },
}
export type Ingredient = keyof typeof ingredients
export const ingredientIds = Object.keys(ingredients) as Ingredient[]
export type Shelves = Record<Ingredient, number>
export const emptyShelves = (): Shelves => ({ beans: 0, milk: 0, mix: 0, berries: 0 })
export type Pantry = {
  shelves: Shelves
  budget: number
  openingBudget: number | null
  quickOrder: boolean
}

export const recipes = {
  coffee: { uses: ['beans', 'milk'], minutes: 15, water: true },
  cake: { uses: ['mix', 'berries'], minutes: 30, water: false },
  shake: { uses: ['milk', 'berries'], minutes: 15, water: false },
  bread: { uses: ['mix'], minutes: 15, water: true },
} as const

export function validPantry(value: Pantry) {
  const count = (n: number) => Number.isSafeInteger(n) && n >= 0
  return (
    !!value.shelves &&
    ingredientIds.every((id) => count(value.shelves[id])) &&
    count(value.budget) &&
    (value.openingBudget === null || count(value.openingBudget)) &&
    typeof value.quickOrder === 'boolean'
  )
}
