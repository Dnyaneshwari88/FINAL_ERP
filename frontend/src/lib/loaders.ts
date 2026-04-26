import { store } from "@/app/store";
import { redirect } from "react-router-dom";

export function checkAuth() {
  const authState = store.getState().auth;
  if (!authState.isAuthenticated) {
    return redirect("/login");
  }
  return null;
}
