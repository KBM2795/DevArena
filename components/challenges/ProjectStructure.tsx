"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Folder, FileCode, FileJson, ChevronRight, ChevronDown, Download, Github } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface FileNode {
    name: string
    type: "file" | "folder"
    children?: FileNode[]
    isOpen?: boolean
}

const initialStructure: FileNode[] = [
    {
        name: "src",
        type: "folder",
        isOpen: true,
        children: [
            {
                name: "components",
                type: "folder",
                isOpen: true,
                children: [
                    { name: "Column.tsx", type: "file" },
                    { name: "TaskCard.tsx", type: "file" },
                    { name: "Board.tsx", type: "file" },
                ]
            },
            {
                name: "hooks",
                type: "folder",
                children: [
                    { name: "useDragDrop.ts", type: "file" }
                ]
            },
            { name: "App.tsx", type: "file" },
            { name: "main.tsx", type: "file" },
            { name: "types.ts", type: "file" },
        ]
    },
    { name: "package.json", type: "file" },
    { name: "tsconfig.json", type: "file" },
    { name: "README.md", type: "file" },
]

export function ProjectStructure() {
    return (
        <Card className="bg-[#1e1e1e] border-0 rounded-3xl overflow-hidden h-full flex flex-col">
            <CardHeader className="py-4 px-6 border-b border-white/5 flex flex-row items-center justify-between space-y-0 gap-4">
                <CardTitle className="text-sm font-bold text-white flex items-center gap-2 shrink-0">
                    <Folder className="h-4 w-4 text-blue-400" />
                    Template Structure
                </CardTitle>
                <div className="flex items-center gap-1">
                    <Link href="https://github.com" target="_blank">
                        <Button variant="ghost" size="sm" className="h-8 text-xs text-white/50 hover:text-white hover:bg-white/10 px-2" title="View Repository">
                            <Github className="h-3.5 w-3.5" />
                        </Button>
                    </Link>
                    <Button variant="ghost" size="sm" className="h-8 text-xs text-white/50 hover:text-white hover:bg-white/10 px-2">
                        <Download className="h-3.5 w-3.5 mr-1.5" />
                        Download Template
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="p-4 flex-1 overflow-auto custom-scrollbar">
                <div className="text-sm font-mono text-muted-foreground">
                    <FileTree nodes={initialStructure} level={0} />
                </div>
            </CardContent>
        </Card>
    )
}

function FileTree({ nodes, level }: { nodes: FileNode[], level: number }) {
    return (
        <div className="flex flex-col gap-1">
            {nodes.map((node, i) => (
                <FileTreeNode key={i} node={node} level={level} />
            ))}
        </div>
    )
}

function FileTreeNode({ node, level }: { node: FileNode, level: number }) {
    const [isOpen, setIsOpen] = useState(node.isOpen || false)

    const Icon = node.type === "folder" ? Folder : (node.name.endsWith("json") ? FileJson : FileCode)

    return (
        <div>
            <div
                className={cn(
                    "flex items-center gap-2 px-2 py-1 rounded hover:bg-white/5 cursor-pointer select-none transition-colors",
                    level > 0 && "ml-4"
                )}
                onClick={() => node.type === "folder" && setIsOpen(!isOpen)}
            >
                {node.type === "folder" && (
                    <span className="text-muted-foreground/50">
                        {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                    </span>
                )}
                <Icon className={cn("h-4 w-4 shrink-0", node.type === "folder" ? "text-blue-400" : "text-muted-foreground")} />
                <span className={cn(node.type === "folder" && "font-semibold text-foreground/90")}>
                    {node.name}
                </span>
            </div>
            {node.type === "folder" && isOpen && node.children && (
                <div className="border-l border-white/5 ml-[1.15rem] pl-1">
                    <FileTree nodes={node.children} level={level + 1} />
                </div>
            )}
        </div>
    )
}
