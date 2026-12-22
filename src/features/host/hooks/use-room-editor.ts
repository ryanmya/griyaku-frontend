import { useState, type Dispatch, type SetStateAction } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { getErrorMessage } from "@/lib/api-client"
import type {
  AddRoomToPropertyPayload,
  HostPropertyDetails,
  HostRoomDetails,
  UpdateRoomPayload,
} from "../api/properties"
import { roomDetailsEditSchema, type RoomDetailsEditValues } from "../schemas"

type Room = HostPropertyDetails["rooms"][number]
type RoomPicture = Room["pictures"][number]
type PictureToDelete = { roomId: string; picture: RoomPicture }

type RoomEditorState = {
  propertyLoadKey: string
  selectedRoomId: string | null
  activePictureIndex: number
  removedPictureIds: Record<string, string[]>
  newPhotoFiles: Record<string, (File | null)[]>
  roomToDelete: Room | null
  addRoomDialogOpen: boolean
  addRoomPhotoFiles: (File | null)[]
  addRoomError: string | null
  isDeletingRoom: boolean
  deleteRoomError: string | null
  pictureToDelete: PictureToDelete | null
  roomSaveError: string | null
  roomSaveSuccess: boolean
}

function createRoomEditorState(propertyLoadKey: string): RoomEditorState {
  return {
    propertyLoadKey,
    selectedRoomId: null,
    activePictureIndex: 0,
    removedPictureIds: {},
    newPhotoFiles: {},
    roomToDelete: null,
    addRoomDialogOpen: false,
    addRoomPhotoFiles: Array(5).fill(null),
    addRoomError: null,
    isDeletingRoom: false,
    deleteRoomError: null,
    pictureToDelete: null,
    roomSaveError: null,
    roomSaveSuccess: false,
  }
}

