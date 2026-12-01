import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "@/store/auth.store";
import { clearUserOfflineData } from "@/services/database/offlineRepository";

const CACHED_USER_KEY = "@hospital_cached_user_profile";

/**
 * Saves non-sensitive user profile for offline session persistence.
 * Note: Never store passwords, tokens, or credentials here.
 */
export async function saveCachedUserOffline(user: User): Promise<void> {
    try {
        const safeProfile: User = {
            user_id: user.user_id,
            full_name: user.full_name,
            email: user.email,
            phone_number: user.phone_number,
            gender: user.gender,
            date_of_birth: user.date_of_birth,
            role: user.role,
            is_active: user.is_active,
            created_at: user.created_at,
        };
        await AsyncStorage.setItem(CACHED_USER_KEY, JSON.stringify(safeProfile));
    } catch (error) {
        console.warn("Failed to cache user profile offline:", error);
    }
}

/**
 * Retrieves the cached non-sensitive user profile for offline viewing.
 */
export async function getCachedUserOffline(): Promise<User | null> {
    try {
        const json = await AsyncStorage.getItem(CACHED_USER_KEY);
        if (json) {
            return JSON.parse(json) as User;
        }
    } catch (error) {
        console.warn("Failed to read cached user profile:", error);
    }
    return null;
}

/**
 * Clears the cached user profile and all user-specific offline data on logout.
 */
export async function clearCachedUserOffline(userId?: number): Promise<void> {
    try {
        await AsyncStorage.removeItem(CACHED_USER_KEY);
        await clearUserOfflineData(userId);
    } catch (error) {
        console.warn("Failed to clear offline user session:", error);
    }
}

