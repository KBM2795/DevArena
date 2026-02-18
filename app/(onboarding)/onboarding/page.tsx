"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import ExperienceStep from "@/components/onboarding/ExperienceStep";
import PathStep from "@/components/onboarding/PathStep";
import TechnologiesStep from "@/components/onboarding/TechnologiesStep";
import SummaryStep from "@/components/onboarding/SummaryStep";
import { completeOnboarding } from "./_actions";
import { useAuth } from "@clerk/nextjs";

export interface OnboardingData {
    experience: string;
    paths: string[];
    technologies: string[];
}

const STEPS = [
    { id: 1, title: "Experience Level", subtitle: "Tell us about your coding journey" },
    { id: 2, title: "Learning Path", subtitle: "What do you want to build?" },
    { id: 3, title: "Technologies", subtitle: "Select your tech stack" },
    { id: 4, title: "Your Starter Pack", subtitle: "Review and get started" },
];

export default function OnboardingPage() {
    const { user } = useUser();
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<OnboardingData>({
        experience: "",
        paths: [],
        technologies: [],
    });

    const { getToken } = useAuth()

    const progress = (currentStep / STEPS.length) * 100;
    const currentStepInfo = STEPS[currentStep - 1];

    const handleNext = () => {
        if (currentStep < STEPS.length) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleComplete = async () => {
        setIsSubmitting(true);
        setError(null);

        try {

            const token = await getToken()
            if (!token) {
                setError("Failed to get token");
                setIsSubmitting(false);
                return;
            }

            const result = await completeOnboarding(data, token);

            if (result.error) {
                setError(result.error);
                setIsSubmitting(false);
                return;
            }

            // Force token refresh to update session claims
            await user?.reload();
            router.push("/home");
        } catch {
            setError("An unexpected error occurred. Please try again.");
            setIsSubmitting(false);
        }
    };

    const canProceed = () => {
        switch (currentStep) {
            case 1:
                return data.experience !== "";
            case 2:
                return data.paths.length > 0;
            case 3:
                return data.technologies.length > 0;
            case 4:
                return true;
            default:
                return false;
        }
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return (
                    <ExperienceStep
                        selected={data.experience}
                        onSelect={(exp) => setData({ ...data, experience: exp })}
                    />
                );
            case 2:
                return (
                    <PathStep
                        selected={data.paths}
                        onSelect={(paths) => setData({ ...data, paths })}
                    />
                );
            case 3:
                return (
                    <TechnologiesStep
                        selectedPaths={data.paths}
                        selected={data.technologies}
                        onSelect={(technologies) => setData({ ...data, technologies })}
                    />
                );
            case 4:
                return <SummaryStep data={data} />;
            default:
                return null;
        }
    };

    return (
        <div className="flex flex-col gap-8">
            {/* Progress Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                        Step {currentStep} of {STEPS.length}
                    </span>
                    <span className="text-muted-foreground">{Math.round(progress)}% complete</span>
                </div>
                <Progress value={progress} className="h-2" />
            </div>

            {/* Step Header */}
            <div className="text-center space-y-2">
                <motion.h1
                    key={currentStepInfo.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl md:text-4xl font-bold tracking-tight"
                >
                    {currentStepInfo.title}
                </motion.h1>
                <motion.p
                    key={currentStepInfo.subtitle}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="text-muted-foreground text-lg"
                >
                    {currentStepInfo.subtitle}
                </motion.p>
            </div>

            {/* Step Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="min-h-[400px]"
                >
                    {renderStep()}
                </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex flex-col gap-3 pt-4">
                {error && (
                    <p className="text-red-500 text-sm text-center">{error}</p>
                )}
                <div className="flex items-center justify-between">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        disabled={currentStep === 1 || isSubmitting}
                        className="gap-2"
                    >
                        <ArrowLeft className="size-4" />
                        Back
                    </Button>

                    {currentStep < STEPS.length ? (
                        <Button onClick={handleNext} disabled={!canProceed()} className="gap-2">
                            Continue
                            <ArrowRight className="size-4" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handleComplete}
                            disabled={isSubmitting}
                            className="gap-2 bg-primary"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="size-4" />
                                    Start Your Journey
                                </>
                            )}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
