"use client"

import { useState } from "react"
import useSWR from "swr"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Filter, X, LayoutGrid, List, Monitor, Server, Brain, Bot, Layers, Database, Code2, Loader2 } from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

// Types for API response
interface Tag {
    id: string
    name: string
    slug: string
    category: string
    color: string
    count: number
}

interface TagCategory {
    category: string
    tags: Tag[]
}

interface ChallengeFiltersProps {
    searchQuery: string
    setSearchQuery: (query: string) => void
    selectedType: string[]
    setSelectedType: (type: string[]) => void
    selectedDifficulty: string
    setSelectedDifficulty: (val: string) => void
    selectedStatus: string
    setSelectedStatus: (val: string) => void
    viewMode: "grid" | "list"
    setViewMode: (mode: "grid" | "list") => void
    counts: Record<string, number>
}

// Map category to icon
const categoryIcons: Record<string, React.ElementType> = {
    frontend: Monitor,
    backend: Server,
    database: Database,
    ai: Brain,
    fundamentals: Code2,
    other: Bot,
}

// Format category name
const formatCategoryName = (cat: string) => {
    const names: Record<string, string> = {
        frontend: "Frontend",
        backend: "Backend",
        database: "Database",
        ai: "AI / ML",
        fundamentals: "Fundamentals",
        other: "Other",
    }
    return names[cat] || cat.charAt(0).toUpperCase() + cat.slice(1)
}

// SWR fetcher
const fetcher = async (url: string) => {
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error("Failed to fetch tags")
    }
    const data = await response.json()
    return data.data as TagCategory[]
}

