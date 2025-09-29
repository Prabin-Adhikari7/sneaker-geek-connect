import React from 'react';
import { Box } from '@chakra-ui/react';
import { Header, Footer } from '../Components/AllComponentIndex';
import AdminDashboard from '../Components/Admin/AdminDashboard';

function AdminPage() {
  return (
    <Box minH="100vh" display="flex" flexDirection="column">
      <Header />
      <Box flex="1" bg="gray.50"
        mt={"6rem"}
      >
        <AdminDashboard />
      </Box>
      <Footer />
    </Box>
  );
}

export default AdminPage;
