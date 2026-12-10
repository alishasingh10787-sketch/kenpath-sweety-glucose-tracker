import { createSlice } from '@reduxjs/toolkit'
import { clearAuth, logoutFinished } from './authSlice'

const initialState = {
  report: null,
  loading: false,
  error: '',
}

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    fetchReportRequest(state) {
      state.loading = true
      state.error = ''
    },
    fetchReportSuccess(state, action) {
      state.report = action.payload
      state.loading = false
    },
    fetchReportFailure(state, action) {
      state.loading = false
      state.error = action.payload
    },
    clearReport(state) {
      state.report = null
      state.error = ''
      state.loading = false
    },
  },
  extraReducers: (builder) => {
    builder.addCase(clearAuth, () => initialState)
    builder.addCase(logoutFinished, () => initialState)
  },
})

export const {
  fetchReportRequest,
  fetchReportSuccess,
  fetchReportFailure,
  clearReport,
} = reportsSlice.actions

export default reportsSlice.reducer
