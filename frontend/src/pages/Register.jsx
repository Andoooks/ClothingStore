import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, FormControl, FormLabel, FormErrorMessage, InputGroup, Input, Text, InputRightElement, Button, Checkbox, useToast, VStack, Alert, AlertIcon } from '@chakra-ui/react';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useFormik } from 'formik';

import RegisterValidations from '../validations/RegisterValidations';

const Register = () => {
  const [show, setShow] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  // Mock registration function
  const mockRegister = async (firstName, lastName, email, password, phone) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
    
    // Get existing users or initialize empty array
    const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    
    // Check if email already exists
    if (existingUsers.some(user => user.email === email)) {
      throw new Error('Email already in use');
    }
    
    // Create new user object
    const newUser = {
      id: `user-${Date.now()}`,
      firstName,
      lastName,
      email,
      password, // Note: In a real app, never store plain text passwords!
      phone,
      createdAt: new Date().toISOString()
    };
    
    // Add to users array
    existingUsers.push(newUser);
    
    // Save back to localStorage
    localStorage.setItem('registeredUsers', JSON.stringify(existingUsers));
    
    return { data: { newUser } };
  };

  const { handleSubmit, handleChange, values, resetForm, handleBlur, touched, isValid, errors } = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      phone: '',
      terms: false
    },
    onSubmit: async values => {
      setIsSubmitting(true);
      
      if (values.phone.length !== 11) {
        toast({
          title: 'Error!',
          description: 'Please enter a valid phone number.',
          status: 'error',
          duration: 2000,
          isClosable: true
        });
        setIsSubmitting(false);
        return;
      }

      if (!values.terms) {
        toast({
          title: 'Error!',
          description: 'You must agree to the Terms of Service and Privacy Policy.',
          status: 'error',
          duration: 2000,
          isClosable: true
        });
        setIsSubmitting(false);
        return;
      }

      try {
        const result = await mockRegister(
          values.firstName, 
          values.lastName, 
          values.email, 
          values.password, 
          values.phone
        );

        if (result.data.newUser) {
          toast({
            title: 'Welcome to CLOTHING STORE!',
            description: 'You have successfully registered. You can now login with your credentials.',
            status: 'success',
            duration: 3000,
            isClosable: true
          });
          
          // Redirect to login page with the registered email pre-filled
          navigate('/login', { 
            state: { prefillEmail: values.email } 
          });
        }
      } catch (error) {
        toast({
          title: 'Error!',
          description: error.message || 'An error occurred during registration.',
          status: 'error',
          duration: 2000,
          isClosable: true
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    validationSchema: RegisterValidations
  });

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      bg="gray.50"
      p={4}
    >
      <Box 
        width={{ base: '100%', sm: '500px' }} 
        p={8} 
        bg="white" 
        borderRadius="lg" 
        boxShadow="md"
      >
        <Text textAlign="center" color="blue.500" fontSize="2xl" fontWeight="bold" mb={6}>
          Create Your Account
        </Text>
        
        <Alert status="info" mb={6} borderRadius="md">
          <AlertIcon />
          After registering, you'll be redirected to login with your new credentials
        </Alert>
        
        <form onSubmit={handleSubmit}>
          <VStack spacing={4}>
            <Box display="flex" flexDirection={{ base: 'column', sm: 'row' }} width="100%" gap={4}>
              <FormControl isInvalid={touched.firstName && errors.firstName}>
                <FormLabel>First Name</FormLabel>
                <Input
                  name="firstName"
                  placeholder="Enter First Name"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.firstName}
                />
                <FormErrorMessage>{errors.firstName}</FormErrorMessage>
              </FormControl>
              
              <FormControl isInvalid={touched.lastName && errors.lastName}>
                <FormLabel>Last Name</FormLabel>
                <Input
                  name="lastName"
                  placeholder="Enter Last Name"
                  onChange={handleChange}
                  value={values.lastName}
                  onBlur={handleBlur}
                />
                <FormErrorMessage>{errors.lastName}</FormErrorMessage>
              </FormControl>
            </Box>
            
            <FormControl isInvalid={touched.email && errors.email}>
              <FormLabel>Email</FormLabel>
              <Input
                name="email"
                type="email"
                placeholder="Enter Email"
                onChange={handleChange}
                value={values.email}
                onBlur={handleBlur}
              />
              <FormErrorMessage>{errors.email}</FormErrorMessage>
            </FormControl>
            
            <FormControl isInvalid={touched.phone && errors.phone}>
              <FormLabel>Phone Number</FormLabel>
              <Input
                type="tel"
                name="phone"
                placeholder="Enter 11-digit Phone Number"
                onChange={handleChange}
                value={values.phone}
                onBlur={handleBlur}
                maxLength={11}
              />
              <FormErrorMessage>{errors.phone}</FormErrorMessage>
            </FormControl>
            
            <FormControl isInvalid={touched.password && errors.password}>
              <FormLabel>Password</FormLabel>
              <InputGroup>
                <Input
                  name="password"
                  type={show ? 'text' : 'password'}
                  placeholder="Enter password"
                  onChange={handleChange}
                  value={values.password}
                  onBlur={handleBlur}
                />
                <InputRightElement width="4.5rem">
                  <Button 
                    h="1.75rem" 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => setShow(!show)}
                    aria-label={show ? "Hide password" : "Show password"}
                  >
                    {show ? <VisibilityOff /> : <Visibility />}
                  </Button>
                </InputRightElement>
              </InputGroup>
              <FormErrorMessage>{errors.password}</FormErrorMessage>
            </FormControl>
            
            <FormControl isInvalid={touched.terms && errors.terms}>
              <Checkbox 
                name="terms" 
                isChecked={values.terms} 
                onChange={handleChange}
                onBlur={handleBlur}
                colorScheme="blue"
              >
                I agree to the <strong>Terms of Service</strong> and <strong>Privacy Policy</strong>
              </Checkbox>
              <FormErrorMessage>{errors.terms}</FormErrorMessage>
            </FormControl>
            
            <Button
              type="submit"
              width="100%"
              colorScheme="blue"
              isLoading={isSubmitting}
              loadingText="Registering..."
              isDisabled={!isValid || isSubmitting}
              size="lg"
              mt={4}
            >
              Register
            </Button>
          </VStack>
        </form>
        
        <Text my={4} textAlign="center">or</Text>
        
        <Button 
          width="100%" 
          variant="outline" 
          colorScheme="blue" 
          onClick={() => navigate('/login')}
        >
          Login to Existing Account
        </Button>
      </Box>
    </Box>
  );
};

export default Register;