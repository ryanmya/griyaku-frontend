import { useState, type Dispatch, type SetStateAction } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { HostPropertyDetails } from "../api/properties"
import { roomDetailsEditSchema, type RoomDetailsEditValues } from "../schemas"

type Room = HostPropertyDetails["rooms"][number]

type RoomEditorState = {
  propertyLoadKey: string
  selectedRoomId: string | null
  activePictureIndex: number
  removedPictureIds: Record<string, string[]>
  newPhotoFiles: Record<string, (File | null)[]>
  roomToDelete: Room | null
}

function createRoomEditorState(propertyLoadKey: string): RoomEditorState {
  return {
    propertyLoadKey,
    selectedRoomId: null,
    activePictureIndex: 0,
    removedPictureIds: {},
    newPhotoFiles: {},
    roomToDelete: null,
  }
}

export function useRoomEditor(
  rooms: Room[],
  propertyLoadKey: string,
  onRemoveRoom: (roomId: string) => void,
) {
  const [storedState, setStoredState] = useState(() => createRoomEditorState(propertyLoadKey))
  const state =
    storedState.propertyLoadKey === propertyLoadKey
      ? storedState
      : createRoomEditorState(propertyLoadKey)
  const roomForm = useForm<RoomDetailsEditValues>({
    resolver: zodResolver(roomDetailsEditSchema),
    defaultValues: { name: "", description: "", basePrice: "", capacity: "" },
  })
  const selectedRoom = rooms.find((room) => room.id === state.selectedRoomId)
  const visibleSelectedRoomPictures = selectedRoom
    ? selectedRoom.pictures.filter(
        (picture) => !(state.removedPictureIds[selectedRoom.id] ?? []).includes(picture.id),
      )
    : []
  const activeRoomPicture =
    visibleSelectedRoomPictures[state.activePictureIndex] ?? visibleSelectedRoomPictures[0]

  const updateState = (updater: (current: RoomEditorState) => RoomEditorState) => {
    setStoredState((current) =>
      updater(
        current.propertyLoadKey === propertyLoadKey
          ? current
          : createRoomEditorState(propertyLoadKey),
      ),
    )
  }

  const toggleRoomManager = (room: Room) => {
    if (state.selectedRoomId === room.id) {
      updateState((current) => ({ ...current, selectedRoomId: null }))
      return
    }

    roomForm.reset({
      name: room.name,
      description: room.description ?? "",
      basePrice: String(room.basePrice),
      capacity: String(room.capacity),
    })
    updateState((current) => ({
      ...current,
      activePictureIndex: 0,
      selectedRoomId: room.id,
    }))
  }

  const setNewRoomPhotoFiles: Dispatch<SetStateAction<Record<string, (File | null)[]>>> = (
    value,
  ) => {
    updateState((current) => ({
      ...current,
      newPhotoFiles: typeof value === "function" ? value(current.newPhotoFiles) : value,
    }))
  }

  const setActiveRoomPictureIndex: Dispatch<SetStateAction<number>> = (value) => {
    updateState((current) => ({
      ...current,
      activePictureIndex: typeof value === "function" ? value(current.activePictureIndex) : value,
    }))
  }

  const removeActiveRoomPicture = () => {
    if (!selectedRoom || !activeRoomPicture) return
    updateState((current) => ({
      ...current,
      removedPictureIds: {
        ...current.removedPictureIds,
        [selectedRoom.id]: [
          ...(current.removedPictureIds[selectedRoom.id] ?? []),
          activeRoomPicture.id,
        ],
      },
      activePictureIndex: Math.max(
        0,
        Math.min(current.activePictureIndex, visibleSelectedRoomPictures.length - 2),
      ),
    }))
  }

  const setRoomToDelete = (room: Room | null) => {
    updateState((current) => ({ ...current, roomToDelete: room }))
  }

  const confirmDeleteRoom = () => {
    if (!state.roomToDelete) return
    onRemoveRoom(state.roomToDelete.id)
    updateState((current) => ({
      ...current,
      selectedRoomId:
        current.selectedRoomId === state.roomToDelete?.id ? null : current.selectedRoomId,
      roomToDelete: null,
    }))
  }

  return {
    roomForm,
    selectedRoom,
    selectedRoomId: state.selectedRoomId,
    toggleRoomManager,
    removedRoomPictureIds: state.removedPictureIds,
    newRoomPhotoFiles: state.newPhotoFiles,
    setNewRoomPhotoFiles,
    activeRoomPicture,
    activeRoomPictureIndex: state.activePictureIndex,
    setActiveRoomPictureIndex,
    visibleSelectedRoomPictures,
    removeActiveRoomPicture,
    roomToDelete: state.roomToDelete,
    setRoomToDelete,
    confirmDeleteRoom,
  }
}

export type RoomEditor = ReturnType<typeof useRoomEditor>
