import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout, setCredentials } from "../auth/authSlice";

const baseUrl =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

// Base query responsible only for attaching the current access token.
const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth?.accessToken;
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

// Wrapper that adds JWT refresh/rotation logic on 401 responses.
const baseQueryWithReauth = async (args, api, extraOptions) => {
  // First attempt with the current access token.
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const state = api.getState();
    const refreshToken = state.auth?.refreshToken;
    const email = state.auth?.email || null;

    if (refreshToken) {
      // Try to obtain a new rotated token pair using the refresh token.
      const refreshResult = await rawBaseQuery(
        {
          url: "/auth/token/refresh/",
          method: "POST",
          body: { refresh: refreshToken },
        },
        api,
        extraOptions,
      );

      if (refreshResult.data?.access && refreshResult.data?.refresh) {
        // Persist the new tokens in auth state (and localStorage via reducer).
        api.dispatch(
          setCredentials({
            access: refreshResult.data.access,
            refresh: refreshResult.data.refresh,
            email,
          }),
        );

        // Retry the original request with the new access token.
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        // Refresh failed – force logout to keep state consistent.
        api.dispatch(logout());
      }
    } else {
      // No refresh token available – log out the user.
      api.dispatch(logout());
    }
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Task", "TaskStats"],
  endpoints: () => ({}),
});
