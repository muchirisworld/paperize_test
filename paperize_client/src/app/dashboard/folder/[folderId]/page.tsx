"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CreateFolderSheet } from "@/components/dashboard/create-folder-sheet"
import { ChildFoldersGrid } from "@/components/dashboard/child-folders-grid"
import { FilesTable } from "@/components/dashboard/files-table"
import type { FileEntity, FolderEntity } from "@/lib/types"

const dummyFolders: Record<string, FolderEntity> = {
  "1": {
    id: "1",
    name: "Documents",
    userId: "user1",
    children: [
      {
        id: "1-1",
        name: "Legal",
        userId: "user1",
        children: [],
        files: [],
        createdAt: "2024-01-16T10:30:00Z",
        updatedAt: "2024-01-20T14:45:00Z",
      },
      {
        id: "1-2",
        name: "HR",
        userId: "user1",
        children: [],
        files: [],
        createdAt: "2024-01-17T10:30:00Z",
        updatedAt: "2024-01-21T14:45:00Z",
      },
    ],
    files: [],
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-20T14:45:00Z",
  },
  "2": {
    id: "2",
    name: "Projects",
    userId: "user1",
    children: [
      {
        id: "2-1",
        name: "Web Development",
        userId: "user1",
        children: [],
        files: [],
        createdAt: "2024-01-11T10:30:00Z",
        updatedAt: "2024-01-25T14:45:00Z",
      },
    ],
    files: [],
    createdAt: "2024-01-10T09:15:00Z",
    updatedAt: "2024-01-25T16:20:00Z",
  },
  "3": {
    id: "3",
    name: "Reports",
    userId: "user1",
    children: [],
    files: [],
    createdAt: "2024-01-05T11:00:00Z",
    updatedAt: "2024-01-22T13:30:00Z",
  },
  "4": {
    id: "4",
    name: "Templates",
    userId: "user1",
    children: [],
    files: [],
    createdAt: "2024-01-08T08:45:00Z",
    updatedAt: "2024-01-18T10:15:00Z",
  },
}

const dummyFiles: Record<string, FileEntity[]> = {
  "1": [
    {
      id: "f1",
      fileName: "Company Policy.pdf",
      size: 2048576,
      type: "application/pdf",
      key: "documents/company-policy.pdf",
      url: "#",
      folderId: "1",
      createdAt: "2024-01-15T10:30:00Z",
    },
    {
      id: "f2",
      fileName: "Employee Handbook.docx",
      size: 1536000,
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      key: "documents/employee-handbook.docx",
      url: "#",
      folderId: "1",
      createdAt: "2024-01-16T11:15:00Z",
    },
    {
      id: "f3",
      fileName: "Budget Spreadsheet.xlsx",
      size: 512000,
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      key: "documents/budget-spreadsheet.xlsx",
      url: "#",
      folderId: "1",
      createdAt: "2024-01-17T09:45:00Z",
    },
  ],
  "2": [
    {
      id: "f4",
      fileName: "Project Proposal.pdf",
      size: 3072000,
      type: "application/pdf",
      key: "projects/project-proposal.pdf",
      url: "#",
      folderId: "2",
      createdAt: "2024-01-10T09:15:00Z",
    },
    {
      id: "f5",
      fileName: "Design Mockups.png",
      size: 4096000,
      type: "image/png",
      key: "projects/design-mockups.png",
      url: "#",
      folderId: "2",
      createdAt: "2024-01-12T14:30:00Z",
    },
  ],
  "3": [
    {
      id: "f6",
      fileName: "Q1 Report.pdf",
      size: 1024000,
      type: "application/pdf",
      key: "reports/q1-report.pdf",
      url: "#",
      folderId: "3",
      createdAt: "2024-01-05T11:00:00Z",
    },
  ],
  "4": [
    {
      id: "f7",
      fileName: "Invoice Template.docx",
      size: 256000,
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      key: "templates/invoice-template.docx",
      url: "#",
      folderId: "4",
      createdAt: "2024-01-08T08:45:00Z",
    },
    {
      id: "f8",
      fileName: "Contract Template.pdf",
      size: 768000,
      type: "application/pdf",
      key: "templates/contract-template.pdf",
      url: "#",
      folderId: "4",
      createdAt: "2024-01-09T10:20:00Z",
    },
  ],
}

const FolderPage = () => {
  const params = useParams()
  const router = useRouter()
  const folderId = params.folderId as string

  const [folder, setFolder] = useState<FolderEntity | null>(null)
  const [files, setFiles] = useState<FileEntity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFolderData = async () => {
      try {
        const [folderRes, filesRes] = await Promise.all([
          fetch(`/api/folders/${folderId}`, { credentials: 'include' }),
          fetch(`/api/folders/${folderId}/files`, { credentials: 'include' }),
        ])
        const folderJson = await folderRes.json()
        const filesJson = await filesRes.json()
        if (!folderRes.ok) throw new Error(folderJson?.message || 'Failed to fetch folder')
        if (!filesRes.ok) throw new Error(filesJson?.message || 'Failed to fetch files')
        setFolder(folderJson)
        setFiles(filesJson)
      } catch (error) {
        console.error("Error fetching folder data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchFolderData()
  }, [folderId])

  const handleCreateFolder = async (data: { name: string; files: File[]; parentId?: string }) => {
    try {
      const formData = new FormData()
      formData.append("name", data.name)

      if (data.parentId) {
        // Server expects "parent" as the field name
        formData.append("parent", data.parentId)
      }

      data.files.forEach((file) => {
        formData.append("files", file)
      })

      const res = await fetch('/api/folders', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })
      const dataJson = await res.json()
      if (!res.ok) throw new Error(dataJson?.message || 'Failed to create folder')
      // Refresh current folder data
      const [folderRes, filesRes] = await Promise.all([
        fetch(`/api/folders/${folderId}`, { credentials: 'include' }),
        fetch(`/api/folders/${folderId}/files`, { credentials: 'include' }),
      ])
      const folderJson = await folderRes.json()
      const filesJson = await filesRes.json()
      if (folderRes.ok) setFolder(folderJson)
      if (filesRes.ok) setFiles(filesJson)
    } catch (error) {
      console.error("Error creating folder:", error)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!folder) {
    return (
      <div className="p-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="text-center py-12">
          <h3 className="text-lg font-medium mb-2">Folder not found</h3>
          <p className="text-muted-foreground">The requested folder could not be found.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <CreateFolderSheet folderId={folderId} onCreateFolder={handleCreateFolder} />
      </div>

      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{folder.name}</h1>
        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
          <span>{folder.children.length} folders</span>
          <span>{files.length} files</span>
          <span>Updated {new Date(folder.updatedAt).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="space-y-6">
        <ChildFoldersGrid folders={folder.children} currentFolderId={folderId} />

        <FilesTable files={files} onDeleted={(fileId) => setFiles((prev) => prev.filter((f) => f.id !== fileId))} />
      </div>
    </div>
  )
}

export default FolderPage
