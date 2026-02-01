"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Clock, Trophy, Target, AlertCircle, FileText, CheckCircle } from "lucide-react"

interface Challenge {
    id: string
    title: string
    description: string
    difficulty: "Easy" | "Medium" | "Hard"
    type: string
    max_score: number
    requirements: string[]
    tech_stack: string[]
    estimated_hours: number
    success_rate: number
    tags: string[]
    is_solved?: boolean
}

const difficultyColors = {
    Easy: "border-green-500/50 text-green-500 bg-green-500/10",
    Medium: "border-yellow-500/50 text-yellow-500 bg-yellow-500/10",
    Hard: "border-red-500/50 text-red-500 bg-red-500/10",
}

export function ChallengeDescription({ challenge }: { challenge: Challenge }) {
    return (
        <Card className="bg-card border-border/50 rounded-3xl p-8 h-full">
            <div className="space-y-8">
                <div>
                    <div className="flex items-center gap-3 mb-6 flex-wrap">
                        {/* Tech Stack Tags */}
                        {challenge.tech_stack?.slice(0, 3).map((tech) => (
                            <Badge
                                key={tech}
                                variant="outline"
                                className="px-3 py-1 border-primary/50 text-primary bg-primary/10 hover:bg-primary/20"
                            >
                                {tech}
                            </Badge>
                        ))}
                        {/* Difficulty Badge */}
                        <Badge
                            variant="outline"
                            className={`px-3 py-1 ${difficultyColors[challenge.difficulty]}`}
                        >
                            {challenge.difficulty}
                        </Badge>
                        {/* Solved Badge */}
                        {challenge.is_solved && (
                            <Badge className="px-3 py-1 bg-green-500/20 text-green-500 border-green-500/30">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Solved
                            </Badge>
                        )}
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 text-foreground leading-tight">
                        {challenge.title}
                    </h1>
                    <p className="text-muted-foreground text-lg leading-relaxed">
                        {challenge.description}
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Card className="bg-muted/50 border-border/50">
                        <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                            <Clock className="h-6 w-6 text-foreground mb-1" />
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Est. Time</span>
                            <span className="font-bold text-foreground text-lg">{challenge.estimated_hours || 4} Hours</span>
                        </CardContent>
                    </Card>
                    <Card className="bg-muted/50 border-border/50">
                        <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                            <Trophy className="h-6 w-6 text-yellow-500 mb-1" />
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Reward</span>
                            <span className="font-bold text-foreground text-lg">{challenge.max_score} XP</span>
                        </CardContent>
                    </Card>
                    <Card className="bg-muted/50 border-border/50">
                        <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                            <Target className="h-6 w-6 text-green-500 mb-1" />
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Success Rate</span>
                            <span className="font-bold text-foreground text-lg">{Math.round(challenge.success_rate || 0)}%</span>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    {challenge.requirements && challenge.requirements.length > 0 && (
                        <div>
                            <h3 className="text-2xl font-bold mb-4 text-foreground">Challenge Requirements</h3>
                            <ul className="space-y-3 list-disc list-inside text-muted-foreground text-base leading-relaxed">
                                {challenge.requirements.map((req, idx) => (
                                    <li key={idx}>{req}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <Separator className="bg-border/50" />

                    <div className="space-y-4">
                        <h3 className="text-2xl font-bold mb-2 text-foreground">Technical Constraints</h3>

                        <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-6">
                            <div className="flex items-start gap-4">
                                <AlertCircle className="h-6 w-6 text-destructive mt-0.5 shrink-0" />
                                <div className="space-y-2">
                                    <h4 className="text-base font-bold text-destructive">Template Usage is Mandatory</h4>
                                    <p className="text-sm text-destructive/80 leading-relaxed">
                                        You <strong>must</strong> build upon the provided download template. Submissions that do not follow the folder structure or use unauthorized 3rd-party libraries will be automatically rejected by the AI grader.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-6">
                            <div className="flex items-start gap-4">
                                <AlertCircle className="h-6 w-6 text-yellow-500 mt-0.5 shrink-0" />
                                <p className="text-base text-yellow-200/80 leading-relaxed">
                                    Follow the tech stack requirements: {challenge.tech_stack?.join(", ") || "No specific requirements"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <Separator className="bg-border/50" />

                    <div>
                        <h3 className="text-2xl font-bold mb-4 text-foreground">Resources</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <a href="#" className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 border border-border/50 hover:bg-muted transition-colors group">
                                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:text-blue-300 transition-colors">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="font-semibold text-foreground">Documentation</div>
                                    <div className="text-xs text-muted-foreground">Official Docs</div>
                                </div>
                            </a>
                            <a href="#" className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 border border-border/50 hover:bg-muted transition-colors group">
                                <div className="h-10 w-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 group-hover:text-orange-300 transition-colors">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="font-semibold text-foreground">MDN Web Docs</div>
                                    <div className="text-xs text-muted-foreground">Reference Guide</div>
                                </div>
                            </a>
                        </div>
                    </div>

                    <p className="text-muted-foreground italic text-sm pt-4">
                        Your solution will be evaluated based on functionality, code quality, and adherence to the requirements. Good luck!
                    </p>
                </div>
            </div>
        </Card>
    )
}
