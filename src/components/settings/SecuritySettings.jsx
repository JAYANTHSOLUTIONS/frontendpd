import { useState } from 'react';
import { Lock, Shield } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Separator } from '../ui/separator';

export function SecuritySettings() {
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({ ...prev, [field]: value }));
    setUpdateMessage(''); // Clear message when user types
  };

  const handleUpdatePassword = async () => {
    setUpdateMessage('');
    
    // Validation
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setMessageType('error');
      setUpdateMessage('Please fill in all password fields');
      return;
    }

    if (passwordData.newPassword.length  setTimeout(resolve, 1500));
      
      // Store in localStorage (in production, this would be a secure API call)
      localStorage.setItem('passwordUpdated', new Date().toISOString());
      
      setMessageType('success');
      setUpdateMessage('Password updated successfully');
      
      // Clear form
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      
      setTimeout(() => setUpdateMessage(''), 4000);
    } catch (error) {
      setMessageType('error');
      setUpdateMessage('Failed to update password. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    
      {/* Password Section */}
      
        
          
          Password Management
        
        
          
            Current Password
            
              
               handlePasswordChange('currentPassword', e.target.value)}
                placeholder="Enter current password"
                className="pl-10"
              />
            
          
          
            New Password
            
              
               handlePasswordChange('newPassword', e.target.value)}
                placeholder="Enter new password (min 8 characters)"
                className="pl-10"
              />
            
          
          
            Confirm New Password
            
              
               handlePasswordChange('confirmPassword', e.target.value)}
                placeholder="Confirm new password"
                className="pl-10"
              />
            
          
          
          {/* Update Message */}
          {updateMessage && (
            
              {messageType === 'success' && ()}
              {updateMessage}
            
          )}
          
          
            {isUpdating ? 'Updating Password...' : 'Update Password'}
          
        
      

      

      {/* Two-Factor Authentication */}
      
        
          
          Two-Factor Authentication
        
        
          
            
              2FA Status
              Add an extra layer of security to your account
            
            
          
          
            Configure Two-Factor Authentication
          
        
      

      

      {/* Active Sessions */}
      
        Active Sessions
        
          
            
              
                Current Device
                Windows • Chrome Browser
                Last active: Just now
              
              
                Active
              
            
          
          
            Revoke All Other Sessions
          
        
      

      

      {/* Security Preferences */}
      
        Security Preferences
        
          
            
              Login Alerts
              Get notified of new login attempts
            
            
          
          
            
              Session Timeout
              Auto-logout after 30 minutes of inactivity
            
            
          
          
            
              Security Questions
              Required for account recovery
            
            
          
        
      
    
  );
}
