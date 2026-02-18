"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Rocket, Code2, Zap, Crown } from "lucide-react";

interface ExperienceOption {
    id: string;
    label: string;
    description: string;
    icon: React.ReactNode;
}

const experiences: ExperienceOption[] = [
    {
        id: "beginner",
        label: "Beginner",
        description: "Just starting my coding journey",
        icon: <Rocket className="size-6" />,
    },
    {
        id: "intermediate",
        label: "Intermediate",
        description: "1-2 years of experience",
        icon: <Code2 className="size-6" />,
    },
    {
        id: "advanced",
        label: "Advanced",
        description: "3-5 years building projects",
        icon: <Zap className="size-6" />,
    },
    {
        id: "expert",
        label: "Expert",
        description: "Senior level, 5+ years",
        icon: <Crown className="size-6" />,
    },
];

interface ExperienceStepProps {
    selected: string;
    onSelect: (experience: string) => void;
}

export default function ExperienceStep({
    selected,
    onSelect,
}: ExperienceStepProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {experiences.map((exp, index) => (
                <motion.button
                    key={exp.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => onSelect(exp.id)}
                    className={cn(
                        "relative p-6 rounded-xl border-2 text-left transition-all duration-200",
                        "hover:border-primary/50 hover:bg-accent/50",
                        "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
                        selected === exp.id
                            ? "border-primary bg-primary/5 dark:bg-primary/10"
                            : "border-border bg-card"
                    )}
                >
                    {/* Selected indicator */}
                    {selected === exp.id && (
                        <motion.div
                            layoutId="selected-experience"
                            className="absolute inset-0 rounded-xl border-2 border-primary"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                    )}

                    <div className="relative flex items-start gap-4">
                        <div
                            className={cn(
                                "p-3 rounded-lg",
                                selected === exp.id
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-secondary text-secondary-foreground"
                            )}
                        >
                            {exp.icon}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-lg">{exp.label}</h3>
                            <p className="text-muted-foreground text-sm mt-1">
                                {exp.description}
                            </p>
                        </div>
                    </div>
                </motion.button>
            ))}
        </div>
    );
}
