import React, { useState } from "react";
import {
  Box,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Input,
  Avatar,
  useToast,
  Stack,
} from "@chakra-ui/react";
import {
  useLoginContext,
  useCartContext,
  useWishlistContext,
  useAddressContext,
} from "../../Context/AllContextIndex";
import { logoutHandler, changePasswordHandler } from "../../Services/AuthServices";
import { useNavigate } from "../../Utils/CustomUtils";

function Accountdetails() {
  const { loginData } = useLoginContext();
  const { userProfile } = useAddressContext();
  const { cart } = useCartContext();
  const { wish } = useWishlistContext();
  const navigate = useNavigate();
  const toast = useToast();

  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  const user = userProfile || loginData || {};
  const { id, firstName, lastName, email, phone, avatar } = user;


  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    firstName: firstName || "",
    lastName: lastName || "",
    email: email || "",
    phone: phone || "",
    avatar: avatar || "",
  });
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");


  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handlePasswordChange(e) {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  }

  async function handlePasswordSave() {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({
        title: "Passwords don't match.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast({
        title: "Password must be at least 6 characters.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setPasswordLoading(true);
    try {
      await changePasswordHandler(passwordForm.currentPassword, passwordForm.newPassword);
      setShowPasswordChange(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
    } finally {
      setPasswordLoading(false);
    }
  }

  async function handleSave() {
    setLoading(true);
    try {
      // Send the update request to the /api/users/profile endpoint
      const response = await fetch("/api/users/profile", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error("Update failed");
      }

      toast({
        title: "Profile updated.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setEditMode(false);
      // Optionally, refresh userProfile from backend here
    } catch (err) {
      toast({
        title: "Update failed.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  }

  function logOutUserFromApp() {
    logoutHandler();
    toast({
      title: "Logged out successfully.",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
    navigate("/");
    window.location.reload();
  }

  return (
    <Box p={4} maxW="700px" mx="auto">
      <Stack align="center" mb={6}>
        <Avatar
          size="2xl"
          name={`${form.firstName} ${form.lastName}`}
          src={form.avatar}
        />
        {editMode && (
          <Input
            name="avatar"
            value={form.avatar}
            onChange={handleChange}
            placeholder="Avatar Image URL"
            width="70%"
            mt={2}
          />
        )}
      </Stack>

      <Table variant="simple">
        <Thead>
          <Tr>
            <Th>Field</Th>
            <Th>Value</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr>
            <Th>ID</Th>
            <Td>{id || "-"}</Td>
          </Tr>
          <Tr>
            <Th>First Name</Th>
            <Td>
              {editMode ? (
                <Input
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  placeholder="First Name"
                />
              ) : (
                form.firstName || "-"
              )}
            </Td>
          </Tr>
          <Tr>
            <Th>Last Name</Th>
            <Td>
              {editMode ? (
                <Input
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  placeholder="Last Name"
                />
              ) : (
                form.lastName || "-"
              )}
            </Td>
          </Tr>
          <Tr>
            <Th>Email</Th>
            <Td>
              {editMode ? (
                <Input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email"
                />
              ) : (
                form.email || "-"
              )}
            </Td>
          </Tr>
          <Tr>
            <Th>Phone</Th>
            <Td>
              {editMode ? (
                <Input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone Number"
                />
              ) : (
                form.phone || "-"
              )}
            </Td>
          </Tr>
          <Tr>
            <Th>Password</Th>
            <Td>
              {showPasswordChange ? (
                <Stack spacing={2}>
                  <Input
                    type="password"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Current Password"
                    size="sm"
                  />
                  <Input
                    type="password"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="New Password"
                    size="sm"
                  />
                  <Input
                    type="password"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm New Password"
                    size="sm"
                  />
                  <Stack direction="row" spacing={2}>
                    <Button
                      colorScheme="green"
                      size="sm"
                      onClick={handlePasswordSave}
                      isLoading={passwordLoading}
                    >
                      Save Password
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setShowPasswordChange(false);
                        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                      }}
                    >
                      Cancel
                    </Button>
                  </Stack>
                </Stack>
              ) : (
                <Button size="sm" onClick={() => setShowPasswordChange(true)}>
                  Change Password
                </Button>
              )}
            </Td>
          </Tr>
          <Tr>
            <Th>Cart</Th>
            <Td>{cart.length}</Td>
          </Tr>
          <Tr>
            <Th>Wishlist</Th>
            <Td>{wish.length}</Td>
          </Tr>
          <Tr>
            <Th>Actions</Th>
            <Td>
              {editMode ? (
                <>
                  <Button
                    colorScheme="green"
                    onClick={handleSave}
                    isLoading={loading}
                    mr={2}
                  >
                    Save
                  </Button>
                  <Button onClick={() => setEditMode(false)}>Cancel</Button>
                </>
              ) : (
                <Button onClick={() => setEditMode(true)} mr={2}>
                  Edit
                </Button>
              )}
              <Button colorScheme="red" onClick={logOutUserFromApp} ml={2}>
                Logout
              </Button>
            </Td>
          </Tr>
        </Tbody>
      </Table>
    </Box>
  );
}

export default Accountdetails;
