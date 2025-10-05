import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCookies } from 'react-cookie';
import { 
  Box, 
  FormControl, 
  FormLabel, 
  InputGroup, 
  Input, 
  Text, 
  InputRightElement, 
  Button, 
  Checkbox, 
  useToast, 
  FormErrorMessage,
  Alert,
  AlertIcon
} from '@chakra-ui/react';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useFormik } from 'formik';

import { useUserContext } from '../contexts/UserContext';
import LoginValidations from '../validations/LoginValidations';

const Login = () => {
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setCurrentUser } = useUserContext();
  const [cookies, setCookie, removeCookie] = useCookies(['currentUser']);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  // Get prefill email from navigation state (from register page)
  const prefillEmail = location.state?.prefillEmail || '';

  // Get registered users from localStorage
  const getRegisteredUsers = () => {
    try {
      const users = localStorage.getItem('registeredUsers');
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error('Error getting registered users:', error);
      return [];
    }
  };

  // Mock login function
  const mockLogin = async (email, password) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
    
    // Get registered users from localStorage
    const registeredUsers = getRegisteredUsers();
    
    // Find user with matching credentials
    const user = registeredUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
      return {
        data: {
          currentUser: {
            _id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName
          }
        }
      };
    } else {
      throw new Error('Invalid email or password');
    }
  };

  const formik = useFormik({
    initialValues: {
      email: prefillEmail, // Pre-fill with email from registration
      password: ''
    },
    validationSchema: LoginValidations,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      
      try {
        const result = await mockLogin(values.email, values.password);
        
        if (result.data && result.data.currentUser) {
          // Set user context with the full user object
          setCurrentUser(result.data.currentUser);
          
          toast({
            title: 'Logged in successfully',
            description: `Welcome back, ${result.data.currentUser.firstName}!`,
            status: 'success',
            duration: 3000,
            isClosable: true
          });
          
          // Set cookie with user ID if remember me is checked
          if (remember) {
            setCookie('currentUser', result.data.currentUser._id, { 
              path: '/', 
              maxAge: 7 * 24 * 60 * 60 // 7 days
            });
          } else {
            removeCookie('currentUser', { path: '/' });
          }
          
          // Navigate to home page
          navigate('/');
        }
      } catch (error) {
        toast({
          title: 'Login Failed',
          description: error.message,
          status: 'error',
          duration: 3000,
          isClosable: true
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  });

  // Destructure formik properties
  const { values, handleSubmit, handleChange, handleBlur, touched, errors, isValid } = formik;

  // Check if there are any registered users (for debugging)
  useEffect(() => {
    const users = getRegisteredUsers();
    console.log('Registered users available for login:', users);
  }, []);

  return (
    <Box
      display='flex'
      justifyContent='center'
      alignItems='center'
      width='100vw'
      minHeight='100vh'
      py={10}
      bg="gray.50"
    >
      <Box width={{ base: '90vw', sm: '500px' }} p={8} boxShadow='xl' borderRadius='lg' bg='white'>
        <Text textAlign='center' color='blue.500' fontSize="2xl" fontWeight="bold" mb={8}>
          Login to Your Account
        </Text>
        
        {prefillEmail && (
          <Alert status="success" mb={4} borderRadius="md">
            <AlertIcon />
            Registration successful! Please login with your new account.
          </Alert>
        )}
        
        <form onSubmit={handleSubmit}>
          <FormControl mt={3} isInvalid={touched.email && errors.email}>
            <FormLabel>Email Address</FormLabel>
            <Input
              name='email'
              type='email'
              placeholder='Enter your email'
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.email}
            />
            {touched.email && errors.email && (
              <FormErrorMessage>{errors.email}</FormErrorMessage>
            )}
          </FormControl>
          
          <FormControl mt={4} isInvalid={touched.password && errors.password}>
            <FormLabel>Password</FormLabel>
            <InputGroup size='md'>
              <Input
                name='password'
                pr='4.5rem'
                type={show ? 'text' : 'password'}
                placeholder='Enter your password'
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.password}
              />
              <InputRightElement width='4.5rem'>
                <Button 
                  h='1.75rem' 
                  size='sm' 
                  variant='ghost' 
                  onClick={() => setShow(!show)}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <VisibilityOff /> : <Visibility />}
                </Button>
              </InputRightElement>
            </InputGroup>
            {touched.password && errors.password && (
              <FormErrorMessage>{errors.password}</FormErrorMessage>
            )}
          </FormControl>
          
          <Checkbox 
            isChecked={remember} 
            onChange={() => setRemember(!remember)} 
            mt={5}
            colorScheme='blue'
          >
            Remember me
          </Checkbox>
          
          <Button 
            mt={5} 
            width='100%' 
            variant='solid' 
            colorScheme='blue' 
            type='submit'
            isLoading={isSubmitting}
            loadingText="Logging in..."
            size="lg"
            isDisabled={!isValid}
          >
            Login
          </Button>
        </form>
        
        <Text my={4} width='100%' textAlign='center'>or</Text>
        
        <Button 
          width='100%' 
          variant='outline' 
          colorScheme='blue' 
          onClick={() => navigate('/register')}
        >
          Create New Account
        </Button>
      </Box>
    </Box>
  );
};

export default Login;