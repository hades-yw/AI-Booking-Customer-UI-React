import { useRoutes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { BookingFlowProvider } from "./context/BookingFlowContext";
import { FeaturesProvider } from "./context/FeaturesContext";
import { FavoritesProvider } from "./context/FavoritesContext";
import { routes } from "./routes";

function AppRoutes() {
  return useRoutes(routes);
}

export default function App() {
  return (
    <FeaturesProvider>
    <AuthProvider>
      <FavoritesProvider>
        <BookingFlowProvider>
          <AppRoutes />
        </BookingFlowProvider>
      </FavoritesProvider>
    </AuthProvider>
    </FeaturesProvider>
  );
}
