import api from "./api";

const membersApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAllUsers: build.query({
      query: ({ searchBy, page, limit, role, region, withStatus }: any) => ({
        url: "/users",
        params: {
          page,
          limit,
          ...(searchBy ? { searchBy } : {}),
          ...(role ? { role } : {}),
          ...(region ? { region } : {}),
          ...(withStatus ? { withStatus: "true" } : {}),
        },
      }),
      transformResponse: (response: any) => response.data,
      providesTags: (_result: any, _error: any, args: any) =>
        args?.withStatus ? ["MEMBER_STATUSES"] : [],
    }),
    getSingleUser: build.query({
      query: (memId: any) => `/users/${memId}`,
      transformResponse: (response: any) => response.data,
    }),
  }),
});

export const { useGetAllUsersQuery, useGetSingleUserQuery } = membersApi;

export default membersApi;
