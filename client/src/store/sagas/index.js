import { all } from 'redux-saga/effects'
import authSaga from './authSaga'
import doctorSaga from './doctorSaga'
import notificationsSaga from './notificationsSaga'
import readingsSaga from './readingsSaga'
import reportsSaga from './reportsSaga'

export default function* rootSaga() {
  yield all([
    authSaga(),
    readingsSaga(),
    reportsSaga(),
    notificationsSaga(),
    doctorSaga(),
  ])
}
