"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Clock, Trophy, Target, AlertCircle, FileText } from "lucide-react"

export function ChallengeDescription() {
    return (
        <Card className="bg-[#1e1e1e] border-0 rounded-3xl p-8 h-full">
            <div className="space-y-8">
                <div>
                    <div className="flex items-center gap-3 mb-6">
                        <Badge variant="outline" className="px-3 py-1 border-yellow-500/50 text-yellow-500 bg-yellow-500/10 hover:bg-yellow-500/20">JavaScript</Badge>
                        <Badge variant="outline" className="px-3 py-1 border-blue-500/50 text-blue-500 bg-blue-500/10 hover:bg-blue-500/20">Frontend</Badge>
                        <Badge variant="secondary" className="px-3 py-1 bg-[#2a2a2a] text-white/80 hover:bg-[#333]">Medium</Badge>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 text-white leading-tight">
                        Build a Kanban Board
                    </h1>
                    <p className="text-white/60 text-lg leading-relaxed">
                        Start with the provided template to analyze and implement a fully functional Kanban board application with drag-and-drop capabilities, persistent state, and task management features.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Card className="bg-[#2a2a2a] border-white/5 border-0">
                        <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                            <Clock className="h-6 w-6 text-white mb-1" />
                            <span className="text-xs text-white/40 uppercase font-bold tracking-wider">Est. Time</span>
                            <span className="font-bold text-white text-lg">4 Hours</span>
                        </CardContent>
                    </Card>
                    <Card className="bg-[#2a2a2a] border-white/5 border-0">
                        <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                            <Trophy className="h-6 w-6 text-yellow-500 mb-1" />
                            <span className="text-xs text-white/40 uppercase font-bold tracking-wider">Reward</span>
                            <span className="font-bold text-white text-lg">500 XP</span>
                        </CardContent>
                    </Card>
                    <Card className="bg-[#2a2a2a] border-white/5 border-0">
                        <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                            <Target className="h-6 w-6 text-green-500 mb-1" />
                            <span className="text-xs text-white/40 uppercase font-bold tracking-wider">Focus</span>
                            <span className="font-bold text-white text-lg">State Mgmt</span>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <div>
                        <h3 className="text-2xl font-bold mb-4 text-white">Challenge Requirements</h3>
                        <ul className="space-y-3 list-disc list-inside text-white/60 text-base leading-relaxed">
                            <li>Analyze the provided template structure and identify missing components.</li>
                            <li>Implement the drag-and-drop logic using the native API within the existing `Board.tsx`.</li>
                            <li>Debug the `useDragDrop` hook to fix the state persistence issue.</li>
                            <li>Ensure strictly typed interfaces in `types.ts` are respected.</li>
                            <li>Optimize performance to handle 100+ tasks without lag.</li>
                        </ul>
                    </div>

                    <Separator className="bg-white/10" />

                    <div className="space-y-4">
                        <h3 className="text-2xl font-bold mb-2 text-white">Technical Constraints</h3>

                        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6">
                            <div className="flex items-start gap-4">
                                <AlertCircle className="h-6 w-6 text-red-500 mt-0.5 shrink-0" />
                                <div className="space-y-2">
                                    <h4 className="text-base font-bold text-red-400">Template Usage is Mandatory</h4>
                                    <p className="text-sm text-red-200/80 leading-relaxed">
                                        You <strong>must</strong> build upon the provided download template. Submissions that do not follow the folder structure or use unauthorized 3rd-party libraries will be automatically rejected by the AI grader.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-6">
                            <div className="flex items-start gap-4">
                                <AlertCircle className="h-6 w-6 text-yellow-500 mt-0.5 shrink-0" />
                                <p className="text-base text-yellow-100/80 leading-relaxed">
                                    Do not use any third-party drag-and-drop libraries like react-beautiful-dnd or dnd-kit. You must implement the drag-and-drop logic using the native <span className="text-white font-mono bg-yellow-500/20 px-1 rounded">HTML5 Drag and Drop API</span>.
                                </p>
                            </div>
                        </div>
                    </div>

                    <Separator className="bg-white/10" />

                    <div>
                        <h3 className="text-2xl font-bold mb-4 text-white">Resources</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <a href="#" className="flex items-center gap-3 p-4 rounded-xl bg-[#2a2a2a] border border-white/5 hover:bg-[#333] transition-colors group">
                                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:text-blue-300 transition-colors">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="font-semibold text-white">React DnD API</div>
                                    <div className="text-xs text-white/40">Official Documentation</div>
                                </div>
                            </a>
                            <a href="#" className="flex items-center gap-3 p-4 rounded-xl bg-[#2a2a2a] border border-white/5 hover:bg-[#333] transition-colors group">
                                <div className="h-10 w-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 group-hover:text-orange-300 transition-colors">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="font-semibold text-white">MDN Web Docs</div>
                                    <div className="text-xs text-white/40">Drag and Drop API</div>
                                </div>
                            </a>
                        </div>
                    </div>

                    <p className="text-white/40 italic text-sm pt-4">
                        Your solution will be evaluated based on functionality, code quality, and adherence to the requirements. Good luck!
                    </p>
                </div>
            </div>
        </Card>
    )
}
