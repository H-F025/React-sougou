import { BrowserRouter, Route, Routes } from 'react-router';
import { AdminLoginPage } from './Pages/Admin/AdminLoginPage';
import { ListPage } from './Pages/Admin/ListPage';
import { NotFoundPage } from './Pages/Admin/NotFoundPage';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';

export const App = () => (
  <ChakraProvider  value={defaultSystem}>
    <BrowserRouter>
      <Routes>
        {/* 管理者 */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/list" element={<ListPage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  </ChakraProvider>
);

export default App;
