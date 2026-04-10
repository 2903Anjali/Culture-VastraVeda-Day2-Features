import { Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import FeatureDetail from "./pages/FeatureDetail"
import DebateBoard from "./pages/DebateBoard"
import ClothingVersionControl from "./pages/ClothingVersionControl"
import OutfitSuggestions from "./pages/OutfitSuggestions"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/feature/12" element={<ClothingVersionControl />} />
      <Route path="/feature/13/suggestions" element={<OutfitSuggestions />} />
      <Route path="/feature/8/debate" element={<DebateBoard />} />
      <Route path="/feature/:id" element={<FeatureDetail />} />
    </Routes>
  )
}