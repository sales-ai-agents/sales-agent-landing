import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError, apiGet, apiPost } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-config";
import type {
  CustdevBannerResponse,
  DismissCustdevParams,
  DismissCustdevResponse,
  SaveCustdevStepParams,
  SaveCustdevStepResponse,
} from "@dashboard/types";

const CUSTDEV_QUERY_KEY = ["custdev"] as const;
const ALREADY_SUBMITTED_CODE = "already_submitted";
const DISMISS_PARAMS: DismissCustdevParams = { dismiss: true };

export const useCustdevBanner = () => {
  return useQuery<CustdevBannerResponse, ApiError>({
    queryKey: CUSTDEV_QUERY_KEY,
    queryFn: () => apiGet<CustdevBannerResponse>(API_ENDPOINTS.APP_CUSTDEV),
  });
};

export const useSaveCustdevStep = () => {
  const queryClient = useQueryClient();

  return useMutation<SaveCustdevStepResponse, ApiError, SaveCustdevStepParams>({
    mutationFn: (params) => apiPost<SaveCustdevStepResponse>(API_ENDPOINTS.APP_CUSTDEV, params),
    onSuccess: ({ status, next_step, answers }) => {
      queryClient.setQueryData<CustdevBannerResponse>(CUSTDEV_QUERY_KEY, (previous) =>
        previous
          ? { ...previous, status, next_step, answers, show: previous.show && status !== "review" }
          : previous
      );
    },
    onError: (error) => {
      if (error.code === ALREADY_SUBMITTED_CODE) {
        queryClient.invalidateQueries({ queryKey: CUSTDEV_QUERY_KEY });
      }
    },
  });
};

export const useDismissCustdev = () => {
  const queryClient = useQueryClient();

  return useMutation<DismissCustdevResponse, ApiError, void, { previous?: CustdevBannerResponse }>({
    mutationFn: () => apiPost<DismissCustdevResponse>(API_ENDPOINTS.APP_CUSTDEV, DISMISS_PARAMS),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: CUSTDEV_QUERY_KEY });
      const previous = queryClient.getQueryData<CustdevBannerResponse>(CUSTDEV_QUERY_KEY);
      queryClient.setQueryData<CustdevBannerResponse>(CUSTDEV_QUERY_KEY, (current) =>
        current ? { ...current, show: false } : current
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(CUSTDEV_QUERY_KEY, context.previous);
    },
  });
};
