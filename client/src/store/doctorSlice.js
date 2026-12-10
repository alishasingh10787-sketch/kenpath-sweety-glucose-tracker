import { createSlice } from '@reduxjs/toolkit'
import { clearAuth, logoutFinished } from './authSlice'

const initialState = {
  patients: [],
  loading: false,
  error: '',
  info: '',
  assignStatus: 'idle',
  report: null,
  reportLoading: false,
  reportError: '',
}

const doctorSlice = createSlice({
  name: 'doctor',
  initialState,
  reducers: {
    fetchPatientsRequest(state) {
      state.loading = true
      state.error = ''
    },
    fetchPatientsSuccess(state, action) {
      state.patients = action.payload.items || []
      state.loading = false
    },
    fetchPatientsFailure(state, action) {
      state.loading = false
      state.error = action.payload
    },
    assignPatientRequest(state) {
      state.assignStatus = 'loading'
      state.error = ''
      state.info = ''
    },
    assignPatientSuccess(state, action) {
      state.assignStatus = 'succeeded'
      state.info = `${action.payload.name} is now assigned to you.`
    },
    assignPatientFailure(state, action) {
      state.assignStatus = 'failed'
      state.error = action.payload
    },
    setDoctorError(state, action) {
      state.error = action.payload
    },
    clearDoctorMessages(state) {
      state.error = ''
      state.info = ''
    },
    resetAssignStatus(state) {
      state.assignStatus = 'idle'
    },
    fetchDoctorReportRequest(state) {
      state.reportLoading = true
      state.reportError = ''
    },
    fetchDoctorReportSuccess(state, action) {
      state.report = action.payload
      state.reportLoading = false
    },
    fetchDoctorReportFailure(state, action) {
      state.reportLoading = false
      state.reportError = action.payload
    },
    clearDoctorReport(state) {
      state.report = null
      state.reportError = ''
      state.reportLoading = false
    },
  },
  extraReducers: (builder) => {
    builder.addCase(clearAuth, () => initialState)
    builder.addCase(logoutFinished, () => initialState)
  },
})

export const {
  fetchPatientsRequest,
  fetchPatientsSuccess,
  fetchPatientsFailure,
  assignPatientRequest,
  assignPatientSuccess,
  assignPatientFailure,
  setDoctorError,
  clearDoctorMessages,
  resetAssignStatus,
  fetchDoctorReportRequest,
  fetchDoctorReportSuccess,
  fetchDoctorReportFailure,
  clearDoctorReport,
} = doctorSlice.actions

export default doctorSlice.reducer
