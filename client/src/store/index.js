import { configureStore } from '@reduxjs/toolkit'
import createSagaMiddleware from 'redux-saga'
import authReducer from './authSlice'
import doctorReducer from './doctorSlice'
import notificationsReducer from './notificationsSlice'
import readingsReducer from './readingsSlice'
import reportsReducer from './reportsSlice'
import rootSaga from './sagas'

const sagaMiddleware = createSagaMiddleware()

export const store = configureStore({
  reducer: {
    auth: authReducer,
    readings: readingsReducer,
    reports: reportsReducer,
    notifications: notificationsReducer,
    doctor: doctorReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware),
})

sagaMiddleware.run(rootSaga)
