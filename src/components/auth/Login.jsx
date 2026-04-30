import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import { Separator } from '../ui/separator';
import { Loader2, AlertCircle } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google'; // Import Google SDK
import { authApi } from '../../services/authApi';


export function Login({ onLogin, onSwitchToRegister }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Logic states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 1. Standard Email/Password Login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await authApi.login(email, password);
      onLogin(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Server error. Is auth service running?');
    } finally {
      setLoading(false);
    }
  };

  // 2. Google Login Handler
  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');
    
    try {
      const data = await authApi.googleLogin(String(credentialResponse?.credential || ''));
      onLogin(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error connecting to Google auth endpoint');
    } finally {
      setLoading(false);
    }
  };

  return (
    
      {/* Left Side - Image */}
      
        
        
        
          Intelligent Automotive Intelligence
          
            AI-powered orchestration for predictive maintenance, quality insights, and autonomous service management.
          
        
      

      {/* Right Side - Login Form */}
      
        
          
            OEM Aftersales Intelligence Portal
            Sign in to access your command center
          

          
            
              Email Address
               setEmail(e.target.value)}
                className="mt-1"
                required
              />
            

            
              Password
               setPassword(e.target.value)}
                className="mt-1"
                required
              />
            

            
              
                
                
                  Remember me
                
              
              
                Forgot password?
              
            

            {/* Error Message Display */}
            {error && (
                
                
                {error}
                
            )}

            
                {loading ? (
                    <>
                        
                        Signing in...
                    
                ) : (
                    'Sign In'
                )}
            
          

          
            
              
                
              
              
                Or continue with
              
            

            {/* Google Login Button */}
            
                setError('Google Login Failed')}
                 theme="outline"
                 size="large"
                 width="100%" // Attempts to fill width, might be capped by Google's CSS
                 useOneTap // Helps with auto-popup if supported
               />
            
          

          
            
              Don't have an account?{' '}
              
                Register here
              
            
          
        
      
    
  );
}