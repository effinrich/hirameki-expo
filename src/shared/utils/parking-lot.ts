import { ParkingLotItem } from "../../types"

export function createParkingLotItem(text: string, userId: string | undefined): ParkingLotItem {
  return {
    id: `parking_${Date.now()}`,
    userId,
    text,
    createdAt: new Date().toISOString(),
  }
}

export function restoreParkingItem(
  items: ParkingLotItem[],
  item: ParkingLotItem,
): ParkingLotItem[] {
  return items.some((existing) => existing.id === item.id) ? items : [item, ...items]
}
