"use client"

import type React from "react"

import { useState, useCallback, useRef } from "react"

export interface FileWithPreview {
  id: string
  file: File
  preview: string
}

export interface UseFileUploadOptions {
  multiple?: boolean
  maxFiles?: number
  maxSize?: number
  accept?: string
  initialFiles?: any[]
}

export interface UseFileUploadReturn {
  files: FileWithPreview[]
  isDragging: boolean
  errors: string[]
}

export interface UseFileUploadHandlers {
  handleDragEnter: (e: React.DragEvent) => void
  handleDragLeave: (e: React.DragEvent) => void
  handleDragOver: (e: React.DragEvent) => void
  handleDrop: (e: React.DragEvent) => void
  openFileDialog: () => void
  removeFile: (id: string) => void
  clearFiles: () => void
  getInputProps: () => React.InputHTMLAttributes<HTMLInputElement>
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return "0 Bytes"

  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]

  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i]
}

export function useFileUpload(options: UseFileUploadOptions = {}): [UseFileUploadReturn, UseFileUploadHandlers] {
  const {
    multiple = false,
    maxFiles = 1,
    maxSize = 5 * 1024 * 1024, // 5MB
    accept,
    initialFiles = [],
  } = options

  const [files, setFiles] = useState<FileWithPreview[]>(() =>
    initialFiles.map((file) => ({
      id: file.id || `${file.name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      file: new File([new Blob()], file.name, { type: file.type }),
      preview: file.url || "",
    })),
  )
  const [isDragging, setIsDragging] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validateFile = useCallback(
    (file: File): string | null => {
      if (maxSize && file.size > maxSize) {
        return `File ${file.name} is too large. Maximum size is ${formatBytes(maxSize)}.`
      }
      return null
    },
    [maxSize],
  )

  const addFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const fileArray = Array.from(newFiles)
      const validFiles: FileWithPreview[] = []
      const newErrors: string[] = []

      fileArray.forEach((file) => {
        const error = validateFile(file)
        if (error) {
          newErrors.push(error)
        } else {
          const id = `${file.name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
          validFiles.push({
            id,
            file,
            preview: URL.createObjectURL(file),
          })
        }
      })

      setFiles((prev) => {
        const combined = [...prev, ...validFiles]
        if (maxFiles && combined.length > maxFiles) {
          newErrors.push(`Maximum ${maxFiles} files allowed.`)
          return combined.slice(0, maxFiles)
        }
        return combined
      })

      setErrors(newErrors)
    },
    [validateFile, maxFiles],
  )

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.currentTarget.contains(e.relatedTarget as Node)) return
    setIsDragging(false)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const droppedFiles = e.dataTransfer.files
      if (droppedFiles.length > 0) {
        addFiles(droppedFiles)
      }
    },
    [addFiles],
  )

  const openFileDialog = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const fileToRemove = prev.find((f) => f.id === id)
      if (fileToRemove?.preview.startsWith("blob:")) {
        URL.revokeObjectURL(fileToRemove.preview)
      }
      return prev.filter((f) => f.id !== id)
    })
  }, [])

  const clearFiles = useCallback(() => {
    files.forEach((file) => {
      if (file.preview.startsWith("blob:")) {
        URL.revokeObjectURL(file.preview)
      }
    })
    setFiles([])
    setErrors([])
  }, [files])

  const getInputProps = useCallback((): React.InputHTMLAttributes<HTMLInputElement> => {
    return {
      ref: fileInputRef,
      type: "file",
      multiple,
      accept,
      onChange: (e) => {
        const selectedFiles = e.target.files
        if (selectedFiles && selectedFiles.length > 0) {
          addFiles(selectedFiles)
        }
      },
    }
  }, [multiple, accept, addFiles])

  return [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      removeFile,
      clearFiles,
      getInputProps,
    },
  ]
}
