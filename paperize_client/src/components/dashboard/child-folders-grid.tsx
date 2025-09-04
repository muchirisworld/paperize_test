"use client"

import Link from "next/link"
import { FolderIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { FolderEntity } from "@/lib/types"

interface ChildFoldersGridProps {
  folders: FolderEntity[]
  currentFolderId: string
}

export function ChildFoldersGrid({ folders, currentFolderId }: ChildFoldersGridProps) {
  if (folders.length === 0) return null

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Subfolders</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {folders.map((folder) => (
          <Link key={folder.id} href={`/dashboard/folder/${folder.id}`} className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <FolderIcon className="h-8 w-8 text-blue-500" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{folder.name}</h3>
                    <p className="text-sm text-muted-foreground">{folder.files?.length || 0} files</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
