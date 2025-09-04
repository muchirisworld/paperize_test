"use client";

import React from 'react';
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ExitIcon, GearIcon, PersonIcon } from "@radix-ui/react-icons";
import { useUser } from '@/hooks/use-user';
import Link from 'next/link';
import useConfirm from '@/hooks/use-confirm';
import { Skeleton } from '@/components/ui/skeleton';
import { User } from '@/lib/types';

const UserButton = () => {
    const { user, signOut } = useUser();
    const [ConfirmDialog, confirm] = useConfirm({
        title: "Are you sure?",
        message: "You will be signed out of your account when this action is completed"
    });
    
    const handleSignOut = async () => {
        const ok = await confirm();
        if (!ok) return;
        signOut.mutate();
    }

  return (
    <>
    <ConfirmDialog />

    {user ?
    <DropdownMenu>
        <DropdownMenuTrigger>
            <AvatarButton user={user!}  />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' side='right'>
            <DropdownMenuLabel className='flex items-center gap-2'>
                <AvatarButton user={user!} />
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Link
                href={'/workspace'}
            >
                <DropdownMenuItem className='cursor-pointer'>
                    <PersonIcon />
                    Profile
                </DropdownMenuItem>
            </Link>
            <Link
                href={'/workspace'}
            >
                <DropdownMenuItem className='cursor-pointer'>
                    <GearIcon />
                    Settings
                </DropdownMenuItem>
            </Link>
            
            <DropdownMenuItem className='cursor-pointer' onClick={handleSignOut}>
                <ExitIcon />
                Sign Out
            </DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
    
    : <UserSkeleton /> }
    </>
  )
}

export default UserButton;


const AvatarButton = ({ user }: { user: User | undefined }) => {
    const userFallback = user?.firstName.charAt(0)! + user?.lastName!.charAt(0);

  return (
    <div className='flex items-center gap-2'>
        <Avatar className="h-8 w-8 rounded-lg grayscale">
            <AvatarImage src={user?.imageUrl} alt={`${user?.firstName} ${user?.lastName}`} />
            <AvatarFallback className="rounded-lg">{userFallback}</AvatarFallback>
        </Avatar>
        <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{`${user?.firstName} ${user?.lastName}`}</span>
            <span className="truncate text-xs text-muted-foreground">
                {user?.email}
            </span>
        </div>
    </div>
  )
}

const UserSkeleton = () => {
  return (    
    <div className="flex items-center space-x-2">
        <Skeleton className="h-8 w-8" />
        <div className="space-y-1">
            <Skeleton className="h-4 w-[150px]" />
            <Skeleton className="h-2 w-[150px]" />
        </div>
    </div>
  )
}
