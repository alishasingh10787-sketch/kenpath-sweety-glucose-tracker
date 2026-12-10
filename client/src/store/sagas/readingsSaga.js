import { call, put, select, takeLatest } from 'redux-saga/effects'
import { readingsApi } from '../../api/client'
import { todayIso } from '../../utils/dates'
import {
  duplicateReadingMessage,
  MAX_READINGS_MESSAGE,
} from '../../utils/validation'
import { fetchNotificationsRequest } from '../notificationsSlice'
import {
  deleteReadingFailure,
  deleteReadingRequest,
  deleteReadingSuccess,
  fetchReadingFailure,
  fetchReadingRequest,
  fetchReadingSuccess,
  fetchReadingsFailure,
  fetchReadingsRequest,
  fetchReadingsSuccess,
  fetchTodayCountSuccess,
  saveReadingFailure,
  saveReadingRequest,
  saveReadingSuccess,
} from '../readingsSlice'

function* loadTodayCount() {
  const data = yield call(readingsApi.list, {
    page: 1,
    limit: 4,
    date: todayIso(),
  })
  yield put(fetchTodayCountSuccess(data.total || data.items?.length || 0))
}

function* fetchReadingsSaga(action) {
  try {
    const data = yield call(readingsApi.list, action.payload)
    yield put(fetchReadingsSuccess(data))
    yield call(loadTodayCount)
  } catch (error) {
    if (error.name === 'AbortError') return
    yield put(fetchReadingsFailure(error.message))
  }
}

function* fetchReadingSaga(action) {
  try {
    const reading = yield call(readingsApi.get, action.payload)
    yield put(fetchReadingSuccess(reading.item || reading))
  } catch (error) {
    if (error.name === 'AbortError') return
    yield put(fetchReadingFailure(error.message))
  }
}

function* saveReadingSaga(action) {
  const { id, date, slot, value } = action.payload

  try {
    const existing = yield call(readingsApi.list, { page: 1, limit: 4, date })
    const otherReadings = (existing.items || []).filter(
      (reading) => String(reading.id) !== String(id || ''),
    )

    if (otherReadings.some((reading) => reading.slot === slot)) {
      yield put(saveReadingFailure(duplicateReadingMessage(slot)))
      return
    }
    if (otherReadings.length >= 4) {
      yield put(saveReadingFailure(MAX_READINGS_MESSAGE))
      return
    }

    const payload = { reading_date: date, slot, value: Number(value) }
    if (id) yield call(readingsApi.update, id, payload)
    else yield call(readingsApi.create, payload)

    yield put(saveReadingSuccess())
    yield put(fetchNotificationsRequest())
  } catch (error) {
    yield put(saveReadingFailure(error.message))
  }
}

function* deleteReadingSaga(action) {
  const { id, refreshList, page, date, itemCount } = action.payload

  try {
    yield call(readingsApi.remove, id)
    yield put(deleteReadingSuccess())
    yield put(fetchNotificationsRequest())

    if (refreshList) {
      const nextPage = itemCount === 1 && page > 1 ? page - 1 : page
      yield put(
        fetchReadingsRequest({
          page: nextPage,
          limit: 10,
          date,
        }),
      )
    } else {
      const current = yield select((state) => state.readings)
      yield put(
        fetchReadingsRequest({
          page: current.page,
          limit: current.limit,
          date: current.filterDate,
        }),
      )
    }
  } catch (error) {
    yield put(deleteReadingFailure(error.message))
  }
}

export default function* readingsSaga() {
  yield takeLatest(fetchReadingsRequest.type, fetchReadingsSaga)
  yield takeLatest(fetchReadingRequest.type, fetchReadingSaga)
  yield takeLatest(saveReadingRequest.type, saveReadingSaga)
  yield takeLatest(deleteReadingRequest.type, deleteReadingSaga)
}
