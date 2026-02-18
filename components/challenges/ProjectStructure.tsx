"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Folder, FileCode, FileJson, ChevronRight, ChevronDown, Download, Github, Lock, Pencil } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface FileNode {
    name: string
    type: "file" | "folder"
    editable?: boolean
    isOpen?: boolean
    children?: FileNode[]
}

interface ChallengeTemplate {
    id: string
    challenge_id: string
    repo_template_url: string
    entry_file: string
    allowed_edit_paths: string[]
    readonly_paths: string[]
    forbidden_packages: string[]
    template_tree: FileNode[]
}

// Default structure shown when no specific template is available
const defaultStructure: FileNode[] = [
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
                    { name: "App.tsx", type: "file" },
                ]
            },
            { name: "index.tsx", type: "file" },
            { name: "styles.css", type: "file" },
        ]
    },
    { name: "package.json", type: "file" },
    { name: "README.md", type: "file" },
]

interface ProjectStructureProps {
    template?: ChallengeTemplate | null
    templateUrl?: string
}

export function ProjectStructure({ template, templateUrl }: ProjectStructureProps) {
    const hasTemplate = templateUrl && templateUrl.length > 0
    const treeData = template?.template_tree || defaultStructure

    return (
        <Card className="bg-card border-border/50 rounded-3xl overflow-hidden h-full flex flex-col">
            <CardHeader className="py-4 px-6 border-b border-border/50 flex flex-row items-center justify-between space-y-0 gap-4">
                <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2 shrink-0">
                    <Folder className="h-4 w-4 text-blue-400" />
                    Template Structure
                </CardTitle>
                <div className="flex items-center gap-1">
                    {hasTemplate && (
                        <>
                            <Link href={templateUrl} target="_blank">
                                <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground hover:text-foreground hover:bg-muted px-2" title="View Repository">
                                    <Github className="h-3.5 w-3.5" />
                                </Button>
                            </Link>
                            <Link href={`${templateUrl}/archive/refs/heads/main.zip`} target="_blank">
                                <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground hover:text-foreground hover:bg-muted px-2">
                                    <Download className="h-3.5 w-3.5 mr-1.5" />
                                    Download
                                </Button>
                            </Link>
                        </>
                    )}
                    {!hasTemplate && (
                        <span className="text-xs text-muted-foreground">No template provided</span>
                    )}
                </div>
            </CardHeader>
            <CardContent className="p-4 flex-1 overflow-auto custom-scrollbar">
                {/* Legend */}
                {template && (
                    <div className="flex items-center gap-4 mb-4 text-xs text-muted-foreground border-b border-border/50 pb-3">
                        <span className="flex items-center gap-1">
                            <Pencil className="h-3 w-3 text-green-500" />
                            Editable
                        </span>
                        <span className="flex items-center gap-1">
                            <Lock className="h-3 w-3 text-muted-foreground/50" />
                            Read-only
                        </span>
                    </div>
                )}
                <div className="text-sm font-mono text-muted-foreground">
                    <FileTree nodes={treeData} level={0} showEditIndicators={!!template} />
                </div>
                {!hasTemplate && (
                    <p className="text-xs text-muted-foreground mt-4 italic">
                        Create your own project structure following best practices.
                    </p>
                )}
            </CardContent>
        </Card>
    )
}

function FileTree({ nodes, level, showEditIndicators }: { nodes: FileNode[], level: number, showEditIndicators: boolean }) {
    return (
        <div className="flex flex-col gap-1">
            {nodes.map((node, i) => (
                <FileTreeNode key={i} node={node} level={level} showEditIndicators={showEditIndicators} />
            ))}
        </div>
    )
}

function FileTreeNode({ node, level, showEditIndicators }: { node: FileNode, level: number, showEditIndicators: boolean }) {
    const [isOpen, setIsOpen] = useState(node.isOpen || false)

    const Icon = node.type === "folder" ? Folder : (node.name.endsWith("json") ? FileJson : FileCode)
    const isEditable = node.editable === true
    const isReadonly = node.editable === false

    return (
        <div>
            <div
                className={cn(
                    "flex items-center gap-2 px-2 py-1 rounded hover:bg-muted/50 cursor-pointer select-none transition-colors",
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
                <span className={cn(
                    node.type === "folder" && "font-semibold text-foreground/90",
                    isEditable && showEditIndicators && "text-green-400",
                    isReadonly && showEditIndicators && "text-muted-foreground/60"
                )}>
                    {node.name}
                </span>
                {/* Edit indicators */}
                {showEditIndicators && (
                    <>
                        {isEditable && (
                            <Pencil className="h-3 w-3 text-green-500 ml-auto" />
                        )}
                        {isReadonly && (
                            <Lock className="h-3 w-3 text-muted-foreground/40 ml-auto" />
                        )}
                    </>
                )}
            </div>
            {node.type === "folder" && isOpen && node.children && (
                <div className="border-l border-border/50 ml-[1.15rem] pl-1">
                    <FileTree nodes={node.children} level={level + 1} showEditIndicators={showEditIndicators} />
                </div>
            )}
        </div>
    )
}
