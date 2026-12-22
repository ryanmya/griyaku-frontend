import { useEffect, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { getErrorMessage } from "@/lib/api-client"
import { getUserPropertyCategories, type UserPropertyCategory } from "../api/categories"
import {
  addRoomToProperty,
  deleteRoomFromProperty,
  getHostPropertyDetails,
  type AddRoomToPropertyPayload,
  type HostPropertyDetails,
  type HostRoomDetails,
  type UpdatePropertyPayload,
  type UpdateRoomPayload,
  updatePropertyDetails,
  updateRoomInProperty,
} from "../api/properties"
import {
  getIndonesianRegencies,
  type IndonesianRegency,
} from "@/lib/external-api/indonesian-regencies"
import { propertyDetailsEditSchema, type PropertyDetailsEditValues } from "../schemas"

export type PropertyDetailsLoadState =
  | { propertyId: string | null; status: "loading" }
  | { propertyId: string; status: "loaded"; property: HostPropertyDetails }
  | { propertyId: string; status: "error"; message: string }

export function usePropertyEditor(propertyId?: string) {
  const [retry, setRetry] = useState(0)
  const [categoryRetry, setCategoryRetry] = useState(0)
  const [regenciesRetry, setRegenciesRetry] = useState(0)
  const [categories, setCategories] = useState<UserPropertyCategory[]>([])
  const [categoryLoadError, setCategoryLoadError] = useState("")
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [regencies, setRegencies] = useState<IndonesianRegency[]>([])
  const [regenciesError, setRegenciesError] = useState("")
  const [isLoadingRegencies, setIsLoadingRegencies] = useState(true)
  const [provinceQuery, setProvinceQuery] = useState("")
  const [cityQuery, setCityQuery] = useState("")
  const [activePictureIndex, setActivePictureIndex] = useState(0)
  const [removedPropertyPictureIds, setRemovedPropertyPictureIds] = useState<string[]>([])
  const [newPropertyPhotoFiles, setNewPropertyPhotoFiles] = useState<(File | null)[]>([
    null,
    null,
    null,
  ])
  const [isSavingProperty, setIsSavingProperty] = useState(false)
  const [propertySaveError, setPropertySaveError] = useState("")
  const [propertySaveSuccess, setPropertySaveSuccess] = useState(false)
  const [loadState, setLoadState] = useState<PropertyDetailsLoadState>({
    propertyId: null,
    status: "loading",
  })
  const form = useForm<PropertyDetailsEditValues>({
    resolver: zodResolver(propertyDetailsEditSchema),
    defaultValues: {
      name: "",
      categoryId: "",
      description: "",
      province: "",
      city: "",
      address: "",
    },
  })
  const { reset } = form
  const province = useWatch({ control: form.control, name: "province" })
  const provinces = Array.from(new Set(regencies.map((regency) => regency.parent_name_en))).sort(
    (first, second) => first.localeCompare(second),
  )
  const cities = regencies
    .filter((regency) => regency.parent_name_en === province)
    .sort((first, second) => first.name_en.localeCompare(second.name_en))

  useEffect(() => {
    const controller = new AbortController()
    getUserPropertyCategories(controller.signal)
      .then(setCategories)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setCategoryLoadError(getErrorMessage(error, "Unable to load property categories."))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingCategories(false)
      })

    return () => controller.abort()
  }, [categoryRetry])

  useEffect(() => {
    const controller = new AbortController()
    getIndonesianRegencies(controller.signal)
      .then(setRegencies)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setRegenciesError(getErrorMessage(error, "Unable to load province and city data."))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingRegencies(false)
      })

    return () => controller.abort()
  }, [regenciesRetry])

  useEffect(() => {
    if (!propertyId) return

    const controller = new AbortController()
    getHostPropertyDetails(propertyId, controller.signal)
      .then((property) => {
        if (controller.signal.aborted) return
        reset({
          name: property.name,
          categoryId: property.categoryId,
          description: property.description ?? "",
          province: property.province,
          city: property.city,
          address: property.address,
        })
        setProvinceQuery(property.province)
        setCityQuery(property.city)
        setActivePictureIndex(0)
        setRemovedPropertyPictureIds([])
        setNewPropertyPhotoFiles([null, null, null])
        setLoadState({ propertyId, status: "loaded", property })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadState({
            propertyId,
            status: "error",
            message: getErrorMessage(error, "Unable to load property details."),
          })
        }
      })

    return () => controller.abort()
  }, [propertyId, reset, retry])

  const currentLoadState: PropertyDetailsLoadState =
    loadState.propertyId === propertyId
      ? loadState
      : { propertyId: propertyId ?? null, status: "loading" }
  const property = currentLoadState.status === "loaded" ? currentLoadState.property : null
  const propertyPictures = property
    ? property.pictures
        .filter((picture) => !removedPropertyPictureIds.includes(picture.id))
        .sort((first, second) => Number(second.isPrimary) - Number(first.isPrimary))
    : []
  const activePicture = propertyPictures[activePictureIndex] ?? propertyPictures[0]

  const removeActivePropertyPicture = () => {
    if (!activePicture) return
    setRemovedPropertyPictureIds((current) => [...current, activePicture.id])
    setActivePictureIndex((index) => Math.max(0, Math.min(index, propertyPictures.length - 2)))
    setPropertySaveError("")
    setPropertySaveSuccess(false)
  }

  const savePropertyChanges = form.handleSubmit(async (values) => {
    if (!property) return

    const selectedCity = regencies.find(
      (regency) => regency.parent_name_en === values.province && regency.name_en === values.city,
    )
    if (!selectedCity) {
      setPropertySaveError("Select a city from the available list before saving.")
      setPropertySaveSuccess(false)
      return
    }

    setIsSavingProperty(true)
    setPropertySaveError("")
    setPropertySaveSuccess(false)
    const payload: UpdatePropertyPayload = {
      id: property.id,
      categoryId: values.categoryId,
      name: values.name.trim(),
      description: values.description.trim(),
      province: values.province,
      city: values.city,
      address: values.address.trim(),
      latitude: String(selectedCity.lat),
      longitude: String(selectedCity.lon),
      pictureIdsToDelete: removedPropertyPictureIds,
      propertyPictures: newPropertyPhotoFiles.filter((file): file is File => file !== null),
    }

    try {
      await updatePropertyDetails(payload)
      setPropertySaveSuccess(true)
      setRemovedPropertyPictureIds([])
      setNewPropertyPhotoFiles([null, null, null])
      setRetry((current) => current + 1)
    } catch (error: unknown) {
      setPropertySaveError(getErrorMessage(error, "Unable to save property changes."))
    } finally {
      setIsSavingProperty(false)
    }
  })

  const clearPropertySaveFeedback = () => {
    setPropertySaveError("")
    setPropertySaveSuccess(false)
  }

  const removeRoom = async (roomId: string) => {
    if (!propertyId) {
      throw new Error("A property ID is required to delete a room.")
    }

    await deleteRoomFromProperty(roomId)
    setLoadState((current) => {
      if (current.status !== "loaded" || current.propertyId !== propertyId) return current
      return {
        ...current,
        property: {
          ...current.property,
          rooms: current.property.rooms.filter((room) => room.id !== roomId),
        },
      }
    })
  }

  const addRoom = async (payload: AddRoomToPropertyPayload) => {
    if (!propertyId) {
      throw new Error("A property ID is required to add a room.")
    }

    const room = await addRoomToProperty(propertyId, payload)
    setLoadState((current) => {
      if (current.status !== "loaded" || current.propertyId !== propertyId) return current
      return {
        ...current,
        property: {
          ...current.property,
          rooms: [...current.property.rooms, room],
        },
      }
    })
  }

  const updateRoom = async (payload: UpdateRoomPayload): Promise<HostRoomDetails> => {
    if (!propertyId) {
      throw new Error("A property ID is required to update a room.")
    }

    const room = await updateRoomInProperty(propertyId, payload)
    setLoadState((current) => {
      if (current.status !== "loaded" || current.propertyId !== propertyId) return current
      return {
        ...current,
        property: {
          ...current.property,
          rooms: current.property.rooms.map((currentRoom) =>
            currentRoom.id === room.id ? room : currentRoom,
          ),
        },
      }
    })
    return room
  }

  return {
    currentLoadState,
    property,
    propertyLoadKey: `${propertyId ?? ""}:${retry}`,
    form,
    propertyPictures,
    activePicture,
    activePictureIndex,
    setActivePictureIndex,
    removeActivePropertyPicture,
    newPropertyPhotoFiles,
    setNewPropertyPhotoFiles,
    isSavingProperty,
    propertySaveError,
    propertySaveSuccess,
    savePropertyChanges,
    clearPropertySaveFeedback,
    categoryData: {
      categories,
      categoryLoadError,
      isLoadingCategories,
      retry: () => {
        setCategoryLoadError("")
        setIsLoadingCategories(true)
        setCategoryRetry((attempt) => attempt + 1)
      },
    },
    locationData: {
      province,
      provinces,
      cities,
      provinceQuery,
      setProvinceQuery,
      cityQuery,
      setCityQuery,
      isLoadingRegencies,
      regenciesError,
      retry: () => {
        setRegenciesError("")
        setIsLoadingRegencies(true)
        setRegenciesRetry((attempt) => attempt + 1)
      },
    },
    retryProperty: () => setRetry((value) => value + 1),
    removeRoom,
    addRoom,
    updateRoom,
  }
}

export type PropertyEditor = ReturnType<typeof usePropertyEditor>
