import { call, put, takeLatest } from 'redux-saga/effects'
import { authApi } from '../../api/client'
import { getRefreshToken } from '../../utils/authStorage'
import {
  authFailure,
  authSuccess,
  loginRequest,
  logoutFinished,
  logoutRequest,
  registerRequest,
} from '../authSlice'

function errorMessage(error, fallback) {
  return error?.message || fallback
}

function* loginSaga(action) {
  try {
    const data = yield call(authApi.login, action.payload)
    yield put(authSuccess(data))
  } catch (error) {
    yield put(authFailure(errorMessage(error, 'Invalid credentials.')))
  }
}

function* registerSaga(action) {
  try {
    const data = yield call(authApi.register, action.payload)
    yield put(authSuccess(data))
  } catch (error) {
    yield put(authFailure(errorMessage(error, 'Unable to create your account.')))
  }
}

function* logoutSaga() {
  const refreshToken = getRefreshToken()
  try {
    if (refreshToken) yield call(authApi.logout, refreshToken)
  } catch {
    // Local logout still completes if the server session already ended.
  }
  yield put(logoutFinished())
}

export default function* authSaga() {
  yield takeLatest(loginRequest.type, loginSaga)
  yield takeLatest(registerRequest.type, registerSaga)
  yield takeLatest(logoutRequest.type, logoutSaga)
}
