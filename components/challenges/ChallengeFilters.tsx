"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Filter, X, LayoutGrid, List, Monitor, Server, Smartphone, Brain, Globe, Bot, Layers, Check } from "lucide-react"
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
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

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
    const [activeCategory, setActiveCategory] = useState("Frontend")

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

    // Quick Filters (Pills) - subset for quick access
    const quickFilters = [
        { id: "all", label: "All", icon: Layers },
        { id: "frontend", label: "Frontend", icon: Monitor }, // Changed to category
        { id: "backend", label: "Backend", icon: Server },   // Changed to category
        { id: "ai", label: "AI", icon: Brain },
    ]

    // Categories for Modal
    const categories = [
        {
            label: "Frontend",
            icon: Monitor,
            items: [
                { id: "react", label: "React" },
                { id: "redux", label: "Redux" },
                { id: "angular", label: "Angular" },
                { id: "threejs", label: "Three.js" },
                { id: "nextjs", label: "Next.js" },
            ]
        },
        {
            label: "Backend",
            icon: Server,
            items: [
                { id: "database", label: "Database" }, // Generalized
                { id: "springboot", label: "Springboot" },
                { id: "express", label: "Express.js" },
                { id: "django", label: "Django" },
                { id: "golang", label: "Golang" },
                { id: "fastapi", label: "FastAPI" },
            ]
        },
        {
            label: "App Development",
            icon: Smartphone,
            items: [
                { id: "flutter", label: "Flutter" },
                { id: "react_native", label: "React Native" },
                { id: "swift", label: "Swift" },
            ]
        },
        {
            label: "GenAI",
            icon: Brain,
            items: [
                { id: "langchain", label: "Langchain" },
                { id: "llamaindex", label: "LlamaIndex" },
                { id: "tensorflow", label: "Tensorflow" },
            ]
        },
        {
            label: "Agentic AI",
            icon: Bot,
            items: [
                { id: "langraph", label: "Langraph" },
                { id: "n8n", label: "n8n" },
                { id: "crewai", label: "CrewAi" },
                { id: "vercel", label: "Vercel" },
                { id: "google_adk", label: "Google ADK" },
                { id: "agno", label: "Agno" },
            ]
        }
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
                        <DialogTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                className="shrink-0 bg-background/50 border-input/50 relative hover:bg-background/80 transition-colors"
                            >
                                <Filter className="h-4 w-4" />
                                {selectedType.length > 0 && !selectedType.includes("all") && (
                                    <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-primary text-[8px] text-primary-foreground">
                                        {selectedType.length}
                                    </span>
                                )}
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl p-0 overflow-hidden gap-0 sm:rounded-2xl border-border/80 shadow-2xl">
                            <div className="flex h-[500px]">
                                {/* Left Column: Categories */}
                                <div className="w-1/3 border-r bg-muted/30 p-4 space-y-2 overflow-y-auto">
                                    <h4 className="text-sm font-semibold px-2 mb-3 text-muted-foreground uppercase tracking-wider">Categories</h4>
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.label}
                                            onClick={() => setActiveCategory(cat.label)}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left",
                                                activeCategory === cat.label
                                                    ? "bg-primary/10 text-primary shadow-sm"
                                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                            )}
                                        >
                                            <cat.icon className="h-4 w-4" />
                                            {cat.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Right Column: Items */}
                                <div className="flex-1 p-6 overflow-y-auto bg-background">
                                    <div className="flex justify-between items-center mb-6">
                                        <div>
                                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                                {activeCategory}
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
                                        {categories.find(c => c.label === activeCategory)?.items.map((item) => {
                                            const isSelected = selectedType.includes(item.id)
                                            const count = counts[item.id] || 0
                                            return (
                                                <div
                                                    key={item.id}
                                                    onClick={() => toggleSelection(item.id)}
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
                                                            onCheckedChange={() => toggleSelection(item.id)}
                                                            className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                                        />
                                                        <span className={cn("text-sm font-medium", isSelected ? "text-foreground" : "text-muted-foreground")}>
                                                            {item.label}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
                                                        {count}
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
                    const isActive = selectedType.includes(type.id)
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
