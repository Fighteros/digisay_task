import { apiSlice } from "./apiSlice";

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: ({ email, password }) => ({
        url: "/auth/login",
        method: "POST",
        body: { username:email, password },
      }),
    }),
    register: builder.mutation({
      query: ({ name, email, password, confirmPassword }) => ({
        url: "/auth/register",
        method: "POST",
        body: { name, email, password, confirm_password: confirmPassword },
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
