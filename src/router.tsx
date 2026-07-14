import { createBrowserRouter } from 'react-router-dom';
import Home from './pages/Home/Home';
import OAuthRedirectHandler from './pages/Auth/OAuthRedirectHandler';
import ForgotPasswordView from './pages/Auth/ForgotPasswordView';
import ResetPasswordView from './pages/Auth/ResetPasswordView';
import VerifyEmailView from './pages/Auth/VerifyEmailView';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/login',
    element: <Home />,
  },
  {
    path: '/register',
    element: <Home />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordView />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordView />,
  },
  {
    path: '/verify-email',
    element: <VerifyEmailView />,
  },
  {
    path: '/oauth2/redirect',
    element: <OAuthRedirectHandler />,
  },
]);