export function useRoomEditor(
  rooms: Room[],
  propertyLoadKey: string,
  onRemoveRoom: (roomId: string) => Promise<void>,
  onAddRoom: (payload: AddRoomToPropertyPayload) => Promise<void>,
  onUpdateRoom: (payload: UpdateRoomPayload) => Promise<HostRoomDetails>,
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
  const addRoomForm = useForm<RoomDetailsEditValues>({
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
      roomSaveError: null,
      roomSaveSuccess: false,
    }))
  }

  const setNewRoomPhotoFiles: Dispatch<SetStateAction<Record<string, (File | null)[]>>> = (
    value,
  ) => {
    updateState((current) => ({
      ...current,
      newPhotoFiles: typeof value === "function" ? value(current.newPhotoFiles) : value,
      roomSaveError: null,
      roomSaveSuccess: false,
    }))
  }

  const setActiveRoomPictureIndex: Dispatch<SetStateAction<number>> = (value) => {
    updateState((current) => ({
      ...current,
      activePictureIndex: typeof value === "function" ? value(current.activePictureIndex) : value,
    }))
  }

  const requestRemoveActiveRoomPicture = () => {
    if (!selectedRoom || !activeRoomPicture) return
    updateState((current) => ({
      ...current,
      pictureToDelete: { roomId: selectedRoom.id, picture: activeRoomPicture },
    }))
  }

  const setPictureToDelete = (pictureToDelete: PictureToDelete | null) => {
    updateState((current) => ({ ...current, pictureToDelete }))
  }

  const confirmDeleteRoomPicture = () => {
    const pendingPicture = state.pictureToDelete
    if (!pendingPicture) return

    updateState((current) => ({
      ...current,
      removedPictureIds: {
        ...current.removedPictureIds,
        [pendingPicture.roomId]: [
          ...(current.removedPictureIds[pendingPicture.roomId] ?? []),
          pendingPicture.picture.id,
        ],
      },
      activePictureIndex: 0,
      pictureToDelete: null,
      roomSaveError: null,
      roomSaveSuccess: false,
    }))
  }

  const setRoomToDelete = (room: Room | null) => {
    updateState((current) => ({
      ...current,
      roomToDelete: room,
      isDeletingRoom: false,
      deleteRoomError: null,
    }))
  }

  const openAddRoomDialog = () => {
    addRoomForm.reset({ name: "", description: "", basePrice: "", capacity: "" })
    updateState((current) => ({
      ...current,
      addRoomDialogOpen: true,
      addRoomPhotoFiles: Array(5).fill(null),
      addRoomError: null,
    }))
  }

  const closeAddRoomDialog = () => {
    addRoomForm.reset({ name: "", description: "", basePrice: "", capacity: "" })
    updateState((current) => ({
      ...current,
      addRoomDialogOpen: false,
      addRoomPhotoFiles: Array(5).fill(null),
      addRoomError: null,
    }))
  }

  const setAddRoomPhotoFile = (index: number, file: File | null) => {
    updateState((current) => ({
      ...current,
      addRoomPhotoFiles: current.addRoomPhotoFiles.map((item, slot) =>
        slot === index ? file : item,
      ),
    }))
  }

  const submitAddRoom = addRoomForm.handleSubmit(async (values) => {
    updateState((current) => ({ ...current, addRoomError: null }))
    try {
      await onAddRoom({
        name: values.name.trim(),
        description: values.description.trim() || null,
        basePrice: Number(values.basePrice),
        capacity: Number(values.capacity),
        roomPictures: state.addRoomPhotoFiles.filter((file): file is File => file !== null),
      })
      closeAddRoomDialog()
    } catch (error: unknown) {
      updateState((current) => ({
        ...current,
        addRoomError: getErrorMessage(error, "Unable to add room."),
      }))
    }
  })

  const saveRoomChanges = roomForm.handleSubmit(async (values) => {
    if (!selectedRoom) return

    updateState((current) => ({
      ...current,
      roomSaveError: null,
      roomSaveSuccess: false,
    }))
    try {
      const updatedRoom = await onUpdateRoom({
        id: selectedRoom.id,
        name: values.name.trim(),
        description: values.description.trim() || null,
        basePrice: Number(values.basePrice),
        capacity: Number(values.capacity),
        pictureIdsToDelete: state.removedPictureIds[selectedRoom.id] ?? [],
        roomPictures: (state.newPhotoFiles[selectedRoom.id] ?? []).filter(
          (file): file is File => file !== null,
        ),
      })
      roomForm.reset({
        name: updatedRoom.name,
        description: updatedRoom.description ?? "",
        basePrice: String(updatedRoom.basePrice),
        capacity: String(updatedRoom.capacity),
      })
      updateState((current) => ({
        ...current,
        removedPictureIds: { ...current.removedPictureIds, [selectedRoom.id]: [] },
        newPhotoFiles: { ...current.newPhotoFiles, [selectedRoom.id]: Array(5).fill(null) },
        activePictureIndex: 0,
        roomSaveError: null,
        roomSaveSuccess: true,
      }))
    } catch (error: unknown) {
      updateState((current) => ({
        ...current,
        roomSaveError: getErrorMessage(error, "Unable to save room changes."),
      }))
    }
  })

  const clearRoomSaveFeedback = () => {
    updateState((current) => ({
      ...current,
      roomSaveError: null,
      roomSaveSuccess: false,
    }))
  }

  const confirmDeleteRoom = async () => {
    const room = state.roomToDelete
    if (!room || state.isDeletingRoom) return

    updateState((current) => ({ ...current, isDeletingRoom: true, deleteRoomError: null }))
    try {
      await onRemoveRoom(room.id)
      updateState((current) => ({
        ...current,
        selectedRoomId: current.selectedRoomId === room.id ? null : current.selectedRoomId,
        roomToDelete: null,
        isDeletingRoom: false,
        deleteRoomError: null,
      }))
    } catch (error: unknown) {
      updateState((current) => ({
        ...current,
        isDeletingRoom: false,
        deleteRoomError: getErrorMessage(error, "Unable to delete room."),
      }))
    }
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
    requestRemoveActiveRoomPicture,
    pictureToDelete: state.pictureToDelete,
    setPictureToDelete,
    confirmDeleteRoomPicture,
    saveRoomChanges,
    clearRoomSaveFeedback,
    roomSaveError: state.roomSaveError,
    roomSaveSuccess: state.roomSaveSuccess,
    roomToDelete: state.roomToDelete,
    setRoomToDelete,
    confirmDeleteRoom,
    isDeletingRoom: state.isDeletingRoom,
    deleteRoomError: state.deleteRoomError,
    addRoomForm,
    addRoomDialogOpen: state.addRoomDialogOpen,
    addRoomPhotoFiles: state.addRoomPhotoFiles,
    addRoomError: state.addRoomError,
    openAddRoomDialog,
    closeAddRoomDialog,
    setAddRoomPhotoFile,
    submitAddRoom,
  }
}

export type RoomEditor = ReturnType<typeof useRoomEditor>
