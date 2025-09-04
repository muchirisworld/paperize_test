"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import FileUploader from "@/components/ui/file-uploader"

const createFolderSchema = z.object({
  name: z.string().min(1, "Folder name is required").max(255, "Folder name too long"),
})

type CreateFolderForm = z.infer<typeof createFolderSchema>

interface CreateFolderSheetProps {
  folderId?: string
  onCreateFolder: (data: { name: string; files: File[]; parentId?: string }) => Promise<void> | void
}

export function CreateFolderSheet({ folderId, onCreateFolder }: CreateFolderSheetProps) {
  const [open, setOpen] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<CreateFolderForm>({
    resolver: zodResolver(createFolderSchema),
    defaultValues: {
      name: "",
    },
  })

  const onSubmit = async (data: CreateFolderForm) => {
    try {
      setSubmitting(true)
      await onCreateFolder({
        name: data.name,
        files: selectedFiles,
        parentId: folderId,
      })
      form.reset()
      setSelectedFiles([])
      setOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <PlusIcon className="h-4 w-4 mr-2" />
          Create Folder
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[600px] sm:max-w-[600px]">
        <SheetHeader>
          <SheetTitle>Create New Folder</SheetTitle>
          <SheetDescription>Create a new folder and optionally upload files to it.</SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Folder Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter folder name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium">Upload Files (Optional)</label>
              <FileUploader onFilesChange={setSelectedFiles} />
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!form.formState.isValid || submitting}>
                {submitting ? "Creating..." : "Create Folder"}
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
