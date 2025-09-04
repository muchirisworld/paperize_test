"use client"

import { FileIcon as ReactFileIcon } from "react-file-icon"
import { DownloadIcon, EyeIcon, Trash2Icon } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import type { FileEntity } from "@/lib/types"
import { toast } from "sonner"

interface FilesTableProps {
  files: FileEntity[]
  onDeleted?: (fileId: string) => void
}

export function FilesTable({ files, onDeleted }: FilesTableProps) {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileExtension = (fileName: string) => {
    return fileName.split(".").pop() || ""
  }

  const handleDelete = async (fileId: string) => {
    const t = toast.loading("Deleting file...")
    try {
      const res = await fetch(`/api/files/${fileId}`, { method: 'DELETE', credentials: 'include' })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error((j as any)?.message || 'Failed to delete file')
      }
      toast.success("File deleted", { id: t })
      onDeleted?.(fileId)
    } catch (e: any) {
      toast.error(e?.message || 'Failed to delete file', { id: t })
    }
  }

  if (files.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No files in this folder</div>
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Files</h2>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Modified</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((file) => (
              <TableRow key={file.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4">
                      <ReactFileIcon extension={getFileExtension(file.fileName)} />
                    </div>
                    <span>{file.fileName}</span>
                  </div>
                </TableCell>
                <TableCell>{file.type}</TableCell>
                <TableCell>{formatFileSize(file.size)}</TableCell>
                <TableCell>{new Date(file.createdAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end space-x-1">
                    {file.url && (
                      <Button type="button" variant="ghost" size="sm">
                        <EyeIcon className="h-4 w-4" />
                      </Button>
                    )}
                    <Button type="button" variant="ghost" size="sm" onClick={() => file.url ? window.open(file.url, '_blank') : undefined}>
                      <DownloadIcon className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => handleDelete(file.id)}>
                      <Trash2Icon className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
