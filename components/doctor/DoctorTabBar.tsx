import AnimatedTabBar, { AnimatedTabItem } from "@/components/ui/AnimatedTabBar";
import { Ionicons } from "@expo/vector-icons";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";

export default function DoctorTabBar({ state, navigation }: BottomTabBarProps) {
    const tabs: AnimatedTabItem[] = [
        { name: "index", title: "الرئيسية", renderIcon: (active, color) => <Ionicons name={active ? "medkit" : "medkit-outline"} size={22} color={color} /> },
        { name: "appointments", title: "الحجوزات", renderIcon: (active, color) => <Ionicons name={active ? "calendar" : "calendar-outline"} size={22} color={color} /> },
    ];
    return <AnimatedTabBar tabs={tabs} reverse currentIndex={state.index} onTabPress={(index, name) => { if (state.index !== index) navigation.navigate(name); }} />;
}
