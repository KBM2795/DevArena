"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CalendarDays, Loader2 } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useAuth } from "@clerk/nextjs"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

// Helper to generate dates for a specific year
const getDaysInYear = (year: number) => {
    const start = new Date(year, 0, 1)
    const end = new Date(year, 11, 31)
    const arr = []

    const startDay = start.getDay()
    const gridStart = new Date(start)
    gridStart.setDate(start.getDate() - startDay)

    const current = new Date(gridStart)
    while (current <= end || current.getDay() !== 0) {
        arr.push(new Date(current))
        current.setDate(current.getDate() + 1)
    }
    return arr
}

const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' })
}

const formatDateKey = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

interface DayData {
    date: Date
    level: number
    count: number
}

interface ActivityEntry {
    date: string
    count: number
}

export function ContributionGraph() {
    const { getToken } = useAuth()
    const today = new Date()
    const currentYear = today.getFullYear()
    const [selectedYear, setSelectedYear] = useState<string>(currentYear.toString())
    const [activityData, setActivityData] = useState<Record<string, number>>({})
    const [loading, setLoading] = useState(true)

    const displayYear = parseInt(selectedYear)
    const allDays = getDaysInYear(displayYear)

    // Fetch activity data from API
    useEffect(() => {
        async function fetchActivity() {
            setLoading(true)
            try {
                const token = await getToken()
                if (!token) {
                    setActivityData({})
                    return
                }

                const response = await fetch(`${API_BASE_URL}/api/v1/me/activity?year=${selectedYear}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })

                if (response.ok) {
                    const result = await response.json()
                    const dataMap: Record<string, number> = {}
                        ; (result.data || []).forEach((entry: ActivityEntry) => {
                            dataMap[entry.date] = entry.count
                        })
                    setActivityData(dataMap)
                } else {
                    setActivityData({})
                }
            } catch (error) {
                console.error("Failed to fetch activity:", error)
                setActivityData({})
            } finally {
                setLoading(false)
            }
        }

        fetchActivity()
    }, [selectedYear, getToken])

    // Map activity data to day grid (memoized to avoid recomputing 365+ items on every render)
    const { data, weeks } = useMemo(() => {
        const dayData: DayData[] = allDays.map(date => {
            if (date > today) {
                return { date, level: 0, count: 0 }
            }

            const dateKey = formatDateKey(date)
            const count = activityData[dateKey] || 0

            let level = 0
            if (count >= 10) level = 4
            else if (count >= 6) level = 3
            else if (count >= 3) level = 2
            else if (count >= 1) level = 1

            return { date, level, count }
        })

        // Group into weeks
        const weekGroups: DayData[][] = []
        for (let i = 0; i < dayData.length; i += 7) {
            weekGroups.push(dayData.slice(i, i + 7))
        }

        return { data: dayData, weeks: weekGroups }
    }, [allDays, activityData, today])


    const getColor = (level: number) => {
        switch (level) {
            case 1: return "bg-primary/20 hover:bg-primary/30"
            case 2: return "bg-primary/40 hover:bg-primary/50"
            case 3: return "bg-primary/70 hover:bg-primary/80"
            case 4: return "bg-primary hover:bg-primary/90"
            default: return "bg-secondary border border-border/40 hover:bg-secondary/80"
        }
    }

    return (
        <Card className="h-full bg-card border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-muted-foreground" />
                    Contribution Activity
                    {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </CardTitle>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mr-4 hidden md:flex">
                        <span>Less</span>
                        <div className="flex gap-1.5">
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-secondary border border-border/40" />
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-primary/20" />
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-primary/40" />
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-primary/70" />
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-primary" />
                        </div>
                        <span>More</span>
                    </div>
                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                        <SelectTrigger className="w-[100px] h-8 text-xs bg-secondary border border-border">
                            <SelectValue placeholder="Year" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={(currentYear + 1).toString()}>{currentYear + 1}</SelectItem>
                            <SelectItem value={currentYear.toString()}>{currentYear}</SelectItem>
                            <SelectItem value={(currentYear - 1).toString()}>{currentYear - 1}</SelectItem>
                            <SelectItem value={(currentYear - 2).toString()}>{currentYear - 2}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent className="pb-6">
                <div className="w-full overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
                    <div className="flex gap-1.5 min-w-max ">
                        {/* Day Labels */}
                        <div className="flex gap-4 flex-col justify-between pt-6 pb-0 pr-2 text-[10px] text-muted-foreground font-medium h-[150px]">
                            <div className="h-4"></div>
                            <div className="h-4 flex items-center">Mon</div>
                            <div className="h-4"></div>
                            <div className="h-4 flex items-center">Wed</div>
                            <div className="h-4"></div>
                            <div className="h-4 flex items-center">Fri</div>
                            <div className="h-4"></div>
                        </div>

                        {/* Weeks Grid */}
                        {weeks.map((week, wIndex) => {
                            const firstDay = week[0].date
                            const prevWeekFirstDay = wIndex > 0 ? weeks[wIndex - 1][0].date : null
                            const isNewMonth = wIndex === 0 || (prevWeekFirstDay && firstDay.getMonth() !== prevWeekFirstDay.getMonth())
                            const showMonth = isNewMonth && (wIndex > 0 || firstDay.getFullYear() === displayYear || firstDay.getMonth() === 0)
                            const monthLabel = firstDay.toLocaleDateString('en-US', { month: 'short' })

                            return (
                                <div key={wIndex} className="flex flex-col gap-1.5">
                                    <div className="h-4 w-full relative">
                                        {showMonth && (
                                            <span className="absolute top-0 left-0 text-[10px] text-muted-foreground font-medium whitespace-nowrap">
                                                {monthLabel}
                                            </span>
                                        )}
                                    </div>

                                    {week.map((day, dIndex) => (
                                        <TooltipProvider key={dIndex}>
                                            <Tooltip delayDuration={0}>
                                                <TooltipTrigger asChild>
                                                    <div
                                                        className={`w-4 h-4 rounded-[3px] transition-colors cursor-default border border-transparent ${getColor(day.level)}`}
                                                    />
                                                </TooltipTrigger>
                                                <TooltipContent className="text-xs font-medium">
                                                    {day.count === 0 ? "No submissions" : `${day.count} submission${day.count > 1 ? 's' : ''}`} on {formatDate(day.date)}
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    ))}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
