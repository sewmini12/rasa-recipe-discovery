import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '../features/auth';
import { connectivityReducer } from '../features/connectivity';
import { favouritesReducer } from '../features/favourites';
import { recipesReducer } from '../features/recipes';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    recipes: recipesReducer,
    favourites: favouritesReducer,
    connectivity: connectivityReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
