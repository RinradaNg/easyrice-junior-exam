import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ConfigProvider } from "antd"; // ✅ เพิ่มตัวนี้
import Create from "./pages/Create";
import Result from "./pages/Result";
import History from "./pages/History";
import Edit from "./pages/Edit";

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#007d3c", 
          borderRadius: 10,
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Create />} />
          <Route path="/result/:id" element={<Result />} />
          <Route path="/history" element={<History />} />
          <Route path="/edit/:id" element={<Edit />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;