import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const uploadApi = createApi({
    reducerPath: 'uploadApi',
    baseQuery: fetchBaseQuery({
        baseUrl: 'http://localhost:5000/api/upload',
        prepareHeaders: (headers) => {
            const token = localStorage.getItem('token');
            if (token) {
                headers.set('Authorization', `Bearer ${token}`);
            }
            return headers;
        }
    }),
    endpoints: (builder) => ({
        uploadFiles: builder.mutation({
            query: (formData) => ({
                url: '/',
                method: 'POST',
                body: formData
            })
        })
    })
});

export const { useUploadFilesMutation } = uploadApi;