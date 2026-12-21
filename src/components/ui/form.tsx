import * as React from "react"
import {
  Controller,
  FormProvider,
  useFormContext,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

const Form = FormProvider

function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: ControllerProps<TFieldValues, TName>) {
  return <Controller {...props} />
}

type FormItemContextValue = {
  id: string
}

const FormItemContext = React.createContext<FormItemContextValue | null>(null)

function FormItem({ className, ...props }: React.ComponentProps<"div">) {
  const id = React.useId()

  return (
    <FormItemContext.Provider value={{ id }}>
      <div data-slot="form-item" className={cn("grid gap-1.5", className)} {...props} />
    </FormItemContext.Provider>
  )
}

function useFormField() {
  const item = React.useContext(FormItemContext)
  const form = useFormContext()

  if (!item) throw new Error("Form components must be used inside FormItem.")

  const name = React.useContext(FormFieldNameContext)
  if (!name) throw new Error("Form components must be used inside FormField.")

  const { error } = form.getFieldState(name, form.formState)
  return {
    name,
    error,
    formItemId: `${item.id}-form-item`,
    formDescriptionId: `${item.id}-form-item-description`,
    formMessageId: `${item.id}-form-item-message`,
  }
}

const FormFieldNameContext = React.createContext<FieldPath<FieldValues> | null>(null)

function FormFieldWithName<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ name, ...props }: ControllerProps<TFieldValues, TName>) {
  return (
    <FormFieldNameContext.Provider value={name as FieldPath<FieldValues>}>
      <FormField name={name} {...props} />
    </FormFieldNameContext.Provider>
  )
}

function FormLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  const { error, formItemId } = useFormField()

  return (
    <Label
      data-slot="form-label"
      data-error={Boolean(error)}
      className={cn(error && "text-destructive", className)}
      htmlFor={formItemId}
      {...props}
    />
  )
}

function FormControl({ children }: { children: React.ReactElement }) {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField()
  const describedBy = error ? `${formDescriptionId} ${formMessageId}` : formDescriptionId

  return React.cloneElement(children, {
    id: formItemId,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy,
    "data-slot": "form-control",
  } as React.HTMLAttributes<HTMLElement>)
}

function FormDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { formDescriptionId } = useFormField()

  return (
    <p
      data-slot="form-description"
      id={formDescriptionId}
      className={cn("text-xs font-normal text-muted-foreground", className)}
      {...props}
    />
  )
}

function FormMessage({ className, children, ...props }: React.ComponentProps<"p">) {
  const { error, formMessageId } = useFormField()
  const message = error?.message?.toString() || children

  if (!message) return null

  return (
    <p
      data-slot="form-message"
      id={formMessageId}
      role="alert"
      className={cn("text-xs font-normal text-destructive", className)}
      {...props}
    >
      {message}
    </p>
  )
}

export {
  Form,
  FormControl,
  FormDescription,
  FormFieldWithName as FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
}
