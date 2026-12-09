import api from "./api";

const profileApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProfile: build.query({
      query: () => ({ url: `/auth/me` }),
      transformResponse: (response: any) => response.data,
      providesTags: ["PROFILE"],
    }),
    // edit profile
    editProfile: build.mutation({
      extraOptions: { handlesError: true },
      query: (payload) => ({ url: `/auth/me`, method: "PATCH", body: payload }),
      transformErrorResponse: (response: any) => response.data?.message,
      invalidatesTags: ["PROFILE"],
    }),
    // set or clear the short community status (empty string clears it)
    updateStatus: build.mutation({
      extraOptions: { handlesError: true },
      query: (
        input:
          | string
          | { statusText: string; statusClearAfter?: "today" | "week" | "never" },
      ) => ({
        url: `/auth/me`,
        method: "PATCH",
        body: typeof input === "string" ? { statusText: input } : input,
      }),
      transformResponse: (response: any) => response.data,
      transformErrorResponse: (response: any) => response.data?.message,
      invalidatesTags: ["MEMBER_STATUSES", "PROFILE"],
    }),
    // update password
    updatePassword: build.mutation({
      extraOptions: { handlesError: true },
      query: (payload) => ({ url: `/auth/change-password`, method: "POST", body: payload }),
      transformErrorResponse: (response: any) => response.data?.message,
    }),
    getTransition: build.query({
      query: () => ({ url: `/users/transition` }),
      transformResponse: (response: any) => response?.data,
      providesTags: ["TRANSIT"],
    }),
    initiateTransition: build.mutation({
      extraOptions: { handlesError: true },
      query: (body) => ({ url: `/users/transition`, method: "POST", body }),
      transformErrorResponse: (response: any) => response.data?.message,
      invalidatesTags: ["TRANSIT"],
    }),
    // GET SETTINGS
    getSettings: build.query({
      query: () => ({ url: "/users/settings" }),
      transformResponse: (response: any) => response.data,
      providesTags: ["USER_SETTINGS"],
    }),
    // UPDATE SETTINGS
    updateSettings: build.mutation({
      extraOptions: { handlesError: true },
      query: (body) => ({ url: "/users/settings", method: "PATCH", body }),
      transformErrorResponse: (response: any) => response.data?.message,
      invalidatesTags: ["USER_SETTINGS"],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useEditProfileMutation,
  useUpdateStatusMutation,
  useUpdatePasswordMutation,
  useGetTransitionQuery,
  useInitiateTransitionMutation,
  useGetSettingsQuery,
  useUpdateSettingsMutation,
} = profileApi;

export default profileApi;