export function ChallengeFilters({
    searchQuery,
    setSearchQuery,
    selectedType,
    setSelectedType,
    selectedDifficulty,
    setSelectedDifficulty,
    selectedStatus,
    setSelectedStatus,
    viewMode,
    setViewMode,
    counts
}: ChallengeFiltersProps) {
    const [open, setOpen] = useState(false)
    const [activeCategory, setActiveCategory] = useState("frontend")

    // Fetch tags with SWR (cached, revalidates in background)
    const { data: categories, error, isLoading } = useSWR<TagCategory[]>(
        `${API_BASE_URL}/api/v1/tags`,
        fetcher,
        {
            revalidateOnFocus: false,      // Don't refetch when window regains focus
            revalidateIfStale: false,      // Don't refetch if data exists
            dedupingInterval: 60000,       // Cache for 60 seconds
            onError: (err) => {
                toast.error("Failed to load filters", {
                    description: "Could not fetch tag categories. Please try again.",
                })
            }
        }
    )

    // Set first category as active when data loads
    if (categories && categories.length > 0 && activeCategory === "frontend" && !categories.find(c => c.category === "frontend")) {
        setActiveCategory(categories[0].category)
    }

    // Helper to toggle selection
    const toggleSelection = (id: string) => {
        if (id === "all") {
            setSelectedType(["all"])
            return
        }

        // If "all" was selected, clear it
        let newSelection = selectedType.filter(t => t !== "all")

        if (newSelection.includes(id)) {
            newSelection = newSelection.filter(t => t !== id)
        } else {
            newSelection.push(id)
        }

        // If empty, revert to all
        if (newSelection.length === 0) newSelection = ["all"]

        setSelectedType(newSelection)
    }

    // Quick Filters (Pills) - show first few popular tags
    const quickFilters = [
        { id: "all", label: "All", icon: Layers },
        ...(categories?.flatMap(cat => cat.tags).slice(0, 3).map(tag => ({
            id: tag.name,
            label: tag.name,
            icon: categoryIcons[categories?.find(c => c.tags.some(t => t.name === tag.name))?.category || "other"] || Code2
        })) || [])
    ]

    return (
        <div className="space-y-4">
            {/* Top Row: Search and Secondary Filters */}
            <div className="flex flex-col md:flex-row gap-4 items-center bg-card/30 p-4 rounded-2xl border border-border/50 backdrop-blur-sm shadow-sm transition-all hover:shadow-md">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search challenges by title or tag..."
                        className="pl-10 bg-background/50 border-input/50 focus:bg-background transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    )}
                </div>

                <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar">
                    <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                        <SelectTrigger className="w-[130px] bg-background/50 border-input/50 hover:bg-background/80 transition-colors">
                            <SelectValue placeholder="Difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Any Difficulty</SelectItem>
                            <SelectItem value="easy">Easy</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                        <SelectTrigger className="w-[130px] bg-background/50 border-input/50 hover:bg-background/80 transition-colors">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Any Status</SelectItem>
                            <SelectItem value="solved">Solved</SelectItem>
                            <SelectItem value="unsolved">Unsolved</SelectItem>
                        </SelectContent>
                    </Select>

                    <Dialog open={open} onOpenChange={setOpen}>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setOpen(true)}
                            className="shrink-0 bg-background/50 border-input/50 relative hover:bg-background/80 transition-colors"
                        >
                            <Filter className="h-4 w-4" />
                            {selectedType.length > 0 && !selectedType.includes("all") && (
                                <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-primary text-[8px] text-primary-foreground">
                                    {selectedType.length}
                                </span>
                            )}
                        </Button>
                        <DialogContent className="max-w-3xl p-0 overflow-hidden gap-0 sm:rounded-2xl border-border/80 shadow-2xl">
                            <DialogTitle className="sr-only">Filter Challenges</DialogTitle>
                            <DialogDescription className="sr-only">
                                Select categories and tags to filter challenges
                            </DialogDescription>
                            {isLoading ? (
                                <div className="flex items-center justify-center h-[400px]">
                                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                </div>
                            ) : error ? (
                                <div className="flex flex-col items-center justify-center h-[400px] text-center p-8">
                                    <div className="bg-destructive/10 p-4 rounded-full mb-4">
                                        <X className="h-8 w-8 text-destructive" />
                                    </div>
                                    <h3 className="text-lg font-semibold">Failed to load filters</h3>
                                    <p className="text-muted-foreground mt-2">Please check your connection and try again.</p>
                                    <Button
                                        variant="outline"
                                        className="mt-4"
                                        onClick={() => window.location.reload()}
                                    >
                                        Retry
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex h-[500px]">
                                        {/* Left Column: Categories */}
                                        <div className="w-1/3 border-r bg-muted/30 p-4 space-y-2 overflow-y-auto">
                                            <h4 className="text-sm font-semibold px-2 mb-3 text-muted-foreground uppercase tracking-wider">Categories</h4>
                                            {categories?.map((cat) => {
                                                const Icon = categoryIcons[cat.category] || Code2
                                                return (
                                                    <button
                                                        key={cat.category}
                                                        onClick={() => setActiveCategory(cat.category)}
                                                        className={cn(
                                                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left",
                                                            activeCategory === cat.category
                                                                ? "bg-primary/10 text-primary shadow-sm"
                                                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                                        )}
                                                    >
                                                        <Icon className="h-4 w-4" />
                                                        {formatCategoryName(cat.category)}
                                                        <span className="ml-auto text-xs text-muted-foreground">
                                                            {cat.tags.length}
                                                        </span>
                                                    </button>
                                                )
                                            })}
                                        </div>

                                        {/* Right Column: Items */}
                                        <div className="flex-1 p-6 overflow-y-auto bg-background">
                                            <div className="flex justify-between items-center mb-6">
                                                <div>
                                                    <h3 className="text-lg font-semibold flex items-center gap-2">
                                                        {formatCategoryName(activeCategory)}
                                                    </h3>
                                                    <p className="text-sm text-muted-foreground">Select technologies to filter</p>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setSelectedType(["all"])}
                                                    className="text-muted-foreground hover:text-foreground h-8"
                                                >
                                                    Reset
                                                </Button>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {categories?.find(c => c.category === activeCategory)?.tags.map((tag) => {
                                                    const isSelected = selectedType.includes(tag.name)
                                                    return (
                                                        <div
                                                            key={tag.id}
                                                            onClick={() => toggleSelection(tag.name)}
                                                            className={cn(
                                                                "flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99]",
                                                                isSelected
                                                                    ? "bg-primary/5 border-primary shadow-sm"
                                                                    : "bg-card border-border/40 hover:border-primary/30 hover:bg-accent/5"
                                                            )}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <Checkbox
                                                                    checked={isSelected}
                                                                    onCheckedChange={() => toggleSelection(tag.name)}
                                                                    className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                                                />
                                                                <div className="flex items-center gap-2">
                                                                    <div
                                                                        className="w-3 h-3 rounded-full"
                                                                        style={{ backgroundColor: tag.color }}
                                                                    />
                                                                    <span className={cn("text-sm font-medium", isSelected ? "text-foreground" : "text-muted-foreground")}>
                                                                        {tag.name}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
                                                                {tag.count}
                                                            </span>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-4 border-t bg-muted/10 flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">
                                            {selectedType.includes("all")
                                                ? "Showing all challenges"
                                                : `${selectedType.length} filters applied`}
                                        </span>
                                        <Button onClick={() => setOpen(false)}>
                                            View Challenges
                                        </Button>
                                    </div>
                                </>
                            )}
                        </DialogContent>
                    </Dialog>

                    <div className="h-8 w-px bg-border/50 mx-1" />

                    <div className="flex bg-background/50 rounded-lg border border-input/50 p-1 gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            className={cn("h-8 w-8 rounded-md", viewMode === "grid" ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground")}
                            onClick={() => setViewMode("grid")}
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className={cn("h-8 w-8 rounded-md", viewMode === "list" ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground")}
                            onClick={() => setViewMode("list")}
                        >
                            <List className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Bottom Row: Pill Tabs for Type/Skill */}
            <div className="flex gap-3 overflow-x-auto pb-4 pt-1 no-scrollbar mask-gradient-r">
                {quickFilters.map((type) => {
                    const isActive = type.id === "all"
                        ? selectedType.includes("all")
                        : selectedType.includes(type.id)
                    return (
                        <button
                            key={type.id}
                            onClick={() => toggleSelection(type.id)}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap border",
                                isActive
                                    ? "bg-primary text-primary-foreground border-primary shadow-md ring-2 ring-primary/20"
                                    : "bg-card/50 text-muted-foreground border-border/50 hover:bg-card hover:text-foreground hover:border-border hover:shadow-sm"
                            )}
                        >
                            <type.icon className={cn("h-4 w-4", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                            {type.label}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
