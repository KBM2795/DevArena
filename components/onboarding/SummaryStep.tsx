"use client";

import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Rocket, Code2, Zap, Crown, Globe, Server, Layers, Brain, Smartphone } from "lucide-react";
import type { OnboardingData } from "@/app/(onboarding)/onboarding/page";

const experienceLabels: Record<string, { label: string; icon: React.ReactNode }> = {
    beginner: { label: "Beginner", icon: <Rocket className="size-4" /> },
    intermediate: { label: "Intermediate", icon: <Code2 className="size-4" /> },
    advanced: { label: "Advanced", icon: <Zap className="size-4" /> },
    expert: { label: "Expert", icon: <Crown className="size-4" /> },
};

const pathLabels: Record<string, { label: string; icon: React.ReactNode }> = {
    frontend: { label: "Frontend", icon: <Globe className="size-4" /> },
    backend: { label: "Backend", icon: <Server className="size-4" /> },
    fullstack: { label: "Fullstack", icon: <Layers className="size-4" /> },
    ai: { label: "AI / ML", icon: <Brain className="size-4" /> },
    mobile: { label: "App Dev", icon: <Smartphone className="size-4" /> },
};

const technologyLabels: Record<string, string> = {
    javascript: "JavaScript",
    typescript: "TypeScript",
    python: "Python",
    go: "Go",
    rust: "Rust",
    java: "Java",
    react: "React",
    nextjs: "Next.js",
    vue: "Vue",
    angular: "Angular",
    svelte: "Svelte",
    tailwind: "Tailwind CSS",
    nodejs: "Node.js",
    express: "Express",
    fastapi: "FastAPI",
    django: "Django",
    spring: "Spring Boot",
    gin: "Gin (Go)",
    postgresql: "PostgreSQL",
    mongodb: "MongoDB",
    mysql: "MySQL",
    redis: "Redis",
    supabase: "Supabase",
    docker: "Docker",
    kubernetes: "Kubernetes",
    aws: "AWS",
    gcp: "GCP",
    vercel: "Vercel",
    reactnative: "React Native",
    flutter: "Flutter",
    swift: "Swift",
    kotlin: "Kotlin",
    tensorflow: "TensorFlow",
    pytorch: "PyTorch",
    langchain: "LangChain",
    openai: "OpenAI API",
};

interface SummaryStepProps {
    data: OnboardingData;
}

export default function SummaryStep({ data }: SummaryStepProps) {
    const experience = experienceLabels[data.experience];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >
            <div className="text-center space-y-2 pb-4">
                <p className="text-muted-foreground">
                    Your personalized learning journey is ready!
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                {/* Experience Card */}
                <Card className="bg-card border-border">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Experience Level
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-secondary">
                                {experience?.icon}
                            </div>
                            <span className="font-semibold">{experience?.label}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Paths Card */}
                <Card className="bg-card border-border">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Learning Paths
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {data.paths.map((pathId) => {
                                const path = pathLabels[pathId];
                                return (
                                    <Badge
                                        key={pathId}
                                        variant="secondary"
                                        className="flex items-center gap-1.5 py-1"
                                    >
                                        {path?.icon}
                                        {path?.label}
                                    </Badge>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Technologies Card */}
                <Card className="bg-card border-border md:col-span-1">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Technologies ({data.technologies.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-1.5">
                            {data.technologies.slice(0, 8).map((techId) => (
                                <Badge key={techId} variant="outline" className="text-xs">
                                    {technologyLabels[techId] || techId}
                                </Badge>
                            ))}
                            {data.technologies.length > 8 && (
                                <Badge variant="outline" className="text-xs">
                                    +{data.technologies.length - 8} more
                                </Badge>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Motivational Message */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-8 p-6 rounded-xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 text-center"
            >
                <h3 className="font-semibold text-lg mb-2">Ready to level up? 🚀</h3>
                <p className="text-muted-foreground text-sm">
                    We&apos;ve curated challenges and projects tailored to your goals.
                    Let&apos;s build something amazing together!
                </p>
            </motion.div>
        </motion.div>
    );
}
