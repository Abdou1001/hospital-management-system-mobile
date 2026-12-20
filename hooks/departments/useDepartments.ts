import { type InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { getDepartments } from "@/api/departments.api";
import type { DepartmentsResponse } from "@/validation/departments/schemas/department.schema";
import { DepartmentFilters, DEPARTMENT_FILTERS } from "@/types/filter";

export function useDepartments(params?: Partial<DepartmentFilters>) {
    const filters = { ...DEPARTMENT_FILTERS, ...params };
    return useInfiniteQuery({
        queryKey: ["departments", filters],
        queryFn: ({ pageParam, client, queryKey }) =>
            getDepartments({ ...filters, page: pageParam }, (updated) => {
                // Publish the background 200 without refetching the other pages.
                client.setQueryData<InfiniteData<DepartmentsResponse>>(queryKey, (current) =>
                    current && {
                        ...current,
                        pages: current.pages.map((page, index) =>
                            current.pageParams[index] === pageParam ? updated : page
                        ),
                    }
                );
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage?.pagination?.nextPage ?? undefined,
    });
}


