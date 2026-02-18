"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Clock, Trophy, Target, CheckCircle } from "lucide-react"
import ReactMarkdown from "react-markdown"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"

interface Challenge {
    id: string
    title: string
    description: string
    description_md?: string
    difficulty: "Easy" | "Medium" | "Hard"
    type: string
    max_score: number
    requirements: string[]
    tech_stack: string[]
    estimated_hours: number
    rubric?: Record<string, number>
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

                {/* Scoring Criteria (Rubric) */}
                {challenge.rubric && Object.keys(challenge.rubric).length > 0 && (
                    <Card className="bg-muted/50 border-border/50">
                        <CardContent className="p-4">
                            <h3 className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-3 flex items-center gap-2">
                                <Target className="h-4 w-4" />
                                Scoring Criteria
                            </h3>
                            <div className="space-y-2">
                                {Object.entries(challenge.rubric).map(([key, value]) => (
                                    <div key={key} className="flex items-center justify-between text-sm">
                                        <span className="text-foreground/80 capitalize">
                                            {key.replace(/_/g, " ")}
                                        </span>
                                        <span className="font-mono font-bold text-primary">
                                            {value} pts
                                        </span>
                                    </div>
                                ))}
                                <div className="flex items-center justify-between text-sm pt-2 border-t border-border/50 font-bold">
                                    <span className="text-foreground">Total</span>
                                    <span className="font-mono text-primary">
                                        {Object.values(challenge.rubric).reduce((a, b) => a + b, 0)} pts
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Markdown Content */}
                {challenge.description_md ? (
                    <div className="prose prose-invert prose-lg max-w-none">
                        <ReactMarkdown
                            components={{
                                h2: ({ children }) => (
                                    <h2 className="text-2xl font-bold mt-8 mb-4 text-foreground border-b border-border/50 pb-2">
                                        {children}
                                    </h2>
                                ),
                                h3: ({ children }) => (
                                    <h3 className="text-xl font-semibold mt-6 mb-3 text-foreground">
                                        {children}
                                    </h3>
                                ),
                                p: ({ children }) => (
                                    <p className="text-muted-foreground text-base leading-relaxed mb-4">
                                        {children}
                                    </p>
                                ),
                                ul: ({ children }) => (
                                    <ul className="space-y-2 list-disc list-inside text-muted-foreground mb-4 ml-2">
                                        {children}
                                    </ul>
                                ),
                                ol: ({ children }) => (
                                    <ol className="space-y-2 list-decimal list-inside text-muted-foreground mb-4 ml-2">
                                        {children}
                                    </ol>
                                ),
                                li: ({ children }) => (
                                    <li className="text-muted-foreground text-base leading-relaxed">
                                        {children}
                                    </li>
                                ),
                                strong: ({ children }) => (
                                    <strong className="text-foreground font-semibold">
                                        {children}
                                    </strong>
                                ),
                                blockquote: ({ children }) => (
                                    <blockquote className="border-l-4 border-yellow-500/50 bg-yellow-500/10 pl-4 py-3 my-4 rounded-r-lg">
                                        <div className="text-yellow-200/80">{children}</div>
                                    </blockquote>
                                ),
                                code: ({ className, children, ...props }) => {
                                    const match = /language-(\w+)/.exec(className || "")
                                    const isInline = !match

                                    if (isInline) {
                                        return (
                                            <code className="bg-muted/80 text-primary px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                                                {children}
                                            </code>
                                        )
                                    }

                                    return (
                                        <SyntaxHighlighter
                                            style={oneDark}
                                            language={match[1]}
                                            PreTag="div"
                                            className="rounded-xl !bg-muted/50 !my-4"
                                            customStyle={{
                                                padding: "1.25rem",
                                                fontSize: "0.875rem",
                                                borderRadius: "0.75rem",
                                            }}
                                        >
                                            {String(children).replace(/\n$/, "")}
                                        </SyntaxHighlighter>
                                    )
                                },
                                pre: ({ children }) => <>{children}</>,
                            }}
                        >
                            {challenge.description_md}
                        </ReactMarkdown>
                    </div>
                ) : (
                    /* Fallback: Original rendering for challenges without Markdown */
                    <div className="space-y-6">
                        <p className="text-muted-foreground text-lg leading-relaxed">
                            {challenge.description}
                        </p>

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
                    </div>
                )}

                <p className="text-muted-foreground italic text-sm pt-4 border-t border-border/50">
                    Your solution will be evaluated based on functionality, code quality, and adherence to the requirements. Good luck!
                </p>
            </div>
        </Card>
    )
}
