import { useEffect, useState } from "react"
import { User } from "firebase/auth"

import { PARKING_LOT_STORAGE_KEY } from "../consts/storage-keys"
import { createParkingLotItem } from "../utils/parking-lot"
import { readStoredList, writeStoredList } from "../utils/storage"

import {
  deleteParkingItemFromFirestore,
  saveParkingItemToFirestore,
  subscribeToParkingLot,
} from "../../services/parking-lot"
import { ParkingLotItem } from "../../types"

const SYNC_FAILED = "Couldn't sync with your account. Your change is saved on this device."

export function useParkingLot(currentUser: User | null) {
  const [parkingLot, setParkingLot] = useState<ParkingLotItem[]>(() =>
    readStoredList<ParkingLotItem>(PARKING_LOT_STORAGE_KEY, [], "parking lot"),
  )
  const [parkingLotError, setParkingLotError] = useState<string | null>(null)
  const signedInUid = currentUser?.uid ?? null
  const [sessionUid, setSessionUid] = useState(signedInUid)
  if (signedInUid !== sessionUid) {
    setSessionUid(signedInUid)
    setParkingLot(
      signedInUid ? [] : readStoredList<ParkingLotItem>(PARKING_LOT_STORAGE_KEY, [], "parking lot"),
    )
  }

  useEffect(() => {
    if (!currentUser) return undefined

    localStorage.removeItem(PARKING_LOT_STORAGE_KEY)
    const unsubParking = subscribeToParkingLot(currentUser.uid, (remoteItems) => {
      setParkingLot(remoteItems)
    })

    return () => unsubParking()
  }, [currentUser])

  useEffect(() => {
    if (currentUser) return
    writeStoredList(PARKING_LOT_STORAGE_KEY, parkingLot)
  }, [parkingLot, currentUser])

  // A parked thought is local first, so a failed sync must not look like a
  // lost thought, and it must not surface as an unhandled rejection either.
  const addParkingLotItem = (text: string) => {
    const item = createParkingLotItem(text, currentUser?.uid)
    setParkingLot((prev) => [item, ...prev])
    if (!currentUser) return
    setParkingLotError(null)
    saveParkingItemToFirestore(currentUser.uid, item).catch(() => {
      setParkingLotError(SYNC_FAILED)
    })
  }

  const deleteParkingLotItem = (id: string) => {
    setParkingLot((prev) => prev.filter((p) => p.id !== id))
    if (!currentUser) return
    setParkingLotError(null)
    deleteParkingItemFromFirestore(currentUser.uid, id).catch(() => {
      setParkingLotError(SYNC_FAILED)
    })
  }

  return {
    parkingLot,
    parkingLotError,
    clearParkingLotError: () => setParkingLotError(null),
    addParkingLotItem,
    deleteParkingLotItem,
  }
}
