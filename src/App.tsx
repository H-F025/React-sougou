import { BrowserRouter, Route, Routes } from 'react-router';
import { AdminLoginPage } from './pages/adminPage/AdminLoginPage';
import { ListPage } from './pages/adminPage/AdminListPage';
import { NotFoundPage } from './pages/adminPage/NotFoundPage';
import { ChakraProvider } from '@chakra-ui/react';
import { system } from './theme';

export const App = () => (
  <ChakraProvider value={system}>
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
