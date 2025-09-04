"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Folder, FileText, Plus, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import type { FolderEntity } from "@/lib/types"
import { CreateFolderSheet } from "@/components/dashboard/create-folder-sheet"
import { toast } from "sonner"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const dummyFolders: FolderEntity[] = [
  {
    id: "1",
    name: "Documents",
    userId: "user1",
    children: [],
    files: [],
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-20T14:45:00Z",
  },
  {
    id: "2",
    name: "Projects",
    userId: "user1",
    children: [],
    files: [],
    createdAt: "2024-01-10T09:15:00Z",
    updatedAt: "2024-01-25T16:20:00Z",
  },
  {
    id: "3",
    name: "Reports",
    userId: "user1",
    children: [],
    files: [],
    createdAt: "2024-01-05T11:00:00Z",
    updatedAt: "2024-01-22T13:30:00Z",
  },
  {
    id: "4",
    name: "Templates",
    userId: "user1",
    children: [],
    files: [],
    createdAt: "2024-01-08T08:45:00Z",
    updatedAt: "2024-01-18T10:15:00Z",
  },
]

const Dashboard = () => {
  const [folders, setFolders] = useState<FolderEntity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFolders = async () => {
      try {
        const res = await fetch('/api/folders', { credentials: 'include' })
        const data = await res.json()
        if (!res.ok) throw new Error(data?.message || 'Failed to fetch folders')
        setFolders(data)
      } catch (error) {
        console.error("Error fetching folders:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchFolders()
  }, [])

  const handleCreateFolder = async (data: { name: string; files: File[]; parentId?: string }) => {
    const t = toast.loading('Creating folder...')
    try {
      const formData = new FormData()
      formData.append('name', data.name)

      const res = await fetch('/api/folders', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })
      const resJson = await res.json()
      if (!res.ok) throw new Error(resJson?.message || 'Failed to create folder')

      const createdFolderId: string | undefined = (resJson as any)?.id

      if (createdFolderId && data.files?.length) {
        toast.message('Uploading files...', { id: t })
        const uploadData = new FormData()
        data.files.forEach((file) => uploadData.append('files', file))
        const uploadRes = await fetch(`/api/folders/${createdFolderId}/files`, {
          method: 'POST',
          credentials: 'include',
          body: uploadData,
        })
        if (!uploadRes.ok) {
          let upJson: any = null
          try { upJson = await uploadRes.json() } catch { }
          throw new Error(upJson?.message || 'Failed to upload files')
        }
      }

      // Refresh list
      const listRes = await fetch('/api/folders', { credentials: 'include' })
      if (listRes.ok) {
        const list = await listRes.json()
        setFolders(list)
      }
      toast.success('Folder created', { id: t })
    } catch (error: any) {
      console.error('Create folder error:', error)
      toast.error(error?.message || 'Failed to create folder', { id: t })
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Document Management</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-3">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Document Management</h1>
          <p className="text-muted-foreground mt-1">Manage your folders and documents</p>
        </div>
        <CreateFolderSheet onCreateFolder={handleCreateFolder} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {folders.map((folder) => (
          <Link key={folder.id} href={`/dashboard/folder/${folder.id}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 justify-between">
                  <div className="flex items-center gap-2">
                    <Folder className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-lg">{folder.name}</CardTitle>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={(e) => e.preventDefault()}>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Manage</DropdownMenuLabel>
                      <DropdownMenuItem onClick={(e) => { e.preventDefault(); toast.info('Rename coming soon') }}>Rename</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={async (e) => {
                          e.preventDefault()
                          const tid = toast.loading('Deleting folder...')
                          try {
                            const res = await fetch(`/api/folders/${folder.id}`, { method: 'DELETE', credentials: 'include' })
                            if (!res.ok) {
                              const j = await res.json().catch(() => ({}))
                              throw new Error((j as any)?.message || 'Failed to delete folder')
                            }
                            setFolders((prev) => prev.filter((f) => f.id !== folder.id))
                            toast.success('Folder deleted', { id: tid })
                          } catch (err: any) {
                            toast.error(err?.message || 'Failed to delete folder', { id: tid })
                          }
                        }}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {false && <CardDescription className="text-sm"></CardDescription>}
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <FileText className="h-3 w-3" />
                    <span>{folder.files.length} files</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {new Date(folder.updatedAt).toLocaleDateString()}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {folders.length === 0 && (
        <div className="text-center py-12">
          <Folder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No folders found</h3>
          <p className="text-muted-foreground mb-4">Create your first folder to get started</p>
          <div className="flex justify-center">
            <CreateFolderSheet onCreateFolder={handleCreateFolder} />
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
