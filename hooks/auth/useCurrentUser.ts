import {useQuery} from "@tanstack/react-query";
import api from "@/lib/axios";

const getCurrentUser = async ({signal}: {signal: AbortSignal}) => {
    const {data} = await api.get("/auth/me", {signal});
    return data.user;
};

export const useCurrentUser = () => {
    return useQuery({
        queryKey: ["current-user"],
        queryFn: getCurrentUser,
        retry: false,
    });
};
