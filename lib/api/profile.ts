import { auth } from "@clerk/nextjs/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export interface UserProfile {
    username: string;
    display_name: string;
    avatar_url: string;
    bio: string;
    github_username?: string;
    github_connected: boolean;
    current_streak: number;
    longest_streak: number;
    total_score: number;
    rank: number;
    challenges_completed: number;
    followers_count: number;
    following_count: number;
    technologies: string[];
}

export async function getProfile(token: string): Promise<UserProfile> {
    const response = await fetch(`${API_BASE_URL}/api/v1/profile`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch profile: ${response.status}`);
    }

    return response.json();
}
