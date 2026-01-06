"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CalendarDays, Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Helper to generate dates for a specific year
const getDaysInYear = (year: number) => {
    const start = new Date(year, 0, 1) // Jan 1
    const end = new Date(year, 11, 31) // Dec 31
    const arr = []

    // Align start to the previous Sunday (for grid alignment)
    const startDay = start.getDay()
    const gridStart = new Date(start)
    gridStart.setDate(start.getDate() - startDay)

    // Generate full grid (52-54 weeks)
    // We end when we cover Dec 31
    const current = new Date(gridStart)
    while (current <= end || current.getDay() !== 0) { // Continue until we finish the week containing Dec 31
        arr.push(new Date(current))
        current.setDate(current.getDate() + 1)
    }
    return arr
}

const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' })
}

interface DayData {
    date: Date
    level: number
    count: number
}

/**
 * ContributionGraph Component
 * 
 * Logic Explanation:
 * 1. Year Selection: User selects a calendar year (e.g., 2026).
 * 2. Date Generation: We generate a grid of days covering Jan 1 to Dec 31 of that year.
 *    - To maintain the Sunday-Saturday grid structure, we pad the start with days from the previous year (Dec) if Jan 1 isn't a Sunday.
 *    - Similarly, we pad the end to finish the last week.
 * 3. Data Mocking:
 *    - For past dates: We assign random activity levels (0-4).
 *    - For future dates (relative to today): We explicitly match activity to 0 (empty).
 * 4. Rendering:
 *    - Cells are larger (w-4 h-4) for better visibility.
 *    - We group days into weeks (columns).
 *    - Month labels are placed above the column where the month starts.
 */
export function ContributionGraph() {
    const today = new Date()
    const currentYear = today.getFullYear()
    const [selectedYear, setSelectedYear] = useState<string>(currentYear.toString())

    const displayYear = parseInt(selectedYear)
    const allDays = getDaysInYear(displayYear)

    // Assign mock contribution levels
    const data: DayData[] = allDays.map(date => {
        // No contributions for future dates
        if (date > today) {
            return { date, level: 0, count: 0 }
        }

        // Mock logic
        const hasActivity = Math.random() > 0.6
        let count = 0
        let level = 0

        if (hasActivity) {
            const rand = Math.random()
            if (rand > 0.9) { level = 4; count = 10 + Math.floor(Math.random() * 10) }
            else if (rand > 0.7) { level = 3; count = 6 + Math.floor(Math.random() * 4) }
            else if (rand > 0.4) { level = 2; count = 3 + Math.floor(Math.random() * 3) }
            else { level = 1; count = 1 + Math.floor(Math.random() * 2) }
        }

        return { date, level, count }
    })

    // Group into weeks
    const weeks: DayData[][] = []
    for (let i = 0; i < data.length; i += 7) {
        weeks.push(data.slice(i, i + 7))
    }

    const getColor = (level: number) => {
        switch (level) {
            case 1: return "bg-primary/20 hover:bg-primary/30"
            case 2: return "bg-primary/40 hover:bg-primary/50"
            case 3: return "bg-primary/70 hover:bg-primary/80"
            case 4: return "bg-primary hover:bg-primary/90"
            default: return "bg-secondary/50 hover:bg-secondary/80"
        }
    }

    return (
        <Card className="h-full bg-card/50 backdrop-blur-sm border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-muted-foreground" />
                    Contribution Activity
                </CardTitle>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mr-4 hidden md:flex">
                        <span>Less</span>
                        <div className="flex gap-1.5">
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-secondary/50" />
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-primary/20" />
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-primary/40" />
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-primary/70" />
                            <div className="w-3.5 h-3.5 rounded-[3px] bg-primary" />
                        </div>
                        <span>More</span>
                    </div>
                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                        <SelectTrigger className="w-[100px] h-8 text-xs bg-secondary border-0">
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
                {/* Scroll Container */}
                <div className="w-full overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
                    <div className="flex gap-1.5 min-w-max ">
                        {/* Day Labels (Left Column) */}
                        <div className="flex gap-4 flex-col justify-between pt-6 pb-0 pr-2 text-[10px] text-muted-foreground font-medium h-[150px]">
                            {/* Manually aligned to match the grid rows (h-4 + gap-1.5 = 22px height per row approx) */}
                            {/* Row 0: Sun */} <div className="h-4"></div>
                            {/* Row 1: Mon */} <div className="h-4 flex items-center">Mon</div>
                            {/* Row 2: Tue */} <div className="h-4"></div>
                            {/* Row 3: Wed */} <div className="h-4 flex items-center">Wed</div>
                            {/* Row 4: Thu */} <div className="h-4"></div>
                            {/* Row 5: Fri */} <div className="h-4 flex items-center">Fri</div>
                            {/* Row 6: Sat */} <div className="h-4"></div>
                        </div>

                        {/* Weeks Grid */}
                        {weeks.map((week, wIndex) => {
                            // Month label logic
                            const firstDay = week[0].date
                            const prevWeekFirstDay = wIndex > 0 ? weeks[wIndex - 1][0].date : null

                            // Show month if it's the first week of the year OR if the month changes
                            // Special check: ensure we only label if the date is actually in the displayed year to avoid confusion with padding days
                            const isNewMonth = wIndex === 0 || (prevWeekFirstDay && firstDay.getMonth() !== prevWeekFirstDay.getMonth())

                            // Don't show label if it's December of previous year (padding)
                            const showMonth = isNewMonth && (wIndex > 0 || firstDay.getFullYear() === displayYear || firstDay.getMonth() === 0)

                            const monthLabel = firstDay.toLocaleDateString('en-US', { month: 'short' })

                            return (
                                <div key={wIndex} className="flex flex-col gap-1.5">
                                    {/* Month Label Row */}
                                    <div className="h-4 w-full relative">
                                        {showMonth && (
                                            <span className="absolute top-0 left-0 text-[10px] text-muted-foreground font-medium whitespace-nowrap">
                                                {monthLabel}
                                            </span>
                                        )}
                                    </div>

                                    {/* Days in Week */}
                                    {week.map((day, dIndex) => (
                                        <TooltipProvider key={dIndex}>
                                            <Tooltip delayDuration={0}>
                                                <TooltipTrigger asChild>
                                                    <div
                                                        className={`w-4 h-4 rounded-[3px] transition-colors cursor-default border border-transparent ${getColor(day.level)}`}
                                                    />
                                                </TooltipTrigger>
                                                <TooltipContent className="text-xs font-medium">
                                                    {day.count === 0 ? "No contributions" : `${day.count} contributions`} on {formatDate(day.date)}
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
