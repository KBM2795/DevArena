const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface FollowUser {
    id: string;
    username: string;
    display_name: string;
    avatar_url: string;
    bio: string;
    total_score: number;
    rank: number;
    challenges_completed: number;
    project_count: number;
    followers_count: number;
    is_following: boolean;
}

export interface PublicUserProfile {
    id: string;
    username: string;
    display_name: string;
    avatar_url: string;
    bio: string;
    github_username?: string;
    github_connected: boolean;
    total_score: number;
    rank: number;
    challenges_completed: number;
    current_streak: number;
    longest_streak: number;
    followers_count: number;
    following_count: number;
    is_following: boolean;
    technologies: string[];
    submissions: SubmissionDetail[];
}

export interface SubmissionDetail {
    id: string;
    user_id: string;
    clerk_user_id: string;
    username: string;
    display_name: string;
    avatar_url: string;
    challenge_id?: string;
    challenge_title?: string;
    title: string;
    repo_url: string;
    video_url: string;
    project_description: string;
    created_at: string;
    updated_at: string;
    like_count: number;
    user_has_liked: boolean;
}

// ─── API Functions ──────────────────────────────────────────────────────────

/** Toggle follow/unfollow for a user */
export async function toggleFollow(
    token: string,
    userId: string
): Promise<{ following: boolean; followers_count: number; message: string }> {
    const response = await fetch(`${API_BASE_URL}/api/v1/users/${userId}/follow`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Failed to toggle follow: ${response.status}`);
    }

    return response.json();
}

/** Get follow status and counts for a user */
export async function getFollowStatus(
    userId: string,
    token?: string
): Promise<{ following: boolean; followers_count: number; following_count: number }> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/api/v1/users/${userId}/follow`, {
        method: "GET",
        headers,
    });

    if (!response.ok) {
        throw new Error(`Failed to get follow status: ${response.status}`);
    }

    return response.json();
}

/** Get paginated followers list */
export async function getFollowers(
    userId: string,
    page: number = 1,
    token?: string
): Promise<{ data: FollowUser[]; total: number; page: number }> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE_URL}/api/v1/users/${userId}/followers?page=${page}&limit=20`,
        { method: "GET", headers }
    );

    if (!response.ok) {
        throw new Error(`Failed to get followers: ${response.status}`);
    }

    return response.json();
}

/** Get paginated following list */
export async function getFollowing(
    userId: string,
    page: number = 1,
    token?: string
): Promise<{ data: FollowUser[]; total: number; page: number }> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE_URL}/api/v1/users/${userId}/following?page=${page}&limit=20`,
        { method: "GET", headers }
    );

    if (!response.ok) {
        throw new Error(`Failed to get following: ${response.status}`);
    }

    return response.json();
}

/** Get a public user profile by username */
export async function getPublicProfile(
    username: string,
    token?: string
): Promise<PublicUserProfile> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE_URL}/api/v1/users/${username}/profile`,
        { method: "GET", headers }
    );

    if (!response.ok) {
        throw new Error(`Failed to get profile: ${response.status}`);
    }

    return response.json();
}

/** Get showcase submissions from followed users */
export async function getFollowingFeed(
    token: string,
    page: number = 1
): Promise<{ data: SubmissionDetail[]; total: number; page: number }> {
    const response = await fetch(
        `${API_BASE_URL}/api/v1/me/following-feed?page=${page}&limit=15`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to get following feed: ${response.status}`);
    }

    return response.json();
}

/** Search users by username or display name */
export async function searchUsers(
    query: string,
    token?: string,
    limit: number = 5
): Promise<{ data: FollowUser[] }> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE_URL}/api/v1/users/search?q=${encodeURIComponent(query)}&limit=${limit}`,
        { method: "GET", headers }
    );

    if (!response.ok) {
        throw new Error(`Failed to search users: ${response.status}`);
    }

    return response.json();
}
