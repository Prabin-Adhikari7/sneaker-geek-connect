

import React, { useState } from "react";
import AddressForm from "./Address";
import { Address } from "../AllComponentIndex";
import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  useDisclosure,
} from "@chakra-ui/react";

function AddAddress() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const userId = JSON.parse(localStorage.getItem("user"))?.id;

  const handleAddressSubmit = (addressData) => {
    // Send addressData to backend API
    // Example: axios.post('/api/addresses', addressData)
  };

  const handleSuccess = () => {
    onClose(); // Close the modal
    window.location.reload(); // Refresh the page
  };

  return (
    <Box>
      <Button colorScheme="blue" onClick={onOpen} size="lg" mt={2}>
        Address+
      </Button>

      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Add Address</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Address 
              userId={userId} 
              onClose={onClose}
              onSuccess={handleSuccess}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default AddAddress;