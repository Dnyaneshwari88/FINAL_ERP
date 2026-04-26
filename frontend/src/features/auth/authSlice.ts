import { createAppSlice } from "@/app/createAppSlice";
import api from "@/lib/api";

interface EntityRight {
  id: string;
  code: string;
  rights: {
    id: string;
    code: string;
  }[];
}

interface User {
  id: string;
  email: string;
  name: string;
  token: string;
  is_admin: boolean;
  entity_rights: { [entity_code: string]: EntityRight };
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

export const authSlice = createAppSlice({
  name: "auth",
  initialState,
  reducers: (create) => ({
    logout: create.reducer((state) => {
      // Clear the API authorization header
      delete api.defaults.headers.common['Authorization'];
      
      // Clear any stored tokens (if you're using localStorage/sessionStorage)
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      
      // Reset state
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    }),

    loginWithUsernamePassword: create.asyncThunk(
      async (data: { email: string; password: string }) => {
        const response = await api.post("/auth/login", data);
        return response.data;
      },
      {
        pending: (state) => {
          state.isLoading = true;
          state.error = null;
        },
        fulfilled: (state, action) => {
          state.isLoading = false;
          state.isAuthenticated = true;
          state.user = action.payload.payload;
          
          // Store token in API headers
          if (action.payload.payload.token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${action.payload.payload.token}`;
            // Optionally store in localStorage
            localStorage.setItem('token', action.payload.payload.token);
          }
        },
        rejected: (state, action) => {
          state.isLoading = false;
          state.error = action.error.message || "An error occurred";
        },
      },
    ),

    loginWithTempPassword: create.asyncThunk(
      async (data: {
        email: string;
        temp_password: string;
        new_password: string;
        confirm_password: string;
      }) => {
        const response = await api.post("/auth/login/temp-password", data);
        return response.data;
      },
      {
        pending: (state) => {
          state.isLoading = true;
          state.error = null;
        },
        fulfilled: (state, action) => {
          state.isLoading = false;
          state.isAuthenticated = true;
          state.user = action.payload.payload;
          
          // Store token in API headers
          if (action.payload.payload.token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${action.payload.payload.token}`;
            localStorage.setItem('token', action.payload.payload.token);
          }
        },
        rejected: (state, action) => {
          state.isLoading = false;
          state.error = action.error.message || "An error occurred";
        },
      },
    ),

    adminLogin: create.asyncThunk(
      async (data: { token: string; otp: string }) => {
        const response = await api.post("/auth/admin-token", data);
        console.log(response.data);
        return response.data;
      },
      {
        pending: (state) => {
          state.isLoading = true;
          state.error = null;
        },
        fulfilled: (state, action) => {
          state.isLoading = false;
          state.isAuthenticated = true;
          state.user = action.payload.payload;
          
          // Store token in API headers
          if (action.payload.payload.token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${action.payload.payload.token}`;
            localStorage.setItem('token', action.payload.payload.token);
          }
        },
        rejected: (state, action) => {
          state.isLoading = false;
          state.error = action.error.message || "An error occurred";
        },
      },
    ),
  }),
});

export const { logout, loginWithUsernamePassword, loginWithTempPassword, adminLogin } =
  authSlice.actions;