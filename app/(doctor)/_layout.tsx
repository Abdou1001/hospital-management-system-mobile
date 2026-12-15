import DoctorTabBar from "@/components/doctor/DoctorTabBar";
import {useAuth} from "@/hooks/auth/useAuth";
import {Tabs, useRouter} from "expo-router";
import {useEffect} from "react";

export default function DoctorLayout() {
    const {role, isLoading} = useAuth();
    const router = useRouter();
    useEffect(() => {
        if (!isLoading && role !== "doctor") router.replace("/(tabs)");
    }, [isLoading, role, router]);
    if (isLoading || role !== "doctor") return null;
    return (
        <Tabs
            tabBar={(props) => <DoctorTabBar {...props} />}
            screenOptions={{headerShown: false}}>
            <Tabs.Screen name="index" options={{title: "الرئيسية"}} />
            <Tabs.Screen name="appointments" options={{title: "الحجوزات"}} />
        </Tabs>
    );
}
