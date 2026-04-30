import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Upload } from 'lucide-react';

export function UserProfile() {
  return (
    
      
        Profile Information
        Update your personal information and account details
      

      {/* Profile Picture */}
      
        
          
          JD
        
        
          
          Upload Photo
        
      

      {/* Form */}
      
        
          First Name
          
        
        
          Last Name
          
        
        
          Email Address
          
        
        
          Phone Number
          
        
        
          Role
          
            
              
            
            
              Service Center Manager
              Manufacturing Engineer
              System Administrator
            
          
        
        
          Primary Location
          
            
              
            
            
              Mumbai, Maharashtra
              Delhi NCR
              Bangalore, Karnataka
              Chennai, Tamil Nadu
            
          
        
      

      {/* Password Change */}
      
        Change Password
        
          
            Current Password
            
          
          
          
            New Password
            
          
          
            Confirm New Password
            
          
        
      

      {/* Action Buttons */}
      
        Cancel
        Save Changes
      
    
  );
}
