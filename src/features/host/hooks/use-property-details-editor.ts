import { usePropertyEditor } from "./use-property-editor"
import { useRoomEditor } from "./use-room-editor"

export function usePropertyDetailsEditor(propertyId?: string) {
  const propertyEditor = usePropertyEditor(propertyId)
  const roomEditor = useRoomEditor(
    propertyEditor.property?.rooms ?? [],
    propertyEditor.propertyLoadKey,
    propertyEditor.removeRoom,
    propertyEditor.addRoom,
    propertyEditor.updateRoom,
  )

  return { ...propertyEditor, ...roomEditor }
}

export type PropertyDetailsEditor = ReturnType<typeof usePropertyDetailsEditor>
