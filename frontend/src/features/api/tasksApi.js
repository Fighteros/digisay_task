import { apiSlice } from "./apiSlice";

export const tasksApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTaskStats: builder.query({
      query: () => ({ url: "/tasks/stats/" }),
      providesTags: ["TaskStats"],
    }),
    listTasks: builder.query({
      query: ({ search = "", status = "", page = 1, limit = 10 } = {}) => ({
        url: "/tasks/",
        params: { search, status, page, limit },
      }),
      providesTags: (result) =>
        result?.results
          ? [
              ...result.results.map((task) => ({ type: "Task", id: task.id })),
              { type: "Task", id: "LIST" },
            ]
          : [{ type: "Task", id: "LIST" }],
    }),
    createTask: builder.mutation({
      query: (payload) => ({
        url: "/tasks/",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [{ type: "Task", id: "LIST" }, "TaskStats"],
    }),
    updateTask: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/tasks/${id}/`,
        method: "PATCH",
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Task", id },
        { type: "Task", id: "LIST" },
        "TaskStats",
      ],
    }),
    deleteTask: builder.mutation({
      query: (id) => ({
        url: `/tasks/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Task", id },
        { type: "Task", id: "LIST" },
        "TaskStats",
      ],
    }),
    bulkCreateTasks: builder.mutation({
      query: (tasks) => ({
        url: "/tasks/bulk/",
        method: "POST",
        body: { tasks },
      }),
      invalidatesTags: [{ type: "Task", id: "LIST" }, "TaskStats"],
    }),
    getAnalyticsSummary: builder.query({
      query: ({ from, to, status } = {}) => ({
        url: "/tasks/analytics/",
        params: { from, to, status },
      }),
    }),
    exportTasks: builder.query({
      query: ({ from, to, status } = {}) => ({
        url: "/tasks/export/",
        params: { from, to, status },
        responseHandler: (response) => response.blob(),
      }),
    }),
  }),
});

export const {
  useGetTaskStatsQuery,
  useListTasksQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useBulkCreateTasksMutation,
  useGetAnalyticsSummaryQuery,
  useLazyExportTasksQuery,
} = tasksApi;
