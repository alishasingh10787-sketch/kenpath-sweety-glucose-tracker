import { createSlice } from '@reduxjs/toolkit'
import { clearAuth, logoutFinished } from './authSlice'

const initialState = {
  items: [],
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  filterDate: '',
  todayCount: 0,
  loading: false,
  error: '',
  deletingId: null,
  current: null,
  currentLoading: false,
  saveStatus: 'idle',
  saveError: '',
  deleteStatus: 'idle',
}

const readingsSlice = createSlice({
  name: 'readings',
  initialState,
  reducers: {
    fetchReadingsRequest(state, action) {
      state.loading = true
      state.error = ''
      state.page = action.payload.page || 1
      state.filterDate = action.payload.date || ''
    },
    fetchReadingsSuccess(state, action) {
      state.items = action.payload.items || []
      state.page = action.payload.page || state.page
      state.limit = action.payload.limit || state.limit
      state.total = action.payload.total || 0
      state.totalPages = Math.max(action.payload.totalPages || 1, 1)
      state.loading = false
    },
    fetchReadingsFailure(state, action) {
      state.loading = false
      state.error = action.payload
    },
    fetchTodayCountSuccess(state, action) {
      state.todayCount = action.payload
    },
    fetchReadingRequest(state) {
      state.currentLoading = true
      state.current = null
      state.saveError = ''
      state.saveStatus = 'idle'
      state.deleteStatus = 'idle'
    },
    fetchReadingSuccess(state, action) {
      state.current = action.payload
      state.currentLoading = false
    },
    fetchReadingFailure(state, action) {
      state.currentLoading = false
      state.saveError = action.payload
    },
    saveReadingRequest(state) {
      state.saveStatus = 'loading'
      state.saveError = ''
    },
    saveReadingSuccess(state) {
      state.saveStatus = 'succeeded'
    },
    saveReadingFailure(state, action) {
      state.saveStatus = 'failed'
      state.saveError = action.payload
    },
    deleteReadingRequest(state, action) {
      state.deletingId = action.payload.id
      state.deleteStatus = 'loading'
      state.error = ''
      state.saveError = ''
    },
    deleteReadingSuccess(state) {
      state.deletingId = null
      state.deleteStatus = 'succeeded'
    },
    deleteReadingFailure(state, action) {
      state.deletingId = null
      state.deleteStatus = 'failed'
      state.error = action.payload
      state.saveError = action.payload
    },
    setReadingFormError(state, action) {
      state.saveError = action.payload
      state.saveStatus = 'failed'
    },
    clearReadingFormError(state) {
      state.saveError = ''
      if (state.saveStatus === 'failed') state.saveStatus = 'idle'
    },
    resetReadingForm(state) {
      state.current = null
      state.currentLoading = false
      state.saveStatus = 'idle'
      state.saveError = ''
      state.deleteStatus = 'idle'
    },
    clearReadingsError(state) {
      state.error = ''
    },
  },
  extraReducers: (builder) => {
    builder.addCase(clearAuth, () => initialState)
    builder.addCase(logoutFinished, () => initialState)
  },
})

export const {
  fetchReadingsRequest,
  fetchReadingsSuccess,
  fetchReadingsFailure,
  fetchTodayCountSuccess,
  fetchReadingRequest,
  fetchReadingSuccess,
  fetchReadingFailure,
  saveReadingRequest,
  saveReadingSuccess,
  saveReadingFailure,
  deleteReadingRequest,
  deleteReadingSuccess,
  deleteReadingFailure,
  setReadingFormError,
  clearReadingFormError,
  resetReadingForm,
  clearReadingsError,
} = readingsSlice.actions

export default readingsSlice.reducer
