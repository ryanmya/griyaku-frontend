import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getErrorMessage } from "@/lib/api-client"
import { deleteCategory, getUserPropertyCategories } from "../../api/categories"
import {
  categoryEditSchema,
  categorySchema,
  type CategoryEditValues,
  type CategoryValues,
} from "../../schemas"
import type { HostHomeManagementProps } from "./host-home-management"

export function CategoriesTab(props: HostHomeManagementProps) {
  const {
    categories,
    categoryFilter,
    setCategoryFilter,
    editingCategory,
    setEditingCategory,
    isSavingCategory,
    saveCategory,
    categoryDetails,
    setCategories,
    setPropertyCategoryOptions,
    setCategoryDetails,
    isCreatingCategory,
    addCategory,
  } = props
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [categoryLoadError, setCategoryLoadError] = useState("")
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null)
  const [categoryToDelete, setCategoryToDelete] = useState<{ id: string; name: string } | null>(
    null,
  )

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return
    const { id, name } = categoryToDelete
    setCategoryLoadError("")
    setDeletingCategoryId(id)
    try {
      await deleteCategory(id)
      const categoryType = categoryDetails[name]?.categoryType
      setCategories((current) => current.filter((item) => item !== name))
      setPropertyCategoryOptions((current) => current.filter((item) => item.id !== id))
      setCategoryDetails((current) => {
        const next = { ...current }
        delete next[name]
        return next
      })
      if (categoryType && categoryFilter === `${name} - ${categoryType}`) {
        setCategoryFilter("All categories")
      }
      setCategoryToDelete(null)
    } catch (error) {
      setCategoryLoadError(getErrorMessage(error, "Unable to delete category."))
      setCategoryToDelete(null)
    } finally {
      setDeletingCategoryId(null)
    }
  }

  useEffect(() => {
    const controller = new AbortController()

    const loadCategories = async () => {
      setIsLoadingCategories(true)
      setCategoryLoadError("")

      try {
        const userCategories = await getUserPropertyCategories(controller.signal)
        setCategories(userCategories.map(({ name }) => name))
        setPropertyCategoryOptions(userCategories)
        setCategoryDetails(
          Object.fromEntries(
            userCategories.map(({ id, name, categoryType, description, propertyCount }) => [
              name,
              { id, name, categoryType, description: description ?? "", propertyCount },
            ]),
          ),
        )
      } catch (error) {
        if (!controller.signal.aborted) {
          setCategoryLoadError(getErrorMessage(error, "Unable to load categories."))
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingCategories(false)
      }
    }

    void loadCategories()

    return () => controller.abort()
  }, [setCategories, setCategoryDetails, setPropertyCategoryOptions])

  return (
    <section className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-bold">Property categories</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Categories help keep your properties organized.
        </p>
        {isLoadingCategories && (
          <p role="status" className="mt-5 text-sm text-muted-foreground">
            Loading categories...
          </p>
        )}
        {categoryLoadError && (
          <p role="alert" className="mt-5 text-sm text-destructive">
            {categoryLoadError}
          </p>
        )}
        <div className="mt-5 divide-y divide-border">
          {categories.length === 0 && !isLoadingCategories && !categoryLoadError && (
            <p className="text-sm text-muted-foreground">No categories found.</p>
          )}
          {categories.map((category) => {
            const propertyCount = categoryDetails[category]?.propertyCount ?? 0
            const isEditing = editingCategory === category
            return (
              <div
                key={category}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                {isEditing ? (
                  <CategoryEditForm
                    key={category}
                    category={category}
                    description={categoryDetails[category]?.description ?? ""}
                    categories={categories}
                    isSaving={isSavingCategory}
                    onSave={saveCategory}
                    onCancel={() => setEditingCategory(null)}
                  />
                ) : (
                  <>
                    <div>
                      <p className="font-semibold">{category}</p>
                      {categoryDetails[category] && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {categoryDetails[category].categoryType}
                          {categoryDetails[category].description &&
                            ` · ${categoryDetails[category].description}`}
                        </p>
                      )}
                      <p className="mt-1 text-sm text-muted-foreground">
                        {propertyCount} {propertyCount > 1 ? "properties" : "property"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCategory(category)}
                        className="h-9 rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={propertyCount > 0 || deletingCategoryId !== null}
                        onClick={() => {
                          const id = categoryDetails[category]?.id
                          if (!id) {
                            setCategoryLoadError(
                              "This category cannot be deleted because its ID is unavailable.",
                            )
                            return
                          }

                          setCategoryLoadError("")
                          setCategoryToDelete({ id, name: category })
                        }}
                        title={
                          propertyCount > 0
                            ? "Move properties to another category first"
                            : deletingCategoryId === categoryDetails[category]?.id
                              ? "Deleting category"
                              : undefined
                        }
                        className="h-9 rounded-full border border-destructive/30 px-4 text-sm font-semibold text-destructive hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {deletingCategoryId === categoryDetails[category]?.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <CategoryCreateForm
        categories={categories}
        isCreating={isCreatingCategory}
        onCreate={addCategory}
      />

      <Dialog
        open={categoryToDelete !== null}
        onOpenChange={(open) => {
          if (!open && deletingCategoryId === null) setCategoryToDelete(null)
        }}
      >
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete category?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{categoryToDelete?.name}"? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={deletingCategoryId !== null}
              onClick={() => setCategoryToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deletingCategoryId !== null}
              onClick={() => void handleDeleteCategory()}
            >
              {deletingCategoryId !== null ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}

function CategoryCreateForm({
  categories,
  isCreating,
  onCreate,
}: {
  categories: string[]
  isCreating: boolean
  onCreate: (values: CategoryValues) => Promise<string | void>
}) {
  const form = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", primaryCategory: undefined },
  })

  const submit = async (values: CategoryValues) => {
    if (categories.some((category) => category.toLowerCase() === values.name.toLowerCase())) {
      form.setError("name", { message: "This category already exists." })
      return
    }
    const error = await onCreate(values)
    if (error) form.setError("root.server", { message: error })
    else form.reset({ name: "", description: "", primaryCategory: undefined })
  }

  return (
    <Form {...form}>
      <form
        noValidate
        className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6"
        onSubmit={form.handleSubmit(submit)}
      >
        <h2 className="text-lg font-bold">Add a category</h2>
        <p className="mt-1 text-sm text-muted-foreground">Create a label for a new type of stay.</p>
        {form.formState.errors.root?.server?.message && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {form.formState.errors.root.server.message}
          </p>
        )}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="mt-5">
              <FormLabel>Category name</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="e.g. Boutique Hotel"
                  className="h-11 rounded-xl bg-background px-3 text-sm"
                  onChange={(event) => {
                    field.onChange(event)
                    form.clearErrors("root.server")
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem className="mt-5">
              <FormLabel>Description (optional)</FormLabel>
              <FormControl>
                <textarea
                  {...field}
                  rows={3}
                  placeholder="Describe this property category."
                  className="resize-y rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="primaryCategory"
          render={({ field }) => (
            <FormItem className="mt-5">
              <FormLabel>Primary Category</FormLabel>
              <FormControl>
                <select
                  {...field}
                  value={field.value ?? ""}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                >
                  <option value="">Select a primary category</option>
                  <option value="Villa">Villa</option>
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <button
          type="submit"
          disabled={isCreating}
          className="mt-4 h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {isCreating ? "Adding category..." : "Add category"}
        </button>
      </form>
    </Form>
  )
}

function CategoryEditForm({
  category,
  description,
  categories,
  isSaving,
  onSave,
  onCancel,
}: {
  category: string
  description: string
  categories: string[]
  isSaving: boolean
  onSave: (oldName: string, values: CategoryEditValues) => Promise<string | void>
  onCancel: () => void
}) {
  const form = useForm<CategoryEditValues>({
    resolver: zodResolver(categoryEditSchema),
    defaultValues: { name: category, description },
  })

  const submit = async (values: CategoryEditValues) => {
    if (
      categories.some(
        (item) => item !== category && item.toLowerCase() === values.name.toLowerCase(),
      )
    ) {
      form.setError("name", { message: "This category already exists." })
      return
    }
    const error = await onSave(category, values)
    if (error) form.setError("root.server", { message: error })
  }

  return (
    <Form {...form}>
      <form noValidate className="grid min-w-0 flex-1 gap-2" onSubmit={form.handleSubmit(submit)}>
        {form.formState.errors.root?.server?.message && (
          <p role="alert" className="text-sm text-destructive">
            {form.formState.errors.root.server.message}
          </p>
        )}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground">Name</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoFocus
                  className="h-10 min-w-0 rounded-xl bg-background px-3 text-sm"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground">Description</FormLabel>
              <FormControl>
                <textarea
                  {...field}
                  rows={2}
                  className="resize-y rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-full bg-primary px-4 py-1 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={onCancel}
            className="rounded-full border border-border px-4 py-1 text-sm font-semibold disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </Form>
  )
}
