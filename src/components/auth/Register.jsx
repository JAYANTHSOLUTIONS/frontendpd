import { useState } from 'react';
// MUI Imports
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';

// Existing Imports
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
// Removed existing Progress import is replaced by Stepper
// import { Progress } from '../ui/progress'; 
import { ArrowLeft, ArrowRight, Check, Loader2, AlertCircle } from 'lucide-react';
import { authApi } from '../../services/authApi';


// Define the steps based on your form logic
const steps = ['Account Details', 'Role Selection', 'Location Assignment'];

export function Register({ onRegister, onSwitchToLogin }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
   
  const [formData, setFormData] = useState({
    fullName,
    email,
    password,
    confirmPassword,
    role,
    location,
    plant,
  });

  const handleNext = () => {
    setError("");
    if (step === 1) {
        if (formData.fullName || formData.email || formData.password) {
            setError("Please fill in all fields");
            return;
        }
        if (formData.password == formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }
    }
    if (step === 2 && formData.role) {
        setError("Please select a role");
        return;
    }
    
    if (step  {
    setError("");
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authApi.register({
        fullName,
        email,
        password,
        role,
        location,
        plant,
      });

      alert("Registration successful Please sign in with your new account.");
      onSwitchToLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message );
    } finally {
      setLoading(false);
    }
  };

  return (
    
      
        
        {/* Header */}
        
          Create Your Account
          Join the OEM Aftersales Intelligence Platform
        

        {/* --- MUI STEPPER INTEGRATION START --- */}
        
          {/* Active step is 0-indexed, so we subtract 1 from your existing step state */}
          
            {steps.map((label) => (
              
                {label}
              
            ))}
          
        
        {/* --- MUI STEPPER INTEGRATION END --- */}

        
          {/* Step 1
          {step === 1 && (
            
              
                Full Name
                 setFormData({ ...formData, fullName)}
                  className="mt-1"
                  required
                />
              
              
                Email Address
                 setFormData({ ...formData, email)}
                  className="mt-1"
                  required
                />
              
              
                
                    Password
                     setFormData({ ...formData, password)}
                    className="mt-1"
                    required
                    />
                
                
                    Confirm Password
                     setFormData({ ...formData, confirmPassword)}
                    className="mt-1"
                    required
                    />
                
              
            
          )}

          {/* Step 2
          {step === 2 && (
            
              
                Select Your Role
                 setFormData({ ...formData, role)}
                  className="mt-3 space-y-3"
                >
                  
                    
                     setFormData({...formData, role)}>
                      
                        Service Center Manager
                      
                      
                        Manage service operations
                      
                    
                  
                  
                  
                    
                     setFormData({...formData, role)}>
                      
                        Manufacturing Engineer
                      
                      
                        Access quality insights
                      
                    
                  

                  
                    
                     setFormData({...formData, role)}>
                      
                        System Administrator
                      
                      
                        System configurations
                      
                    
                  
                
              
            
          )}

          {/* Step 3
          {step === 3 && (
            
              
                Primary Location
                 setFormData({ ...formData, location)}
                >
                  
                    
                  
                  
                    Mumbai, Maharashtra
                    Chennai, Tamil Nadu
                    Bangalore, Karnataka
                    Delhi NCR
                    Pune, Maharashtra
                    Hyderabad, Telangana
                  
                
              
              
                Manufacturing Plant / Service Center
                 setFormData({ ...formData, plant)}
                >
                  
                    
                  
                  
                    Plant 001 - Manesar
                    Plant 002 - Sanand
                    Service Center - Mumbai Central
                    Service Center - Chennai North
                    Service Center - Bangalore East
                  
                
              
              
                
                  
                  
                    
                      By creating an account, you agree to the Terms of Service.
                    
                  
                
              
            
          )}

          {/* Error Message */}
          {error && (
            
               
               {error}
            
          )}

          {/* Navigation Buttons */}
          
            
              {step > 1 ? (
                
                  
                  Back
                
              ) 
                
                  Already have an account?
                
              )}
            
            
              {step 
                  Next
                  
                
              ) 
                
                  {loading ? (
                    <>
                        
                        Creating...
                    
                  ) 
                    <>
                        Create Account
                        
                    
                  )}
                
              )}
            
          
        
      
    
  );
}