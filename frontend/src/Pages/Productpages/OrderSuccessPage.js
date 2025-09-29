import React from "react";
import {
  Footer,
  Header,
  OrderConfirm,
  Spinner,
} from "../../Components/AllComponentIndex";
import { useProductDataContext } from "../../Context/ProductListingPageContext";
import { useParams } from "react-router-dom";
import { getOrderById } from "../../Services/OrderService";
import { useState, useEffect } from "react";

function OrderSuccessPage() {
  const { id } = useParams(); // Get order ID from URL
  const [orderData, setOrderData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrderData = async () => {
      try {
        setIsLoading(true);
        if (id) {
          // Fetch from API using order ID
          const response = await getOrderById(id);
          if (response.success) {
            setOrderData(response.data.order);
          }
        } else {
          // Fallback to localStorage if no ID in URL
          const savedOrder = localStorage.getItem('lastOrder');
          if (savedOrder) {
            setOrderData(JSON.parse(savedOrder));
          }
        }
      } catch (err) {
        setError("Failed to load order details");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrderData();
  }, [id]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div style={{ flex: 1 }}>
        {isLoading ? (
          <Spinner />
        ) : error ? (
          <div>Error: {error}</div>
        ) : orderData ? (
          <OrderConfirm orderData={orderData} />
        ) : (
          <div>No order data found</div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default OrderSuccessPage;
