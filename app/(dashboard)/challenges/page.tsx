"use client"

import { useState, useEffect, useCallback, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { ChallengeFilters } from "@/components/challenges/ChallengeFilters"
import { ChallengeCard } from "@/components/challenges/ChallengeCard"
import { Zap, Brain, Sparkles, ListFilter, Loader2 } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious
} from "@/components/ui/pagination"
import { useAuth } from "@clerk/nextjs"

// API base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

// Types
interface Challenge {
    id: string
    title: string
    description: string
    difficulty: "Easy" | "Medium" | "Hard"
    type: string
    max_score: number
    tags: string[]
    tech_stack: string[]
    estimated_hours: number
    success_rate: number
    is_solved?: boolean
}

interface PaginationMeta {
    page: number
    limit: number
    total: number
    total_pages: number
    has_next: boolean
    has_prev: boolean
}

interface ChallengesResponse {
    data: Challenge[]
    pagination: PaginationMeta
}

function ChallengesPageInner() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { getToken } = useAuth()

    // State for API data
    const [challenges, setChallenges] = useState<Challenge[]>([])
    const [pagination, setPagination] = useState<PaginationMeta | null>(null)
    const [starterPackChallenges, setStarterPackChallenges] = useState<Challenge[]>([])
    const [loading, setLoading] = useState(true)
    const [starterPackLoading, setStarterPackLoading] = useState(true)

    // Read filters from URL (reactive - re-reads on every render)
    const currentPage = parseInt(searchParams.get("page") || "1") || 1
    const urlDifficulty = searchParams.get("difficulty") || "all"
    const urlTypes = searchParams.get("types") || "" // comma-separated
    const urlSearch = searchParams.get("search") || ""

    // Local filter state (for controlled inputs)
    const [searchQuery, setSearchQuery] = useState(urlSearch)
    const [selectedTypes, setSelectedTypes] = useState<string[]>(
        urlTypes ? urlTypes.split(",") : ["all"]
    )
    const [selectedDifficulty, setSelectedDifficulty] = useState(urlDifficulty)
    const [selectedStatus, setSelectedStatus] = useState("all")
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
    const [activeTab, setActiveTab] = useState("all")

    // Sync local state with URL when URL changes
    useEffect(() => {
        setSearchQuery(urlSearch)
        setSelectedTypes(urlTypes ? urlTypes.split(",") : ["all"])
        setSelectedDifficulty(urlDifficulty)
    }, [urlSearch, urlTypes, urlDifficulty])

    // Fetch challenges from API
    const fetchChallenges = useCallback(async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            params.set("page", currentPage.toString())
            params.set("limit", "10")
            params.set("sort", "oldest") // Force ascending order (Challenge 1, 2, 3...)

            if (urlDifficulty && urlDifficulty !== "all") {
                params.set("difficulty", urlDifficulty)
            }
            if (urlTypes && urlTypes !== "all") {
                params.set("tags", urlTypes) // Send as 'tags' to backend
            }
            if (urlSearch) {
                params.set("search", urlSearch)
            }


            // Fetch challenges and user submissions in parallel
            const token = await getToken()
            const [challengesRes, submissionsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/v1/challenges?${params}`),
                token ? fetch(`${API_BASE_URL}/api/v1/me/submissions?limit=100`, {
                    headers: { Authorization: `Bearer ${token}` }
                }) : Promise.resolve(null)
            ])

            if (!challengesRes.ok) {
                throw new Error(`HTTP ${challengesRes.status}`)
            }

            const data: ChallengesResponse = await challengesRes.json()

            // Get solved challenge IDs
            const solvedChallengeIds: Set<string> = new Set()
            if (submissionsRes?.ok) {
                const subsData = await submissionsRes.json()
                const submissions = subsData.data || []
                submissions.forEach((s: { evaluation_status: string; final_score: number; max_score: number; challenge_id: string }) => {
                    if (s.evaluation_status === "completed" && s.final_score >= s.max_score * 0.7) {
                        solvedChallengeIds.add(s.challenge_id)
                    }
                })
            }

            // Mark challenges as solved
            const challengesWithSolved = (data.data || []).map(c => ({
                ...c,
                is_solved: solvedChallengeIds.has(c.id)
            }))

            setChallenges(challengesWithSolved)
            setPagination(data.pagination)
        } catch (error) {
            console.error("Failed to fetch challenges:", error)
            toast.error("Failed to load challenges", {
                description: "Please check your connection and try again.",
            })
            setChallenges([])
        } finally {
            setLoading(false)
        }
    }, [currentPage, urlDifficulty, urlTypes, urlSearch, getToken])

    // Fetch starter pack challenges
    const fetchStarterPack = useCallback(async () => {
        setStarterPackLoading(true)
        try {
            const token = await getToken()
            if (!token) {
                setStarterPackChallenges([])
                return
            }

            // Fetch starter pack and submissions in parallel
            const [starterRes, submissionsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/v1/me/starter-pack`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_BASE_URL}/api/v1/me/submissions?limit=100`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ])

            if (!starterRes.ok) {
                throw new Error(`HTTP ${starterRes.status}`)
            }

            const data = await starterRes.json()

            // Get solved challenge IDs
            const solvedChallengeIds: Set<string> = new Set()
            if (submissionsRes?.ok) {
                const subsData = await submissionsRes.json()
                const submissions = subsData.data || []
                submissions.forEach((s: { evaluation_status: string; final_score: number; max_score: number; challenge_id: string }) => {
                    if (s.evaluation_status === "completed" && s.final_score >= s.max_score * 0.7) {
                        solvedChallengeIds.add(s.challenge_id)
                    }
                })
            }

            // Mark challenges as solved
            const challengesWithSolved = (data.data || []).map((c: Challenge) => ({
                ...c,
                is_solved: solvedChallengeIds.has(c.id)
            }))

            setStarterPackChallenges(challengesWithSolved)
        } catch (error) {
            console.error("Failed to fetch starter pack:", error)
            toast.error("Failed to load starter pack", {
                description: "Could not fetch your personalized challenges.",
            })
            setStarterPackChallenges([])
        } finally {
            setStarterPackLoading(false)
        }
    }, [getToken])

    // Fetch on mount and when URL params change
    useEffect(() => {
        fetchChallenges()
    }, [fetchChallenges])

    useEffect(() => {
        if (activeTab === "starter-pack") {
            fetchStarterPack()
        }
    }, [activeTab, fetchStarterPack])

    // Update URL when local filters change (debounced) - but NOT on page changes
    const [isInitialMount, setIsInitialMount] = useState(true)
    const [prevFilters, setPrevFilters] = useState({
        diff: selectedDifficulty,
        types: selectedTypes.join(","),
        search: searchQuery
    })

    useEffect(() => {
        // Skip on initial mount
        if (isInitialMount) {
            setIsInitialMount(false)
            return
        }

        // Check if filters actually changed
        const currentFilters = {
            diff: selectedDifficulty,
            types: selectedTypes.join(","),
            search: searchQuery
        }

        if (currentFilters.diff === prevFilters.diff &&
            currentFilters.types === prevFilters.types &&
            currentFilters.search === prevFilters.search) {
            return // No filter change, don't update URL
        }

        setPrevFilters(currentFilters)

        const timer = setTimeout(() => {
            const params = new URLSearchParams()
            // Reset to page 1 when filters change
            if (selectedDifficulty && selectedDifficulty !== "all") {
                params.set("difficulty", selectedDifficulty)
            }
            if (selectedTypes.length > 0 && !selectedTypes.includes("all")) {
                params.set("types", selectedTypes.join(","))
            }
            if (searchQuery) {
                params.set("search", searchQuery)
            }

            const queryString = params.toString()
            router.push(`/challenges${queryString ? `?${queryString}` : ""}`)
        }, 400)

        return () => clearTimeout(timer)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedDifficulty, selectedTypes, searchQuery])

    // Handle page change
    const handlePageChange = (page: number) => {
        const params = new URLSearchParams(searchParams.toString())
        if (page > 1) {
            params.set("page", page.toString())
        } else {
            params.delete("page")
        }
        router.push(`/challenges?${params.toString()}`)
    }

    // Calculate challenge counts for filters
    const challengeCounts: Record<string, number> = {}

    // Starter pack progress
    const starterPackProgress = {
        solved: starterPackChallenges.filter(c => c.is_solved).length,
        total: starterPackChallenges.length
    }

    // Generate pagination items
    const renderPaginationItems = () => {
        if (!pagination) return null

        const items = []
        const { page, total_pages } = pagination

        // Always show first page
        if (total_pages > 0) {
            items.push(
                <PaginationItem key={1}>
                    <PaginationLink onClick={() => handlePageChange(1)} isActive={page === 1}>
                        1
                    </PaginationLink>
                </PaginationItem>
            )
        }

        // Show ellipsis if needed
        if (page > 3) {
            items.push(
                <PaginationItem key="ellipsis-start">
                    <PaginationEllipsis />
                </PaginationItem>
            )
        }

        // Show pages around current
        for (let i = Math.max(2, page - 1); i <= Math.min(total_pages - 1, page + 1); i++) {
            items.push(
                <PaginationItem key={i}>
                    <PaginationLink onClick={() => handlePageChange(i)} isActive={page === i}>
                        {i}
                    </PaginationLink>
                </PaginationItem>
            )
        }

        // Show ellipsis before last page if needed
        if (page < total_pages - 2) {
            items.push(
                <PaginationItem key="ellipsis-end">
                    <PaginationEllipsis />
                </PaginationItem>
            )
        }

        // Always show last page (if more than 1 page)
        if (total_pages > 1) {
            items.push(
                <PaginationItem key={total_pages}>
                    <PaginationLink onClick={() => handlePageChange(total_pages)} isActive={page === total_pages}>
                        {total_pages}
                    </PaginationLink>
                </PaginationItem>
            )
        }

        return items
    }

    return (
        <div className="container max-w-screen-2xl mx-auto px-4 md:px-8 py-8 space-y-8 min-h-screen">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                        Arena Challenges
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Master your craft. Compete, learn, and grow.
                    </p>
                </div>

                {/* Quick Stats */}
                <div className="flex gap-4 text-sm text-muted-foreground hidden md:flex">
                    {pagination && (
                        <div className="flex items-center gap-1">
                            <Zap className="h-4 w-4" />
                            <span>{pagination.total} Challenges</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Tabs for All vs Starter Pack */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full max-w-md grid-cols-2 bg-muted/50 p-1 rounded-xl">
                    <TabsTrigger
                        value="all"
                        className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm flex items-center gap-2"
                    >
                        <ListFilter className="h-4 w-4" />
                        All Challenges
                        {pagination && (
                            <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                                {pagination.total}
                            </Badge>
                        )}
                    </TabsTrigger>
                    <TabsTrigger
                        value="starter-pack"
                        className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm flex items-center gap-2"
                    >
                        <Sparkles className="h-4 w-4" />
                        Starter Pack
                        <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs bg-emerald-500/10 text-emerald-500">
                            {starterPackProgress.solved}/{starterPackProgress.total}
                        </Badge>
                    </TabsTrigger>
                </TabsList>

                {/* Starter Pack Info Banner */}
                {activeTab === "starter-pack" && (
                    <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-indigo-500/20">
                                <Sparkles className="h-5 w-5 text-indigo-400" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-foreground">Your Personalized Learning Path</h3>
                                <p className="text-sm text-muted-foreground">
                                    These challenges are curated based on your experience level and goals.
                                </p>
                            </div>
                            <div className="ml-auto hidden sm:block">
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-indigo-400">
                                        {starterPackProgress.total > 0
                                            ? Math.round((starterPackProgress.solved / starterPackProgress.total) * 100)
                                            : 0}%
                                    </p>
                                    <p className="text-xs text-muted-foreground">Complete</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <TabsContent value="all" className="mt-6 space-y-6">
                    {/* Filters */}
                    <ChallengeFilters
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        selectedType={selectedTypes}
                        setSelectedType={setSelectedTypes}
                        selectedDifficulty={selectedDifficulty}
                        setSelectedDifficulty={setSelectedDifficulty}
                        selectedStatus={selectedStatus}
                        setSelectedStatus={setSelectedStatus}
                        viewMode={viewMode}
                        setViewMode={setViewMode}
                        counts={challengeCounts}
                    />

                    {/* Loading State */}
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            <span className="ml-3 text-muted-foreground">Loading challenges...</span>
                        </div>
                    ) : (
                        <>
                            {/* Content Grid */}
                            <ChallengeList
                                challenges={challenges}
                                viewMode={viewMode}
                            />

                            {/* Pagination */}
                            {pagination && pagination.total_pages > 1 && (
                                <div className="flex justify-center mt-8">
                                    <Pagination>
                                        <PaginationContent>
                                            <PaginationItem>
                                                <PaginationPrevious
                                                    onClick={() => handlePageChange(Math.max(1, pagination.page - 1))}
                                                    className={!pagination.has_prev ? "pointer-events-none opacity-50" : ""}
                                                />
                                            </PaginationItem>

                                            {renderPaginationItems()}

                                            <PaginationItem>
                                                <PaginationNext
                                                    onClick={() => handlePageChange(Math.min(pagination.total_pages, pagination.page + 1))}
                                                    className={!pagination.has_next ? "pointer-events-none opacity-50" : ""}
                                                />
                                            </PaginationItem>
                                        </PaginationContent>
                                    </Pagination>
                                </div>
                            )}
                        </>
                    )}
                </TabsContent>

                <TabsContent value="starter-pack" className="mt-6 space-y-6">
                    {/* Loading State */}
                    {starterPackLoading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            <span className="ml-3 text-muted-foreground">Loading your starter pack...</span>
                        </div>
                    ) : (
                        <ChallengeList
                            challenges={starterPackChallenges}
                            viewMode={viewMode}
                        />
                    )}
                </TabsContent>
            </Tabs>
        </div>
    )
}

// Extracted challenge list component
function ChallengeList({ challenges, viewMode }: { challenges: Challenge[], viewMode: "grid" | "list" }) {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
                <p>Showing {challenges.length} challenges</p>
            </div>

            {challenges.length > 0 ? (
                <div className={viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    : "flex flex-col gap-4"
                }>
                    {challenges.map(challenge => (
                        <ChallengeCard
                            key={challenge.id}
                            id={challenge.id}
                            title={challenge.title}
                            difficulty={challenge.difficulty}
                            maxScore={challenge.max_score}
                            successRate={challenge.success_rate || 0}
                            tags={challenge.tags || challenge.tech_stack || []}
                            isSolved={challenge.is_solved}
                            viewMode={viewMode}
                            challengeType={challenge.type}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center border rounded-3xl bg-card/10 border-dashed border-border/50">
                    <div className="bg-muted/50 p-4 rounded-full mb-4">
                        <Brain className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold">No challenges found</h3>
                    <p className="text-muted-foreground max-w-sm mt-2">
                        Try adjusting your filters or search query to find what you&apos;re looking for.
                    </p>
                </div>
            )}
        </div>
    )
}

export default function ChallengesPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        }>
            <ChallengesPageInner />
        </Suspense>
    )
}
