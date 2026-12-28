import { guestParkingLotCollection } from "./guest-parking-lot-collection"
import { guestTasksCollection } from "./guest-tasks-collection"

export async function clearGuestData(): Promise<void> {
  await Promise.all([guestTasksCollection.preload(), guestParkingLotCollection.preload()])
  const deletions: Promise<unknown>[] = []
  for (const task of guestTasksCollection.toArray) {
    deletions.push(guestTasksCollection.delete(task.id).isPersisted.promise)
  }
  for (const thought of guestParkingLotCollection.toArray) {
    deletions.push(guestParkingLotCollection.delete(thought.id).isPersisted.promise)
  }
  await Promise.all(deletions)
}
