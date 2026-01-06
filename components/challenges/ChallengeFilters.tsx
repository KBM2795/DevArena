"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Filter, X, LayoutGrid, List } from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface ChallengeFiltersProps {
    searchQuery: string
    setSearchQuery: (query: string) => void
    selectedType: string
    setSelectedType: (type: string) => void
    selectedDifficulty: string
    setSelectedDifficulty: (val: string) => void
    selectedStatus: string
    setSelectedStatus: (val: string) => void
    viewMode: "grid" | "list"
    setViewMode: (mode: "grid" | "list") => void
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
    setViewMode
}: ChallengeFiltersProps) {

    const types = [
        { id: "all", label: "All" },
        { id: "react", label: "React" },
        { id: "nodejs", label: "Node.js" },
        { id: "golang", label: "Golang" },
        { id: "ai", label: "AI" },
        { id: "debug", label: "Debug" },
    ]

    return (
        <div className="space-y-4">
            {/* Top Row: Search and Secondary Filters */}
            <div className="flex flex-col md:flex-row gap-4 items-center bg-card/30 p-4 rounded-2xl border border-border/50 backdrop-blur-sm shadow-sm">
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
                        <SelectTrigger className="w-[130px] bg-background/50 border-input/50">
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
                        <SelectTrigger className="w-[130px] bg-background/50 border-input/50">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Any Status</SelectItem>
                            <SelectItem value="solved">Solved</SelectItem>
                            <SelectItem value="unsolved">Unsolved</SelectItem>
                        </SelectContent>
                    </Select>

                    <Button variant="outline" size="icon" className="shrink-0 bg-background/50 border-input/50">
                        <Filter className="h-4 w-4" />
                    </Button>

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
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar mask-gradient-r">
                {types.map((type) => (
                    <button
                        key={type.id}
                        onClick={() => setSelectedType(type.id)}
                        className={cn(
                            "px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap border",
                            selectedType === type.id
                                ? "bg-primary text-primary-foreground border-primary shadow-md"
                                : "bg-card/50 text-muted-foreground border-transparent hover:bg-card hover:text-foreground hover:border-border/50"
                        )}
                    >
                        {type.label}
                    </button>
                ))}
            </div>
        </div>
    )
}
